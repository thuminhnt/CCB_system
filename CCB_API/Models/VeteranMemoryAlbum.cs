namespace CCB_API.Models;

public class VeteranMemoryAlbum
{
    public Guid Id { get; set; }
    public Guid VeteranId { get; set; }
    public string Title { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    public Veteran Veteran { get; set; } = null!;
    public ICollection<VeteranMemoryPhoto> Photos { get; set; } = [];
}
