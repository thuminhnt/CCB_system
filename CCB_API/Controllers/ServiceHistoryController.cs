using CCB_API.DTOs.ServiceHistory;
using CCB_API.Helpers;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/service-history")]
[Authorize]
public class ServiceHistoryController : ControllerBase
{
    private readonly IServiceHistoryService _service;

    public ServiceHistoryController(IServiceHistoryService service)
    {
        _service = service;
    }

    [HttpGet("{veteranId}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetByVeteranId(Guid veteranId)
    {
        var result = await _service.GetByVeteranIdAsync(veteranId);
        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "admin,veteran")]
    public async Task<IActionResult> Create([FromBody] CreateServiceHistoryRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.CreateAsync(request, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "admin,veteran")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateServiceHistoryRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.UpdateAsync(id, request, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "admin,veteran")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.DeleteAsync(id, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }
}
