namespace CCB_API.DTOs.Assistant;

public class AssistantChatRequestDto
{
    public string Message { get; set; } = string.Empty;
    public string? Locale { get; set; }
    public string? PagePath { get; set; }
    public List<AssistantChatTurnDto> History { get; set; } = [];
}

public class AssistantChatTurnDto
{
    public string Role { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
}

public class AssistantChatResponseDto
{
    /// <summary>Direct AI text when available; otherwise use MessageKey + Params for i18n.</summary>
    public string? Message { get; set; }
    public string MessageKey { get; set; } = string.Empty;
    public Dictionary<string, string>? Params { get; set; }
    public List<AssistantLinkDto> Links { get; set; } = [];
    public List<string> Suggestions { get; set; } = [];
    public bool AiPowered { get; set; }
}

public class AssistantLinkDto
{
    public string Type { get; set; } = string.Empty;
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Slug { get; set; }
}
