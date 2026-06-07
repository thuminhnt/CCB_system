using AutoMapper;
using CCB_API.DTOs.Common;
using CCB_API.DTOs.CommunityEvents;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Services;

public class CommunityEventService : ICommunityEventService
{
    private readonly ICommunityEventRepository _eventRepo;
    private readonly IEventRegistrationRepository _regRepo;
    private readonly IMapper _mapper;
    private readonly Data.AppDbContext _context;
    private readonly INotificationService _notificationService;

    public CommunityEventService(
        ICommunityEventRepository eventRepo,
        IEventRegistrationRepository regRepo,
        IMapper mapper,
        Data.AppDbContext context,
        INotificationService notificationService)
    {
        _eventRepo = eventRepo;
        _regRepo = regRepo;
        _mapper = mapper;
        _context = context;
        _notificationService = notificationService;
    }

    public async Task<ApiResponse<PaginatedResponse<CommunityEventDto>>> GetAllAsync(int page, int pageSize, string? type, string? status, Guid? regionId)
    {
        var query = _context.CommunityEvents
            .Include(e => e.Creator)
            .Include(e => e.Region)
            .Include(e => e.EventRegistrations)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(type))
            query = query.Where(e => e.EventType == type);
        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(e => e.Status == status);
        if (regionId.HasValue)
            query = query.Where(e => e.RegionId == regionId);

        query = query.OrderByDescending(e => e.EventDate);

        var paginated = await PaginationHelper.PaginateAsync(query, page, pageSize);
        var dto = new PaginatedResponse<CommunityEventDto>
        {
            Data = _mapper.Map<List<CommunityEventDto>>(paginated.Data),
            Total = paginated.Total,
            Page = paginated.Page,
            PageSize = paginated.PageSize
        };

