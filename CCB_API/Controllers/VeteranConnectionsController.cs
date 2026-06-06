using CCB_API.DTOs.VeteranConnections;
using CCB_API.Helpers;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/veteran-connections")]
[Authorize]
public class VeteranConnectionsController : ControllerBase
{
    private readonly IVeteranConnectionService _service;

    public VeteranConnectionsController(IVeteranConnectionService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] Guid? veteranId, [FromQuery] string? status)
    {
        var result = await _service.GetAsync(veteranId, status);
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateVeteranConnectionRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.CreateAsync(request, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateConnectionStatusRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.UpdateStatusAsync(id, request.Status, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.DeleteAsync(id, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }
}

public class UpdateConnectionStatusRequest
{
    public string Status { get; set; } = string.Empty; // accepted|rejected
}
