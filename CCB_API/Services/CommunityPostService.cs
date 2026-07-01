using CCB_API.DTOs.Common;
using CCB_API.DTOs.CommunityPosts;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Constants;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Services;

public class CommunityPostService : ICommunityPostService
{
    private readonly Data.AppDbContext _context;
    private readonly INotificationService _notificationService;

    public CommunityPostService(Data.AppDbContext context, INotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    public async Task<ApiResponse<PaginatedResponse<CommunityPostDto>>> GetFeedAsync(int page, int pageSize, Guid? currentUserId)
    {
        var query = _context.CommunityPosts
            .Include(p => p.Author)
                .ThenInclude(a => a!.UserRoles)
                .ThenInclude(ur => ur.Role)
            .Include(p => p.Author)
                .ThenInclude(a => a!.Veteran)
            .Where(p => p.Status == "published")
            .OrderByDescending(p => p.CreatedAt);

        var paginated = await PaginationHelper.PaginateAsync(query, page, pageSize);
        var likedPostIds = currentUserId.HasValue
            ? await _context.CommunityPostLikes
                .Where(l => l.UserId == currentUserId.Value && paginated.Data.Select(p => p.Id).Contains(l.PostId))
                .Select(l => l.PostId)
                .ToListAsync()
            : [];

        var dto = new PaginatedResponse<CommunityPostDto>
        {
            Data = paginated.Data.Select(p => ToDto(p, likedPostIds.Contains(p.Id))).ToList(),
            Total = paginated.Total,
            Page = paginated.Page,
            PageSize = paginated.PageSize
        };

        return ApiResponse<PaginatedResponse<CommunityPostDto>>.Ok(dto);
    }

    public async Task<ApiResponse<CommunityPostDto>> CreateAsync(CreateCommunityPostRequest request, Guid authorId)
    {
        var content = request.Content?.Trim() ?? string.Empty;
        if (string.IsNullOrWhiteSpace(content) && string.IsNullOrWhiteSpace(request.ImageUrl))
            return ApiResponse<CommunityPostDto>.Fail(ApiErrors.RequiredField("content"));

        if (content.Length > 5000)
            return ApiResponse<CommunityPostDto>.Fail(ApiErrors.ValidationFailed());

        var post = new CommunityPost
        {
            Id = Guid.NewGuid(),
            AuthorId = authorId,
            Content = content,
            ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl.Trim(),
            Status = "published",
            CreatedAt = DateTime.UtcNow
        };

        _context.CommunityPosts.Add(post);
        await _context.SaveChangesAsync();

        var created = await _context.CommunityPosts
            .Include(p => p.Author)
                .ThenInclude(a => a!.UserRoles)
                .ThenInclude(ur => ur.Role)
            .Include(p => p.Author)
                .ThenInclude(a => a!.Veteran)
            .FirstAsync(p => p.Id == post.Id);
        return ApiResponse<CommunityPostDto>.Ok(ToDto(created, false), ApiMessages.Created());
    }

    public async Task<ApiResponse<bool>> DeleteAsync(Guid id, Guid currentUserId, bool isAdmin)
    {
        var post = await _context.CommunityPosts.FirstOrDefaultAsync(p => p.Id == id);
        if (post == null)
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("community_post"));

        if (!isAdmin && post.AuthorId != currentUserId)
            return ApiResponse<bool>.Fail(ApiErrors.Forbidden());

        post.DeletedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return ApiResponse<bool>.Ok(true, ApiMessages.Deleted());
    }

    public async Task<ApiResponse<bool>> ToggleLikeAsync(Guid postId, Guid userId)
    {
        var post = await _context.CommunityPosts.FirstOrDefaultAsync(p => p.Id == postId);
        if (post == null)
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("community_post"));

        var existing = await _context.CommunityPostLikes
            .FirstOrDefaultAsync(l => l.PostId == postId && l.UserId == userId);

        var liked = existing == null;

        if (existing != null)
        {
            _context.CommunityPostLikes.Remove(existing);
            post.LikeCount = Math.Max(0, post.LikeCount - 1);
        }
        else
        {
            _context.CommunityPostLikes.Add(new CommunityPostLike
            {
                PostId = postId,
                UserId = userId,
                CreatedAt = DateTime.UtcNow
            });
            post.LikeCount++;
        }

        await _context.SaveChangesAsync();

