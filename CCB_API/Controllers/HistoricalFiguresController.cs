using AutoMapper;
using CCB_API.DTOs.Common;
using CCB_API.DTOs.HistoricalEvents;
using CCB_API.Helpers;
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

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] Guid? eventId = null,
        [FromQuery] string? search = null)
    {
        var (items, total) = await _repo.SearchAsync(page, pageSize, eventId, search);
        var dtos = _mapper.Map<List<HistoricalFigureDto>>(items);
        return Ok(ApiResponse<PaginatedResponse<HistoricalFigureDto>>.Ok(new PaginatedResponse<HistoricalFigureDto>
        {
            Data = dtos,
            Total = total,
            Page = page,
            PageSize = pageSize
        }));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateHistoricalFigureRequest request)
    {
        var entity = _mapper.Map<HistoricalFigure>(request);
        entity.Id = Guid.NewGuid();
        entity.CreatedAt = DateTime.UtcNow;

        await _repo.CreateAsync(entity);
        return Ok(ApiResponse<HistoricalFigureDto>.Ok(_mapper.Map<HistoricalFigureDto>(entity), ApiMessages.Created()));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateHistoricalFigureRequest request)
    {
        var entity = await _repo.GetByIdAsync(id);
        if (entity == null) return NotFound(ApiResponse<bool>.Fail(ApiErrors.NotFound("historical_figure")));

        if (request.Name != null) entity.Name = request.Name;
        if (request.Biography != null) entity.Biography = request.Biography;
        if (request.RoleInEvent != null) entity.RoleInEvent = request.RoleInEvent;
        if (request.ImageUrl != null) entity.ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl.Trim();
        if (request.VeteranId.HasValue) entity.VeteranId = request.VeteranId;

        await _repo.UpdateAsync(entity);
        return Ok(ApiResponse<HistoricalFigureDto>.Ok(_mapper.Map<HistoricalFigureDto>(entity), ApiMessages.Updated()));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        if (!await _repo.ExistsAsync(id))
            return NotFound(ApiResponse<bool>.Fail(ApiErrors.NotFound("historical_figure")));
        await _repo.DeleteAsync(id);
        return Ok(ApiResponse<bool>.Ok(true, ApiMessages.Deleted()));
    }
}
