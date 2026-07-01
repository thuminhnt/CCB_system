namespace CCB_API.Services.Interfaces;

public record LlmChatTurn(string Role, string Content);

public interface ILlmChatService
{
    Task<string?> CompleteAsync(
        string systemPrompt,
        IReadOnlyList<LlmChatTurn> history,
        string userMessage,
        CancellationToken cancellationToken = default);

    Task<string?> CompleteWithImageAsync(
        string systemPrompt,
        string userMessage,
        byte[] imageBytes,
        string mimeType,
        CancellationToken cancellationToken = default);
}
