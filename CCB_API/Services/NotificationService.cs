using CCB_API.DTOs.Common;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Services;

public class NotificationService : INotificationService
{
    private readonly Data.AppDbContext _context;

    public NotificationService(Data.AppDbContext context)
    {
        _context = context;
    }

    public async Task CreateAsync(Guid userId, string type, string title, string? content)
    {
        var notification = new Notification
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Type = type,
            Title = title,
            Content = content,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();
    }

    public async Task<ApiResponse<bool>> SendAsync(SendNotificationRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            return ApiResponse<bool>.Fail(ApiErrors.RequiredField("title"));

        var userExists = await _context.Users.AnyAsync(u => u.Id == request.UserId);
        if (!userExists)
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("user"));

        await CreateAsync(request.UserId, request.Type, request.Title, request.Content);
        return ApiResponse<bool>.Ok(true, ApiMessages.NotificationSent());
    }

    public async Task<ApiResponse<List<NotificationDto>>> GetByUserAsync(Guid userId)
    {
        var notifications = await _context.Notifications
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAt)
            .Take(50)
            .Select(n => new NotificationDto
            {
                Id = n.Id,
                Type = n.Type,
                Title = n.Title,
                Content = n.Content,
                IsRead = n.IsRead,
                CreatedAt = n.CreatedAt
            })
            .ToListAsync();

        return ApiResponse<List<NotificationDto>>.Ok(notifications);
    }

    public async Task<ApiResponse<bool>> MarkAsReadAsync(Guid id, Guid currentUserId)
    {
        var notification = await _context.Notifications.FindAsync(id);
        if (notification == null) return ApiResponse<bool>.Fail(ApiErrors.NotFound("notification"));

        // A user may only mark their own notifications as read.
        if (notification.UserId != currentUserId)
            return ApiResponse<bool>.Fail(ApiErrors.Forbidden());

        notification.IsRead = true;
        await _context.SaveChangesAsync();
        return ApiResponse<bool>.Ok(true, ApiMessages.StatusUpdated());
    }
}
