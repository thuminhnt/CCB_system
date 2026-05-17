using CCB_API.Data;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class ArticleRepository : GenericRepository<Article>, IArticleRepository
{
    public ArticleRepository(AppDbContext context) : base(context) { }

    public async Task<Article?> GetBySlugAsync(string slug)
    {
        return await _dbSet
            .Include(a => a.Author)
            .Include(a => a.ArticleTags).ThenInclude(at => at.Tag)
            .Include(a => a.HistoricalEvent)
            .Include(a => a.CommunityEvent)
            .FirstOrDefaultAsync(a => a.Slug == slug);
    }

    public async Task<List<Article>> GetRelatedAsync(Guid id)
    {
        var tagIds = await _context.ArticleTags
            .Where(at => at.ArticleId == id)
            .Select(at => at.TagId)
            .ToListAsync();

        if (!tagIds.Any()) return [];

        return await _dbSet
            .Where(a => a.Id != id &&
                        a.ArticleTags.Any(at => tagIds.Contains(at.TagId)))
            .Take(5)
            .ToListAsync();
    }

    public async Task<Article?> GetWithDetailsAsync(Guid id)
    {
        return await _dbSet
            .Include(a => a.Author)
            .Include(a => a.ArticleTags).ThenInclude(at => at.Tag)
            .Include(a => a.HistoricalEvent)
            .Include(a => a.CommunityEvent)
            .FirstOrDefaultAsync(a => a.Id == id);
    }
}
