using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Services;

public class ScheduledPublishBackgroundService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<ScheduledPublishBackgroundService> _logger;

    public ScheduledPublishBackgroundService(
        IServiceScopeFactory scopeFactory,
        ILogger<ScheduledPublishBackgroundService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = _scopeFactory.CreateScope();
                var articles = scope.ServiceProvider.GetRequiredService<IArticleService>();
                await articles.ProcessScheduledPublishAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Scheduled publish tick failed");
            }

            await Task.Delay(TimeSpan.FromMinutes(1), stoppingToken);
        }
    }
}
