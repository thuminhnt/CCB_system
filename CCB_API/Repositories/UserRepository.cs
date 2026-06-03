using CCB_API.Data;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class UserRepository : GenericRepository<User>, IUserRepository
{
    public UserRepository(AppDbContext context) : base(context) { }

    public async Task<User?> GetByEmailAsync(string email)
    {
        return await _dbSet
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Email == email);
    }

    public async Task<User?> GetWithRolesAsync(Guid id)
    {
        return await _dbSet
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Id == id);
    }

    public async Task<List<User>> SearchAsync(string? search, int page, int pageSize, bool? isActive = null, string? role = null)
    {
        var query = _dbSet.Include(u => u.UserRoles).ThenInclude(ur => ur.Role).AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(u => u.FullName.Contains(search) || u.Email.Contains(search));

        if (isActive.HasValue)
            query = query.Where(u => u.IsActive == isActive.Value);

        if (!string.IsNullOrWhiteSpace(role))
        {
            var roleName = role.Trim().ToLowerInvariant();
            query = query.Where(u => u.UserRoles.Any(ur => ur.Role.Name == roleName));
        }

        return await query
            .OrderByDescending(u => u.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();
    }

    public async Task<int> CountAsync(string? search, bool? isActive = null, string? role = null)
    {
        var query = _dbSet.Include(u => u.UserRoles).ThenInclude(ur => ur.Role).AsQueryable();
        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(u => u.FullName.Contains(search) || u.Email.Contains(search));
        if (isActive.HasValue)
            query = query.Where(u => u.IsActive == isActive.Value);
        if (!string.IsNullOrWhiteSpace(role))
        {
            var roleName = role.Trim().ToLowerInvariant();
            query = query.Where(u => u.UserRoles.Any(ur => ur.Role.Name == roleName));
        }
        return await query.CountAsync();
    }
}
