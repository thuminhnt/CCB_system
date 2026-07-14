namespace CCB_API.Services.Interfaces;

public interface IMetaPageService
{
    /// <summary>
    /// Returns crawler HTML for a public detail page, or null when not found / not published.
    /// </summary>
    Task<string?> BuildAsync(string kind, string slug, string apiPublicBaseUrl);
}
