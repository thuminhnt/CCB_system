namespace CCB_API.Helpers;

public static class PasswordValidationRules
{
    public static bool HasMinLength(string? password) =>
        !string.IsNullOrEmpty(password) && password.Length > 6;

    public static bool HasUpperAndLowerCase(string? password) =>
        !string.IsNullOrEmpty(password) &&
        password.Any(char.IsUpper) &&
        password.Any(char.IsLower);
}
