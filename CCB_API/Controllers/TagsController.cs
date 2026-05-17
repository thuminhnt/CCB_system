using CCB_API.DTOs.Tags;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/tags")]
public class TagsController : ControllerBase
{
    private readonly ITagService _service;

    public TagsController(ITagService service)
    {
        _service = service;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] string? type = null)
    {
        var result = await _service.GetAllAsync(type);
        return Ok(result);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await _service.GetByIdAsync(id);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpPost]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Create([FromBody] CreateTagRequest request)
    {
        var result = await _service.CreateAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateTagRequest request)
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

    [HttpPost("article/{articleId}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> AssignToArticle(Guid articleId, [FromBody] AssignTagsRequest request)
    {
        var result = await _service.AssignToArticleAsync(articleId, request.TagIds);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPost("historical-event/{eventId}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> AssignToHistoricalEvent(Guid eventId, [FromBody] AssignTagsRequest request)
    {
        var result = await _service.AssignToHistoricalEventAsync(eventId, request.TagIds);
        return result.Success ? Ok(result) : BadRequest(result);
    }
}
