namespace CCB_API.Models;

public class MediaFile
{
    public Guid Id { get; set; }
    public Guid UploadedBy { get; set; }
    public string FileUrl { get; set; } = string.Empty;
    public string FileType { get; set; } = string.Empty; // image|video|document
    public string OriginalName { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public string? EntityType { get; set; }
    public Guid? EntityId { get; set; }
    public DateTime CreatedAt { get; set; }

    // Navigation
    public Guid UploaderId { get; set; }
    public User Uploader { get; set; } = null!;
}
