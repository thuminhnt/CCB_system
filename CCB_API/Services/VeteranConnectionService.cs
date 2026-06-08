using CCB_API.DTOs.Common;
using CCB_API.DTOs.VeteranConnections;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Services;

public class VeteranConnectionService : IVeteranConnectionService
{
    private readonly IVeteranConnectionRepository _repo;
    private readonly Data.AppDbContext _context;
    private readonly INotificationService _notificationService;

    public VeteranConnectionService(
        IVeteranConnectionRepository repo,
        Data.AppDbContext context,
        INotificationService notificationService)
    {
        _repo = repo;
        _context = context;
        _notificationService = notificationService;
    }

    public async Task<ApiResponse<List<VeteranConnectionDto>>> GetAsync(Guid? veteranId, string? status)
    {
        var connections = await _repo.GetAsync(veteranId, status);
        return ApiResponse<List<VeteranConnectionDto>>.Ok(connections.Select(ToDto).ToList());
    }

    public async Task<ApiResponse<VeteranConnectionDto>> CreateAsync(CreateVeteranConnectionRequest request, Guid currentUserId, bool isAdmin)
    {
        if (string.IsNullOrWhiteSpace(request.ConnectionType))
            return ApiResponse<VeteranConnectionDto>.Fail(ApiErrors.RequiredField("connectionType"));

        var initiatorId = request.VeteranId1;
        if (!isAdmin)
        {
            // Non-admin callers can only initiate connections from their own profile.
            var ownVeteran = await GetOwnVeteranAsync(currentUserId);
            if (ownVeteran == null)
                return ApiResponse<VeteranConnectionDto>.Fail(ApiErrors.VeteranProfileRequired());
            initiatorId = ownVeteran.Id;
        }

        if (initiatorId == Guid.Empty || request.VeteranId2 == Guid.Empty)
            return ApiResponse<VeteranConnectionDto>.Fail(ApiErrors.RequiredField("veteranId1/veteranId2"));

        if (initiatorId == request.VeteranId2)
            return ApiResponse<VeteranConnectionDto>.Fail(ApiErrors.SelfConnectionNotAllowed());

        if (await _repo.ConnectionExistsAsync(initiatorId, request.VeteranId2))
            return ApiResponse<VeteranConnectionDto>.Fail(ApiErrors.ConnectionAlreadyExists());

        var connection = new VeteranConnection
        {
            Id = Guid.NewGuid(),
            VeteranId1 = initiatorId,
            VeteranId2 = request.VeteranId2,
            ConnectionType = request.ConnectionType,
            Status = "pending",
            CreatedAt = DateTime.UtcNow
        };

        await _repo.CreateAsync(connection);

        await NotifyVeteranUserAsync(request.VeteranId2, "connection_request",
            "New connection request", "You have received a new connection request.");

        var created = await _repo.GetByIdAsync(connection.Id);
        return ApiResponse<VeteranConnectionDto>.Ok(ToDto(created ?? connection), ApiMessages.ConnectionRequestSent());
    }

    public async Task<ApiResponse<VeteranConnectionDto>> UpdateStatusAsync(Guid id, string status, Guid currentUserId, bool isAdmin)
    {
        var connection = await _repo.GetByIdAsync(id);
        if (connection == null)
            return ApiResponse<VeteranConnectionDto>.Fail(ApiErrors.NotFound("veteran_connection"));

        // Only the recipient (VeteranId2) or an admin may accept/reject a request.
        if (!isAdmin && !await IsOwnVeteranAsync(currentUserId, connection.VeteranId2))
            return ApiResponse<VeteranConnectionDto>.Fail(ApiErrors.Forbidden());

        connection.Status = status;
        await _repo.UpdateAsync(connection);

        await NotifyVeteranUserAsync(connection.VeteranId1, "connection_update",
            "Connection request updated", $"Your connection request was {status}.");

        var updated = await _repo.GetByIdAsync(connection.Id);
        return ApiResponse<VeteranConnectionDto>.Ok(ToDto(updated ?? connection), ApiMessages.StatusUpdated());
    }

    public async Task<ApiResponse<bool>> DeleteAsync(Guid id, Guid currentUserId, bool isAdmin)
    {
        var connection = await _repo.GetByIdAsync(id);
        if (connection == null)
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("veteran_connection"));

        if (!isAdmin &&
            !await IsOwnVeteranAsync(currentUserId, connection.VeteranId1) &&
            !await IsOwnVeteranAsync(currentUserId, connection.VeteranId2))
            return ApiResponse<bool>.Fail(ApiErrors.Forbidden());

        await _repo.DeleteAsync(id);
        return ApiResponse<bool>.Ok(true, ApiMessages.Deleted());
    }

    private async Task<Veteran?> GetOwnVeteranAsync(Guid userId) =>
        await _context.Veterans.FirstOrDefaultAsync(v => v.UserId == userId && v.DeletedAt == null);

    private async Task<bool> IsOwnVeteranAsync(Guid userId, Guid veteranId) =>
        await _context.Veterans.AnyAsync(v => v.Id == veteranId && v.UserId == userId && v.DeletedAt == null);

    private async Task NotifyVeteranUserAsync(Guid veteranId, string type, string title, string content)
    {
        var userId = await _context.Veterans
            .Where(v => v.Id == veteranId && v.UserId != null)
            .Select(v => v.UserId)
            .FirstOrDefaultAsync();

        if (userId.HasValue)
            await _notificationService.CreateAsync(userId.Value, type, title, content);
    }

    private static VeteranConnectionDto ToDto(VeteranConnection c) => new()
    {
        Id = c.Id,
        VeteranId1 = c.VeteranId1,
        Veteran1Name = c.Veteran1?.FullName ?? string.Empty,
        Veteran1AvatarUrl = c.Veteran1?.User?.AvatarUrl,
        VeteranId2 = c.VeteranId2,
        Veteran2Name = c.Veteran2?.FullName ?? string.Empty,
        Veteran2AvatarUrl = c.Veteran2?.User?.AvatarUrl,
        ConnectionType = c.ConnectionType,
        Status = c.Status,
        CreatedAt = c.CreatedAt
    };
}
