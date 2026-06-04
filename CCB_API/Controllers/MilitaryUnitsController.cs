using CCB_API.Models;
using CCB_API.DTOs.Common;
using CCB_API.Helpers;
using CCB_API.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/military-units")]
public class MilitaryUnitsController : ControllerBase
{
    private readonly IMilitaryUnitRepository _repo;

    public MilitaryUnitsController(IMilitaryUnitRepository repo)
    {
        _repo = repo;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll()
    {
        var units = await _repo.GetAllWithRegionAsync();
        return Ok(ApiResponse<List<MilitaryUnit>>.Ok(units));
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(Guid id)
    {
        var unit = await _repo.GetByIdAsync(id);
        if (unit == null) return NotFound(ApiResponse<MilitaryUnit>.Fail(ApiErrors.NotFound("military_unit")));
        return Ok(ApiResponse<MilitaryUnit>.Ok(unit));
    }

    [HttpPost]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Create([FromBody] MilitaryUnit unit)
    {
        unit.Id = Guid.NewGuid();
        unit.CreatedAt = DateTime.UtcNow;
        await _repo.CreateAsync(unit);
        return Ok(ApiResponse<MilitaryUnit>.Ok(unit, ApiMessages.Created()));
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(Guid id, [FromBody] MilitaryUnit updated)
    {
        var unit = await _repo.GetByIdAsync(id);
        if (unit == null) return NotFound(ApiResponse<MilitaryUnit>.Fail(ApiErrors.NotFound("military_unit")));

        unit.Name = updated.Name;
        unit.Code = updated.Code;
        unit.Description = updated.Description;
        unit.RegionId = updated.RegionId;

        await _repo.UpdateAsync(unit);
        return Ok(ApiResponse<MilitaryUnit>.Ok(unit, ApiMessages.Updated()));
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        if (!await _repo.ExistsAsync(id))
            return NotFound(ApiResponse<bool>.Fail(ApiErrors.NotFound("military_unit")));
        await _repo.DeleteAsync(id);
        return Ok(ApiResponse<bool>.Ok(true, ApiMessages.Deleted()));
    }
}
