namespace CCB_API.DTOs.VeteranMemories;

public class CreateVeteranMemoryPhotoRequest
{
    public Guid AlbumId { get; set; }
    public Guid MediaFileId { get; set; }
    public string? Reflection { get; set; }
    public int SortOrder { get; set; }
}
