using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface ITagRepository : IGenericRepository<Tag>
{
    Task<List<Tag>> GetByTypeAsync(string? type);
}
