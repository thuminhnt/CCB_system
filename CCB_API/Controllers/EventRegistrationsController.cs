using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/event-registrations")]
[Authorize(Roles = "admin")]
public class EventRegistrationsController : ControllerBase
{
    private readonly ICommunityEventService _service;

    public EventRegistrationsController(ICommunityEventService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] Guid? eventId = null,
        [FromQuery] string? status = null,
        [FromQuery] string? search = null)
    {
        var result = await _service.SearchRegistrationsAsync(page, pageSize, eventId, status, search);
        return Ok(result);
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateRegStatusRequest request)
    {
        var result = await _service.UpdateRegistrationStatusAsync(id, request.Status);
        return result.Success ? Ok(result) : BadRequest(result);
    }
}

public class UpdateRegStatusRequest
{
    public string Status { get; set; } = string.Empty;
}
