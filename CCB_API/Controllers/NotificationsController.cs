using CCB_API.Helpers;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/notifications")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly INotificationService _service;

    public NotificationsController(INotificationService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetMine()
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        if (userId == Guid.Empty)
            return Unauthorized();

        var result = await _service.GetByUserAsync(userId);
        return Ok(result);
    }

    [HttpPut("{id}/read")]
    public async Task<IActionResult> MarkAsRead(Guid id)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        if (userId == Guid.Empty)
            return Unauthorized();

        var result = await _service.MarkAsReadAsync(id, userId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPost]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Send([FromBody] SendNotificationRequest request)
    {
        var result = await _service.SendAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }
}
