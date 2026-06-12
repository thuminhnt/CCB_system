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

        NormalizeSeedDateTimes(data);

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

            await db.SaveChangesAsync();

            if (addedEvents + newFigures.Count + addedArticles + addedCommunityEvents > 0)
            {
                logger.LogInformation(
                    "Supplemental demo data merged: +{Events} historical events, +{Figures} figures, +{Articles} articles, +{CommunityEvents} community events.",
                    addedEvents,
                    newFigures.Count,
                    addedArticles,
                    addedCommunityEvents);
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

            if (!fk.VeteranIds.Contains(item.VeteranId))
            {
                logger.LogWarning(
                    "Skipping supplemental registration {Id}: VeteranId {VeteranId} not found.",
                    item.Id,
                    item.VeteranId);
                continue;
            }

            valid.Add(item);
        }

        return valid;
    }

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

    private static async Task EnrichHistoricalEventMetadataAsync(AppDbContext db, ILogger logger)
    {
        var metadataBySlug = new Dictionary<string, (Guid PeriodId, Guid RegionId)>
        {
            ["khoi-nghia-hai-ba-trung"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000001"),
                Guid.Parse("66666666-0000-0000-0000-000000000004")),
            ["chien-thang-bach-dang-938"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000001"),
                Guid.Parse("66666666-0000-0000-0000-000000000001")),
            ["chien-thang-dien-bien-phu"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000002"),
                Guid.Parse("66666666-0000-0000-0000-000000000003")),
            ["tuyen-ngon-doc-lap-1945"] = (
                Guid.Parse("55a21485-fe6c-4ba1-9b47-616759a4b0c0"),
                Guid.Parse("66666666-0000-0000-0000-000000000004")),
            ["dai-thang-mua-xuan-1975"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000003"),
                Guid.Parse("473d766c-5142-4066-8dd7-42a089cbd2c8")),
            ["chien-thang-nham-dan-1288"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000001"),
                Guid.Parse("66666666-0000-0000-0000-000000000002")),
            ["chien-thang-lam-son-1428"] = (
                Guid.Parse("77777777-0000-0000-0000-000000000001"),
                Guid.Parse("f1fb5461-3ddb-45d5-8223-eeebee6023a3")),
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
                Guid.Parse("77777777-0000-0000-0000-000000000004"),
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
    }
}