        return ApiResponse<PaginatedResponse<CommunityEventDto>>.Ok(dto);
    }

    public async Task<ApiResponse<CommunityEventDto>> GetByIdAsync(Guid id)
    {
        var ev = await _eventRepo.GetWithDetailsAsync(id);
        if (ev == null) return ApiResponse<CommunityEventDto>.Fail(ApiErrors.NotFound("community_event"));
        return ApiResponse<CommunityEventDto>.Ok(_mapper.Map<CommunityEventDto>(ev));
    }

    public async Task<ApiResponse<CommunityEventDto>> CreateAsync(CreateCommunityEventRequest request, Guid createdBy)
    {
        var entity = _mapper.Map<CommunityEvent>(request);
        entity.Id = Guid.NewGuid();
        entity.CreatedBy = createdBy;
        entity.CreatedAt = DateTime.UtcNow;
        entity.Status = "upcoming";

        await _eventRepo.CreateAsync(entity);
        var created = await _eventRepo.GetWithDetailsAsync(entity.Id);
        return ApiResponse<CommunityEventDto>.Ok(_mapper.Map<CommunityEventDto>(created!), ApiMessages.Created());
    }

    public async Task<ApiResponse<CommunityEventDto>> UpdateAsync(Guid id, UpdateCommunityEventRequest request)
    {
        var entity = await _eventRepo.GetByIdAsync(id);
        if (entity == null) return ApiResponse<CommunityEventDto>.Fail(ApiErrors.NotFound("community_event"));

        if (request.Title != null) entity.Title = request.Title;
        if (request.Description != null) entity.Description = request.Description;
        if (request.EventType != null) entity.EventType = request.EventType;
        if (request.Location != null) entity.Location = request.Location;
        if (request.RegionId.HasValue) entity.RegionId = request.RegionId;
        if (request.EventDate.HasValue) entity.EventDate = request.EventDate.Value;
        if (request.MaxParticipants.HasValue) entity.MaxParticipants = request.MaxParticipants;
        if (request.Status != null) entity.Status = request.Status;

        await _eventRepo.UpdateAsync(entity);
        var updated = await _eventRepo.GetWithDetailsAsync(entity.Id);
        return ApiResponse<CommunityEventDto>.Ok(_mapper.Map<CommunityEventDto>(updated!), ApiMessages.Updated());
    }

    public async Task<ApiResponse<bool>> DeleteAsync(Guid id)
    {
        if (!await _eventRepo.ExistsAsync(id))
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("community_event"));
        await _eventRepo.DeleteAsync(id);
        return ApiResponse<bool>.Ok(true, ApiMessages.Deleted());
    }

    public async Task<ApiResponse<bool>> RegisterAsync(Guid eventId, Guid currentUserId, bool isAdmin, Guid? requestedVeteranId)
    {
        var (veteranId, ownershipError) = await ResolveVeteranIdAsync(currentUserId, isAdmin, requestedVeteranId);
        if (ownershipError != null) return ApiResponse<bool>.Fail(ownershipError);

        var ev = await _eventRepo.GetWithDetailsAsync(eventId);
        if (ev == null) return ApiResponse<bool>.Fail(ApiErrors.NotFound("community_event"));

        var existing = await _regRepo.GetByEventAndVeteranAsync(eventId, veteranId!.Value);
        if (existing != null && existing.Status != "cancelled")
            return ApiResponse<bool>.Fail(ApiErrors.EventAlreadyRegistered());

        if (ev.MaxParticipants.HasValue && ev.EventRegistrations.Count(r => r.Status != "cancelled") >= ev.MaxParticipants)
            return ApiResponse<bool>.Fail(ApiErrors.EventFull());

        if (existing != null)
        {
            existing.Status = "registered";
            existing.RegisteredAt = DateTime.UtcNow;
            await _regRepo.UpdateAsync(existing);
        }
        else
        {
            await _regRepo.CreateAsync(new EventRegistration
            {
                Id = Guid.NewGuid(),
                EventId = eventId,
                VeteranId = veteranId.Value,
                Status = "registered",
                RegisteredAt = DateTime.UtcNow
            });
        }

        await _notificationService.CreateAsync(
            ev.CreatedBy,
            "event_registration",
            "New event registration",
            $"A veteran registered for the event: {ev.Title}.");

        return ApiResponse<bool>.Ok(true, ApiMessages.EventRegistered());
    }

    public async Task<ApiResponse<bool>> CancelRegistrationAsync(Guid eventId, Guid currentUserId, bool isAdmin, Guid? requestedVeteranId)
    {
        var (veteranId, ownershipError) = await ResolveVeteranIdAsync(currentUserId, isAdmin, requestedVeteranId);
        if (ownershipError != null) return ApiResponse<bool>.Fail(ownershipError);

        var registration = await _regRepo.GetByEventAndVeteranAsync(eventId, veteranId!.Value);
        if (registration == null || registration.Status == "cancelled")
            return ApiResponse<bool>.Fail(ApiErrors.EventNotRegistered());

        registration.Status = "cancelled";
        await _regRepo.UpdateAsync(registration);
        return ApiResponse<bool>.Ok(true, ApiMessages.EventRegistrationCancelled());
    }

    private async Task<(Guid? veteranId, ApiErrorDetail? error)> ResolveVeteranIdAsync(Guid currentUserId, bool isAdmin, Guid? requestedVeteranId)
    {
        // Admins may act on behalf of a specific veteran; everyone else only on their own profile.
        if (isAdmin && requestedVeteranId.HasValue && requestedVeteranId.Value != Guid.Empty)
            return (requestedVeteranId.Value, null);

        var veteran = await _context.Veterans
            .FirstOrDefaultAsync(v => v.UserId == currentUserId && v.DeletedAt == null);

        return veteran == null
            ? (null, ApiErrors.VeteranProfileRequired())
            : (veteran.Id, null);
    }

    public async Task<ApiResponse<List<EventRegistrationDto>>> GetRegistrationsAsync(Guid eventId)
    {
        var registrations = await _regRepo.GetByEventIdAsync(eventId);
        var dtos = registrations.Select(r => new EventRegistrationDto
        {
            Id = r.Id,
            EventId = r.EventId,
            EventTitle = r.Event?.Title ?? string.Empty,
            VeteranId = r.VeteranId,
            VeteranName = r.Veteran?.FullName ?? string.Empty,
            Status = r.Status,
            RegisteredAt = r.RegisteredAt
        }).ToList();

        return ApiResponse<List<EventRegistrationDto>>.Ok(dtos);
    }

    public async Task<ApiResponse<PaginatedResponse<EventRegistrationDto>>> SearchRegistrationsAsync(
        int page,
        int pageSize,
        Guid? eventId,
        string? status,
        string? search)
    {
        var (items, total) = await _regRepo.SearchAsync(page, pageSize, eventId, status, search);
        var dtos = items.Select(r => new EventRegistrationDto
        {
            Id = r.Id,
            EventId = r.EventId,
            EventTitle = r.Event?.Title ?? string.Empty,
            VeteranId = r.VeteranId,
            VeteranName = r.Veteran?.FullName ?? string.Empty,
            Status = r.Status,
            RegisteredAt = r.RegisteredAt
        }).ToList();

        return ApiResponse<PaginatedResponse<EventRegistrationDto>>.Ok(new PaginatedResponse<EventRegistrationDto>
        {
            Data = dtos,
            Total = total,
            Page = page,
            PageSize = pageSize
        });
    }

    public async Task<ApiResponse<List<VeteranParticipationDto>>> GetVeteranParticipationAsync(Guid veteranId)
    {
        var registrations = await _regRepo.GetByVeteranIdAsync(veteranId);
        var dtos = registrations.Select(r => new VeteranParticipationDto
        {
            Id = r.Id,
            EventId = r.EventId,
            EventTitle = r.Event?.Title ?? string.Empty,
            EventType = r.Event?.EventType ?? string.Empty,
            EventDate = r.Event?.EventDate ?? r.RegisteredAt,
            Location = r.Event?.Location,
            Status = r.Status,
            RegisteredAt = r.RegisteredAt
        }).ToList();

        return ApiResponse<List<VeteranParticipationDto>>.Ok(dtos);
    }

    public async Task<ApiResponse<bool>> UpdateRegistrationStatusAsync(Guid registrationId, string status)
    {
        var reg = await _regRepo.GetByIdAsync(registrationId);
        if (reg == null) return ApiResponse<bool>.Fail(ApiErrors.NotFound("event_registration"));

        reg.Status = status;
        await _regRepo.UpdateAsync(reg);
        return ApiResponse<bool>.Ok(true, ApiMessages.StatusUpdated());
    }
}
