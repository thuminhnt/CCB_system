using AutoMapper;
using CCB_API.DTOs.Common;
using CCB_API.DTOs.Tags;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;

namespace CCB_API.Services;

public class TagService : ITagService
{
    private readonly ITagRepository _repo;
    private readonly IMapper _mapper;
    private readonly Data.AppDbContext _context;

    public TagService(ITagRepository repo, IMapper mapper, Data.AppDbContext context)
    {
        _repo = repo;
        _mapper = mapper;
        _context = context;
    }

    public async Task<ApiResponse<List<TagDto>>> GetAllAsync(string? type)
    {
        var tags = await _repo.GetByTypeAsync(type);
        return ApiResponse<List<TagDto>>.Ok(_mapper.Map<List<TagDto>>(tags));
    }

    public async Task<ApiResponse<TagDto>> GetByIdAsync(Guid id)
    {
        var tag = await _repo.GetByIdAsync(id);
        if (tag == null) return ApiResponse<TagDto>.Fail("Không tìm thấy tag.");
        return ApiResponse<TagDto>.Ok(_mapper.Map<TagDto>(tag));
    }

    public async Task<ApiResponse<TagDto>> CreateAsync(CreateTagRequest request)
    {
        var tag = _mapper.Map<Tag>(request);
        tag.Id = Guid.NewGuid();
        tag.Slug = SlugHelper.GenerateSlug(request.Name);

        await _repo.CreateAsync(tag);
        return ApiResponse<TagDto>.Ok(_mapper.Map<TagDto>(tag), "Tạo tag thành công.");
    }

    public async Task<ApiResponse<TagDto>> UpdateAsync(Guid id, UpdateTagRequest request)
    {
        var tag = await _repo.GetByIdAsync(id);
        if (tag == null) return ApiResponse<TagDto>.Fail("Không tìm thấy tag.");

        if (request.Name != null)
        {
            tag.Name = request.Name;
            tag.Slug = SlugHelper.GenerateSlug(request.Name);
        }
        if (request.Type != null) tag.Type = request.Type;

        await _repo.UpdateAsync(tag);
        return ApiResponse<TagDto>.Ok(_mapper.Map<TagDto>(tag), "Cập nhật tag thành công.");
    }

    public async Task<ApiResponse<bool>> DeleteAsync(Guid id)
    {
        if (!await _repo.ExistsAsync(id))
            return ApiResponse<bool>.Fail("Không tìm thấy tag.");
        await _repo.DeleteAsync(id);
        return ApiResponse<bool>.Ok(true, "Xóa tag thành công.");
    }

    public async Task<ApiResponse<bool>> AssignToArticleAsync(Guid articleId, List<Guid> tagIds)
    {
        var existing = _context.ArticleTags.Where(at => at.ArticleId == articleId);
        _context.ArticleTags.RemoveRange(existing);

        foreach (var tagId in tagIds)
            _context.ArticleTags.Add(new ArticleTag { ArticleId = articleId, TagId = tagId });

        await _context.SaveChangesAsync();
        return ApiResponse<bool>.Ok(true, "Gán tag thành công.");
    }

    public async Task<ApiResponse<bool>> AssignToHistoricalEventAsync(Guid eventId, List<Guid> tagIds)
    {
        var existing = _context.HistoricalEventTags.Where(het => het.HistoricalEventId == eventId);
        _context.HistoricalEventTags.RemoveRange(existing);

        foreach (var tagId in tagIds)
            _context.HistoricalEventTags.Add(new HistoricalEventTag { HistoricalEventId = eventId, TagId = tagId });

        await _context.SaveChangesAsync();
        return ApiResponse<bool>.Ok(true, "Gán tag thành công.");
    }
}
