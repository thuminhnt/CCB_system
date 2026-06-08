using CCB_API.DTOs.Common;
using CCB_API.DTOs.Users;

namespace CCB_API.Services.Interfaces;

public interface IVeteranImportService
{
    byte[] BuildTemplate();
    Task<ApiResponse<VeteranImportResultDto>> ImportAsync(IFormFile file, Guid importedBy, string? ipAddress);
    byte[]? BuildResultFile(Guid batchId);
}
