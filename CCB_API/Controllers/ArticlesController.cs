using CCB_API.DTOs.Articles;
using CCB_API.Helpers;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/articles")]
public class ArticlesController : ControllerBase
{
    private readonly IArticleService _service;

    public ArticlesController(IArticleService service)
    {
        _service = service;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? search = null, [FromQuery] Guid? tagId = null, [FromQuery] Guid? historicalEventId = null, [FromQuery] string? status = null)
    {
        var result = await _service.GetAllAsync(page, pageSize, search, tagId, historicalEventId, status);
        return Ok(result);
    }

    [HttpGet("portal")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPortal(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] int? year = null,
        [FromQuery] int? month = null)
    {
        var result = await _service.GetPortalAsync(page, pageSize, year, month);
        return Ok(result);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await _service.GetByIdAsync(id);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpGet("slug/{slug}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetBySlug(string slug)
    {
        var result = await _service.GetBySlugAsync(slug);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpPost("slug/{slug}/view")]
    [AllowAnonymous]
    public async Task<IActionResult> RecordView(string slug)
    {
        var result = await _service.RecordViewBySlugAsync(slug);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpPost]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Create([FromBody] CreateArticleRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.CreateAsync(request, userId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateArticleRequest request)
    {
        var result = await _service.UpdateAsync(id, request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var result = await _service.DeleteAsync(id);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpPut("{id}/publish")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Publish(Guid id, [FromBody] PublishArticleRequest? request = null)
    {
        var result = await _service.PublishAsync(id, request?.PublishAt);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpGet("{id}/related")]
    [AllowAnonymous]
    public async Task<IActionResult> GetRelated(Guid id)
    {
        var result = await _service.GetRelatedAsync(id);
        return Ok(result);
    }
}
