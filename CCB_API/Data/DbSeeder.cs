using System.Text.Json;
using System.Text.Json.Serialization;
using CCB_API.Models;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Data;

public static class DbSeeder
{
    private static readonly HashSet<Guid> SeedUserIds =
    [
        Guid.Parse("11111111-1111-1111-1111-111111111111"),
        Guid.Parse("22222222-2222-2222-2222-222222222222"),
        Guid.Parse("33333333-3333-3333-3333-333333333333")
    ];

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public static async Task SeedDemoDataAsync(AppDbContext db, IWebHostEnvironment env, ILogger logger)
    {
        if (!env.IsDevelopment())
            return;

        var seedPath = Path.Combine(env.ContentRootPath, "Data", "Seed", "demo_data.json");
        if (!File.Exists(seedPath))
        {
            logger.LogInformation("Demo seed file not found at {SeedPath}, skipping demo data seed.", seedPath);
            return;
        }

        if (await db.Regions.AnyAsync())
        {
            logger.LogInformation("Demo data already present, skipping seed.");
            return;
        }

        var json = await File.ReadAllTextAsync(seedPath);
        var data = JsonSerializer.Deserialize<DemoSeedData>(json, JsonOptions);
        if (data == null)
        {
            logger.LogWarning("Demo seed file is empty or invalid.");
            return;
        }

        logger.LogInformation("Seeding demo data from {SeedPath}...", seedPath);

        if (data.HistoricalPeriods.Count > 0)
            db.HistoricalPeriods.AddRange(data.HistoricalPeriods);

        if (data.Regions.Count > 0)
            db.Regions.AddRange(data.Regions);

        if (data.MilitaryUnits.Count > 0)
            db.MilitaryUnits.AddRange(data.MilitaryUnits);

        if (data.Tags.Count > 0)
            db.Tags.AddRange(data.Tags);

        if (data.Veterans.Count > 0)
        {
            foreach (var veteran in data.Veterans)
            {
                if (veteran.UserId is { } userId && !SeedUserIds.Contains(userId))
                    veteran.UserId = null;
            }

            db.Veterans.AddRange(data.Veterans);
        }

        await db.SaveChangesAsync();

        if (data.ServiceHistories.Count > 0)
            db.ServiceHistories.AddRange(data.ServiceHistories);

        if (data.HistoricalEvents.Count > 0)
            db.HistoricalEvents.AddRange(data.HistoricalEvents);

        if (data.HistoricalFigures.Count > 0)
            db.HistoricalFigures.AddRange(data.HistoricalFigures);

        if (data.HistoricalEventTags.Count > 0)
            db.HistoricalEventTags.AddRange(data.HistoricalEventTags);

        if (data.CommunityEvents.Count > 0)
            db.CommunityEvents.AddRange(data.CommunityEvents);

        if (data.EventRegistrations.Count > 0)
            db.EventRegistrations.AddRange(data.EventRegistrations);

        if (data.Articles.Count > 0)
            db.Articles.AddRange(data.Articles);

        if (data.ArticleTags.Count > 0)
            db.ArticleTags.AddRange(data.ArticleTags);

        if (data.VeteranConnections.Count > 0)
            db.VeteranConnections.AddRange(data.VeteranConnections);

        await db.SaveChangesAsync();

        logger.LogInformation(
            "Demo data seeded: {Regions} regions, {Veterans} veterans, {Events} community events, {HistoricalEvents} historical events, {Articles} articles.",
            data.Regions.Count,
            data.Veterans.Count,
            data.CommunityEvents.Count,
            data.HistoricalEvents.Count,
            data.Articles.Count);
    }

    private sealed class DemoSeedData
    {
        public List<HistoricalPeriod> HistoricalPeriods { get; set; } = [];
        public List<Region> Regions { get; set; } = [];
        public List<MilitaryUnit> MilitaryUnits { get; set; } = [];
        public List<Tag> Tags { get; set; } = [];
        public List<Veteran> Veterans { get; set; } = [];
        public List<ServiceHistory> ServiceHistories { get; set; } = [];
        public List<HistoricalEvent> HistoricalEvents { get; set; } = [];
        public List<HistoricalFigure> HistoricalFigures { get; set; } = [];
        public List<HistoricalEventTag> HistoricalEventTags { get; set; } = [];
        public List<CommunityEvent> CommunityEvents { get; set; } = [];
        public List<EventRegistration> EventRegistrations { get; set; } = [];
        public List<Article> Articles { get; set; } = [];
        public List<ArticleTag> ArticleTags { get; set; } = [];
        public List<VeteranConnection> VeteranConnections { get; set; } = [];
    }
}
