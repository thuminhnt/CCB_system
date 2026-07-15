using CCB_API.Helpers;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

/// <summary>
/// Crawler-facing Open Graph HTML for public share URLs.
/// Production (mode B): reverse proxy sends bot User-Agents for
/// /history|/news|/community/:slug here; humans still receive the SPA.
/// </summary>
[ApiController]
[Route("api/meta")]
[AllowAnonymous]
public class MetaController : ControllerBase
{
    private readonly IMetaPageService _metaPages;
    private readonly IConfiguration _config;

    public MetaController(IMetaPageService metaPages, IConfiguration config)
    {
        _metaPages = metaPages;
        _config = config;
    }

    [HttpGet("{kind}/{slug}")]
    [Produces("text/html")]
    public async Task<IActionResult> Get(string kind, string slug)
    {
        var normalizedKind = kind.Trim().ToLowerInvariant();
        if (normalizedKind is not ("history" or "news" or "community"))
            return NotFoundHtml();

        if (string.IsNullOrWhiteSpace(slug))
            return NotFoundHtml();

        var html = await _metaPages.BuildAsync(normalizedKind, slug.Trim(), ResolveApiPublicBase());
        if (html is null)
            return NotFoundHtml();

        Response.Headers.CacheControl = "public, max-age=300";
        return Content(html, "text/html; charset=utf-8");
    }

    private IActionResult NotFoundHtml()
    {
        var home = (_config["App:FrontendBaseUrl"] ?? "http://localhost:5173").TrimEnd('/');
        Response.StatusCode = StatusCodes.Status404NotFound;
        return Content(OgMetaHtmlBuilder.BuildNotFound(home), "text/html; charset=utf-8");
    }

    private string ResolveApiPublicBase()
    {
        var configured = _config["App:PublicApiBaseUrl"];
        if (!string.IsNullOrWhiteSpace(configured))
            return configured.TrimEnd('/');

        // Prefer proxy headers when behind nginx/IIS.
        var scheme = Request.Headers["X-Forwarded-Proto"].FirstOrDefault();
        if (string.IsNullOrWhiteSpace(scheme))
            scheme = Request.Scheme;

        var host = Request.Headers["X-Forwarded-Host"].FirstOrDefault();
        if (string.IsNullOrWhiteSpace(host))
            host = Request.Host.Value;

        return $"{scheme}://{host}".TrimEnd('/');
    }
}
