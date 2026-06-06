using CCB_API.DTOs.Dashboard;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/dashboard")]
[Authorize(Roles = "admin")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _service;

    public DashboardController(IDashboardService service)
    {
        _service = service;
    }

    [HttpGet("dt1")]
    public async Task<IActionResult> GetDt1Stats()
    {
        var result = await _service.GetDt1StatsAsync();
        return Ok(result);
    }

    [HttpGet("dt2")]
    public async Task<IActionResult> GetDt2Stats()
    {
        var result = await _service.GetDt2StatsAsync();
        return Ok(result);
    }

    [HttpGet("province-distribution")]
    public async Task<IActionResult> GetProvinceDistribution([FromQuery] string metric = "hometown")
    {
        var result = await _service.GetProvinceDistributionAsync(metric);
        return Ok(result);
    }

    [HttpGet("activity-timeline")]
    public async Task<IActionResult> GetActivityTimeline([FromQuery] int limit = 30)
    {
        var result = await _service.GetActivityTimelineAsync(limit);
        return Ok(result);
    }

    [HttpGet("province-detail")]
    public async Task<IActionResult> GetProvinceDetail([FromQuery] ProvinceDetailRequest request)
    {
        var result = await _service.GetProvinceDetailAsync(request);
        return Ok(result);
    }
}
