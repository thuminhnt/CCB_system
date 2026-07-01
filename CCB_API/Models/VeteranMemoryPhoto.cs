namespace CCB_API.Models;

public class VeteranMemoryPhoto
{
    public Guid Id { get; set; }
    public Guid AlbumId { get; set; }
    public Guid MediaFileId { get; set; }
    public string? Reflection { get; set; }
    public int SortOrder { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    public VeteranMemoryAlbum Album { get; set; } = null!;
    public MediaFile MediaFile { get; set; } = null!;
}
