using CCB_API.Constants;
using CCB_API.DTOs.Common;
using CCB_API.DTOs.VeteranVerification;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Options;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace CCB_API.Services;

public class VeteranVerificationService : IVeteranVerificationService
{
    private const long MaxImageBytes = 5 * 1024 * 1024;

    private static readonly HashSet<string> AllowedMimeTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "image/jpeg",
        "image/png",
        "image/webp"
    };

    private readonly Data.AppDbContext _context;
    private readonly IIdCardExtractor _idCardExtractor;
    private readonly INotificationService _notificationService;
    private readonly AssistantOptions _assistantOptions;

    public VeteranVerificationService(
        Data.AppDbContext context,
        IIdCardExtractor idCardExtractor,
        INotificationService notificationService,
        IOptions<AssistantOptions> assistantOptions)
    {
        _context = context;
        _idCardExtractor = idCardExtractor;
        _notificationService = notificationService;
        _assistantOptions = assistantOptions.Value;
    }

    public async Task<ApiResponse<IdCardExtractResultDto>> ExtractFromImageAsync(
        IFormFile file,
        CancellationToken cancellationToken = default)
    {
        if (!_assistantOptions.IsConfigured)
            return ApiResponse<IdCardExtractResultDto>.Fail(ApiErrors.IdCardExtractionNotConfigured());

        var validationError = ValidateImageFile(file);
        if (validationError != null)
            return ApiResponse<IdCardExtractResultDto>.Fail(validationError);

        await using var stream = new MemoryStream();
        await file.CopyToAsync(stream, cancellationToken);
        var bytes = stream.ToArray();

        if (bytes.Length > MaxImageBytes)
            return ApiResponse<IdCardExtractResultDto>.Fail(ApiErrors.BadRequest(
                ErrorMessageKeys.ErrorsBadRequest,
                "Image file is too large.",
                ErrorCodes.BadRequest));

        var mimeType = file.ContentType;
        var result = await _idCardExtractor.ExtractAsync(bytes, mimeType, cancellationToken);
        if (result == null)
            return ApiResponse<IdCardExtractResultDto>.Fail(ApiErrors.IdCardExtractionFailed());

        return ApiResponse<IdCardExtractResultDto>.Ok(result);
    }

    public async Task<ApiResponse<VeteranVerificationRequestDto>> SubmitAsync(
        SubmitVeteranVerificationRequest request,
        Guid userId)
    {
        var user = await _context.Users
            .Include(u => u.Veteran)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null)
            return ApiResponse<VeteranVerificationRequestDto>.Fail(ApiErrors.NotFound("user"));

        if (user.VerificationStatus == UserVerificationStatus.Verified)
            return ApiResponse<VeteranVerificationRequestDto>.Fail(ApiErrors.AlreadyVerified());

        var hasPending = await _context.VeteranVerificationRequests
            .AnyAsync(r => r.UserId == userId && r.Status == VeteranVerificationRequestStatus.Pending);
        if (hasPending)
            return ApiResponse<VeteranVerificationRequestDto>.Fail(ApiErrors.PendingVerificationExists());

        if (string.IsNullOrWhiteSpace(request.ImageUrl))
            return ApiResponse<VeteranVerificationRequestDto>.Fail(ApiErrors.RequiredField("imageUrl"));

        if (string.IsNullOrWhiteSpace(request.FullName))
            return ApiResponse<VeteranVerificationRequestDto>.Fail(ApiErrors.RequiredField("fullName"));

        var nationalId = string.IsNullOrWhiteSpace(request.NationalId)
            ? null
            : NationalIdHelper.Normalize(request.NationalId);

        if (!string.IsNullOrEmpty(nationalId) && !NationalIdHelper.IsValidFormat(nationalId))
        {
            return ApiResponse<VeteranVerificationRequestDto>.Fail(ApiErrors.BadRequest(
                ErrorMessageKeys.ValidationRequired,
                "Invalid national ID format.",
                ErrorCodes.ValidationFailed));
        }

        if (!string.IsNullOrEmpty(nationalId))
        {
            var duplicate = await _context.Users
                .AnyAsync(u => u.NationalId == nationalId && u.Id != userId);
            if (duplicate)
                return ApiResponse<VeteranVerificationRequestDto>.Fail(ApiErrors.NationalIdAlreadyUsed());
        }

        // Onboarding: user chưa có hồ sơ veteran vẫn nộp được. Tạo mới (hoặc khôi phục nếu bị xoá mềm).
        var veteran = user.Veteran;
        if (veteran == null)
        {
            veteran = new Veteran
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                FullName = request.FullName.Trim(),
                CreatedAt = DateTime.UtcNow
            };
            _context.Veterans.Add(veteran);
        }
        else if (veteran.DeletedAt != null)
        {
            veteran.DeletedAt = null;
        }

        veteran.FullName = request.FullName.Trim();
        veteran.BirthYear = request.BirthYear;
        veteran.Hometown = string.IsNullOrWhiteSpace(request.Hometown) ? null : request.Hometown.Trim();
        veteran.UpdatedAt = DateTime.UtcNow;

        user.FullName = veteran.FullName;
        if (!string.IsNullOrEmpty(nationalId))
            user.NationalId = nationalId;
        user.VerificationStatus = UserVerificationStatus.Pending;
        user.UpdatedAt = DateTime.UtcNow;

        var entity = new VeteranVerificationRequest
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            VeteranId = veteran.Id,
            ImageUrl = request.ImageUrl.Trim(),
            NationalId = nationalId,
            ExtractedFullName = veteran.FullName,
            ExtractedBirthYear = veteran.BirthYear,
            ExtractedHometown = veteran.Hometown,
            AiRawJson = request.AiRawJson,
            Status = VeteranVerificationRequestStatus.Pending,
            SubmittedAt = DateTime.UtcNow
        };

        _context.VeteranVerificationRequests.Add(entity);
        await _context.SaveChangesAsync();

        return ApiResponse<VeteranVerificationRequestDto>.Ok(
            await MapDtoAsync(entity.Id),
            ApiMessages.Created());
    }

    public async Task<ApiResponse<VeteranVerificationStatusDto>> GetMyStatusAsync(Guid userId)
    {
        var user = await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null)
            return ApiResponse<VeteranVerificationStatusDto>.Fail(ApiErrors.NotFound("user"));

        var latest = await _context.VeteranVerificationRequests
            .AsNoTracking()
            .Where(r => r.UserId == userId)
            .OrderByDescending(r => r.SubmittedAt)
            .FirstOrDefaultAsync();

        return ApiResponse<VeteranVerificationStatusDto>.Ok(new VeteranVerificationStatusDto
        {
            VerificationStatus = user.VerificationStatus,
            LatestRequest = latest == null ? null : await MapDtoAsync(latest.Id)
        });
    }

    public async Task<ApiResponse<List<VeteranVerificationRequestDto>>> ListAsync(string? status)
    {
        var query = _context.VeteranVerificationRequests.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(r => r.Status == status.Trim());

        var ids = await query
            .OrderByDescending(r => r.SubmittedAt)
            .Select(r => r.Id)
            .ToListAsync();

        var items = new List<VeteranVerificationRequestDto>();
        foreach (var id in ids)
            items.Add(await MapDtoAsync(id));

        return ApiResponse<List<VeteranVerificationRequestDto>>.Ok(items);
    }

    public async Task<ApiResponse<VeteranVerificationRequestDto>> GetByIdAsync(Guid id)
    {
        var exists = await _context.VeteranVerificationRequests.AnyAsync(r => r.Id == id);
        if (!exists)
            return ApiResponse<VeteranVerificationRequestDto>.Fail(ApiErrors.NotFound("veteran_verification"));

        return ApiResponse<VeteranVerificationRequestDto>.Ok(await MapDtoAsync(id));
    }

    public async Task<ApiResponse<VeteranVerificationRequestDto>> ApproveAsync(Guid id, Guid adminId)
    {
        var request = await _context.VeteranVerificationRequests
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (request == null)
            return ApiResponse<VeteranVerificationRequestDto>.Fail(ApiErrors.NotFound("veteran_verification"));

        if (request.Status != VeteranVerificationRequestStatus.Pending)
        {
            return ApiResponse<VeteranVerificationRequestDto>.Fail(ApiErrors.BadRequest(
                ErrorMessageKeys.ErrorsBadRequest,
                "Only pending requests can be approved.",
                ErrorCodes.BadRequest));
        }

        request.Status = VeteranVerificationRequestStatus.Approved;
        request.ReviewedBy = adminId;
        request.ReviewedAt = DateTime.UtcNow;
        request.User.VerificationStatus = UserVerificationStatus.Verified;
        request.User.UpdatedAt = DateTime.UtcNow;

        // Onboarding: duyệt xong thì gán role veteran (nếu chưa có) để user mở khoá portal CCB.
        // Access token hiện tại vẫn là role cũ; role mới có hiệu lực sau khi refresh/đăng nhập lại.
        var veteranRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "veteran");
        if (veteranRole != null)
        {
            var alreadyHasRole = await _context.UserRoles
                .AnyAsync(ur => ur.UserId == request.UserId && ur.RoleId == veteranRole.Id);
            if (!alreadyHasRole)
                _context.UserRoles.Add(new UserRole { UserId = request.UserId, RoleId = veteranRole.Id });
        }

        // Đảm bảo hồ sơ veteran còn sống (phòng trường hợp bị xoá mềm).
        var veteranProfile = await _context.Veterans.FirstOrDefaultAsync(v => v.Id == request.VeteranId);
        if (veteranProfile is { DeletedAt: not null })
        {
            veteranProfile.DeletedAt = null;
            veteranProfile.UpdatedAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();

        await _notificationService.CreateAsync(
            request.UserId,
            "veteran_verification_approved",
            "Xác thực cựu chiến binh thành công",
            "Yêu cầu xác thực bằng CCCD của bạn đã được quản trị viên chấp nhận.");

        return ApiResponse<VeteranVerificationRequestDto>.Ok(
            await MapDtoAsync(id),
            ApiMessages.StatusUpdated());
    }

    public async Task<ApiResponse<VeteranVerificationRequestDto>> RejectAsync(
        Guid id,
        Guid adminId,
        string? rejectReason)
    {
        var request = await _context.VeteranVerificationRequests
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (request == null)
            return ApiResponse<VeteranVerificationRequestDto>.Fail(ApiErrors.NotFound("veteran_verification"));

        if (request.Status != VeteranVerificationRequestStatus.Pending)
        {
            return ApiResponse<VeteranVerificationRequestDto>.Fail(ApiErrors.BadRequest(
                ErrorMessageKeys.ErrorsBadRequest,
                "Only pending requests can be rejected.",
                ErrorCodes.BadRequest));
        }

        request.Status = VeteranVerificationRequestStatus.Rejected;
        request.ReviewedBy = adminId;
        request.ReviewedAt = DateTime.UtcNow;
        request.RejectReason = string.IsNullOrWhiteSpace(rejectReason) ? null : rejectReason.Trim();
        request.User.VerificationStatus = UserVerificationStatus.Rejected;
        request.User.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        var content = string.IsNullOrWhiteSpace(request.RejectReason)
            ? "Yêu cầu xác thực bằng CCCD của bạn đã bị từ chối. Bạn có thể gửi lại."
            : $"Yêu cầu xác thực bằng CCCD đã bị từ chối. Lý do: {request.RejectReason}";

        await _notificationService.CreateAsync(
            request.UserId,
            "veteran_verification_rejected",
            "Xác thực cựu chiến binh bị từ chối",
            content);

        return ApiResponse<VeteranVerificationRequestDto>.Ok(
            await MapDtoAsync(id),
            ApiMessages.StatusUpdated());
    }

    private async Task<VeteranVerificationRequestDto> MapDtoAsync(Guid id)
    {
        var request = await _context.VeteranVerificationRequests
            .AsNoTracking()
            .Include(r => r.User)
            .FirstAsync(r => r.Id == id);

        return new VeteranVerificationRequestDto
        {
            Id = request.Id,
            UserId = request.UserId,
            VeteranId = request.VeteranId,
            UserFullName = request.User.FullName,
            UserEmail = request.User.Email,
            ImageUrl = request.ImageUrl,
            NationalId = request.NationalId,
            ExtractedFullName = request.ExtractedFullName,
            ExtractedBirthYear = request.ExtractedBirthYear,
            ExtractedHometown = request.ExtractedHometown,
            Status = request.Status,
            RejectReason = request.RejectReason,
            SubmittedAt = request.SubmittedAt,
            ReviewedAt = request.ReviewedAt
        };
    }

    private static ApiErrorDetail? ValidateImageFile(IFormFile file)
    {
        if (file == null || file.Length == 0)
            return ApiErrors.RequiredField("file");

        if (!AllowedMimeTypes.Contains(file.ContentType))
        {
            return ApiErrors.BadRequest(
                ErrorMessageKeys.ErrorsBadRequest,
                "Unsupported image type.",
                ErrorCodes.BadRequest);
        }

        return null;
    }
}
