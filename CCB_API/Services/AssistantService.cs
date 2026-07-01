using CCB_API.DTOs.Assistant;
using CCB_API.DTOs.Common;
using CCB_API.DTOs.Search;
using CCB_API.Options;
using CCB_API.Services.Interfaces;
using Microsoft.Extensions.Options;

namespace CCB_API.Services;

public class AssistantService : IAssistantService
{
    private readonly ISearchService _searchService;
    private readonly ILlmChatService _llmChatService;
    private readonly AssistantOptions _options;
    private readonly ILogger<AssistantService> _logger;

    public AssistantService(
        ISearchService searchService,
        ILlmChatService llmChatService,
        IOptions<AssistantOptions> options,
        ILogger<AssistantService> logger)
    {
        _searchService = searchService;
        _llmChatService = llmChatService;
        _options = options.Value;
        _logger = logger;
    }

    public async Task<ApiResponse<AssistantChatResponseDto>> ChatAsync(AssistantChatRequestDto request)
    {
        var term = request.Message.Trim();
        if (string.IsNullOrWhiteSpace(term))
        {
            return ApiResponse<AssistantChatResponseDto>.Ok(new AssistantChatResponseDto
            {
                MessageKey = "assistant.empty",
                Suggestions = DefaultSuggestions()
            });
        }

        var searchResponse = await _searchService.SearchAsync(term, _options.SearchContextLimit);
        var searchData = searchResponse.Data ?? new GlobalSearchResultDto();
        var links = CollectSearchLinks(searchData);

        if (_options.Enabled && !_options.IsConfigured)
        {
            return ApiResponse<AssistantChatResponseDto>.Ok(new AssistantChatResponseDto
            {
                MessageKey = "assistant.ai_not_configured",
                Suggestions = DefaultSuggestions()
            });
        }

        if (_options.IsConfigured)
        {
            var aiResponse = await TryAiResponseAsync(request, term, searchData, links);
            if (aiResponse != null)
                return ApiResponse<AssistantChatResponseDto>.Ok(aiResponse);

            return ApiResponse<AssistantChatResponseDto>.Ok(new AssistantChatResponseDto
            {
                MessageKey = "assistant.ai_failed",
                Links =
                [
                    new AssistantLinkDto
                    {
                        Type = "route",
                        Id = "search",
                        Title = "assistant.links.search",
                        Slug = $"/search?q={Uri.EscapeDataString(term)}"
                    }
                ],
                Suggestions = DefaultSuggestions()
            });
        }

        return ApiResponse<AssistantChatResponseDto>.Ok(
            BuildFallbackResponse(term, links));
    }

    private async Task<AssistantChatResponseDto?> TryAiResponseAsync(
        AssistantChatRequestDto request,
        string term,
        GlobalSearchResultDto searchData,
        List<AssistantLinkDto> links)
    {
        var locale = string.IsNullOrWhiteSpace(request.Locale) ? "vi" : request.Locale.Trim();
        var context = AssistantContextBuilder.BuildSearchContext(searchData);
        var systemPrompt = AssistantContextBuilder.BuildSystemPrompt(locale, context, request.PagePath);
        var history = BuildLlmHistory(request.History, _options.MaxHistoryTurns);

        var aiText = await _llmChatService.CompleteAsync(systemPrompt, history, term);
        if (string.IsNullOrWhiteSpace(aiText))
        {
            _logger.LogInformation("AI assistant unavailable, using rule-based fallback.");
            return null;
        }

        var responseLinks = links.Count > 0
            ? links
            :
            [
                new AssistantLinkDto
                {
                    Type = "route",
                    Id = "search",
                    Title = "assistant.links.search",
                    Slug = $"/search?q={Uri.EscapeDataString(term)}"
                }
            ];

        return new AssistantChatResponseDto
        {
            Message = aiText,
            Links = responseLinks,
            Suggestions = DefaultSuggestions(),
            AiPowered = true
        };
    }

    private static List<LlmChatTurn> BuildLlmHistory(List<AssistantChatTurnDto> history, int maxTurns)
    {
        return history
            .Where(turn => !string.IsNullOrWhiteSpace(turn.Content))
            .TakeLast(Math.Clamp(maxTurns, 2, 20))
            .Select(turn => new LlmChatTurn(
                turn.Role.Equals("assistant", StringComparison.OrdinalIgnoreCase) ? "assistant" : "user",
                turn.Content.Trim()))
            .ToList();
    }

    private static AssistantChatResponseDto BuildFallbackResponse(
        string term,
        List<AssistantLinkDto> links)
    {
        var faq = MatchFaqIntent(term);
        if (faq != null)
            return faq;

        if (links.Count == 0)
        {
            return new AssistantChatResponseDto
            {
                MessageKey = "assistant.no_results",
                Params = new Dictionary<string, string> { ["q"] = term },
                Links =
                [
                    new AssistantLinkDto
                    {
                        Type = "route",
                        Id = "search",
                        Title = "assistant.links.search",
                        Slug = $"/search?q={Uri.EscapeDataString(term)}"
                    }
                ],
                Suggestions = DefaultSuggestions()
            };
        }

        return new AssistantChatResponseDto
        {
            MessageKey = "assistant.search_results",
            Params = new Dictionary<string, string> { ["q"] = term, ["count"] = links.Count.ToString() },
            Links = links,
            Suggestions = DefaultSuggestions()
        };
    }

