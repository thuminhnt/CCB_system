namespace CCB_API.Helpers;

/// <summary>
/// Case-insensitive text search for PostgreSQL (EF.Functions.ILike).
/// </summary>
public static class SearchQueryHelper
{
    public static bool HasTerm(string? search) => !string.IsNullOrWhiteSpace(search);

    public static string NormalizeTerm(string search) => search.Trim();

    /// <summary>ILike pattern with leading/trailing wildcards.</summary>
    public static string ToContainsPattern(string term) => $"%{EscapeILike(term)}%";

    public static string EscapeILike(string value) =>
        value
            .Replace(@"\", @"\\", StringComparison.Ordinal)
            .Replace("%", @"\%", StringComparison.Ordinal)
            .Replace("_", @"\_", StringComparison.Ordinal);

    public static bool MatchesIgnoreCase(string? field, string term) =>
        !string.IsNullOrEmpty(field)
        && field.Contains(term, StringComparison.OrdinalIgnoreCase);
}
