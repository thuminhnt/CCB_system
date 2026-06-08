using System.Text.Json;
using CCB_API.Data;
using CCB_API.Constants;
using CCB_API.DTOs.Common;
using CCB_API.DTOs.Users;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace CCB_API.Services;

public class VeteranImportService : IVeteranImportService
{
    private const string ImportResultCachePrefix = "veteran-import-result:";
    private static readonly TimeSpan ImportResultCacheLifetime = TimeSpan.FromMinutes(30);
    private const long MaxFileBytes = 5 * 1024 * 1024;

    private readonly AppDbContext _context;
    private readonly IUserRepository _userRepository;
    private readonly VeteranExcelService _excelService;
    private readonly IMemoryCache _cache;
    private readonly IAuditLogService _auditLogService;
    private readonly ILogger<VeteranImportService> _logger;

    public VeteranImportService(
        AppDbContext context,
        IUserRepository userRepository,
        VeteranExcelService excelService,
        IMemoryCache cache,
        IAuditLogService auditLogService,
        ILogger<VeteranImportService> logger)
    {
        _context = context;
        _userRepository = userRepository;
        _excelService = excelService;
        _cache = cache;
        _auditLogService = auditLogService;
        _logger = logger;
    }

    public byte[] BuildTemplate() => _excelService.BuildTemplate();

    public byte[]? BuildResultFile(Guid batchId)
    {
        if (!_cache.TryGetValue($"{ImportResultCachePrefix}{batchId}", out List<VeteranImportRowResultDto>? rows) ||
            rows == null)
            return null;

        return _excelService.BuildResultWorkbook(rows);
    }

    public async Task<ApiResponse<VeteranImportResultDto>> ImportAsync(
        IFormFile file,
        Guid importedBy,
        string? ipAddress)
    {
        if (file == null || file.Length == 0)
            return ApiResponse<VeteranImportResultDto>.Fail(ApiErrors.ImportInvalidFile());

        if (file.Length > MaxFileBytes)
            return ApiResponse<VeteranImportResultDto>.Fail(ApiErrors.ImportInvalidFile());

        var extension = Path.GetExtension(file.FileName);
        if (!string.Equals(extension, ".xlsx", StringComparison.OrdinalIgnoreCase))
            return ApiResponse<VeteranImportResultDto>.Fail(ApiErrors.ImportInvalidFile());

        List<VeteranImportRowInput> parsedRows;
        try
        {
            await using var stream = file.OpenReadStream();
            parsedRows = _excelService.ParseRows(stream, out var headerError);
            if (headerError == "INVALID")
                return ApiResponse<VeteranImportResultDto>.Fail(ApiErrors.ImportInvalidHeader());
            if (headerError == "EMPTY" || parsedRows.Count == 0)
                return ApiResponse<VeteranImportResultDto>.Fail(ApiErrors.ImportEmptyFile());
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to parse veteran import file {FileName}.", file.FileName);
            return ApiResponse<VeteranImportResultDto>.Fail(ApiErrors.ImportInvalidFile());
        }

        var veteranRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "veteran");
        if (veteranRole == null)
            return ApiResponse<VeteranImportResultDto>.Fail(ApiErrors.ValidationFailed());

        var units = await _context.MilitaryUnits.AsNoTracking().ToListAsync();
        var regions = await _context.Regions.AsNoTracking().ToListAsync();
        var currentYear = DateTime.UtcNow.Year;

        var results = new List<VeteranImportRowResultDto>();
        var successCount = 0;
        var failedCount = 0;
        var skippedCount = 0;

        foreach (var row in parsedRows)
        {
            var result = await ProcessRowAsync(row, veteranRole.Id, units, regions, currentYear);
            results.Add(result);

            switch (result.Status)
            {
                case "Success":
                    successCount++;
                    break;
                case "Skipped":
                    skippedCount++;
                    break;
                default:
                    failedCount++;
                    break;
            }
        }

        var batch = new VeteranImportBatch
        {
            Id = Guid.NewGuid(),
            ImportedBy = importedBy,
            FileName = file.FileName,
            TotalRows = parsedRows.Count,
            SuccessCount = successCount,
            FailedCount = failedCount,
            SkippedCount = skippedCount,
            CreatedAt = DateTime.UtcNow
        };

        _context.VeteranImportBatches.Add(batch);
        await _context.SaveChangesAsync();

        _cache.Set($"{ImportResultCachePrefix}{batch.Id}", results, ImportResultCacheLifetime);

        var summary = JsonSerializer.Serialize(new
        {
            batchId = batch.Id,
            batch.TotalRows,
            batch.SuccessCount,
            batch.FailedCount,
            batch.SkippedCount,
            fileName = batch.FileName
        });

        await _auditLogService.LogAsync(
            importedBy,
            "IMPORT",
            "veteran-import",
            batch.Id,
            null,
            summary,
            ipAddress);

