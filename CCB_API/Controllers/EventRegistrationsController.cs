using CCB_API.DTOs.Common;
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
