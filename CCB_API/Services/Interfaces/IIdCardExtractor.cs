using CCB_API.DTOs.VeteranVerification;

namespace CCB_API.Services.Interfaces;

public interface IIdCardExtractor
{
    Task<IdCardExtractResultDto?> ExtractAsync(
        byte[] imageBytes,
        string mimeType,
        CancellationToken cancellationToken = default);
}
