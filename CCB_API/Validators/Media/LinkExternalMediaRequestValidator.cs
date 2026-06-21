using CCB_API.Constants;
using CCB_API.DTOs.Media;
using CCB_API.Helpers;
using FluentValidation;

namespace CCB_API.Validators.Media;

public class LinkExternalMediaRequestValidator : AbstractValidator<LinkExternalMediaRequest>
{
    private static readonly HashSet<string> AllowedFileTypes =
        new(StringComparer.OrdinalIgnoreCase) { "image", "video", "document" };

    public LinkExternalMediaRequestValidator()
    {
        RuleFor(x => x.OriginalName)
            .NotEmpty()
            .WithMessageKey(ValidationMessageKeys.MediaOriginalNameRequired);

        RuleFor(x => x.FileUrl)
            .NotEmpty()
            .WithMessageKey(ValidationMessageKeys.MediaFileUrlRequired)
            .Must(IsValidHttpUrl)
            .WithMessageKey(ValidationMessageKeys.MediaFileUrlInvalid);

        RuleFor(x => x.FileType)
            .NotEmpty()
            .WithMessageKey(ValidationMessageKeys.MediaFileTypeRequired)
            .Must(type => AllowedFileTypes.Contains(type))
            .WithMessageKey(ValidationMessageKeys.MediaFileTypeInvalid);
    }

    private static bool IsValidHttpUrl(string? url)
    {
        if (string.IsNullOrWhiteSpace(url))
            return false;

        var trimmed = url.Trim();
        if (!trimmed.StartsWith("http://", StringComparison.OrdinalIgnoreCase)
            && !trimmed.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
            return false;

        return Uri.TryCreate(trimmed, UriKind.Absolute, out var uri)
               && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
    }
}
