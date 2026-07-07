using AutoMapper;
using CCB_API.Constants;
using CCB_API.DTOs.Common;
using CCB_API.DTOs.CommunityAppeals;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Services;

public class CommunityAppealService : ICommunityAppealService
{
    private readonly ICommunityAppealRepository _repo;
    private readonly IMapper _mapper;
    private readonly Data.AppDbContext _context;

    public CommunityAppealService(
        ICommunityAppealRepository repo,
        IMapper mapper,
        Data.AppDbContext context)
    {
        _repo = repo;
        _mapper = mapper;
        _context = context;
    }

    public async Task<ApiResponse<PaginatedResponse<CommunityAppealDto>>> GetAllAsync(
        int page,
        int pageSize,
        string? search,
        string? appealType,
        string? status)
    {
        var query = _context.CommunityAppeals
            .Include(a => a.Author)
            .Where(a => a.AppealType != "general_notice")
            .AsQueryable();

        if (SearchQueryHelper.HasTerm(search))
        {
            var pattern = SearchQueryHelper.ToContainsPattern(SearchQueryHelper.NormalizeTerm(search!));
            query = query.Where(a =>
                EF.Functions.ILike(a.Title, pattern) ||
                (a.Content != null && EF.Functions.ILike(a.Content, pattern)) ||
                (a.OrganizationName != null && EF.Functions.ILike(a.OrganizationName, pattern)));
        }

        if (!string.IsNullOrWhiteSpace(appealType))
            query = query.Where(a => a.AppealType == appealType);
        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(a => a.Status == status);

        query = query.OrderByDescending(a => a.PublishedAt ?? a.CreatedAt);

        var paginated = await PaginationHelper.PaginateAsync(query, page, pageSize);
        var dto = new PaginatedResponse<CommunityAppealDto>
        {
            Data = _mapper.Map<List<CommunityAppealDto>>(paginated.Data),
            Total = paginated.Total,
            Page = paginated.Page,
            PageSize = paginated.PageSize
        };

        return ApiResponse<PaginatedResponse<CommunityAppealDto>>.Ok(dto);
    }

    public async Task<ApiResponse<CommunityAppealDto>> GetByIdAsync(Guid id)
    {
        var entity = await _repo.GetWithDetailsAsync(id);
        if (entity == null) return ApiResponse<CommunityAppealDto>.Fail(ApiErrors.NotFound("community_appeal"));

        return ApiResponse<CommunityAppealDto>.Ok(_mapper.Map<CommunityAppealDto>(entity));
    }

    public async Task<ApiResponse<CommunityAppealDto>> GetBySlugAsync(string slug)
    {
        var entity = await _repo.GetBySlugAsync(slug);
        if (entity == null || entity.AppealType == "general_notice")
            return ApiResponse<CommunityAppealDto>.Fail(ApiErrors.NotFound("community_appeal"));

        return ApiResponse<CommunityAppealDto>.Ok(_mapper.Map<CommunityAppealDto>(entity));
    }

    public async Task<ApiResponse<int>> RecordViewBySlugAsync(string slug)
    {
        var entity = await _repo.GetBySlugAsync(slug);
        if (entity == null) return ApiResponse<int>.Fail(ApiErrors.NotFound("community_appeal"));
        if (entity.Status != "published")
            return ApiResponse<int>.Fail(ApiErrors.NotFound("community_appeal"));

        entity.ViewCount++;
        await _repo.UpdateAsync(entity);

        return ApiResponse<int>.Ok(entity.ViewCount);
    }

    public async Task<ApiResponse<CommunityAppealDto>> CreateAsync(CreateCommunityAppealRequest request, Guid authorId)
    {
        var entity = _mapper.Map<CommunityAppeal>(request);
        entity.Id = Guid.NewGuid();
        entity.AuthorId = authorId;
        entity.Slug = await GenerateUniqueSlugAsync(request.Title);
        entity.Status = "draft";
        entity.Excerpt = string.IsNullOrWhiteSpace(request.Excerpt) ? null : request.Excerpt.Trim();
        entity.CreatedAt = DateTime.UtcNow;

        await _repo.CreateAsync(entity);
        var created = await _repo.GetWithDetailsAsync(entity.Id);
        return ApiResponse<CommunityAppealDto>.Ok(_mapper.Map<CommunityAppealDto>(created!), ApiMessages.Created());
    }

