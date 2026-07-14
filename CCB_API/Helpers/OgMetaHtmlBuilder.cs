using System.Net;
using System.Text;
using System.Text.RegularExpressions;

namespace CCB_API.Helpers;

/// <summary>
/// Builds crawler-facing HTML with Open Graph / Twitter meta for public share URLs.
/// </summary>
public static class OgMetaHtmlBuilder
{
    private static readonly Regex HtmlTagRegex = new("<[^>]+>", RegexOptions.Compiled);

    public static string Build(
        string title,
        string description,
        string canonicalUrl,
        string? imageUrl,
        string siteName = "CCB")
    {
        var safeTitle = Escape(Truncate(title, 120));
        var safeDescription = Escape(Truncate(StripHtml(description), 200));
        var safeUrl = Escape(canonicalUrl);
        var safeSite = Escape(siteName);

        var sb = new StringBuilder(1024);
        sb.Append("<!DOCTYPE html><html lang=\"vi\"><head>");
        sb.Append("<meta charset=\"utf-8\" />");
        sb.Append("<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />");
        sb.Append("<title>").Append(safeTitle).Append("</title>");
        sb.Append("<meta name=\"description\" content=\"").Append(safeDescription).Append("\" />");
        sb.Append("<link rel=\"canonical\" href=\"").Append(safeUrl).Append("\" />");

        sb.Append("<meta property=\"og:site_name\" content=\"").Append(safeSite).Append("\" />");
        sb.Append("<meta property=\"og:type\" content=\"article\" />");
        sb.Append("<meta property=\"og:title\" content=\"").Append(safeTitle).Append("\" />");
        sb.Append("<meta property=\"og:description\" content=\"").Append(safeDescription).Append("\" />");
        sb.Append("<meta property=\"og:url\" content=\"").Append(safeUrl).Append("\" />");
        if (!string.IsNullOrWhiteSpace(imageUrl))
        {
            var safeImage = Escape(imageUrl);
            sb.Append("<meta property=\"og:image\" content=\"").Append(safeImage).Append("\" />");
            sb.Append("<meta name=\"twitter:card\" content=\"summary_large_image\" />");
            sb.Append("<meta name=\"twitter:image\" content=\"").Append(safeImage).Append("\" />");
        }
        else
        {
            sb.Append("<meta name=\"twitter:card\" content=\"summary\" />");
        }

        sb.Append("<meta name=\"twitter:title\" content=\"").Append(safeTitle).Append("\" />");
        sb.Append("<meta name=\"twitter:description\" content=\"").Append(safeDescription).Append("\" />");
        sb.Append("<meta http-equiv=\"refresh\" content=\"0;url=").Append(safeUrl).Append("\" />");
        sb.Append("</head><body>");
        sb.Append("<p><a href=\"").Append(safeUrl).Append("\">").Append(safeTitle).Append("</a></p>");
        sb.Append("</body></html>");
        return sb.ToString();
    }

    public static string BuildNotFound(string frontendHomeUrl)
    {
        var safeHome = Escape(frontendHomeUrl);
        return "<!DOCTYPE html><html lang=\"vi\"><head>"
             + "<meta charset=\"utf-8\" />"
             + "<title>Not found</title>"
             + "<meta name=\"robots\" content=\"noindex\" />"
             + "</head><body>"
             + "<p>Not found. <a href=\"" + safeHome + "\">Home</a></p>"
             + "</body></html>";
    }

    public static string AbsoluteUrl(string? url, string apiPublicBase)
    {
        if (string.IsNullOrWhiteSpace(url)) return string.Empty;
        var trimmed = url.Trim();
        if (trimmed.StartsWith("http://", StringComparison.OrdinalIgnoreCase)
            || trimmed.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
            return trimmed;

        var baseUrl = apiPublicBase.TrimEnd('/');
        if (trimmed.StartsWith('/'))
            return baseUrl + trimmed;
        return baseUrl + "/" + trimmed;
    }

    private static string StripHtml(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return string.Empty;
        return HtmlTagRegex.Replace(value, " ").Replace("&nbsp;", " ", StringComparison.OrdinalIgnoreCase);
    }

    private static string Truncate(string value, int max)
    {
        var normalized = Regex.Replace(value.Trim(), @"\s+", " ");
        if (normalized.Length <= max) return normalized;
        return normalized[..(max - 1)].TrimEnd() + "…";
    }

    private static string Escape(string value) => WebUtility.HtmlEncode(value);
}