    private static AssistantChatResponseDto? MatchFaqIntent(string message)
    {
        var normalized = message.ToLowerInvariant();

        if (ContainsAny(normalized, "xin chào", "chào", "hello", "hi", "hey"))
            return Faq("assistant.faq.greeting", DefaultSuggestions());

        if (ContainsAny(normalized, "đăng nhập", "đăng ký", "tài khoản", "login", "register", "account", "password", "mật khẩu"))
            return Faq("assistant.faq.auth", ["assistant.suggestions.history", "assistant.suggestions.veterans"],
                RouteLink("login", "assistant.links.login", "/login"));

        if (ContainsAny(normalized, "lịch sử", "dòng thời gian", "timeline", "history", "sự kiện lịch sử"))
            return Faq("assistant.faq.history", ["assistant.suggestions.library", "assistant.suggestions.search"],
                RouteLink("history", "assistant.links.history", "/history"));

        if (ContainsAny(normalized, "thư viện", "tư liệu", "library", "digital library", "hình ảnh", "ảnh"))
            return Faq("assistant.faq.library", ["assistant.suggestions.history", "assistant.suggestions.news"],
                RouteLink("library", "assistant.links.library", "/library"));

        if (ContainsAny(normalized, "tìm kiếm", "tra cứu toàn", "search"))
            return Faq("assistant.faq.search", DefaultSuggestions(),
                RouteLink("search", "assistant.links.search", "/search"));

        if (ContainsAny(normalized, "cựu chiến binh", "ccb", "tra cứu", "veteran", "hồ sơ ccb", "đồng đội"))
            return Faq("assistant.faq.veterans", ["assistant.suggestions.events", "assistant.suggestions.map"],
                RouteLink("veterans", "assistant.links.veterans", "/veterans"),
                RouteLink("map", "assistant.links.map", "/veterans?view=map"));

        if (ContainsAny(normalized, "sự kiện", "đăng ký sự kiện", "event", "hoạt động", "gặp mặt"))
            return Faq("assistant.faq.events", ["assistant.suggestions.news", "assistant.suggestions.veterans"],
                RouteLink("events", "assistant.links.events", "/events"));

        if (ContainsAny(normalized, "tin tức", "bài viết", "news", "article", "thông báo"))
            return Faq("assistant.faq.news", ["assistant.suggestions.posts", "assistant.suggestions.events"],
                RouteLink("news", "assistant.links.news", "/news"),
                RouteLink("posts", "assistant.links.posts", "/posts"));

        if (ContainsAny(normalized, "cộng đồng", "bài đăng", "post", "community", "chia sẻ"))
            return Faq("assistant.faq.posts", ["assistant.suggestions.news", "assistant.suggestions.connections"],
                RouteLink("posts", "assistant.links.posts", "/posts"));

        if (ContainsAny(normalized, "kết nối", "đồng đội", "connection", "bạn bè"))
            return Faq("assistant.faq.connections", ["assistant.suggestions.veterans", "assistant.suggestions.events"],
                RouteLink("connections", "assistant.links.connections", "/user/connections"));

        if (ContainsAny(normalized, "hệ thống", "ccb là gì", "cổng", "portal", "trợ giúp", "help", "hướng dẫn"))
            return Faq("assistant.faq.about", DefaultSuggestions(),
                RouteLink("home", "assistant.links.home", "/"));

        return null;
    }

    private static bool ContainsAny(string text, params string[] needles) =>
        needles.Any(n => text.Contains(n, StringComparison.Ordinal));

    private static AssistantChatResponseDto Faq(
        string messageKey,
        List<string> suggestions,
        params AssistantLinkDto[] links) =>
        new()
        {
            MessageKey = messageKey,
            Links = links.ToList(),
            Suggestions = suggestions
        };

    private static AssistantLinkDto RouteLink(string id, string titleKey, string path) =>
        new() { Type = "route", Id = id, Title = titleKey, Slug = path };

    private static List<string> DefaultSuggestions() =>
    [
        "assistant.suggestions.history",
        "assistant.suggestions.veterans",
        "assistant.suggestions.events",
        "assistant.suggestions.search"
    ];

    private static List<AssistantLinkDto> CollectSearchLinks(GlobalSearchResultDto data)
    {
        var links = new List<AssistantLinkDto>();

        foreach (var item in data.HistoricalEvents)
            links.Add(ToLink(item));
        foreach (var item in data.Articles)
            links.Add(ToLink(item));
        foreach (var item in data.Veterans)
            links.Add(ToLink(item));
        foreach (var item in data.CommunityEvents)
            links.Add(ToLink(item));

        return links.Take(8).ToList();
    }

    private static AssistantLinkDto ToLink(SearchItemDto item) =>
        new()
        {
            Type = item.Type,
            Id = item.Id.ToString(),
            Title = item.Title,
            Slug = item.Slug
        };
}
