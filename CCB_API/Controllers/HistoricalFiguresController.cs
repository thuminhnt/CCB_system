using AutoMapper;
using CCB_API.DTOs.Common;
using CCB_API.DTOs.HistoricalEvents;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Controllers;

[ApiController]
[Route("api/historical-figures")]
[Authorize(Roles = "admin")]
public class HistoricalFiguresController : ControllerBase
{
    private readonly IHistoricalFigureRepository _repo;
    private readonly IMapper _mapper;

    public HistoricalFiguresController(IHistoricalFigureRepository repo, IMapper mapper)
    {
        _repo = repo;
        _mapper = mapper;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateHistoricalFigureRequest request)
    {
        var entity = _mapper.Map<HistoricalFigure>(request);
        entity.Id = Guid.NewGuid();
        entity.CreatedAt = DateTime.UtcNow;

        await _repo.CreateAsync(entity);
        return Ok(ApiResponse<HistoricalFigureDto>.Ok(_mapper.Map<HistoricalFigureDto>(entity), "Tạo nhân vật lịch sử thành công."));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateHistoricalFigureRequest request)
    {
        var entity = await _repo.GetByIdAsync(id);
        if (entity == null) return NotFound(ApiResponse<bool>.Fail("Không tìm thấy nhân vật."));

        if (request.Name != null) entity.Name = request.Name;
        if (request.Biography != null) entity.Biography = request.Biography;
        if (request.RoleInEvent != null) entity.RoleInEvent = request.RoleInEvent;
        if (request.VeteranId.HasValue) entity.VeteranId = request.VeteranId;

        await _repo.UpdateAsync(entity);
        return Ok(ApiResponse<HistoricalFigureDto>.Ok(_mapper.Map<HistoricalFigureDto>(entity), "Cập nhật thành công."));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        if (!await _repo.ExistsAsync(id))
            return NotFound(ApiResponse<bool>.Fail("Không tìm thấy nhân vật."));
        await _repo.DeleteAsync(id);
        return Ok(ApiResponse<bool>.Ok(true, "Xóa thành công."));
    }
}
