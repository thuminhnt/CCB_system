namespace CCB_API.Options;

public class AssistantOptions
{
    public const string SectionName = "Assistant";

    public bool Enabled { get; set; } = true;

    /// <summary>Google Gemini OpenAI-compatible endpoint.</summary>
    public string BaseUrl { get; set; } = "https://generativelanguage.googleapis.com/v1beta/openai";

    public string ApiKey { get; set; } = string.Empty;

    public string Model { get; set; } = "gemini-2.0-flash";

    public int MaxTokens { get; set; } = 800;

    public double Temperature { get; set; } = 0.35;

    public int SearchContextLimit { get; set; } = 8;

    public int MaxHistoryTurns { get; set; } = 6;

    public bool IsConfigured
    {
        get
        {
            if (!Enabled || string.IsNullOrWhiteSpace(ApiKey))
                return false;

            if (ApiKey.Contains("YOUR_", StringComparison.OrdinalIgnoreCase))
                return false;

            return ApiKey.Length >= 20;
        }
    }
}
