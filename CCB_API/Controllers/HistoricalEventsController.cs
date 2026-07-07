using CCB_API.DTOs.HistoricalEvents;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/historical-events")]
public class HistoricalEventsController : ControllerBase
{
    private readonly IHistoricalEventService _service;

    public HistoricalEventsController(IHistoricalEventService service)
    {
        _service = service;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? search = null, [FromQuery] Guid? periodId = null, [FromQuery] Guid? regionId = null, [FromQuery] string? status = null)
    {
        var result = await _service.GetAllAsync(page, pageSize, search, periodId, regionId, status);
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

    [HttpGet("timeline")]
    [AllowAnonymous]
    public async Task<IActionResult> GetTimeline([FromQuery] Guid? periodId = null)
    {
        var result = await _service.GetTimelineAsync(periodId);
        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Create([FromBody] CreateHistoricalEventRequest request)
    {
        var result = await _service.CreateAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateHistoricalEventRequest request)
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
    public async Task<IActionResult> Publish(Guid id)
    {
        var result = await _service.PublishAsync(id);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpPut("{id}/unpublish")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Unpublish(Guid id)
    {
        var result = await _service.UnpublishAsync(id);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpGet("{id}/figures")]
    [AllowAnonymous]
    public async Task<IActionResult> GetFigures(Guid id)
    {
        var result = await _service.GetFiguresAsync(id);
        return Ok(result);
    }

    [HttpGet("{id}/related")]
    [AllowAnonymous]
    public async Task<IActionResult> GetRelated(Guid id)
    {
        var result = await _service.GetRelatedAsync(id);
        return Ok(result);
    }
}
