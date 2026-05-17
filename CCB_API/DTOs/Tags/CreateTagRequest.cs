namespace CCB_API.DTOs.Tags;

public class CreateTagRequest
{
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
}

public class UpdateTagRequest
{
    public string? Name { get; set; }
    public string? Type { get; set; }
}

public class AssignTagsRequest
{
    public List<Guid> TagIds { get; set; } = [];
}
