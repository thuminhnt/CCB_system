namespace CCB_API.DTOs.VeteranMemories;

public class VeteranMemoryPhotoDto
{
    public Guid Id { get; set; }
    public Guid AlbumId { get; set; }
    public Guid MediaFileId { get; set; }
    public string FileUrl { get; set; } = string.Empty;
    public string? Reflection { get; set; }
    public int SortOrder { get; set; }
}
