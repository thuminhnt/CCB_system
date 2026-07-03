using CCB_API.DTOs.Common;

namespace CCB_API.Helpers;

public static class MediaUploadValidator
{
    private const long MaxImageBytes = 10 * 1024 * 1024;
    private const long MaxVideoBytes = 50 * 1024 * 1024;
    private const long MaxDocumentBytes = 15 * 1024 * 1024;

    private static readonly HashSet<string> AllowedImageTypes =
    [
        "image/jpeg", "image/png", "image/webp", "image/gif"
    ];

    private static readonly HashSet<string> AllowedVideoTypes =
    [
        "video/mp4", "video/webm", "video/quicktime"
    ];

    private static readonly HashSet<string> AllowedDocumentTypes =
    [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain"
    ];

    public static ApiErrorDetail? Validate(IFormFile file)
    {
        if (file == null || file.Length == 0)
            return ApiErrors.RequiredField("file");

        var contentType = (file.ContentType ?? string.Empty).ToLowerInvariant();
        var maxBytes = ResolveMaxBytes(contentType);

        if (maxBytes <= 0 || !IsAllowedContentType(contentType))
            return ApiErrors.MediaInvalidType();

        if (file.Length > maxBytes)
            return ApiErrors.MediaFileTooLarge(maxBytes);

        return null;
    }

    private static long ResolveMaxBytes(string contentType)
    {
        if (contentType.StartsWith("image/")) return MaxImageBytes;
        if (contentType.StartsWith("video/")) return MaxVideoBytes;
        return MaxDocumentBytes;
    }

    private static bool IsAllowedContentType(string contentType)
    {
        if (AllowedImageTypes.Contains(contentType)) return true;
        if (AllowedVideoTypes.Contains(contentType)) return true;
        return AllowedDocumentTypes.Contains(contentType);
    }
}
