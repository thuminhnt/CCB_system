using System.Text.Json;
using System.Text.Json.Serialization;
using CCB_API.Helpers;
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

    private static readonly Guid[] HomePortalCommunityEventIds =
    [
        Guid.Parse("bbbbbbbb-0000-0000-0000-000000000006"),
        Guid.Parse("bbbbbbbb-0000-0000-0000-000000000007"),
        Guid.Parse("bbbbbbbb-0000-0000-0000-000000000008"),
        Guid.Parse("bbbbbbbb-0000-0000-0000-000000000009"),
    ];

    private static readonly Guid[] HomePortalVeteranIds =
    [
        Guid.Parse("88888888-0000-0000-0000-000000000001"),
        Guid.Parse("88888888-0000-0000-0000-000000000002"),
        Guid.Parse("88888888-0000-0000-0000-000000000003"),
        Guid.Parse("88888888-0000-0000-0000-000000000004"),
        Guid.Parse("88888888-0000-0000-0000-000000000005"),
    ];

    private static readonly Dictionary<Guid, string> HomePortalVeteranAchievementPatches = new()
    {
        [Guid.Parse("02e1cc1f-9fe8-4f00-879e-ec5a862d9747")] =
            "Từng ngày đi bộ đội, tôi mang theo lời dạy của Bác: kiên trì, nhân ái và tin vào ngày mai tươi sáng.",
        [Guid.Parse("e33f008e-5838-4a67-aeef-d982c68ee1d6")] =
            "Mỗi vết sẹo là một câu chuyện — chúng tôi kể không phải để khoe chiến công, mà để thế hệ sau hiểu giá trị hòa bình.",
        [Guid.Parse("4b5a0433-8b6b-4000-b241-f1bb3d577be8")] =
            "Đồng đội là gia đình thứ hai. Có CCB, không ai phải đi một mình trên hành trình tuổi già.",
    };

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

        NormalizeSeedDateTimes(data);
        HydrateEventRegistrationUserIds(data);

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

    private sealed class SeedRegionIdMap
    {
        private readonly HashSet<Guid> _directIds = [];
        private readonly Dictionary<Guid, Guid> _bySeedId = [];

        public static async Task<SeedRegionIdMap> LoadAsync(AppDbContext db, IWebHostEnvironment env)
        {
            var map = new SeedRegionIdMap();
            var dbRegions = await db.Regions.AsNoTracking().ToListAsync();
            foreach (var region in dbRegions)
                map._directIds.Add(region.Id);

            // DB may contain duplicate display names after API integration tests;
            // keep the first id per normalized name so startup alignment does not crash.
            var dbByName = dbRegions
                .GroupBy(r => RegionNameNormalizer.Normalize(r.Name))
                .ToDictionary(g => g.Key, g => g.First().Id);

            var seedPath = Path.Combine(env.ContentRootPath, "Data", "Seed", "demo_data.json");
            if (!File.Exists(seedPath))
                return map;

            var json = await File.ReadAllTextAsync(seedPath);
            var data = JsonSerializer.Deserialize<DemoSeedData>(json, JsonOptions);
            if (data == null)
                return map;

            foreach (var seedRegion in data.Regions)
            {
                if (map._directIds.Contains(seedRegion.Id))
                    continue;

                var key = RegionNameNormalizer.Normalize(seedRegion.Name);
                if (dbByName.TryGetValue(key, out var dbId))
                    map._bySeedId[seedRegion.Id] = dbId;
            }

            return map;
        }

        public Guid? Resolve(Guid? seedRegionId)
        {
            if (!seedRegionId.HasValue)
                return null;
            if (_directIds.Contains(seedRegionId.Value))
                return seedRegionId;
            return _bySeedId.TryGetValue(seedRegionId.Value, out var mapped) ? mapped : null;
        }
    }

    /// <summary>
    /// Idempotent dev supplement: merge extra demo rows by slug/id on every API start.
    /// </summary>
    public static async Task SeedSupplementalDemoDataAsync(AppDbContext db, IWebHostEnvironment env, ILogger logger)
    {
        if (!env.IsDevelopment())
            return;

        try
        {
            var seedPath = Path.Combine(env.ContentRootPath, "Data", "Seed", "demo_data_supplement.json");
            if (!File.Exists(seedPath))
            {
                logger.LogDebug("Supplemental seed file not found at {SeedPath}.", seedPath);
                return;
            }

            var json = await File.ReadAllTextAsync(seedPath);
            var data = JsonSerializer.Deserialize<DemoSeedData>(json, JsonOptions);
            if (data == null)
                return;

            NormalizeSeedDateTimes(data);
            HydrateEventRegistrationUserIds(data);

            var fk = await LoadSupplementalFkRefsAsync(db);

            var addedEvents = 0;
            var existingEventSlugs = await db.HistoricalEvents
                .Where(e => e.DeletedAt == null)
                .Select(e => e.Slug)
                .ToListAsync();
            var candidateEvents = data.HistoricalEvents.Where(e => !existingEventSlugs.Contains(e.Slug)).ToList();
            var newEvents = FilterHistoricalEvents(candidateEvents, fk, logger);
            if (newEvents.Count > 0)
            {
                db.HistoricalEvents.AddRange(newEvents);
                addedEvents = newEvents.Count;
                foreach (var eventId in newEvents.Select(e => e.Id))
                    fk.HistoricalEventIds.Add(eventId);
            }

            await db.SaveChangesAsync();

            var existingFigureIds = await db.HistoricalFigures.Select(f => f.Id).ToListAsync();
            var candidateFigures = data.HistoricalFigures.Where(f => !existingFigureIds.Contains(f.Id)).ToList();
            var newFigures = FilterHistoricalFigures(candidateFigures, fk, logger);
            if (newFigures.Count > 0)
                db.HistoricalFigures.AddRange(newFigures);

            var existingEventTagKeys = await db.HistoricalEventTags
                .Select(t => new { t.HistoricalEventId, t.TagId })
                .ToListAsync();
            var candidateEventTags = data.HistoricalEventTags
                .Where(t => !existingEventTagKeys.Any(k =>
                    k.HistoricalEventId == t.HistoricalEventId && k.TagId == t.TagId))
                .ToList();
            var newEventTags = FilterHistoricalEventTags(candidateEventTags, fk, logger);
            if (newEventTags.Count > 0)
                db.HistoricalEventTags.AddRange(newEventTags);

            var existingArticleSlugs = await db.Articles
                .Where(a => a.DeletedAt == null)
                .Select(a => a.Slug)
                .ToListAsync();
            var candidateArticles = data.Articles.Where(a => !existingArticleSlugs.Contains(a.Slug)).ToList();
            var newArticles = FilterArticles(candidateArticles, fk, logger);
            var addedArticles = newArticles.Count;
            if (newArticles.Count > 0)
            {
                db.Articles.AddRange(newArticles);
                foreach (var articleId in newArticles.Select(a => a.Id))
                    fk.ArticleIds.Add(articleId);
            }

            var existingArticleTagKeys = await db.ArticleTags
                .Select(t => new { t.ArticleId, t.TagId })
                .ToListAsync();
            var candidateArticleTags = data.ArticleTags
                .Where(t => !existingArticleTagKeys.Any(k =>
                    k.ArticleId == t.ArticleId && k.TagId == t.TagId))
                .ToList();
            var newArticleTags = FilterArticleTags(candidateArticleTags, fk, logger);
            if (newArticleTags.Count > 0)
                db.ArticleTags.AddRange(newArticleTags);

            var existingCommunityEventIds = await db.CommunityEvents
                .Where(e => e.DeletedAt == null)
                .Select(e => e.Id)
                .ToListAsync();
            var candidateCommunityEvents = data.CommunityEvents
                .Where(e => !existingCommunityEventIds.Contains(e.Id))
                .ToList();
            var newCommunityEvents = FilterCommunityEvents(candidateCommunityEvents, fk, logger);
            var addedCommunityEvents = newCommunityEvents.Count;
            if (newCommunityEvents.Count > 0)
            {
                db.CommunityEvents.AddRange(newCommunityEvents);
                foreach (var eventId in newCommunityEvents.Select(e => e.Id))
                    fk.CommunityEventIds.Add(eventId);
            }

            var existingRegistrationIds = await db.EventRegistrations.Select(r => r.Id).ToListAsync();
            var candidateRegistrations = data.EventRegistrations
                .Where(r => !existingRegistrationIds.Contains(r.Id))
                .ToList();
            var newRegistrations = FilterEventRegistrations(candidateRegistrations, fk, logger);
            if (newRegistrations.Count > 0)
                db.EventRegistrations.AddRange(newRegistrations);

            var existingMediaIds = await db.MediaFiles.Select(m => m.Id).ToListAsync();
            var candidateMedia = data.MediaFiles
                .Where(m => !existingMediaIds.Contains(m.Id))
                .ToList();
            var newMedia = FilterMediaFiles(candidateMedia, fk, logger);
            var addedMedia = newMedia.Count;
            if (newMedia.Count > 0)
                db.MediaFiles.AddRange(newMedia);

            await db.SaveChangesAsync();

            if (addedEvents + newFigures.Count + addedArticles + addedCommunityEvents + addedMedia > 0)
            {
                logger.LogInformation(
                    "Supplemental demo data merged: +{Events} historical events, +{Figures} figures, +{Articles} articles, +{CommunityEvents} community events, +{Media} media files.",
                    addedEvents,
                    newFigures.Count,
                    addedArticles,
                    addedCommunityEvents,
                    addedMedia);
            }
        }
        catch (Exception ex)
        {
            logger.LogError(
                ex,
                "Supplemental demo seed failed; API will continue without merged supplement data.");
        }
    }

    private sealed class SupplementalFkRefs
    {
        public HashSet<Guid> RegionIds { get; init; } = [];
        public HashSet<Guid> PeriodIds { get; init; } = [];
        public HashSet<Guid> TagIds { get; init; } = [];
        public HashSet<Guid> UserIds { get; init; } = [];
        public HashSet<Guid> VeteranIds { get; init; } = [];
        public HashSet<Guid> HistoricalEventIds { get; init; } = [];
        public HashSet<Guid> ArticleIds { get; init; } = [];
        public HashSet<Guid> CommunityEventIds { get; init; } = [];
    }

    private static async Task<SupplementalFkRefs> LoadSupplementalFkRefsAsync(AppDbContext db) => new()
    {
        RegionIds = await db.Regions.Select(r => r.Id).ToHashSetAsync(),
        PeriodIds = await db.HistoricalPeriods.Select(p => p.Id).ToHashSetAsync(),
        TagIds = await db.Tags.Select(t => t.Id).ToHashSetAsync(),
        UserIds = await db.Users.Select(u => u.Id).ToHashSetAsync(),
        VeteranIds = await db.Veterans.Select(v => v.Id).ToHashSetAsync(),
        HistoricalEventIds = await db.HistoricalEvents.Select(e => e.Id).ToHashSetAsync(),
        ArticleIds = await db.Articles.Select(a => a.Id).ToHashSetAsync(),
        CommunityEventIds = await db.CommunityEvents.Select(e => e.Id).ToHashSetAsync(),
    };

    private static List<HistoricalEvent> FilterHistoricalEvents(
        List<HistoricalEvent> candidates,
        SupplementalFkRefs fk,
        ILogger logger)
    {
        var valid = new List<HistoricalEvent>();
        foreach (var item in candidates)
        {
            if (item.PeriodId.HasValue && !fk.PeriodIds.Contains(item.PeriodId.Value))
            {
                logger.LogWarning(
                    "Skipping supplemental historical event {Slug}: PeriodId {PeriodId} not found.",
                    item.Slug,
                    item.PeriodId);
                continue;
            }

            if (item.RegionId.HasValue && !fk.RegionIds.Contains(item.RegionId.Value))
            {
                logger.LogWarning(
                    "Skipping supplemental historical event {Slug}: RegionId {RegionId} not found.",
                    item.Slug,
                    item.RegionId);
                continue;
            }

            valid.Add(item);
        }

        return valid;
    }

    private static List<HistoricalFigure> FilterHistoricalFigures(
        List<HistoricalFigure> candidates,
        SupplementalFkRefs fk,
        ILogger logger)
    {
        var valid = new List<HistoricalFigure>();
        foreach (var item in candidates)
        {
            if (!fk.HistoricalEventIds.Contains(item.HistoricalEventId))
            {
                logger.LogWarning(
                    "Skipping supplemental historical figure {Id}: HistoricalEventId {EventId} not found.",
                    item.Id,
                    item.HistoricalEventId);
                continue;
            }

            valid.Add(item);
        }

        return valid;
    }

    private static List<HistoricalEventTag> FilterHistoricalEventTags(
        List<HistoricalEventTag> candidates,
        SupplementalFkRefs fk,
        ILogger logger)
    {
        var valid = new List<HistoricalEventTag>();
        foreach (var item in candidates)
        {
            if (!fk.HistoricalEventIds.Contains(item.HistoricalEventId))
            {
                logger.LogWarning(
                    "Skipping supplemental event tag: HistoricalEventId {EventId} not found.",
                    item.HistoricalEventId);
                continue;
            }

            if (!fk.TagIds.Contains(item.TagId))
            {
                logger.LogWarning(
                    "Skipping supplemental event tag: TagId {TagId} not found.",
                    item.TagId);
                continue;
            }

            valid.Add(item);
        }

        return valid;
    }

    private static List<Article> FilterArticles(
        List<Article> candidates,
        SupplementalFkRefs fk,
        ILogger logger)
    {
        var valid = new List<Article>();
        foreach (var item in candidates)
        {
            if (!fk.UserIds.Contains(item.AuthorId))
            {
                logger.LogWarning(
                    "Skipping supplemental article {Slug}: AuthorId {AuthorId} not found.",
                    item.Slug,
                    item.AuthorId);
                continue;
            }

            if (item.HistoricalEventId.HasValue
                && !fk.HistoricalEventIds.Contains(item.HistoricalEventId.Value))
            {
                logger.LogWarning(
                    "Skipping supplemental article {Slug}: HistoricalEventId {EventId} not found.",
                    item.Slug,
                    item.HistoricalEventId);
                continue;
            }

            if (item.CommunityEventId.HasValue
                && !fk.CommunityEventIds.Contains(item.CommunityEventId.Value))
            {
                logger.LogWarning(
                    "Skipping supplemental article {Slug}: CommunityEventId {EventId} not found.",
                    item.Slug,
                    item.CommunityEventId);
                continue;
            }

            valid.Add(item);
        }

        return valid;
    }

    private static List<ArticleTag> FilterArticleTags(
        List<ArticleTag> candidates,
        SupplementalFkRefs fk,
        ILogger logger)
    {
        var valid = new List<ArticleTag>();
        foreach (var item in candidates)
        {
            if (!fk.ArticleIds.Contains(item.ArticleId))
            {
                logger.LogWarning(
                    "Skipping supplemental article tag: ArticleId {ArticleId} not found.",
                    item.ArticleId);
                continue;
            }

            if (!fk.TagIds.Contains(item.TagId))
            {
                logger.LogWarning(
                    "Skipping supplemental article tag: TagId {TagId} not found.",
                    item.TagId);
                continue;
            }

            valid.Add(item);
        }

        return valid;
    }

    private static List<CommunityEvent> FilterCommunityEvents(
        List<CommunityEvent> candidates,
        SupplementalFkRefs fk,
        ILogger logger)
    {
        var valid = new List<CommunityEvent>();
        foreach (var item in candidates)
        {
            if (!fk.UserIds.Contains(item.CreatedBy))
            {
                logger.LogWarning(
                    "Skipping supplemental community event {Id}: CreatedBy {UserId} not found.",
                    item.Id,
                    item.CreatedBy);
                continue;
            }

            if (item.RegionId.HasValue && !fk.RegionIds.Contains(item.RegionId.Value))
            {
                logger.LogWarning(
                    "Skipping supplemental community event {Id}: RegionId {RegionId} not found.",
                    item.Id,
                    item.RegionId);
                continue;
            }

            valid.Add(item);
        }

        return valid;
    }

    private static List<EventRegistration> FilterEventRegistrations(
        List<EventRegistration> candidates,
        SupplementalFkRefs fk,
        ILogger logger)
    {
        var valid = new List<EventRegistration>();
        foreach (var item in candidates)
        {
            if (!fk.CommunityEventIds.Contains(item.EventId))
            {
                logger.LogWarning(
                    "Skipping supplemental registration {Id}: EventId {EventId} not found.",
                    item.Id,
                    item.EventId);
                continue;
            }

            if (item.VeteranId.HasValue && !fk.VeteranIds.Contains(item.VeteranId.Value))
            {
                logger.LogWarning(
                    "Skipping supplemental registration {Id}: VeteranId {VeteranId} not found.",
                    item.Id,
                    item.VeteranId);
                continue;
            }

            if (!fk.UserIds.Contains(item.UserId))
            {
                logger.LogWarning(
                    "Skipping supplemental registration {Id}: UserId {UserId} not found.",
                    item.Id,
                    item.UserId);
                continue;
            }

            valid.Add(item);
        }

        return valid;
    }

    private static List<MediaFile> FilterMediaFiles(
        List<MediaFile> candidates,
        SupplementalFkRefs fk,
        ILogger logger)
    {
        var valid = new List<MediaFile>();
        foreach (var item in candidates)
        {
            if (!fk.UserIds.Contains(item.UploadedBy))
            {
                logger.LogWarning(
                    "Skipping supplemental media {Id}: UploadedBy {UploadedBy} not found.",
                    item.Id,
                    item.UploadedBy);
                continue;
            }

            item.UploaderId = item.UploadedBy;
            valid.Add(item);
        }

        return valid;
    }

    /// <summary>
    /// Sync registration audience from seed JSON onto existing community events (dev only).
    /// </summary>
    public static async Task EnsureRegistrationAudiencesFromSeedAsync(AppDbContext db, IWebHostEnvironment env, ILogger logger)
    {
        if (!env.IsDevelopment())
            return;

        var audiences = new Dictionary<Guid, string>();
        foreach (var fileName in new[] { "demo_data.json", "demo_data_supplement.json" })
        {
            var seedPath = Path.Combine(env.ContentRootPath, "Data", "Seed", fileName);
            if (!File.Exists(seedPath))
                continue;

            var json = await File.ReadAllTextAsync(seedPath);
            var data = JsonSerializer.Deserialize<DemoSeedData>(json, JsonOptions);
            if (data == null)
                continue;

            foreach (var ev in data.CommunityEvents)
            {
                if (!string.IsNullOrWhiteSpace(ev.RegistrationAudience))
                    audiences[ev.Id] = ev.RegistrationAudience;
            }
        }

        if (audiences.Count == 0)
            return;

        var updated = 0;
        foreach (var (eventId, audience) in audiences)
        {
            var entity = await db.CommunityEvents.FirstOrDefaultAsync(e => e.Id == eventId);
            if (entity == null || entity.RegistrationAudience == audience)
                continue;

            entity.RegistrationAudience = audience;
            updated++;
        }

        if (updated > 0)
        {
            await db.SaveChangesAsync();
            logger.LogInformation("Patched registration audience on {Count} community events from seed.", updated);
        }
    }

    /// <summary>
    /// Idempotent dev fix: ensure user home portal has ≥3 upcoming events and ≥3 active veterans with quotes.
    /// </summary>
    public static async Task EnsureHomePortalDemoDataAsync(AppDbContext db, IWebHostEnvironment env, ILogger logger)
    {
        if (!env.IsDevelopment())
            return;

        var seedPath = Path.Combine(env.ContentRootPath, "Data", "Seed", "demo_data_supplement.json");
        if (!File.Exists(seedPath))
            return;

        var json = await File.ReadAllTextAsync(seedPath);
        var data = JsonSerializer.Deserialize<DemoSeedData>(json, JsonOptions);
        if (data == null)
            return;

        NormalizeSeedDateTimes(data);

        var regionIdMap = await SeedRegionIdMap.LoadAsync(db, env);
        var now = DateTime.UtcNow;
        var eventTemplates = data.CommunityEvents
            .Where(e => HomePortalCommunityEventIds.Contains(e.Id))
            .ToDictionary(e => e.Id);
        var veteranTemplates = data.Veterans
            .Where(v => HomePortalVeteranIds.Contains(v.Id))
            .ToDictionary(v => v.Id);

        var insertedEvents = 0;
        var fixedEvents = 0;
        foreach (var template in eventTemplates.Values)
        {
            var entity = await db.CommunityEvents.FirstOrDefaultAsync(e => e.Id == template.Id);
            if (entity == null)
            {
                db.CommunityEvents.Add(CloneCommunityEvent(template, regionIdMap));
                insertedEvents++;
                continue;
            }

            if (entity.DeletedAt != null
                || entity.Status != "upcoming"
                || entity.EventDate <= now
                || entity.RegistrationAudience != template.RegistrationAudience)
            {
                ApplyCommunityEventTemplate(entity, template, regionIdMap);
                fixedEvents++;
            }
        }

        var insertedVeterans = 0;
        var restoredVeterans = 0;
        foreach (var template in veteranTemplates.Values)
        {
            var entity = await db.Veterans.FirstOrDefaultAsync(v => v.Id == template.Id);
            if (entity == null)
            {
                var veteran = CloneVeteran(template);
                if (veteran.UserId is { } userId && !SeedUserIds.Contains(userId))
                    veteran.UserId = null;
                db.Veterans.Add(veteran);
                insertedVeterans++;
                continue;
            }

            var changed = false;
            if (entity.DeletedAt != null)
            {
                entity.DeletedAt = null;
                changed = true;
            }
            if (entity.Status != "active")
            {
                entity.Status = "active";
                changed = true;
            }
            if (string.IsNullOrWhiteSpace(entity.Achievements)
                && !string.IsNullOrWhiteSpace(template.Achievements))
            {
                entity.Achievements = template.Achievements;
                changed = true;
            }
            if (changed)
                restoredVeterans++;
        }

        var patchedAchievements = 0;
        foreach (var (veteranId, quote) in HomePortalVeteranAchievementPatches)
        {
            var entity = await db.Veterans.FirstOrDefaultAsync(v => v.Id == veteranId);
            if (entity == null || !string.IsNullOrWhiteSpace(entity.Achievements))
                continue;
            entity.Achievements = quote;
            if (entity.Status != "active")
                entity.Status = "active";
            if (entity.DeletedAt != null)
                entity.DeletedAt = null;
            patchedAchievements++;
        }

        await db.SaveChangesAsync();

        foreach (var template in data.ServiceHistories.Where(s =>
                     veteranTemplates.ContainsKey(s.VeteranId)))
        {
            if (await db.ServiceHistories.AnyAsync(s => s.Id == template.Id))
                continue;
            db.ServiceHistories.Add(CloneServiceHistory(template, regionIdMap));
        }

        await db.SaveChangesAsync();

        var upcomingCount = await db.CommunityEvents.CountAsync(e =>
            e.DeletedAt == null && e.Status == "upcoming" && e.EventDate > now);
        var activeVeteranCount = await db.Veterans.CountAsync(v =>
            v.DeletedAt == null && v.Status == "active");

        if (insertedEvents + fixedEvents + insertedVeterans + restoredVeterans + patchedAchievements > 0)
        {
            logger.LogInformation(
                "Home portal demo data ensured: +{InsertedEvents} events, fixed {FixedEvents}, +{InsertedVeterans} veterans, restored {RestoredVeterans}, patched {PatchedAchievements} veteran quotes. Totals: {UpcomingEvents} upcoming events, {ActiveVeterans} active veterans.",
                insertedEvents,
                fixedEvents,
                insertedVeterans,
                restoredVeterans,
                patchedAchievements,
                upcomingCount,
                activeVeteranCount);
        }
        else if (upcomingCount < 3 || activeVeteranCount < 3)
        {
            logger.LogWarning(
                "Home portal demo data still sparse: {UpcomingEvents} upcoming events, {ActiveVeterans} active veterans.",
                upcomingCount,
                activeVeteranCount);
        }
    }

    private static CommunityEvent CloneCommunityEvent(CommunityEvent source, SeedRegionIdMap regionIdMap) =>
        new()
        {
            Id = source.Id,
            CreatedBy = source.CreatedBy,
            Title = source.Title,
            Description = source.Description,
            EventType = source.EventType,
            Location = source.Location,
            RegionId = regionIdMap.Resolve(source.RegionId),
            EventDate = source.EventDate,
            MaxParticipants = source.MaxParticipants,
            RegistrationAudience = source.RegistrationAudience,
            Status = source.Status,
            CreatedAt = source.CreatedAt,
            UpdatedAt = source.UpdatedAt,
            DeletedAt = source.DeletedAt,
        };

    private static void ApplyCommunityEventTemplate(
        CommunityEvent entity,
        CommunityEvent template,
        SeedRegionIdMap regionIdMap)
    {
        entity.DeletedAt = null;
        entity.Status = "upcoming";
        entity.Title = template.Title;
        entity.Description = template.Description;
        entity.EventType = template.EventType;
        entity.Location = template.Location;
        entity.RegionId = regionIdMap.Resolve(template.RegionId);
        entity.EventDate = template.EventDate;
        entity.MaxParticipants = template.MaxParticipants;
        entity.RegistrationAudience = template.RegistrationAudience;
        entity.UpdatedAt = DateTime.UtcNow;
    }

    private static Veteran CloneVeteran(Veteran source) =>
        new()
        {
            Id = source.Id,
            UserId = source.UserId,
            FullName = source.FullName,
            BirthYear = source.BirthYear,
            DeathYear = source.DeathYear,
            Hometown = source.Hometown,
            Achievements = source.Achievements,
            Status = source.Status,
            CreatedAt = source.CreatedAt,
            UpdatedAt = source.UpdatedAt,
            DeletedAt = source.DeletedAt,
        };

    private static ServiceHistory CloneServiceHistory(ServiceHistory source, SeedRegionIdMap regionIdMap) =>
        new()
        {
            Id = source.Id,
            VeteranId = source.VeteranId,
            UnitId = source.UnitId,
            RegionId = regionIdMap.Resolve(source.RegionId),
            PeriodId = source.PeriodId,
            StartYear = source.StartYear,
            EndYear = source.EndYear,
            RoleTitle = source.RoleTitle,
            Note = source.Note,
        };

    /// <summary>
    /// Idempotent dev enrichment: copy portal images, attach media to entities, fill missing metadata.
    /// Runs on fresh seed and on existing DBs that lack demo media.
    /// </summary>
    public static async Task EnsureDemoEnrichmentAsync(AppDbContext db, IWebHostEnvironment env, ILogger logger)
    {
        if (!env.IsDevelopment())
            return;

        var sourceDir = Path.GetFullPath(Path.Combine(env.ContentRootPath, "..", "CCB_WEB", "public", "user-home"));
        var destDir = Path.Combine(env.ContentRootPath, "wwwroot", "uploads", "user-home");
        CopySeedAssets(sourceDir, destDir, logger);

        var images = GetSeedImageFiles(destDir);
        if (images.Count == 0)
        {
            logger.LogWarning("No seed images in {DestDir}; skipping demo media enrichment.", destDir);
            return;
        }

        await EnrichHistoricalEventMetadataAsync(db, logger);
        await PublishPendingDemoArticlesAsync(db, logger);

        var adminId = Guid.Parse("11111111-1111-1111-1111-111111111111");
        var imageIndex = 0;
        string NextImage() => images[imageIndex++ % images.Count];
        string NextImageUrl() => $"/uploads/user-home/{NextImage()}";

        var historicalEvents = await db.HistoricalEvents
            .Where(e => e.DeletedAt == null)
            .OrderBy(e => e.Slug)
            .ToListAsync();
        foreach (var historicalEvent in historicalEvents)
        {
            if (string.IsNullOrWhiteSpace(historicalEvent.ImageUrl))
                historicalEvent.ImageUrl = NextImageUrl();
            await AddEntityMediaIfMissingAsync(db, adminId, destDir, "historical_event", historicalEvent.Id, NextImage());
        }

        var historicalFigures = await db.HistoricalFigures
            .OrderBy(f => f.Name)
            .ToListAsync();
        foreach (var figure in historicalFigures)
        {
            if (string.IsNullOrWhiteSpace(figure.ImageUrl))
                figure.ImageUrl = NextImageUrl();
        }

        var communityEvents = await db.CommunityEvents
            .Where(e => e.DeletedAt == null)
            .OrderBy(e => e.Title)
            .ToListAsync();
        foreach (var communityEvent in communityEvents)
        {
            await AddEntityMediaIfMissingAsync(db, adminId, destDir, "community_event", communityEvent.Id, NextImage());
        }

        var articles = await db.Articles
            .Where(a => a.DeletedAt == null && a.Status == "published")
            .OrderBy(a => a.Slug)
            .ToListAsync();
        foreach (var article in articles)
        {
            if (string.IsNullOrWhiteSpace(article.ImageUrl))
                article.ImageUrl = NextImageUrl();
            await AddEntityMediaIfMissingAsync(db, adminId, destDir, "article", article.Id, NextImage());
        }

        var orphanMediaCount = await db.MediaFiles.CountAsync(m =>
            m.EntityId == null && m.FileUrl.Contains("/uploads/user-home/"));
        if (orphanMediaCount < 3)
        {
            for (var i = orphanMediaCount; i < 3; i++)
                db.MediaFiles.Add(CreateMediaFile(adminId, destDir, NextImage(), null, null));
        }

        var seedUsers = await db.Users
            .Where(u => SeedUserIds.Contains(u.Id))
            .OrderBy(u => u.Email)
            .ToListAsync();
        foreach (var user in seedUsers)
        {
            if (string.IsNullOrWhiteSpace(user.AvatarUrl))
                user.AvatarUrl = NextImageUrl();
        }

        await db.SaveChangesAsync();
        logger.LogInformation(
            "Demo media enrichment applied using {Count} images from user-home.",
            images.Count);
    }

    private static void CopySeedAssets(string sourceDir, string destDir, ILogger logger)
    {
        if (!Directory.Exists(sourceDir))
        {
            logger.LogDebug("Seed image source not found at {SourceDir}.", sourceDir);
            return;
        }

        Directory.CreateDirectory(destDir);
        foreach (var sourcePath in Directory.EnumerateFiles(sourceDir))
        {
            var fileName = Path.GetFileName(sourcePath);
            if (fileName is "drum-pattern.png" or "military-panels.png")
                continue;

            var ext = Path.GetExtension(fileName).ToLowerInvariant();
            if (ext is not (".jpg" or ".jpeg" or ".png" or ".webp"))
                continue;

            var destPath = Path.Combine(destDir, fileName);
            if (!File.Exists(destPath) || new FileInfo(sourcePath).Length != new FileInfo(destPath).Length)
                File.Copy(sourcePath, destPath, overwrite: true);
        }
    }

    private static List<string> GetSeedImageFiles(string destDir)
    {
        if (!Directory.Exists(destDir))
            return [];

        return Directory.GetFiles(destDir)
            .Select(Path.GetFileName)
            .Where(name => name is not null && name is not "drum-pattern.png" and not "military-panels.png")
            .OrderBy(name => name, StringComparer.Ordinal)
            .Select(name => name!)
            .ToList();
    }

    private const int PortalHistoryYearMin = 1890;
    private const int PortalHistoryYearMax = 1975;

    /// <summary>
    /// Idempotent: sync demo historical events from seed JSON (1890–1975 portal range).
    /// </summary>
    public static Task AlignPortalHistoricalEventsOnStartupAsync(
        AppDbContext db,
        IWebHostEnvironment env,
        ILogger logger) =>
        AlignPortalHistoricalEventsAsync(db, env, logger);

    private static async Task AlignPortalHistoricalEventsAsync(
        AppDbContext db,
        IWebHostEnvironment env,
        ILogger logger)
    {
        var patchesById = new Dictionary<Guid, HistoricalEvent>();
        foreach (var fileName in new[] { "demo_data.json", "demo_data_supplement.json" })
        {
            var path = Path.Combine(env.ContentRootPath, "Data", "Seed", fileName);
            if (!File.Exists(path))
                continue;

            var json = await File.ReadAllTextAsync(path);
            var data = JsonSerializer.Deserialize<DemoSeedData>(json, JsonOptions);
            if (data == null)
                continue;

            foreach (var seedEvent in data.HistoricalEvents)
                patchesById[seedEvent.Id] = seedEvent;
        }

        if (patchesById.Count == 0)
            return;

        var validPeriodIds = await db.HistoricalPeriods.Select(p => p.Id).ToHashSetAsync();
        var regionIdMap = await SeedRegionIdMap.LoadAsync(db, env);

        var patchIds = patchesById.Keys.ToList();
        var events = await db.HistoricalEvents
            .Where(e => e.DeletedAt == null && patchIds.Contains(e.Id))
            .ToListAsync();

        var updated = 0;
        foreach (var entity in events)
        {
            if (!patchesById.TryGetValue(entity.Id, out var patch))
                continue;

            entity.Title = patch.Title;
            entity.Slug = patch.Slug;
            entity.Overview = patch.Overview;
            entity.HistoricalContext = patch.HistoricalContext;
            entity.KeyDevelopments = patch.KeyDevelopments;
            entity.YearStart = patch.YearStart;
            entity.YearEnd = patch.YearEnd;
            if (patch.PeriodId.HasValue && !validPeriodIds.Contains(patch.PeriodId.Value))
            {
                logger.LogWarning(
                    "Align portal history: PeriodId {PeriodId} not found for event {Slug}, keeping existing.",
                    patch.PeriodId,
                    patch.Slug);
            }
            else
            {
                entity.PeriodId = patch.PeriodId;
            }

            if (patch.RegionId.HasValue)
            {
                if (regionIdMap.Resolve(patch.RegionId) is { } resolvedRegionId)
                    entity.RegionId = resolvedRegionId;
                else
                    logger.LogWarning(
                        "Align portal history: RegionId {RegionId} not found for event {Slug}, keeping existing.",
                        patch.RegionId,
                        patch.Slug);
            }
            else
            {
                entity.RegionId = null;
            }
            entity.Status = patch.Status;
            if (!string.IsNullOrWhiteSpace(patch.ImageUrl))
                entity.ImageUrl = patch.ImageUrl;
            updated++;
        }

        var portalPeriodId = Guid.Parse("77777777-0000-0000-0000-000000000001");
        var portalPeriod = await db.HistoricalPeriods.FindAsync(portalPeriodId);
        if (portalPeriod != null)
        {
            portalPeriod.Name = "Hình thành và chuẩn bị cách mạng";
            portalPeriod.YearStart = PortalHistoryYearMin;
            portalPeriod.YearEnd = 1945;
            portalPeriod.Description = "Từ ngày sinh Chủ tịch Hồ Chí Minh đến Cách mạng Tháng Tám";
        }

        var staleDemoEvents = await db.HistoricalEvents
            .Where(e =>
                e.DeletedAt == null
                && e.Status == "published"
                && !patchIds.Contains(e.Id)
                && (e.YearStart < PortalHistoryYearMin || e.YearStart > PortalHistoryYearMax))
            .ToListAsync();

        foreach (var stale in staleDemoEvents)
        {
            stale.Status = "draft";
            updated++;
        }

        if (updated > 0 || portalPeriod != null)
        {
            await db.SaveChangesAsync();
            logger.LogInformation(
                "Portal history demo aligned: {Count} updates, range {Min}–{Max}.",
                updated,
                PortalHistoryYearMin,
                PortalHistoryYearMax);
        }
    }

    private static async Task EnrichHistoricalEventMetadataAsync(AppDbContext db, ILogger logger)
    {
        var metadataBySlug = new Dictionary<string, (Guid PeriodId, Guid RegionId)>
        {
            ["ngay-sinh-ho-chi-minh-1890"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000001"),
                Guid.Parse("66666666-0000-0000-0000-000000000004")),
            ["ra-di-tim-duong-cuu-nuoc-1911"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000001"),
                Guid.Parse("473d766c-5142-4066-8dd7-42a089cbd2c8")),
            ["thanh-lap-dang-cong-san-viet-nam-1930"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000001"),
                Guid.Parse("66666666-0000-0000-0000-000000000004")),
            ["phong-trao-dong-khoi-1960"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000003"),
                Guid.Parse("473d766c-5142-4066-8dd7-42a089cbd2c8")),
            ["hiep-dinh-paris-1973"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000003"),
                Guid.Parse("66666666-0000-0000-0000-000000000002")),
            ["chien-thang-dien-bien-phu"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000002"),
                Guid.Parse("66666666-0000-0000-0000-000000000003")),
            ["tuyen-ngon-doc-lap-1945"] = (
                Guid.Parse("55a21485-fe6c-4ba1-9b47-616759a4b0c0"),
                Guid.Parse("66666666-0000-0000-0000-000000000004")),
            ["dai-thang-mua-xuan-1975"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000003"),
                Guid.Parse("473d766c-5142-4066-8dd7-42a089cbd2c8")),
            ["khoi-nghia-yen-bai-1930"] = (
                Guid.Parse("55a21485-fe6c-4ba1-9b47-616759a4b0c0"),
                Guid.Parse("66666666-0000-0000-0000-000000000004")),
            ["hiep-dinh-geneve-1954"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000002"),
                Guid.Parse("66666666-0000-0000-0000-000000000001")),
            ["tong-tien-cong-tet-mau-than-1968"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000003"),
                Guid.Parse("473d766c-5142-4066-8dd7-42a089cbd2c8")),
            ["dien-bien-phu-tren-khong-1972"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000003"),
                Guid.Parse("66666666-0000-0000-0000-000000000002")),
            ["dia-dao-cu-chi"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000003"),
                Guid.Parse("4f876308-26d2-4210-bb50-187a4d17481c")),
            ["chien-tranh-bien-gioi-1979"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000004"),
                Guid.Parse("66666666-0000-0000-0000-000000000003")),
        };

        var validPeriodIds = await db.HistoricalPeriods
            .Select(p => p.Id)
            .ToHashSetAsync();
        var validRegionIds = await db.Regions
            .Select(r => r.Id)
            .ToHashSetAsync();

        var events = await db.HistoricalEvents
            .Where(e => e.DeletedAt == null)
            .ToListAsync();

        var updated = 0;
        foreach (var historicalEvent in events)
        {
            if (!metadataBySlug.TryGetValue(historicalEvent.Slug, out var meta))
                continue;

            var changed = false;
            if (historicalEvent.PeriodId == null && validPeriodIds.Contains(meta.PeriodId))
            {
                historicalEvent.PeriodId = meta.PeriodId;
                changed = true;
            }
            if (historicalEvent.RegionId == null && validRegionIds.Contains(meta.RegionId))
            {
                historicalEvent.RegionId = meta.RegionId;
                changed = true;
            }
            if (changed)
                updated++;
        }

        if (updated > 0)
            logger.LogInformation("Filled period/region metadata for {Count} historical events.", updated);
    }

    private static async Task PublishPendingDemoArticlesAsync(AppDbContext db, ILogger logger)
    {
        var drafts = await db.Articles
            .Where(a => a.DeletedAt == null && a.Status == "draft" && a.HistoricalEventId != null)
            .ToListAsync();

        if (drafts.Count == 0)
            return;

        foreach (var article in drafts)
        {
            article.Status = "published";
            article.PublishedAt ??= DateTime.UtcNow;
        }

        logger.LogInformation("Published {Count} demo articles that were still draft.", drafts.Count);
    }

    private static async Task AddEntityMediaIfMissingAsync(
        AppDbContext db,
        Guid adminId,
        string destDir,
        string entityType,
        Guid entityId,
        string fileName)
    {
        var exists = await db.MediaFiles.AnyAsync(m =>
            m.EntityType == entityType && m.EntityId == entityId);
        if (exists)
            return;

        db.MediaFiles.Add(CreateMediaFile(adminId, destDir, fileName, entityType, entityId));
    }

    private static MediaFile CreateMediaFile(
        Guid adminId,
        string destDir,
        string fileName,
        string? entityType,
        Guid? entityId)
    {
        var filePath = Path.Combine(destDir, fileName);
        var fileSize = File.Exists(filePath) ? new FileInfo(filePath).Length : 0L;
        var extension = Path.GetExtension(fileName).ToLowerInvariant();
        var fileType = extension switch
        {
            ".mp4" or ".webm" or ".mov" => "video",
            ".pdf" or ".doc" or ".docx" => "document",
            _ => "image",
        };

        return new MediaFile
        {
            Id = Guid.NewGuid(),
            UploadedBy = adminId,
            UploaderId = adminId,
            FileUrl = $"/uploads/user-home/{fileName}",
            FileType = fileType,
            OriginalName = fileName,
            FileSize = fileSize,
            EntityType = entityType,
            EntityId = entityId,
            CreatedAt = DateTime.UtcNow,
        };
    }

    /// <summary>
    /// JSON seed uses offset datetimes (+07:00) which deserialize as Kind=Local;
    /// Npgsql requires UTC for timestamptz columns.
    /// </summary>
    private static void NormalizeSeedDateTimes(DemoSeedData data)
    {
        foreach (var unit in data.MilitaryUnits)
            unit.CreatedAt = ToUtc(unit.CreatedAt);

        foreach (var veteran in data.Veterans)
        {
            veteran.CreatedAt = ToUtc(veteran.CreatedAt);
            veteran.UpdatedAt = ToUtc(veteran.UpdatedAt);
            veteran.DeletedAt = ToUtc(veteran.DeletedAt);
        }

        foreach (var historicalEvent in data.HistoricalEvents)
        {
            historicalEvent.CreatedAt = ToUtc(historicalEvent.CreatedAt);
            historicalEvent.UpdatedAt = ToUtc(historicalEvent.UpdatedAt);
            historicalEvent.DeletedAt = ToUtc(historicalEvent.DeletedAt);
        }

        foreach (var figure in data.HistoricalFigures)
            figure.CreatedAt = ToUtc(figure.CreatedAt);

        foreach (var communityEvent in data.CommunityEvents)
        {
            communityEvent.EventDate = ToUtc(communityEvent.EventDate);
            communityEvent.CreatedAt = ToUtc(communityEvent.CreatedAt);
            communityEvent.UpdatedAt = ToUtc(communityEvent.UpdatedAt);
            communityEvent.DeletedAt = ToUtc(communityEvent.DeletedAt);
        }

        foreach (var registration in data.EventRegistrations)
            registration.RegisteredAt = ToUtc(registration.RegisteredAt);

        foreach (var article in data.Articles)
        {
            article.PublishedAt = ToUtc(article.PublishedAt);
            article.CreatedAt = ToUtc(article.CreatedAt);
            article.UpdatedAt = ToUtc(article.UpdatedAt);
            article.DeletedAt = ToUtc(article.DeletedAt);
        }

        foreach (var connection in data.VeteranConnections)
            connection.CreatedAt = ToUtc(connection.CreatedAt);

        foreach (var media in data.MediaFiles)
            media.CreatedAt = ToUtc(media.CreatedAt);
    }

    private static void HydrateEventRegistrationUserIds(DemoSeedData data)
    {
        if (data.EventRegistrations.Count == 0)
            return;

        var veteranUsers = data.Veterans
            .Where(v => v.UserId.HasValue)
            .ToDictionary(v => v.Id, v => v.UserId!.Value);

        var fallbackUserId = Guid.Parse("11111111-1111-1111-1111-111111111111");

        foreach (var registration in data.EventRegistrations)
        {
            if (registration.UserId != Guid.Empty)
                continue;

            if (registration.VeteranId.HasValue &&
                veteranUsers.TryGetValue(registration.VeteranId.Value, out var userId))
            {
                registration.UserId = userId;
                continue;
            }

            registration.UserId = fallbackUserId;
        }
    }

    private static DateTime ToUtc(DateTime value) =>
        value.Kind switch
        {
            DateTimeKind.Utc => value,
            DateTimeKind.Local => value.ToUniversalTime(),
            _ => DateTime.SpecifyKind(value, DateTimeKind.Utc)
        };

    private static DateTime? ToUtc(DateTime? value) =>
        value is { } dt ? ToUtc(dt) : null;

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
        public List<MediaFile> MediaFiles { get; set; } = [];
    }
}
