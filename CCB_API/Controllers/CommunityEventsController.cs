using CCB_API.DTOs.CommunityEvents;
using CCB_API.Helpers;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/community-events")]
public class CommunityEventsController : ControllerBase
{
    private readonly ICommunityEventService _service;

    public CommunityEventsController(ICommunityEventService service)
    {
        _service = service;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? type = null, [FromQuery] string? status = null, [FromQuery] Guid? regionId = null)
    {
        var result = await _service.GetAllAsync(page, pageSize, type, status, regionId);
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
    public async Task<IActionResult> Create([FromBody] CreateCommunityEventRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.CreateAsync(request, userId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateCommunityEventRequest request)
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

    [HttpGet("{id}/registrations")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetRegistrations(Guid id)
    {
        var result = await _service.GetRegistrationsAsync(id);
        return Ok(result);
    }

    [HttpPost("{id}/register")]
    [Authorize]
    public async Task<IActionResult> Register(Guid id, [FromBody] RegisterEventRequest? request = null)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.RegisterAsync(id, userId, isAdmin, request?.VeteranId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{id}/register")]
    [Authorize]
    public async Task<IActionResult> CancelRegistration(Guid id, [FromQuery] Guid? veteranId = null)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.CancelRegistrationAsync(id, userId, isAdmin, veteranId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpGet("{id}/my-registration")]
    [Authorize]
    public async Task<IActionResult> GetMyRegistrationStatus(Guid id)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.GetMyRegistrationStatusAsync(id, userId);
        return result.Success ? Ok(result) : NotFound(result);
    }
}

public class RegisterEventRequest
{
    public Guid? VeteranId { get; set; }
}
