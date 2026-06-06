namespace CCB_API.DTOs.VeteranConnections;

public class VeteranConnectionDto
{
    public Guid Id { get; set; }
    public Guid VeteranId1 { get; set; }
    public string Veteran1Name { get; set; } = string.Empty;
    public Guid VeteranId2 { get; set; }
    public string Veteran2Name { get; set; } = string.Empty;
    public string ConnectionType { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