    public async Task<ApiResponse<CommunityAppealDto>> UpdateAsync(Guid id, UpdateCommunityAppealRequest request)
    {
        var entity = await _repo.GetWithDetailsAsync(id);
        if (entity == null) return ApiResponse<CommunityAppealDto>.Fail(ApiErrors.NotFound("community_appeal"));

        if (request.Title != null)
        {
            entity.Title = request.Title;
            entity.Slug = await GenerateUniqueSlugAsync(request.Title, id);
        }
        if (request.Content != null) entity.Content = request.Content;
        if (request.Excerpt != null) entity.Excerpt = string.IsNullOrWhiteSpace(request.Excerpt) ? null : request.Excerpt.Trim();
        if (request.ImageUrl != null) entity.ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl.Trim();
        if (request.AppealType != null) entity.AppealType = request.AppealType;
        if (request.OrganizationName != null) entity.OrganizationName = string.IsNullOrWhiteSpace(request.OrganizationName) ? null : request.OrganizationName.Trim();
        if (request.BankName != null) entity.BankName = string.IsNullOrWhiteSpace(request.BankName) ? null : request.BankName.Trim();
        if (request.BankAccount != null) entity.BankAccount = string.IsNullOrWhiteSpace(request.BankAccount) ? null : request.BankAccount.Trim();
        if (request.BankImageUrl != null) entity.BankImageUrl = string.IsNullOrWhiteSpace(request.BankImageUrl) ? null : request.BankImageUrl.Trim();
        if (request.TransferNote != null) entity.TransferNote = string.IsNullOrWhiteSpace(request.TransferNote) ? null : request.TransferNote.Trim();
        if (request.ContactPhone != null) entity.ContactPhone = string.IsNullOrWhiteSpace(request.ContactPhone) ? null : request.ContactPhone.Trim();
        if (request.ContactEmail != null) entity.ContactEmail = string.IsNullOrWhiteSpace(request.ContactEmail) ? null : request.ContactEmail.Trim();
        if (request.Deadline.HasValue) entity.Deadline = request.Deadline;
        if (request.Status != null) entity.Status = request.Status;

        entity.UpdatedAt = DateTime.UtcNow;
        await _repo.UpdateAsync(entity);

        var updated = await _repo.GetWithDetailsAsync(entity.Id);
        return ApiResponse<CommunityAppealDto>.Ok(_mapper.Map<CommunityAppealDto>(updated!), ApiMessages.Updated());
    }

