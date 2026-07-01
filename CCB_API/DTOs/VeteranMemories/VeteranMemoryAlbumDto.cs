namespace CCB_API.DTOs.VeteranMemories;

public class VeteranMemoryAlbumDto
{
    public Guid Id { get; set; }
    public Guid VeteranId { get; set; }
    public string Title { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public string? CoverUrl { get; set; }
    public int PhotoCount { get; set; }
    public List<VeteranMemoryPhotoDto> Photos { get; set; } = [];
}
