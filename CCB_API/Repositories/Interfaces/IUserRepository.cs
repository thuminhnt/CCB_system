using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IUserRepository : IGenericRepository<User>
{
    Task<User?> GetByEmailAsync(string email);
    Task<User?> GetByNationalIdAsync(string nationalId);
    Task<bool> NationalIdExistsAsync(string nationalId, Guid? excludeUserId = null);
    Task<User?> GetWithRolesAsync(Guid id);
    Task<List<User>> SearchAsync(string? search, int page, int pageSize, bool? isActive = null, string? role = null);
    Task<int> CountAsync(string? search, bool? isActive = null, string? role = null);
}