        _logger.LogInformation(
            "Veteran import batch {BatchId}: {Success} success, {Failed} failed, {Skipped} skipped.",
            batch.Id, successCount, failedCount, skippedCount);

        return ApiResponse<VeteranImportResultDto>.Ok(new VeteranImportResultDto
        {
            BatchId = batch.Id,
            TotalRows = parsedRows.Count,
            SuccessCount = successCount,
            FailedCount = failedCount,
            SkippedCount = skippedCount,
            Rows = results
        }, ApiMessages.UsersImportSuccess());
    }

    private async Task<VeteranImportRowResultDto> ProcessRowAsync(
        VeteranImportRowInput row,
        Guid veteranRoleId,
        List<MilitaryUnit> units,
        List<Region> regions,
        int currentYear)
    {
        if (string.IsNullOrWhiteSpace(row.FullName))
        {
            return FailedRow(row, "VALIDATION_FAILED", ValidationMessageKeys.FullNameRequired);
        }

        var normalizedId = NationalIdHelper.Normalize(row.NationalIdRaw);
        if (!NationalIdHelper.IsValidFormat(normalizedId))
        {
            return FailedRow(row, ErrorCodes.ValidationFailed, ValidationMessageKeys.NationalIdInvalid);
        }

        if (await _userRepository.NationalIdExistsAsync(normalizedId))
        {
            return new VeteranImportRowResultDto
            {
                RowNumber = row.RowNumber,
                FullName = row.FullName,
                NationalId = normalizedId,
                Status = "Skipped",
                ErrorCode = ErrorCodes.NationalIdAlreadyUsed,
                MessageKey = ErrorMessageKeys.UsersImportDuplicateNationalId
            };
        }

        try
        {
            var plainPassword = VeteranImportPasswordGenerator.Generate();
            var user = new User
            {
                Id = Guid.NewGuid(),
                FullName = row.FullName.Trim(),
                NationalId = normalizedId,
                Phone = row.Phone,
                Email = null,
                PasswordHash = PasswordHelper.HashPassword(plainPassword),
                IsActive = true,
                MustChangePassword = true,
                VerificationStatus = UserVerificationStatus.Verified,
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            _context.UserRoles.Add(new UserRole { UserId = user.Id, RoleId = veteranRoleId });

            var veteran = new Veteran
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                FullName = user.FullName,
                Status = "active",
                CreatedAt = DateTime.UtcNow
            };
            _context.Veterans.Add(veteran);

            var unit = ResolveUnit(units, row.UnitName);
            var region = ResolveRegion(regions, row.RegionName);
            if (unit != null || region != null)
            {
                _context.ServiceHistories.Add(new ServiceHistory
                {
                    Id = Guid.NewGuid(),
                    VeteranId = veteran.Id,
                    UnitId = unit?.Id,
                    RegionId = region?.Id,
                    StartYear = currentYear
                });
            }

            await _context.SaveChangesAsync();
            _context.ChangeTracker.Clear();

            var success = new VeteranImportRowResultDto
            {
                RowNumber = row.RowNumber,
                FullName = row.FullName,
                NationalId = normalizedId,
                Username = normalizedId,
                GeneratedPassword = plainPassword,
                Status = "Success"
            };

            if (row.UnitName != null && unit == null)
            {
                success.MessageKey = "users.import.unit_not_found";
            }
            else if (row.RegionName != null && region == null)
            {
                success.MessageKey = "users.import.region_not_found";
            }

            return success;
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to import veteran row {RowNumber}.", row.RowNumber);
            _context.ChangeTracker.Clear();
            return FailedRow(row, ErrorCodes.Unknown, ErrorMessageKeys.ErrorsUnknown);
        }
    }

    private static VeteranImportRowResultDto FailedRow(
        VeteranImportRowInput row,
        string errorCode,
        string messageKey) => new()
    {
        RowNumber = row.RowNumber,
        FullName = row.FullName,
        NationalId = NationalIdHelper.Normalize(row.NationalIdRaw),
        Status = "Failed",
        ErrorCode = errorCode,
        MessageKey = messageKey
    };

    private static MilitaryUnit? ResolveUnit(IEnumerable<MilitaryUnit> units, string? name)
    {
        if (string.IsNullOrWhiteSpace(name))
            return null;

        return units.FirstOrDefault(u =>
            string.Equals(u.Name.Trim(), name.Trim(), StringComparison.OrdinalIgnoreCase));
    }

    private static Region? ResolveRegion(IEnumerable<Region> regions, string? name)
    {
        if (string.IsNullOrWhiteSpace(name))
            return null;

        return regions.FirstOrDefault(r =>
            string.Equals(r.Name.Trim(), name.Trim(), StringComparison.OrdinalIgnoreCase));
    }
}
