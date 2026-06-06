using CCB_API.DTOs.Common;

namespace CCB_API.Services.Interfaces;

public interface INotificationService
{
    Task CreateAsync(Guid userId, string type, string title, string? content);
    Task<ApiResponse<bool>> SendAsync(SendNotificationRequest request);
    Task<ApiResponse<List<NotificationDto>>> GetByUserAsync(Guid userId);
    Task<ApiResponse<bool>> MarkAsReadAsync(Guid id, Guid currentUserId);
}

public class SendNotificationRequest
{
    public Guid UserId { get; set; }
    public string Type { get; set; } = "general";
    public string Title { get; set; } = string.Empty;
    public string? Content { get; set; }
}

public class NotificationDto
{
    public Guid Id { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Content { get; set; }
    public bool IsRead { get; set; }
    public DateTime CreatedAt { get; set; }
}
