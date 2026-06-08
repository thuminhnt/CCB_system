using CCB_API.DTOs.Users;
using CCB_API.Helpers;
using CCB_API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/users")]
[Authorize(Roles = "admin")]
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;
    private readonly IVeteranImportService _veteranImportService;

    public UsersController(IUserService userService, IVeteranImportService veteranImportService)
    {
        _userService = userService;
        _veteranImportService = veteranImportService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null,
        [FromQuery] bool? isActive = null,
        [FromQuery] string? role = null)
    {
        var result = await _userService.GetAllAsync(page, pageSize, search, isActive, role);
        return Ok(result);
    }

    [HttpGet("import-veterans/template")]
    public IActionResult DownloadImportTemplate()
    {
        var bytes = _veteranImportService.BuildTemplate();
        return File(
            bytes,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "mau-import-ccb.xlsx");
    }

    [HttpPost("import-veterans")]
    [RequestSizeLimit(5 * 1024 * 1024)]
    public async Task<IActionResult> ImportVeterans(IFormFile file)
    {
        var userId = JwtHelper.GetUserIdFromClaims(User);
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        var result = await _veteranImportService.ImportAsync(file, userId, ipAddress);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpGet("import-veterans/{batchId:guid}/result")]
    public IActionResult DownloadImportResult(Guid batchId)
    {
        var bytes = _veteranImportService.BuildResultFile(batchId);
        if (bytes == null)
            return NotFound();

        return File(
            bytes,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            $"ket-qua-import-{batchId:N}.xlsx");
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserRequest request)
    {
        var result = await _userService.CreateAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await _userService.GetByIdAsync(id);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpPut("{id}/roles")]
    public async Task<IActionResult> UpdateRoles(Guid id, [FromBody] UpdateUserRoleRequest request)
    {
        var result = await _userService.UpdateRolesAsync(id, request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateUserStatusRequest request)
    {
        var result = await _userService.UpdateStatusAsync(id, request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateUserRequest request)
    {
        var result = await _userService.UpdateAsync(id, request);
        return result.Success ? Ok(result) : BadRequest(result);
    }
}
