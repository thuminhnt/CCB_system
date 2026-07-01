using System.Text.Json;
using System.Text.Json.Serialization;
using CCB_API.DTOs.VeteranVerification;
using CCB_API.Helpers;
using CCB_API.Options;
using CCB_API.Services.Interfaces;
using Microsoft.Extensions.Options;

namespace CCB_API.Services;

public class GeminiIdCardExtractor : IIdCardExtractor
{
    private const string SystemPrompt =
        """
        You read Vietnamese Citizen Identity Card (CCCD) front-side images.
        Return ONLY valid JSON (no markdown, no explanation) with this shape:
        {"fullName":"...","dateOfBirth":"dd/mm/yyyy","birthYear":1990,"hometown":"...","nationalId":"...","gender":"...","nationality":"..."}
        Use null for fields you cannot read. nationalId must be digits only (9 or 12). birthYear must be a 4-digit integer.
        """;

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    private readonly ILlmChatService _llmChatService;
    private readonly AssistantOptions _options;
    private readonly ILogger<GeminiIdCardExtractor> _logger;

    public GeminiIdCardExtractor(
        ILlmChatService llmChatService,
        IOptions<AssistantOptions> options,
        ILogger<GeminiIdCardExtractor> logger)
    {
        _llmChatService = llmChatService;
        _options = options.Value;
        _logger = logger;
    }

    public async Task<IdCardExtractResultDto?> ExtractAsync(
        byte[] imageBytes,
        string mimeType,
        CancellationToken cancellationToken = default)
    {
        if (!_options.IsConfigured)
            return null;

        var raw = await _llmChatService.CompleteWithImageAsync(
            SystemPrompt,
            "Extract all visible text fields from this Vietnamese CCCD front image.",
            imageBytes,
            mimeType,
            cancellationToken);

        if (string.IsNullOrWhiteSpace(raw))
            return null;

        try
        {
            var json = ExtractJsonPayload(raw);
            var parsed = JsonSerializer.Deserialize<GeminiIdCardPayload>(json, JsonOptions);
            if (parsed == null)
                return null;

            var nationalId = NationalIdHelper.Normalize(parsed.NationalId ?? string.Empty);
            if (!string.IsNullOrEmpty(nationalId) && !NationalIdHelper.IsValidFormat(nationalId))
                nationalId = string.Empty;

            var birthYear = parsed.BirthYear;
            if (!birthYear.HasValue && !string.IsNullOrWhiteSpace(parsed.DateOfBirth))
                birthYear = TryParseBirthYear(parsed.DateOfBirth);

            var result = new IdCardExtractResultDto
            {
                FullName = string.IsNullOrWhiteSpace(parsed.FullName) ? null : parsed.FullName.Trim(),
                BirthYear = birthYear,
                Hometown = string.IsNullOrWhiteSpace(parsed.Hometown) ? null : parsed.Hometown.Trim(),
                NationalId = string.IsNullOrEmpty(nationalId) ? null : nationalId,
                Gender = string.IsNullOrWhiteSpace(parsed.Gender) ? null : parsed.Gender.Trim(),
                Nationality = string.IsNullOrWhiteSpace(parsed.Nationality) ? null : parsed.Nationality.Trim(),
                Confidence = ComputeConfidence(parsed.FullName, birthYear, parsed.Hometown, nationalId)
            };

            return result;
        }
        catch (JsonException ex)
        {
            _logger.LogWarning(ex, "Failed to parse Gemini ID card JSON");
            return null;
        }
    }

    private static string ComputeConfidence(string? fullName, int? birthYear, string? hometown, string nationalId)
    {
        var score = 0;
        if (!string.IsNullOrWhiteSpace(fullName)) score++;
        if (birthYear is > 1900 and < 2100) score++;
        if (!string.IsNullOrWhiteSpace(hometown)) score++;
        if (!string.IsNullOrEmpty(nationalId)) score++;
        return score >= 3 ? "high" : "low";
    }

    private static int? TryParseBirthYear(string dateOfBirth)
    {
        var parts = dateOfBirth.Split(['/', '-', '.'], StringSplitOptions.RemoveEmptyEntries);
        foreach (var part in parts)
        {
            if (part.Length == 4 && int.TryParse(part, out var year) && year is > 1900 and < 2100)
                return year;
        }

        return null;
    }

    private static string ExtractJsonPayload(string raw)
    {
        var trimmed = raw.Trim();
        if (trimmed.StartsWith("```", StringComparison.Ordinal))
        {
            var start = trimmed.IndexOf('{');
            var end = trimmed.LastIndexOf('}');
            if (start >= 0 && end > start)
                return trimmed[start..(end + 1)];
        }

        var jsonStart = trimmed.IndexOf('{');
        var jsonEnd = trimmed.LastIndexOf('}');
        if (jsonStart >= 0 && jsonEnd > jsonStart)
            return trimmed[jsonStart..(jsonEnd + 1)];

        return trimmed;
    }

    private sealed class GeminiIdCardPayload
    {
        public string? FullName { get; set; }
        public string? DateOfBirth { get; set; }
        public int? BirthYear { get; set; }
        public string? Hometown { get; set; }
        public string? NationalId { get; set; }
        public string? Gender { get; set; }
        public string? Nationality { get; set; }

        [JsonExtensionData]
        public Dictionary<string, JsonElement>? ExtensionData { get; set; }
    }
}
