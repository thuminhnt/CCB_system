using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/dashboard")]
[Authorize]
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
    public async Task<IActionResult> GetProvinceDistribution([FromQuery] string metric = "veterans")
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
}
