using CCB_API.DTOs.VeteranVerification;
using CCB_API.Helpers;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/veteran-verification")]
[Authorize]
public class VeteranVerificationController : ControllerBase
{
    private readonly IVeteranVerificationService _service;

    public VeteranVerificationController(IVeteranVerificationService service)
    {
        _service = service;
    }

    // Cho phép mọi user đã đăng nhập nộp xác thực CCCD (luồng onboarding: user -> veteran).
    // Việc gán role veteran + tạo hồ sơ diễn ra khi admin duyệt (xem ApproveAsync).
    [HttpPost("extract")]
    public async Task<IActionResult> Extract(IFormFile file, CancellationToken cancellationToken)
    {
        var result = await _service.ExtractFromImageAsync(file, cancellationToken);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPost("submit")]
    public async Task<IActionResult> Submit([FromBody] SubmitVeteranVerificationRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.SubmitAsync(request, userId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMyStatus()
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.GetMyStatusAsync(userId);
        return Ok(result);
    }

    [HttpGet]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> List([FromQuery] string? status = null)
    {
        var result = await _service.ListAsync(status);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await _service.GetByIdAsync(id);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpPost("{id:guid}/approve")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Approve(Guid id)
    {
        var adminId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.ApproveAsync(id, adminId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPost("{id:guid}/reject")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Reject(Guid id, [FromBody] RejectVeteranVerificationRequest request)
    {
        var adminId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.RejectAsync(id, adminId, request.RejectReason);
        return result.Success ? Ok(result) : BadRequest(result);
    }
}
