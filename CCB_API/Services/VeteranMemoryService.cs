using AutoMapper;
using CCB_API.DTOs.Common;
using CCB_API.DTOs.VeteranMemories;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Services;

public class VeteranMemoryService : IVeteranMemoryService
{
    private readonly IVeteranMemoryRepository _repo;
    private readonly IMapper _mapper;
    private readonly Data.AppDbContext _context;

    public VeteranMemoryService(IVeteranMemoryRepository repo, IMapper mapper, Data.AppDbContext context)
    {
        _repo = repo;
        _mapper = mapper;
        _context = context;
    }

    public async Task<ApiResponse<List<VeteranMemoryAlbumDto>>> GetByVeteranIdAsync(Guid veteranId)
    {
        var albums = await _repo.GetByVeteranIdAsync(veteranId);
        return ApiResponse<List<VeteranMemoryAlbumDto>>.Ok(albums.Select(MapAlbum).ToList());
    }

    public async Task<ApiResponse<VeteranMemoryAlbumDto>> CreateAlbumAsync(
        CreateVeteranMemoryAlbumRequest request, Guid currentUserId, bool isAdmin)
    {
        if (!isAdmin && !await OwnsVeteranAsync(currentUserId, request.VeteranId))
            return ApiResponse<VeteranMemoryAlbumDto>.Fail(ApiErrors.Forbidden());

        var entity = new VeteranMemoryAlbum
        {
            Id = Guid.NewGuid(),
            VeteranId = request.VeteranId,
            Title = request.Title.Trim(),
            SortOrder = request.SortOrder,
            CreatedAt = DateTime.UtcNow,
        };
        await _repo.CreateAsync(entity);

        var created = await _repo.GetAlbumWithPhotosAsync(entity.Id);
        return ApiResponse<VeteranMemoryAlbumDto>.Ok(MapAlbum(created!), ApiMessages.Created());
    }

    public async Task<ApiResponse<VeteranMemoryAlbumDto>> UpdateAlbumAsync(
        Guid id, UpdateVeteranMemoryAlbumRequest request, Guid currentUserId, bool isAdmin)
    {
        var entity = await _repo.GetByIdAsync(id);
        if (entity == null)
            return ApiResponse<VeteranMemoryAlbumDto>.Fail(ApiErrors.NotFound("veteran_memory_album"));

        if (!isAdmin && !await OwnsVeteranAsync(currentUserId, entity.VeteranId))
            return ApiResponse<VeteranMemoryAlbumDto>.Fail(ApiErrors.Forbidden());

        if (request.Title != null) entity.Title = request.Title.Trim();
        if (request.SortOrder.HasValue) entity.SortOrder = request.SortOrder.Value;

        await _repo.UpdateAsync(entity);
        var updated = await _repo.GetAlbumWithPhotosAsync(id);
        return ApiResponse<VeteranMemoryAlbumDto>.Ok(MapAlbum(updated!), ApiMessages.Updated());
    }

    public async Task<ApiResponse<bool>> DeleteAlbumAsync(Guid id, Guid currentUserId, bool isAdmin)
    {
        var entity = await _repo.GetByIdAsync(id);
        if (entity == null)
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("veteran_memory_album"));

        if (!isAdmin && !await OwnsVeteranAsync(currentUserId, entity.VeteranId))
            return ApiResponse<bool>.Fail(ApiErrors.Forbidden());

