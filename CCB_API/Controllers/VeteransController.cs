using CCB_API.DTOs.Veterans;
using CCB_API.Helpers;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/veterans")]
[Authorize]
public class VeteransController : ControllerBase
{
    private readonly IVeteranService _veteranService;
    private readonly IServiceHistoryService _serviceHistoryService;
    private readonly ICommunityEventService _communityEventService;

    public VeteransController(
        IVeteranService veteranService,
        IServiceHistoryService serviceHistoryService,
        ICommunityEventService communityEventService)
    {
        _veteranService = veteranService;
        _serviceHistoryService = serviceHistoryService;
        _communityEventService = communityEventService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] VeteranSearchRequest request)
    {
        var result = await _veteranService.SearchAsync(request, User.Identity?.IsAuthenticated == true);
        return Ok(result);
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> GetMine()
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        if (userId == Guid.Empty)
            return Unauthorized();

        var result = await _veteranService.GetByUserIdAsync(userId);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpGet("user/{userId}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetByUserId(Guid userId)
    {
        var result = await _veteranService.GetByUserIdAsync(userId);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await _veteranService.GetByIdAsync(id, User.Identity?.IsAuthenticated == true);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpPost]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Create([FromBody] CreateVeteranRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _veteranService.CreateAsync(request, userId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "admin,veteran")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateVeteranRequest request)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        var result = await _veteranService.UpdateAsync(id, request, userId, isAdmin);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var result = await _veteranService.DeleteAsync(id, userId);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpGet("{id}/service-history")]
    [AllowAnonymous]
    public async Task<IActionResult> GetServiceHistory(Guid id)
    {
        var result = await _serviceHistoryService.GetByVeteranIdAsync(id);
        return Ok(result);
    }

    [HttpGet("{id}/registrations")]
    [Authorize]
    public async Task<IActionResult> GetParticipation(Guid id)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var isAdmin = User.IsInRole("admin");
        if (!isAdmin)
        {
            var ownProfile = await _veteranService.GetByUserIdAsync(userId);
            if (!ownProfile.Success || ownProfile.Data?.Id != id)
                return Forbid();
        }

        var result = await _communityEventService.GetVeteranParticipationAsync(id);
        return Ok(result);
    }

    [HttpGet("map")]
    [AllowAnonymous]
    public async Task<IActionResult> GetForMap()
    {
        var result = await _veteranService.GetForMapAsync();
        return Ok(result);
    }

    [HttpGet("{id}/suggestions")]
    [Authorize]
    public async Task<IActionResult> GetSuggestions(Guid id)
    {
        var result = await _veteranService.GetSuggestionsAsync(id);
        return Ok(result);
    }
}
