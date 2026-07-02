using CCB_API.DTOs.Common;
using CCB_API.DTOs.Search;

namespace CCB_API.Services.Interfaces;

public interface ISearchService
{
    Task<ApiResponse<GlobalSearchResultDto>> SearchAsync(string? query, int limitPerType);
    Task<ApiResponse<SearchSuggestResultDto>> SuggestAsync(string? query, int limit = 8);
}