        await _repo.DeleteAsync(id);
        return ApiResponse<bool>.Ok(true, ApiMessages.Deleted());
    }

    public async Task<ApiResponse<VeteranMemoryPhotoDto>> CreatePhotoAsync(
        CreateVeteranMemoryPhotoRequest request, Guid currentUserId, bool isAdmin)
    {
        var album = await _repo.GetByIdAsync(request.AlbumId);
        if (album == null)
            return ApiResponse<VeteranMemoryPhotoDto>.Fail(ApiErrors.NotFound("veteran_memory_album"));

        if (!isAdmin && !await OwnsVeteranAsync(currentUserId, album.VeteranId))
            return ApiResponse<VeteranMemoryPhotoDto>.Fail(ApiErrors.Forbidden());

        var media = await _context.MediaFiles.FindAsync(request.MediaFileId);
        if (media == null)
            return ApiResponse<VeteranMemoryPhotoDto>.Fail(ApiErrors.NotFound("media"));

        var entity = new VeteranMemoryPhoto
        {
            Id = Guid.NewGuid(),
            AlbumId = request.AlbumId,
            MediaFileId = request.MediaFileId,
            Reflection = request.Reflection?.Trim(),
            SortOrder = request.SortOrder,
            CreatedAt = DateTime.UtcNow,
        };
        await _repo.CreatePhotoAsync(entity);

        var created = await _repo.GetPhotoByIdAsync(entity.Id);
        return ApiResponse<VeteranMemoryPhotoDto>.Ok(MapPhoto(created!), ApiMessages.Created());
    }

    public async Task<ApiResponse<VeteranMemoryPhotoDto>> UpdatePhotoAsync(
        Guid id, UpdateVeteranMemoryPhotoRequest request, Guid currentUserId, bool isAdmin)
    {
        var entity = await _repo.GetPhotoByIdAsync(id);
        if (entity == null)
            return ApiResponse<VeteranMemoryPhotoDto>.Fail(ApiErrors.NotFound("veteran_memory_photo"));

        if (!isAdmin && !await OwnsVeteranAsync(currentUserId, entity.Album.VeteranId))
            return ApiResponse<VeteranMemoryPhotoDto>.Fail(ApiErrors.Forbidden());

        if (request.Reflection != null) entity.Reflection = request.Reflection.Trim();
        if (request.SortOrder.HasValue) entity.SortOrder = request.SortOrder.Value;

        await _repo.UpdatePhotoAsync(entity);
        return ApiResponse<VeteranMemoryPhotoDto>.Ok(MapPhoto(entity), ApiMessages.Updated());
    }

    public async Task<ApiResponse<bool>> DeletePhotoAsync(Guid id, Guid currentUserId, bool isAdmin)
    {
        var entity = await _repo.GetPhotoByIdAsync(id);
        if (entity == null)
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("veteran_memory_photo"));

        if (!isAdmin && !await OwnsVeteranAsync(currentUserId, entity.Album.VeteranId))
            return ApiResponse<bool>.Fail(ApiErrors.Forbidden());

        await _repo.DeletePhotoAsync(id);
        return ApiResponse<bool>.Ok(true, ApiMessages.Deleted());
    }

    private static VeteranMemoryAlbumDto MapAlbum(VeteranMemoryAlbum album)
    {
        var photos = album.Photos.OrderBy(p => p.SortOrder).ThenBy(p => p.CreatedAt).Select(MapPhoto).ToList();
        return new VeteranMemoryAlbumDto
        {
            Id = album.Id,
            VeteranId = album.VeteranId,
            Title = album.Title,
            SortOrder = album.SortOrder,
            PhotoCount = photos.Count,
            CoverUrl = photos.FirstOrDefault()?.FileUrl,
            Photos = photos,
        };
    }

    private static VeteranMemoryPhotoDto MapPhoto(VeteranMemoryPhoto photo) => new()
    {
        Id = photo.Id,
        AlbumId = photo.AlbumId,
        MediaFileId = photo.MediaFileId,
        FileUrl = photo.MediaFile.FileUrl,
        Reflection = photo.Reflection,
        SortOrder = photo.SortOrder,
    };

    private async Task<bool> OwnsVeteranAsync(Guid userId, Guid veteranId) =>
        await _context.Veterans.AnyAsync(v => v.Id == veteranId && v.UserId == userId && v.DeletedAt == null);
}
