using AutoMapper;
using CCB_API.DTOs.Common;
using CCB_API.Helpers;
using CCB_API.DTOs.ServiceHistory;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;

namespace CCB_API.Services;

public class ServiceHistoryService : IServiceHistoryService
{
    private readonly IServiceHistoryRepository _repo;
    private readonly IMapper _mapper;

    public ServiceHistoryService(IServiceHistoryRepository repo, IMapper mapper)
    {
        _repo = repo;
        _mapper = mapper;
    }

    public async Task<ApiResponse<List<ServiceHistoryDto>>> GetByVeteranIdAsync(Guid veteranId)
    {
        var list = await _repo.GetByVeteranIdAsync(veteranId);
        return ApiResponse<List<ServiceHistoryDto>>.Ok(_mapper.Map<List<ServiceHistoryDto>>(list));
    }

    public async Task<ApiResponse<ServiceHistoryDto>> CreateAsync(CreateServiceHistoryRequest request)
    {
        var entity = _mapper.Map<ServiceHistory>(request);
        entity.Id = Guid.NewGuid();
        await _repo.CreateAsync(entity);

        var created = await _repo.GetByIdAsync(entity.Id);
        return ApiResponse<ServiceHistoryDto>.Ok(_mapper.Map<ServiceHistoryDto>(created!), ApiMessages.Created());
    }

    public async Task<ApiResponse<ServiceHistoryDto>> UpdateAsync(Guid id, UpdateServiceHistoryRequest request)
    {
        var entity = await _repo.GetByIdAsync(id);
        if (entity == null)
            return ApiResponse<ServiceHistoryDto>.Fail(ApiErrors.NotFound("service_history"));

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

    public async Task<ApiResponse<bool>> DeleteAsync(Guid id)
    {
        if (!await _repo.ExistsAsync(id))
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("service_history"));

        await _repo.DeleteAsync(id);
        return ApiResponse<bool>.Ok(true, ApiMessages.Deleted());
    }
}