    public async Task<ApiResponse<bool>> DeleteAsync(Guid id)
    {
        if (!await _repo.ExistsAsync(id))
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("community_appeal"));
        await _repo.DeleteAsync(id);
        return ApiResponse<bool>.Ok(true, ApiMessages.Deleted());
    }

    public async Task<ApiResponse<bool>> PublishAsync(Guid id)
    {
        var entity = await _repo.GetByIdAsync(id);
        if (entity == null) return ApiResponse<bool>.Fail(ApiErrors.NotFound("community_appeal"));

        entity.Status = "published";
        entity.PublishedAt = DateTime.UtcNow;
        entity.UpdatedAt = DateTime.UtcNow;
        await _repo.UpdateAsync(entity);
        return ApiResponse<bool>.Ok(true, ApiMessages.Published());
    }

    public async Task<ApiResponse<List<CommunityAppealCommentDto>>> GetCommentsAsync(Guid appealId)
    {
        if (!await _context.CommunityAppeals.AnyAsync(a => a.Id == appealId))
            return ApiResponse<List<CommunityAppealCommentDto>>.Fail(ApiErrors.NotFound("community_appeal"));

        var comments = await _context.CommunityAppealComments
            .Include(c => c.Author)
                .ThenInclude(a => a!.UserRoles)
                .ThenInclude(ur => ur.Role)
            .Include(c => c.Author)
                .ThenInclude(a => a!.Veteran)
            .Where(c => c.AppealId == appealId && c.DeletedAt == null)
            .OrderBy(c => c.CreatedAt)
            .ToListAsync();

        return ApiResponse<List<CommunityAppealCommentDto>>.Ok(comments.Select(ToCommentDto).ToList());
    }

    public async Task<ApiResponse<CommunityAppealCommentDto>> CreateCommentAsync(
        Guid appealId,
        CreateCommunityAppealCommentRequest request,
        Guid authorId)
    {
        var appeal = await _context.CommunityAppeals.FirstOrDefaultAsync(a => a.Id == appealId);
        if (appeal == null)
            return ApiResponse<CommunityAppealCommentDto>.Fail(ApiErrors.NotFound("community_appeal"));

        if (appeal.Status != "published")
            return ApiResponse<CommunityAppealCommentDto>.Fail(ApiErrors.Forbidden());

        var content = request.Content?.Trim() ?? string.Empty;
        if (string.IsNullOrWhiteSpace(content))
            return ApiResponse<CommunityAppealCommentDto>.Fail(ApiErrors.RequiredField("content"));

        if (content.Length > 2000)
            return ApiResponse<CommunityAppealCommentDto>.Fail(ApiErrors.ValidationFailed());

        if (request.ParentCommentId.HasValue)
        {
            var parentExists = await _context.CommunityAppealComments
                .AnyAsync(c => c.Id == request.ParentCommentId.Value && c.AppealId == appealId);
            if (!parentExists)
                return ApiResponse<CommunityAppealCommentDto>.Fail(ApiErrors.NotFound("community_appeal_comment"));
        }

        var comment = new CommunityAppealComment
        {
            Id = Guid.NewGuid(),
            AppealId = appealId,
            AuthorId = authorId,
            Content = content,
            ParentCommentId = request.ParentCommentId,
            CreatedAt = DateTime.UtcNow
        };

        _context.CommunityAppealComments.Add(comment);
        appeal.CommentCount++;
        await _context.SaveChangesAsync();

        var created = await _context.CommunityAppealComments
            .Include(c => c.Author)
                .ThenInclude(a => a!.UserRoles)
                .ThenInclude(ur => ur.Role)
            .Include(c => c.Author)
                .ThenInclude(a => a!.Veteran)
            .FirstAsync(c => c.Id == comment.Id);

        return ApiResponse<CommunityAppealCommentDto>.Ok(ToCommentDto(created), ApiMessages.Created());
    }

    public async Task<ApiResponse<bool>> DeleteCommentAsync(Guid commentId, Guid currentUserId, bool isAdmin)
    {
        var comment = await _context.CommunityAppealComments
            .Include(c => c.Appeal)
            .FirstOrDefaultAsync(c => c.Id == commentId);

        if (comment == null)
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("community_appeal_comment"));

        if (!isAdmin && comment.AuthorId != currentUserId)
            return ApiResponse<bool>.Fail(ApiErrors.Forbidden());

        comment.DeletedAt = DateTime.UtcNow;
        if (comment.Appeal != null)
            comment.Appeal.CommentCount = Math.Max(0, comment.Appeal.CommentCount - 1);

        await _context.SaveChangesAsync();
        return ApiResponse<bool>.Ok(true, ApiMessages.Deleted());
    }

    private static CommunityAppealCommentDto ToCommentDto(CommunityAppealComment comment)
    {
        var (isVeteran, veteranId) = ResolveAuthorVeteran(comment.Author);
        var isVerified = comment.Author?.VerificationStatus == UserVerificationStatus.Verified;
        return new()
        {
            Id = comment.Id,
            AppealId = comment.AppealId,
            AuthorId = comment.AuthorId,
            AuthorName = comment.Author?.FullName ?? string.Empty,
            AuthorAvatarUrl = comment.Author?.AvatarUrl,
            AuthorIsVeteran = isVeteran,
            AuthorIsVerified = isVerified,
            AuthorVeteranId = veteranId,
            Content = comment.Content,
            ParentCommentId = comment.ParentCommentId,
            CreatedAt = comment.CreatedAt
        };
    }

    private static (bool IsVeteran, Guid? VeteranId) ResolveAuthorVeteran(User? author)
    {
        if (author == null) return (false, null);

        var isVeteran = author.UserRoles.Any(ur =>
            string.Equals(ur.Role.Name, "veteran", StringComparison.OrdinalIgnoreCase));

        var veteranId = author.Veteran is { DeletedAt: null } veteran ? veteran.Id : (Guid?)null;
        return (isVeteran, veteranId);
    }

    private Task<string> GenerateUniqueSlugAsync(string title, Guid? excludeId = null)
    {
        return SlugHelper.GenerateUniqueSlugAsync(
            title,
            slug => _context.CommunityAppeals
                .IgnoreQueryFilters()
                .AnyAsync(a => a.Slug == slug && (excludeId == null || a.Id != excludeId)));
    }
}
