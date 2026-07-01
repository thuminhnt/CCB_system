using CCB_API.Constants;

namespace CCB_API.Helpers;

public static class ValidationMessageFallbacks
{
    private static readonly Dictionary<string, string> Messages = new(StringComparer.Ordinal)
    {
        [ValidationMessageKeys.Required] = "Required field is missing.",
        [ValidationMessageKeys.TitleRequired] = "Title is required.",
        [ValidationMessageKeys.ContentRequired] = "Content is required.",
        [ValidationMessageKeys.FullNameRequired] = "Full name is required.",
        [ValidationMessageKeys.EmailInvalid] = "Email is invalid.",
        [ValidationMessageKeys.PasswordRequired] = "Password is required.",
        [ValidationMessageKeys.PasswordMinLength] = "Password must be longer than 6 characters.",
        [ValidationMessageKeys.PasswordCaseRequired] = "Password must contain uppercase and lowercase letters.",
        [ValidationMessageKeys.PasswordConfirmMismatch] = "Password confirmation does not match.",
        [ValidationMessageKeys.VeteranStatusInvalid] = "Status must be active, deceased, or unknown.",
        [ValidationMessageKeys.EventTypeInvalid] = "Event type must be meeting, commemoration, conference, or social.",
        [ValidationMessageKeys.EventRegistrationAudienceInvalid] = "Registration audience must be veteran_only or open.",
        [ValidationMessageKeys.EventDateFuture] = "Event date must be in the future.",
        [ValidationMessageKeys.YearStartPositive] = "Start year must be greater than 0.",
        [ValidationMessageKeys.YearEndAfterStart] = "End year must be greater than or equal to start year.",
        [ValidationMessageKeys.VeteranIdRequired] = "VeteranId is required.",
        [ValidationMessageKeys.RoleRequired] = "Role is required.",
        [ValidationMessageKeys.RoleInvalid] = "Role must be admin, veteran, or user.",
        [ValidationMessageKeys.NationalIdRequired] = "National ID is required.",
        [ValidationMessageKeys.NationalIdInvalid] = "National ID must be 9 or 12 digits.",
        [ValidationMessageKeys.LoginAccountInvalid] = "Enter a valid email or national ID.",
        [ValidationMessageKeys.MediaOriginalNameRequired] = "Display name is required.",
        [ValidationMessageKeys.MediaFileUrlRequired] = "URL is required.",
        [ValidationMessageKeys.MediaFileUrlInvalid] = "URL must be a valid http:// or https:// address.",
        [ValidationMessageKeys.MediaFileTypeRequired] = "File type is required.",
        [ValidationMessageKeys.MediaFileTypeInvalid] = "File type must be image, video, or document."
    };

    public static string Get(string messageKey) =>
        Messages.TryGetValue(messageKey, out var message) ? message : messageKey;
}
