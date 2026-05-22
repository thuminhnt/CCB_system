using CCB_API.DTOs.Common;
using CCB_API.DTOs.VeteranConnections;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/veteran-connections")]
[Authorize]
public class VeteranConnectionsController : ControllerBase
{
    private readonly IVeteranConnectionRepository _repo;

    public VeteranConnectionsController(IVeteranConnectionRepository repo)
    {
        _repo = repo;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] Guid? veteranId, [FromQuery] string? status)
    {
        var connections = await _repo.GetAsync(veteranId, status);
        return Ok(ApiResponse<List<VeteranConnection>>.Ok(connections));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateVeteranConnectionRequest request)
    {
        if (request.VeteranId1 == Guid.Empty || request.VeteranId2 == Guid.Empty)
            return BadRequest(ApiResponse<bool>.Fail(ApiErrors.RequiredField("veteranId1/veteranId2")));

        if (request.VeteranId1 == request.VeteranId2)
            return BadRequest(ApiResponse<bool>.Fail(ApiErrors.SelfConnectionNotAllowed()));

        if (string.IsNullOrWhiteSpace(request.ConnectionType))
            return BadRequest(ApiResponse<bool>.Fail(ApiErrors.RequiredField("connectionType")));

        if (await _repo.ConnectionExistsAsync(request.VeteranId1, request.VeteranId2))
            return BadRequest(ApiResponse<bool>.Fail(ApiErrors.ConnectionAlreadyExists()));

        var connection = new VeteranConnection
        {
            Id = Guid.NewGuid(),
            VeteranId1 = request.VeteranId1,
            VeteranId2 = request.VeteranId2,
            ConnectionType = request.ConnectionType,
            Status = "pending",
            CreatedAt = DateTime.UtcNow
        };

        await _repo.CreateAsync(connection);
        return Ok(ApiResponse<VeteranConnection>.Ok(connection, ApiMessages.ConnectionRequestSent()));
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateConnectionStatusRequest request)
    {
        var connection = await _repo.GetByIdAsync(id);
        if (connection == null) return NotFound(ApiResponse<bool>.Fail(ApiErrors.NotFound("veteran_connection")));

        connection.Status = request.Status;
        await _repo.UpdateAsync(connection);
        return Ok(ApiResponse<VeteranConnection>.Ok(connection, ApiMessages.StatusUpdated()));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        if (!await _repo.ExistsAsync(id))
            return NotFound(ApiResponse<bool>.Fail(ApiErrors.NotFound("veteran_connection")));
        await _repo.DeleteAsync(id);
        return Ok(ApiResponse<bool>.Ok(true, ApiMessages.Deleted()));
    }
}

public class UpdateConnectionStatusRequest
{
    public string Status { get; set; } = string.Empty; // accepted|rejected
}
