using AutoMapper;
using CCB_API.DTOs.Common;
using CCB_API.Helpers;
using CCB_API.DTOs.ServiceHistory;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Services;

public class ServiceHistoryService : IServiceHistoryService
{
    private readonly IServiceHistoryRepository _repo;
    private readonly IMapper _mapper;
    private readonly Data.AppDbContext _context;

    public ServiceHistoryService(IServiceHistoryRepository repo, IMapper mapper, Data.AppDbContext context)
    {
        _repo = repo;
        _mapper = mapper;
        _context = context;
    }

    public async Task<ApiResponse<List<ServiceHistoryDto>>> GetByVeteranIdAsync(Guid veteranId)
    {
        var list = await _repo.GetByVeteranIdAsync(veteranId);
        return ApiResponse<List<ServiceHistoryDto>>.Ok(_mapper.Map<List<ServiceHistoryDto>>(list));
    }

    public async Task<ApiResponse<ServiceHistoryDto>> CreateAsync(CreateServiceHistoryRequest request, Guid currentUserId, bool isAdmin)
    {
        if (!isAdmin && !await OwnsVeteranAsync(currentUserId, request.VeteranId))
            return ApiResponse<ServiceHistoryDto>.Fail(ApiErrors.Forbidden());

        var entity = _mapper.Map<ServiceHistory>(request);
        entity.Id = Guid.NewGuid();
        await _repo.CreateAsync(entity);

        var created = await _repo.GetByIdAsync(entity.Id);
        return ApiResponse<ServiceHistoryDto>.Ok(_mapper.Map<ServiceHistoryDto>(created!), ApiMessages.Created());
    }

    public async Task<ApiResponse<ServiceHistoryDto>> UpdateAsync(Guid id, UpdateServiceHistoryRequest request, Guid currentUserId, bool isAdmin)
    {
        var entity = await _repo.GetByIdAsync(id);
        if (entity == null)
            return ApiResponse<ServiceHistoryDto>.Fail(ApiErrors.NotFound("service_history"));

        if (!isAdmin && !await OwnsVeteranAsync(currentUserId, entity.VeteranId))
            return ApiResponse<ServiceHistoryDto>.Fail(ApiErrors.Forbidden());

        if (request.UnitId.HasValue) entity.UnitId = request.UnitId;
        if (request.RegionId.HasValue) entity.RegionId = request.RegionId;
        if (request.PeriodId.HasValue) entity.PeriodId = request.PeriodId;
        if (request.StartYear.HasValue) entity.StartYear = request.StartYear.Value;
        if (request.EndYear.HasValue) entity.EndYear = request.EndYear;
        if (request.RoleTitle != null) entity.RoleTitle = request.RoleTitle;
        if (request.Note != null) entity.Note = request.Note;

        await _repo.UpdateAsync(entity);
        return ApiResponse<ServiceHistoryDto>.Ok(_mapper.Map<ServiceHistoryDto>(entity), ApiMessages.Updated());
    }

    public async Task<ApiResponse<bool>> DeleteAsync(Guid id, Guid currentUserId, bool isAdmin)
    {
        var entity = await _repo.GetByIdAsync(id);
        if (entity == null)
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("service_history"));

        if (!isAdmin && !await OwnsVeteranAsync(currentUserId, entity.VeteranId))
            return ApiResponse<bool>.Fail(ApiErrors.Forbidden());

        await _repo.DeleteAsync(id);
        return ApiResponse<bool>.Ok(true, ApiMessages.Deleted());
    }

    private async Task<bool> OwnsVeteranAsync(Guid userId, Guid veteranId) =>
        await _context.Veterans.AnyAsync(v => v.Id == veteranId && v.UserId == userId && v.DeletedAt == null);
}
