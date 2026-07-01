using CCB_API.DTOs.Assistant;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/assistant")]
public class AssistantController : ControllerBase
{
    private readonly IAssistantService _service;

    public AssistantController(IAssistantService service)
    {
        _service = service;
    }

    [HttpPost("chat")]
    [AllowAnonymous]
    public async Task<IActionResult> Chat([FromBody] AssistantChatRequestDto request)
    {
        var result = await _service.ChatAsync(request);
        return Ok(result);
    }
}
