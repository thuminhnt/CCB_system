namespace CCB_API.Helpers;

public static class NationalIdHelper
{
    public static string Normalize(string input)
    {
        if (string.IsNullOrWhiteSpace(input))
            return string.Empty;

        return new string(input.Where(char.IsDigit).ToArray());
    }

    public static bool IsValidFormat(string normalized) =>
        normalized.Length is 9 or 12;

    public static bool LooksLikeEmail(string input) =>
        input.Contains('@') && EmailValidationHelper.IsValid(input.Trim());
}
