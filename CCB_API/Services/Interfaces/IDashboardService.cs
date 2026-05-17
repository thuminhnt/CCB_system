using CCB_API.DTOs.Common;
using CCB_API.DTOs.Dashboard;

namespace CCB_API.Services.Interfaces;

public interface IDashboardService
{
    Task<ApiResponse<Dt1DashboardDto>> GetDt1StatsAsync();
    Task<ApiResponse<Dt2DashboardDto>> GetDt2StatsAsync();
}
