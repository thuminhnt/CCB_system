namespace CCB_API.DTOs.Media;

public class MediaFileDto
{
    public Guid Id { get; set; }
    public Guid UploadedBy { get; set; }
    public string UploaderName { get; set; } = string.Empty;
    public string FileUrl { get; set; } = string.Empty;
    public string FileType { get; set; } = string.Empty;
    public string OriginalName { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public string? EntityType { get; set; }
    public Guid? EntityId { get; set; }
    public DateTime CreatedAt { get; set; }
}
