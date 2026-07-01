namespace CCB_API.Models;

public class Veteran
{
    public Guid Id { get; set; }
    public Guid? UserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public int? BirthYear { get; set; }
    public int? DeathYear { get; set; }
    public string? Hometown { get; set; }
    public string? Achievements { get; set; }
    public string Status { get; set; } = "active"; // active|deceased|unknown
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public DateTime? DeletedAt { get; set; } // soft delete

    // Navigation
    public User? User { get; set; }
    public ICollection<ServiceHistory> ServiceHistories { get; set; } = [];
    public ICollection<VeteranConnection> ConnectionsAsVeteran1 { get; set; } = [];
    public ICollection<VeteranConnection> ConnectionsAsVeteran2 { get; set; } = [];
    public ICollection<EventRegistration> EventRegistrations { get; set; } = [];
    public ICollection<HistoricalFigure> HistoricalFigures { get; set; } = [];
    public ICollection<VeteranMemoryAlbum> MemoryAlbums { get; set; } = [];
}
