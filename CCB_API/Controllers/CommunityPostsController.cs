using CCB_API.DTOs.CommunityPosts;
using CCB_API.Helpers;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/community-posts")]
public class CommunityPostsController : ControllerBase
{
    private readonly ICommunityPostService _service;

    public CommunityPostsController(ICommunityPostService service)
    {
        _service = service;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetFeed([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        Guid? userId = null;
        if (User.Identity?.IsAuthenticated == true)
            userId = JwtHelper.GetUserIdFromClaims(User);

        var result = await _service.GetFeedAsync(page, pageSize, userId);
        return Ok(result);
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Create([FromBody] CreateCommunityPostRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.CreateAsync(request, userId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{id}")]
    [Authorize]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.DeleteAsync(id, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPost("{id}/like")]
    [Authorize]
    public async Task<IActionResult> ToggleLike(Guid id)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.ToggleLikeAsync(id, userId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpGet("{id}/comments")]
    [AllowAnonymous]
    public async Task<IActionResult> GetComments(Guid id)
    {
        var result = await _service.GetCommentsAsync(id);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpPost("{id}/comments")]
    [Authorize]
    public async Task<IActionResult> CreateComment(Guid id, [FromBody] CreateCommunityPostCommentRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _service.CreateCommentAsync(id, request, userId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("comments/{commentId}")]
    [Authorize]
    public async Task<IActionResult> DeleteComment(Guid commentId)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.DeleteCommentAsync(commentId, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }
}
