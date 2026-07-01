namespace CCB_API.DTOs.VeteranMemories;

public class CreateVeteranMemoryAlbumRequest
{
    public Guid VeteranId { get; set; }
    public string Title { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}
