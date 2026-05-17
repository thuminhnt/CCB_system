using CCB_API.Helpers;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/media")]
[Authorize]
public class MediaController : ControllerBase
{
    private readonly IMediaService _service;

    public MediaController(IMediaService service)
    {
        _service = service;
    }

    [HttpPost("upload")]
    public async Task<IActionResult> Upload(IFormFile file, [FromQuery] string? entityType = null, [FromQuery] Guid? entityId = null)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.UploadAsync(file, entityType, entityId, userId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetByEntity([FromQuery] string? entityType = null, [FromQuery] Guid? entityId = null)
    {
        var result = await _service.GetByEntityAsync(entityType, entityId);
        return Ok(result);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.DeleteAsync(id, userId);
        return result.Success ? Ok(result) : NotFound(result);
    }
}
