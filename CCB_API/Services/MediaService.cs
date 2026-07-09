using AutoMapper;
using CCB_API.DTOs.Common;
using CCB_API.Helpers;
using CCB_API.DTOs.Media;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;

namespace CCB_API.Services;

public class MediaService : IMediaService
{
    private readonly IMediaRepository _repo;
    private readonly IMapper _mapper;
    private readonly Cloudinary? _cloudinary;

    public MediaService(IMediaRepository repo, IMapper mapper, IConfiguration config)
    {
        _repo = repo;
        _mapper = mapper;

        var cloudName = config["Cloudinary:CloudName"];
        var apiKey = config["Cloudinary:ApiKey"];
        var apiSecret = config["Cloudinary:ApiSecret"];

        if (!string.IsNullOrWhiteSpace(cloudName) && !string.IsNullOrWhiteSpace(apiKey) && !string.IsNullOrWhiteSpace(apiSecret))
        {
            var account = new Account(cloudName, apiKey, apiSecret);
            _cloudinary = new Cloudinary(account);
        }
    }

    public async Task<ApiResponse<MediaFileDto>> UploadAsync(IFormFile file, string? entityType, Guid? entityId, Guid uploadedBy)
    {
        var validationError = MediaUploadValidator.Validate(file);
        if (validationError != null)
            return ApiResponse<MediaFileDto>.Fail(validationError);

        string fileUrl;
        string fileType = GetFileType(file.ContentType);

        if (_cloudinary != null)
        {
            using var stream = file.OpenReadStream();
            var fileDescription = new FileDescription(file.FileName, stream);

            RawUploadResult result = fileType switch
            {
                "image" => await _cloudinary.UploadAsync(new ImageUploadParams
                {
                    File = fileDescription,
                    Folder = "veteran-system"
                }),
                "video" => await _cloudinary.UploadAsync(new VideoUploadParams
                {
                    File = fileDescription,
                    Folder = "veteran-system"
                }),
                _ => await _cloudinary.UploadAsync(new RawUploadParams
                {
                    File = fileDescription,
                    Folder = "veteran-system"
                })
            };

            if (result.Error != null)
                return ApiResponse<MediaFileDto>.Fail(ApiErrors.MediaUploadFailed(result.Error.Message));

            fileUrl = result.SecureUrl.ToString();
        }
        else
        {
            // Fallback: save locally
            var uploadDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
            Directory.CreateDirectory(uploadDir);
            var fileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
            var filePath = Path.Combine(uploadDir, fileName);

            using var stream = new FileStream(filePath, FileMode.Create);
            await file.CopyToAsync(stream);

            fileUrl = $"/uploads/{fileName}";
        }

        var mediaFile = new MediaFile
        {
            Id = Guid.NewGuid(),
            UploadedBy = uploadedBy,
            UploaderId = uploadedBy,
            FileUrl = fileUrl,
            FileType = fileType,
            OriginalName = file.FileName,
            FileSize = file.Length,
            EntityType = entityType,
            EntityId = entityId,
            CreatedAt = DateTime.UtcNow
        };

        await _repo.CreateAsync(mediaFile);
        return ApiResponse<MediaFileDto>.Ok(_mapper.Map<MediaFileDto>(mediaFile), ApiMessages.Uploaded());
    }

    public async Task<ApiResponse<MediaFileDto>> LinkExternalAsync(LinkExternalMediaRequest request, Guid uploadedBy)
    {
        var mediaFile = new MediaFile
        {
            Id = Guid.NewGuid(),
            UploadedBy = uploadedBy,
            UploaderId = uploadedBy,
            FileUrl = request.FileUrl.Trim(),
            FileType = request.FileType.ToLowerInvariant(),
            OriginalName = request.OriginalName.Trim(),
            FileSize = 0,
            EntityType = request.EntityType,
            EntityId = request.EntityId,
            CreatedAt = DateTime.UtcNow
        };

        await _repo.CreateAsync(mediaFile);
        return ApiResponse<MediaFileDto>.Ok(_mapper.Map<MediaFileDto>(mediaFile), ApiMessages.Created());
    }

    public async Task<ApiResponse<MediaFileDto>> AssignAsync(Guid id, AssignMediaRequest request, Guid updatedBy)
    {
        var file = await _repo.GetByIdAsync(id);
        if (file == null)
            return ApiResponse<MediaFileDto>.Fail(ApiErrors.NotFound("media_file"));

        file.EntityType = string.IsNullOrWhiteSpace(request.EntityType) ? null : request.EntityType.Trim();
        file.EntityId = request.EntityId;
        file.UploadedBy = updatedBy;
        file.UploaderId = updatedBy;

        await _repo.UpdateAsync(file);
        return ApiResponse<MediaFileDto>.Ok(_mapper.Map<MediaFileDto>(file), ApiMessages.Updated());
    }

    public async Task<ApiResponse<List<MediaFileDto>>> GetByEntityAsync(string? entityType, Guid? entityId)
    {
        var files = await _repo.GetByEntityAsync(entityType, entityId);
        return ApiResponse<List<MediaFileDto>>.Ok(_mapper.Map<List<MediaFileDto>>(files));
    }

    public async Task<ApiResponse<PaginatedResponse<MediaFileDto>>> GetAdminPageAsync(
        int page,
        int pageSize,
        string? search,
        string? entityType)
    {
        var safePage = page < 1 ? 1 : page;
        var safePageSize = pageSize is < 1 or > 100 ? 20 : pageSize;
        var (items, total) = await _repo.SearchAdminAsync(safePage, safePageSize, search, entityType);
        var dto = new PaginatedResponse<MediaFileDto>
        {
            Data = _mapper.Map<List<MediaFileDto>>(items),
            Total = total,
            Page = safePage,
            PageSize = safePageSize
        };
        return ApiResponse<PaginatedResponse<MediaFileDto>>.Ok(dto);
    }

    public async Task<ApiResponse<bool>> DeleteAsync(Guid id, Guid userId)
    {
        var file = await _repo.GetByIdAsync(id);
        if (file == null) return ApiResponse<bool>.Fail(ApiErrors.NotFound("media_file"));

        await _repo.DeleteAsync(id);
        return ApiResponse<bool>.Ok(true, ApiMessages.Deleted());
    }

    private static string GetFileType(string contentType)
    {
        if (contentType.StartsWith("image/")) return "image";
        if (contentType.StartsWith("video/")) return "video";
        return "document";
    }
}
