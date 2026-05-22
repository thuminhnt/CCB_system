using CCB_API.Models;
using CCB_API.DTOs.Common;
using CCB_API.Helpers;
using CCB_API.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/regions")]
public class RegionsController : ControllerBase
{
    private readonly IRegionRepository _repo;

    public RegionsController(IRegionRepository repo)
    {
        _repo = repo;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll()
    {
        var regions = await _repo.GetWithChildrenAsync();
        return Ok(ApiResponse<List<Region>>.Ok(regions));
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(Guid id)
    {
        var region = await _repo.GetByIdAsync(id);
        if (region == null) return NotFound(ApiResponse<Region>.Fail(ApiErrors.NotFound("region")));
        return Ok(ApiResponse<Region>.Ok(region));
    }

    [HttpPost]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Create([FromBody] Region region)
    {
        region.Id = Guid.NewGuid();
        await _repo.CreateAsync(region);
        return Ok(ApiResponse<Region>.Ok(region, ApiMessages.Created()));
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(Guid id, [FromBody] Region updated)
    {
        var region = await _repo.GetByIdAsync(id);
        if (region == null) return NotFound(ApiResponse<Region>.Fail(ApiErrors.NotFound("region")));

        region.Name = updated.Name;
        region.Type = updated.Type;
        region.Coordinates = updated.Coordinates;
        region.ParentId = updated.ParentId;

        await _repo.UpdateAsync(region);
        return Ok(ApiResponse<Region>.Ok(region, ApiMessages.Updated()));
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        if (!await _repo.ExistsAsync(id))
            return NotFound(ApiResponse<bool>.Fail(ApiErrors.NotFound("region")));
        await _repo.DeleteAsync(id);
        return Ok(ApiResponse<bool>.Ok(true, ApiMessages.Deleted()));
    }
}
