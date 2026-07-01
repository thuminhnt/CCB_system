using CCB_API.DTOs.Common;
using CCB_API.DTOs.VeteranVerification;

namespace CCB_API.Services.Interfaces;

public interface IVeteranVerificationService
{
    Task<ApiResponse<IdCardExtractResultDto>> ExtractFromImageAsync(
        IFormFile file,
        CancellationToken cancellationToken = default);

    Task<ApiResponse<VeteranVerificationRequestDto>> SubmitAsync(
        SubmitVeteranVerificationRequest request,
        Guid userId);

    Task<ApiResponse<VeteranVerificationStatusDto>> GetMyStatusAsync(Guid userId);

    Task<ApiResponse<List<VeteranVerificationRequestDto>>> ListAsync(string? status);

    Task<ApiResponse<VeteranVerificationRequestDto>> GetByIdAsync(Guid id);

    Task<ApiResponse<VeteranVerificationRequestDto>> ApproveAsync(Guid id, Guid adminId);

    Task<ApiResponse<VeteranVerificationRequestDto>> RejectAsync(
        Guid id,
        Guid adminId,
        string? rejectReason);
}
