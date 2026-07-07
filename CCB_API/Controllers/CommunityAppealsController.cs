using CCB_API.DTOs.CommunityAppeals;
using CCB_API.Helpers;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/community-appeals")]
public class CommunityAppealsController : ControllerBase
{
    private readonly ICommunityAppealService _service;

    public CommunityAppealsController(ICommunityAppealService service)
    {
        _service = service;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null,
        [FromQuery] string? appealType = null,
        [FromQuery] string? status = null)
    {
        var result = await _service.GetAllAsync(page, pageSize, search, appealType, status);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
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
    public async Task<IActionResult> Create([FromBody] CreateCommunityAppealRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.CreateAsync(request, userId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateCommunityAppealRequest request)
    {
        var result = await _service.UpdateAsync(id, request);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var result = await _service.DeleteAsync(id);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpPut("{id:guid}/publish")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Publish(Guid id)
    {
        var result = await _service.PublishAsync(id);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpGet("{id:guid}/comments")]
    [AllowAnonymous]
    public async Task<IActionResult> GetComments(Guid id)
    {
        var result = await _service.GetCommentsAsync(id);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpPost("{id:guid}/comments")]
    [Authorize]
    public async Task<IActionResult> CreateComment(Guid id, [FromBody] CreateCommunityAppealCommentRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.CreateCommentAsync(id, request, userId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("comments/{commentId:guid}")]
    [Authorize]
    public async Task<IActionResult> DeleteComment(Guid commentId)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.DeleteCommentAsync(commentId, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }
}
