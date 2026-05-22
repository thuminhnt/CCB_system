using CCB_API.Models;
using CCB_API.DTOs.Common;
using CCB_API.Helpers;
using CCB_API.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/historical-periods")]
public class HistoricalPeriodsController : ControllerBase
{
    private readonly IGenericRepository<HistoricalPeriod> _repo;

    public HistoricalPeriodsController(IGenericRepository<HistoricalPeriod> repo)
    {
        _repo = repo;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll()
    {
        var periods = await _repo.GetAllAsync();
        return Ok(ApiResponse<List<HistoricalPeriod>>.Ok(periods));
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(Guid id)
    {
        var period = await _repo.GetByIdAsync(id);
        if (period == null) return NotFound(ApiResponse<HistoricalPeriod>.Fail(ApiErrors.NotFound("historical_period")));
        return Ok(ApiResponse<HistoricalPeriod>.Ok(period));
    }

    [HttpPost]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Create([FromBody] HistoricalPeriod period)
    {
        period.Id = Guid.NewGuid();
        await _repo.CreateAsync(period);
        return Ok(ApiResponse<HistoricalPeriod>.Ok(period, ApiMessages.Created()));
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(Guid id, [FromBody] HistoricalPeriod updated)
    {
        var period = await _repo.GetByIdAsync(id);
        if (period == null) return NotFound(ApiResponse<HistoricalPeriod>.Fail(ApiErrors.NotFound("historical_period")));

        period.Name = updated.Name;
        period.YearStart = updated.YearStart;
        period.YearEnd = updated.YearEnd;
        period.Description = updated.Description;

        await _repo.UpdateAsync(period);
        return Ok(ApiResponse<HistoricalPeriod>.Ok(period, ApiMessages.Updated()));
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        if (!await _repo.ExistsAsync(id))
            return NotFound(ApiResponse<bool>.Fail(ApiErrors.NotFound("historical_period")));
        await _repo.DeleteAsync(id);
        return Ok(ApiResponse<bool>.Ok(true, ApiMessages.Deleted()));
    }
}
