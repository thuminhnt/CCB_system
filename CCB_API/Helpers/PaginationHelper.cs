using CCB_API.DTOs.Common;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Helpers;

public static class PaginationHelper
{
    public static async Task<PaginatedResponse<T>> PaginateAsync<T>(
        IQueryable<T> query, int page, int pageSize)
    {
        var total = await query.CountAsync();
        var data = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PaginatedResponse<T>
        {
            Data = data,
            Total = total,
            Page = page,
            PageSize = pageSize
        };
    }
}
