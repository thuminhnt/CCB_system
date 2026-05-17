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
}
