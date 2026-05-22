namespace CCB_API.DTOs.VeteranConnections;

public class CreateVeteranConnectionRequest
{
    public Guid VeteranId1 { get; set; }
    public Guid VeteranId2 { get; set; }
    public string ConnectionType { get; set; } = string.Empty;
}
