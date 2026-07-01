using CCB_API.DTOs.VeteranMemories;
using CCB_API.Helpers;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/veteran-memories")]
[Authorize]
public class VeteranMemoriesController : ControllerBase
{
    private readonly IVeteranMemoryService _service;

    public VeteranMemoriesController(IVeteranMemoryService service)
    {
        _service = service;
    }

    [HttpGet("{veteranId:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetByVeteranId(Guid veteranId)
    {
        var result = await _service.GetByVeteranIdAsync(veteranId);
        return Ok(result);
    }

    [HttpPost("albums")]
    [Authorize(Roles = "admin,veteran")]
    public async Task<IActionResult> CreateAlbum([FromBody] CreateVeteranMemoryAlbumRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.CreateAlbumAsync(request, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPut("albums/{id:guid}")]
    [Authorize(Roles = "admin,veteran")]
    public async Task<IActionResult> UpdateAlbum(Guid id, [FromBody] UpdateVeteranMemoryAlbumRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.UpdateAlbumAsync(id, request, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("albums/{id:guid}")]
    [Authorize(Roles = "admin,veteran")]
    public async Task<IActionResult> DeleteAlbum(Guid id)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.DeleteAlbumAsync(id, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPost("photos")]
    [Authorize(Roles = "admin,veteran")]
    public async Task<IActionResult> CreatePhoto([FromBody] CreateVeteranMemoryPhotoRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.CreatePhotoAsync(request, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPut("photos/{id:guid}")]
    [Authorize(Roles = "admin,veteran")]
    public async Task<IActionResult> UpdatePhoto(Guid id, [FromBody] UpdateVeteranMemoryPhotoRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.UpdatePhotoAsync(id, request, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("photos/{id:guid}")]
    [Authorize(Roles = "admin,veteran")]
    public async Task<IActionResult> DeletePhoto(Guid id)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _service.DeletePhotoAsync(id, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }
}
