using System.Text.RegularExpressions;

namespace CCB_API.Helpers;

public static partial class EmailValidationHelper
{
    // Local part + domain with TLD (at least 2 letters) — rejects random strings like "abc@xyz".
    [GeneratedRegex(
        @"^[a-zA-Z0-9](?:[a-zA-Z0-9._%+-]{0,62}[a-zA-Z0-9])?@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$",
        RegexOptions.CultureInvariant | RegexOptions.Compiled)]
    private static partial Regex StrictEmailRegex();

    public static bool IsValid(string? email)
    {
        if (string.IsNullOrWhiteSpace(email))
            return false;

        var trimmed = email.Trim();
        if (trimmed.Length > 254)
            return false;

        return StrictEmailRegex().IsMatch(trimmed);
    }
}