        if (liked && post.AuthorId != userId)
        {
            var liker = await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId);
            var likerName = liker?.FullName ?? "Ai đó";
            var preview = TruncatePreview(post.Content);
            await _notificationService.CreateAsync(
                post.AuthorId,
                "post_like",
                $"{likerName} đã thích bài viết của bạn",
                preview);
        }

        return ApiResponse<bool>.Ok(liked);
    }

    public async Task<ApiResponse<List<CommunityPostCommentDto>>> GetCommentsAsync(Guid postId)
    {
        if (!await _context.CommunityPosts.AnyAsync(p => p.Id == postId))
            return ApiResponse<List<CommunityPostCommentDto>>.Fail(ApiErrors.NotFound("community_post"));

        var comments = await _context.CommunityPostComments
            .Include(c => c.Author)
                .ThenInclude(a => a!.UserRoles)
                .ThenInclude(ur => ur.Role)
            .Include(c => c.Author)
                .ThenInclude(a => a!.Veteran)
            .Where(c => c.PostId == postId && c.DeletedAt == null)
            .OrderBy(c => c.CreatedAt)
            .ToListAsync();

        return ApiResponse<List<CommunityPostCommentDto>>.Ok(comments.Select(ToCommentDto).ToList());
    }

    public async Task<ApiResponse<CommunityPostCommentDto>> CreateCommentAsync(
        Guid postId,
        CreateCommunityPostCommentRequest request,
        Guid authorId)
    {
        var post = await _context.CommunityPosts.FirstOrDefaultAsync(p => p.Id == postId);
        if (post == null)
            return ApiResponse<CommunityPostCommentDto>.Fail(ApiErrors.NotFound("community_post"));

        var content = request.Content?.Trim() ?? string.Empty;
        if (string.IsNullOrWhiteSpace(content))
            return ApiResponse<CommunityPostCommentDto>.Fail(ApiErrors.RequiredField("content"));

        if (content.Length > 2000)
            return ApiResponse<CommunityPostCommentDto>.Fail(ApiErrors.ValidationFailed());

        if (request.ParentCommentId.HasValue)
        {
            var parentExists = await _context.CommunityPostComments
                .AnyAsync(c => c.Id == request.ParentCommentId.Value && c.PostId == postId);
            if (!parentExists)
                return ApiResponse<CommunityPostCommentDto>.Fail(ApiErrors.NotFound("community_post_comment"));
        }

        var comment = new CommunityPostComment
        {
            Id = Guid.NewGuid(),
            PostId = postId,
            AuthorId = authorId,
            Content = content,
            ParentCommentId = request.ParentCommentId,
            CreatedAt = DateTime.UtcNow
        };

        _context.CommunityPostComments.Add(comment);
        post.CommentCount++;
        await _context.SaveChangesAsync();

        var author = await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == authorId);
        var authorName = author?.FullName ?? "Ai đó";
        var preview = TruncatePreview(content);

        if (request.ParentCommentId.HasValue)
        {
            var parent = await _context.CommunityPostComments
                .AsNoTracking()
                .FirstOrDefaultAsync(c => c.Id == request.ParentCommentId.Value);
            if (parent != null && parent.AuthorId != authorId)
            {
                await _notificationService.CreateAsync(
                    parent.AuthorId,
                    "comment_reply",
                    $"{authorName} đã trả lời bình luận của bạn",
                    preview);
            }
        }
        else if (post.AuthorId != authorId)
        {
            await _notificationService.CreateAsync(
                post.AuthorId,
                "post_comment",
                $"{authorName} đã bình luận bài viết của bạn",
                preview);
        }

        var created = await _context.CommunityPostComments
            .Include(c => c.Author)
                .ThenInclude(a => a!.UserRoles)
                .ThenInclude(ur => ur.Role)
            .Include(c => c.Author)
                .ThenInclude(a => a!.Veteran)
            .FirstAsync(c => c.Id == comment.Id);
        return ApiResponse<CommunityPostCommentDto>.Ok(ToCommentDto(created), ApiMessages.Created());
    }

    public async Task<ApiResponse<bool>> DeleteCommentAsync(Guid commentId, Guid currentUserId, bool isAdmin)
    {
        var comment = await _context.CommunityPostComments
            .Include(c => c.Post)
            .FirstOrDefaultAsync(c => c.Id == commentId);

        if (comment == null)
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("community_post_comment"));

        if (!isAdmin && comment.AuthorId != currentUserId)
            return ApiResponse<bool>.Fail(ApiErrors.Forbidden());

        comment.DeletedAt = DateTime.UtcNow;
        if (comment.Post != null)
            comment.Post.CommentCount = Math.Max(0, comment.Post.CommentCount - 1);

        await _context.SaveChangesAsync();
        return ApiResponse<bool>.Ok(true, ApiMessages.Deleted());
    }

    private static string? TruncatePreview(string text, int max = 120)
    {
        var trimmed = text.Trim();
        if (string.IsNullOrEmpty(trimmed)) return null;
        return trimmed.Length <= max ? trimmed : $"{trimmed[..max]}…";
    }

    private static CommunityPostDto ToDto(CommunityPost post, bool likedByCurrentUser)
    {
        var (isVeteran, veteranId) = ResolveAuthorVeteran(post.Author);
        var isVerified = post.Author?.VerificationStatus == UserVerificationStatus.Verified;
        return new()
        {
            Id = post.Id,
            AuthorId = post.AuthorId,
            AuthorName = post.Author?.FullName ?? string.Empty,
            AuthorAvatarUrl = post.Author?.AvatarUrl,
            AuthorIsVeteran = isVeteran,
            AuthorIsVerified = isVerified,
            AuthorVeteranId = veteranId,
            Content = post.Content,
            ImageUrl = post.ImageUrl,
            LikeCount = post.LikeCount,
            CommentCount = post.CommentCount,
            LikedByCurrentUser = likedByCurrentUser,
            CreatedAt = post.CreatedAt,
            UpdatedAt = post.UpdatedAt
        };
    }

    private static CommunityPostCommentDto ToCommentDto(CommunityPostComment comment)
    {
        var (isVeteran, veteranId) = ResolveAuthorVeteran(comment.Author);
        var isVerified = comment.Author?.VerificationStatus == UserVerificationStatus.Verified;
        return new()
        {
            Id = comment.Id,
            PostId = comment.PostId,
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
}
