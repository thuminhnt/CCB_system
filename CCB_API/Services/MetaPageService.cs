using CCB_API.Helpers;
using CCB_API.Services.Interfaces;

namespace CCB_API.Services;

public class MetaPageService : IMetaPageService
{
    private readonly IHistoricalEventService _historicalEvents;
    private readonly IArticleService _articles;
    private readonly ICommunityAppealService _appeals;
    private readonly IMediaService _media;
    private readonly IConfiguration _config;

    public MetaPageService(
        IHistoricalEventService historicalEvents,
        IArticleService articles,
        ICommunityAppealService appeals,
        IMediaService media,
        IConfiguration config)
    {
        _historicalEvents = historicalEvents;
        _articles = articles;
        _appeals = appeals;
        _media = media;
        _config = config;
    }

    public async Task<string?> BuildAsync(string kind, string slug, string apiPublicBaseUrl)
    {
        var frontendBase = (_config["App:FrontendBaseUrl"] ?? "http://localhost:5173").TrimEnd('/');
        var siteName = _config["App:SiteName"] ?? "CCB";

        return kind.ToLowerInvariant() switch
        {
            "history" => await BuildHistoryAsync(slug, frontendBase, apiPublicBaseUrl, siteName),
            "news" => await BuildNewsAsync(slug, frontendBase, apiPublicBaseUrl, siteName),
            "community" => await BuildCommunityAsync(slug, frontendBase, apiPublicBaseUrl, siteName),
            _ => null
        };
    }

    private async Task<string?> BuildHistoryAsync(
        string slug,
        string frontendBase,
        string apiPublicBase,
        string siteName)
    {
        var result = await _historicalEvents.GetBySlugAsync(slug);
        if (!result.Success || result.Data is null || result.Data.Status != "published")
            return null;

        var ev = result.Data;
        var image = await ResolveImageAsync("historical_event", ev.Id, ev.ImageUrl, apiPublicBase);
        var description = ev.Overview ?? ev.HistoricalContext ?? string.Empty;
        return OgMetaHtmlBuilder.Build(
            ev.Title,
            description,
            $"{frontendBase}/history/{ev.Slug}",
            image,
            siteName);
    }

    private async Task<string?> BuildNewsAsync(
        string slug,
        string frontendBase,
        string apiPublicBase,
        string siteName)
    {
        var result = await _articles.GetBySlugAsync(slug);
        if (!result.Success || result.Data is null || result.Data.Status != "published")
            return null;

        var article = result.Data;
        var image = await ResolveImageAsync("article", article.Id, article.ImageUrl, apiPublicBase);
        var description = article.Excerpt ?? article.Content ?? string.Empty;
        return OgMetaHtmlBuilder.Build(
            article.Title,
            description,
            $"{frontendBase}/news/{article.Slug}",
            image,
            siteName);
    }

    private async Task<string?> BuildCommunityAsync(
        string slug,
        string frontendBase,
        string apiPublicBase,
        string siteName)
    {
        var result = await _appeals.GetBySlugAsync(slug);
        if (!result.Success || result.Data is null || result.Data.Status != "published")
            return null;

        var appeal = result.Data;
        var image = await ResolveImageAsync("community_appeal", appeal.Id, appeal.ImageUrl, apiPublicBase);
        var description = appeal.Excerpt ?? appeal.Content ?? string.Empty;
        return OgMetaHtmlBuilder.Build(
            appeal.Title,
            description,
            $"{frontendBase}/community/{appeal.Slug}",
            image,
            siteName);
    }

    private async Task<string?> ResolveImageAsync(
        string entityType,
        Guid entityId,
        string? fallbackUrl,
        string apiPublicBase)
    {
        if (!string.IsNullOrWhiteSpace(fallbackUrl))
            return OgMetaHtmlBuilder.AbsoluteUrl(fallbackUrl, apiPublicBase);

        var media = await _media.GetByEntityAsync(entityType, entityId);
        if (!media.Success || media.Data is null || media.Data.Count == 0)
            return null;

        var image = media.Data.FirstOrDefault(m =>
            m.FileType.Contains("image", StringComparison.OrdinalIgnoreCase));
        if (image is null || string.IsNullOrWhiteSpace(image.FileUrl))
            return null;

        return OgMetaHtmlBuilder.AbsoluteUrl(image.FileUrl, apiPublicBase);
    }
}
