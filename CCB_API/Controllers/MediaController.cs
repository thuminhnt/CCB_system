using CCB_API.DTOs.Media;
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
        if (result.Success && result.Data != null)
        {
            var url = result.Data.FileUrl;
            if (!string.IsNullOrWhiteSpace(url) && url.StartsWith("/"))
            {
                var baseUrl = $"{Request.Scheme}://{Request.Host}";
                result.Data.FileUrl = baseUrl + url;
            }
        }

        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPost("link")]
    public async Task<IActionResult> LinkExternal([FromBody] LinkExternalMediaRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.LinkExternalAsync(request, userId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPut("{id}/assignment")]
    public async Task<IActionResult> Assign(Guid id, [FromBody] AssignMediaRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.AssignAsync(id, request, userId);
        if (result.Success && result.Data != null)
            ApplyAbsoluteUrls(new[] { result.Data });

        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetByEntity([FromQuery] string? entityType = null, [FromQuery] Guid? entityId = null)
    {
        var result = await _service.GetByEntityAsync(entityType, entityId);
        if (result.Data != null)
            ApplyAbsoluteUrls(result.Data);

        return Ok(result);
    }

    [HttpGet("admin")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetAdminPage(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null,
        [FromQuery] string? entityType = null)
    {
        var result = await _service.GetAdminPageAsync(page, pageSize, search, entityType);
        if (result.Data?.Data != null)
            ApplyAbsoluteUrls(result.Data.Data);

        return Ok(result);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.DeleteAsync(id, userId);
        return result.Success ? Ok(result) : NotFound(result);
    }

    private void ApplyAbsoluteUrls(IEnumerable<MediaFileDto> items)
    {
        var baseUrl = $"{Request.Scheme}://{Request.Host}";
        foreach (var item in items)
        {
            if (!string.IsNullOrWhiteSpace(item.FileUrl) && item.FileUrl.StartsWith("/"))
                item.FileUrl = baseUrl + item.FileUrl;
        }
    }
}
