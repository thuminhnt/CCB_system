using CCB_API.DTOs.Common;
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
        if (!veteranId.HasValue)
            return BadRequest(ApiResponse<bool>.Fail("veteranId là bắt buộc."));

        var connections = await _repo.GetByVeteranIdAsync(veteranId.Value, status);
        return Ok(ApiResponse<List<VeteranConnection>>.Ok(connections));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] VeteranConnection connection)
    {
        if (await _repo.ConnectionExistsAsync(connection.VeteranId1, connection.VeteranId2))
            return BadRequest(ApiResponse<bool>.Fail("Kết nối đã tồn tại."));

        connection.Id = Guid.NewGuid();
        connection.Status = "pending";
        connection.CreatedAt = DateTime.UtcNow;

        await _repo.CreateAsync(connection);
        return Ok(ApiResponse<VeteranConnection>.Ok(connection, "Gửi yêu cầu kết nối thành công."));
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateConnectionStatusRequest request)
    {
        var connection = await _repo.GetByIdAsync(id);
        if (connection == null) return NotFound(ApiResponse<bool>.Fail("Không tìm thấy kết nối."));

        connection.Status = request.Status;
        await _repo.UpdateAsync(connection);
        return Ok(ApiResponse<VeteranConnection>.Ok(connection, "Cập nhật trạng thái thành công."));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        if (!await _repo.ExistsAsync(id))
            return NotFound(ApiResponse<bool>.Fail("Không tìm thấy kết nối."));
        await _repo.DeleteAsync(id);
        return Ok(ApiResponse<bool>.Ok(true, "Xóa kết nối thành công."));
    }
}

public class UpdateConnectionStatusRequest
{
    public string Status { get; set; } = string.Empty; // accepted|rejected
}
