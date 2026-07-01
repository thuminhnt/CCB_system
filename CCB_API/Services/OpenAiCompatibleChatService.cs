using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using CCB_API.Options;
using CCB_API.Services.Interfaces;
using Microsoft.Extensions.Options;

namespace CCB_API.Services;

public class OpenAiCompatibleChatService : ILlmChatService
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
    };

    private readonly HttpClient _httpClient;
    private readonly AssistantOptions _options;
    private readonly ILogger<OpenAiCompatibleChatService> _logger;

    public OpenAiCompatibleChatService(
        HttpClient httpClient,
        IOptions<AssistantOptions> options,
        ILogger<OpenAiCompatibleChatService> logger)
    {
        _httpClient = httpClient;
        _options = options.Value;
        _logger = logger;
    }

    public async Task<string?> CompleteAsync(
        string systemPrompt,
        IReadOnlyList<LlmChatTurn> history,
        string userMessage,
        CancellationToken cancellationToken = default)
    {
        if (!_options.IsConfigured)
            return null;

        var messages = new List<object> { new { role = "system", content = systemPrompt } };

        foreach (var turn in history)
        {
            if (string.IsNullOrWhiteSpace(turn.Content)) continue;
            var role = turn.Role is "assistant" or "user" ? turn.Role : "user";
            messages.Add(new { role, content = turn.Content.Trim() });
        }

        messages.Add(new { role = "user", content = userMessage.Trim() });

        var payload = new
        {
            model = _options.Model,
            messages,
            temperature = _options.Temperature,
            max_tokens = _options.MaxTokens
        };

        using var request = new HttpRequestMessage(HttpMethod.Post, "chat/completions");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _options.ApiKey);
        request.Content = new StringContent(
            JsonSerializer.Serialize(payload, JsonOptions),
            Encoding.UTF8,
            "application/json");

        try
        {
            using var response = await _httpClient.SendAsync(request, cancellationToken);
            var body = await response.Content.ReadAsStringAsync(cancellationToken);

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning(
                    "LLM request failed ({StatusCode}): {Body}",
                    (int)response.StatusCode,
                    Truncate(body, 500));
                return null;
            }

            var parsed = JsonSerializer.Deserialize<ChatCompletionResponse>(body, JsonOptions);
            var content = parsed?.Choices?.FirstOrDefault()?.Message?.Content?.Trim();
            return string.IsNullOrWhiteSpace(content) ? null : content;
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException)
        {
            _logger.LogWarning(ex, "LLM request error");
            return null;
        }
    }

    public async Task<string?> CompleteWithImageAsync(
        string systemPrompt,
        string userMessage,
        byte[] imageBytes,
        string mimeType,
        CancellationToken cancellationToken = default)
    {
        if (!_options.IsConfigured)
            return null;

        var base64 = Convert.ToBase64String(imageBytes);
        var dataUrl = $"data:{mimeType};base64,{base64}";

        var messages = new List<object>
        {
            new { role = "system", content = systemPrompt },
            new
            {
                role = "user",
                content = new object[]
                {
                    new { type = "text", text = userMessage.Trim() },
                    new { type = "image_url", image_url = new { url = dataUrl } }
                }
            }
        };

        var payload = new
        {
            model = _options.Model,
            messages,
            temperature = _options.Temperature,
            max_tokens = _options.MaxTokens
        };

        using var request = new HttpRequestMessage(HttpMethod.Post, "chat/completions");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _options.ApiKey);
        request.Content = new StringContent(
            JsonSerializer.Serialize(payload, JsonOptions),
            Encoding.UTF8,
            "application/json");

        try
        {
            using var response = await _httpClient.SendAsync(request, cancellationToken);
            var body = await response.Content.ReadAsStringAsync(cancellationToken);

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning(
                    "LLM vision request failed ({StatusCode}): {Body}",
                    (int)response.StatusCode,
                    Truncate(body, 500));
                return null;
            }

            var parsed = JsonSerializer.Deserialize<ChatCompletionResponse>(body, JsonOptions);
            var content = parsed?.Choices?.FirstOrDefault()?.Message?.Content?.Trim();
            return string.IsNullOrWhiteSpace(content) ? null : content;
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException)
        {
            _logger.LogWarning(ex, "LLM vision request error");
            return null;
        }
    }

    private static string Truncate(string value, int max) =>
        value.Length <= max ? value : value[..max] + "...";

    private sealed class ChatCompletionResponse
    {
        public List<ChatChoice>? Choices { get; set; }
    }

    private sealed class ChatChoice
    {
        public ChatMessage? Message { get; set; }
    }

    private sealed class ChatMessage
    {
        public string? Content { get; set; }
    }
}
