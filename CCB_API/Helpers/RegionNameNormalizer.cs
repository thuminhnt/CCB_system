using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace CCB_API.Helpers;

public static class RegionNameNormalizer
{
    public static string Normalize(string name)
    {
        if (string.IsNullOrWhiteSpace(name)) return string.Empty;

        var normalized = name.Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder(normalized.Length);
        foreach (var ch in normalized)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(ch) != UnicodeCategory.NonSpacingMark)
                sb.Append(ch);
        }

        var stripped = sb.ToString()
            .Replace('đ', 'd').Replace('Đ', 'd')
            .Replace('–', ' ').Replace('—', ' ').Replace('-', ' ')
            .ToLowerInvariant();

        stripped = Regex.Replace(stripped, @"[^a-z0-9\s]", " ");
        stripped = Regex.Replace(stripped, @"\s+", " ").Trim();
        return stripped;
    }

    /// <summary>
    /// Maps free-text hometown to a province region id (exact name, last comma segment, or longest suffix).
    /// </summary>
    public static bool TryResolveProvinceId(
        string hometown,
        IReadOnlyDictionary<string, Guid> provinceByNormalizedName,
        out Guid regionId)
    {
        regionId = Guid.Empty;
        if (string.IsNullOrWhiteSpace(hometown) || provinceByNormalizedName.Count == 0)
            return false;

        var normalized = Normalize(hometown);
        if (provinceByNormalizedName.TryGetValue(normalized, out regionId))
            return true;

        var segments = hometown.Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
        if (segments.Length > 1)
        {
            var lastSegment = Normalize(segments[^1]);
            if (provinceByNormalizedName.TryGetValue(lastSegment, out regionId))
                return true;
        }

        foreach (var entry in provinceByNormalizedName.OrderByDescending(p => p.Key.Length))
        {
            if (normalized == entry.Key || normalized.EndsWith(' ' + entry.Key, StringComparison.Ordinal))
            {
                regionId = entry.Value;
                return true;
            }
        }

        return false;
    }
}
