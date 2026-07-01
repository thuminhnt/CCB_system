using CCB_API.DTOs.Assistant;
using CCB_API.DTOs.Common;

namespace CCB_API.Services.Interfaces;

public interface IAssistantService
{
    Task<ApiResponse<AssistantChatResponseDto>> ChatAsync(AssistantChatRequestDto request);
}
