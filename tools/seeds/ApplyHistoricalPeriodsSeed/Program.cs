using System.Text.Json;
using Npgsql;

var repoRoot = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "..", ".."));
var seedPath = Path.Combine(repoRoot, "CCB_API", "Data", "Seed", "demo_data.json");
var connectionString = args.FirstOrDefault(arg => arg.StartsWith("--connection=", StringComparison.OrdinalIgnoreCase))?["--connection=".Length..]
    ?? "Host=localhost;Port=5432;Database=ccb_system;Username=postgres;Password=123123";

if (!File.Exists(seedPath))
    throw new FileNotFoundException("Seed file not found.", seedPath);

await using var connection = new NpgsqlConnection(connectionString);
await connection.OpenAsync();

var json = await File.ReadAllTextAsync(seedPath);
using var document = JsonDocument.Parse(json);
var root = document.RootElement;

var periods = root.GetProperty("historicalPeriods").EnumerateArray()
    .Select(p => new PeriodSeed(
        Guid.Parse(p.GetProperty("Id").GetString()!),
        p.GetProperty("Name").GetString()!,
        p.GetProperty("YearStart").GetInt32(),
        p.GetProperty("YearEnd").GetInt32(),
        p.TryGetProperty("Description", out var description) && description.ValueKind != JsonValueKind.Null
            ? description.GetString()
            : null))
    .ToList();

await ExecuteAsync(connection, """
    UPDATE "ServiceHistories" SET "PeriodId" = NULL;
    UPDATE "HistoricalEvents" SET "PeriodId" = NULL;
    DELETE FROM "HistoricalPeriods";
    """);

foreach (var period in periods)
{
    await using var command = new NpgsqlCommand("""
        INSERT INTO "HistoricalPeriods" ("Id", "Name", "YearStart", "YearEnd", "Description")
        VALUES (@id, @name, @yearStart, @yearEnd, @description)
        """, connection);
    command.Parameters.AddWithValue("id", period.Id);
    command.Parameters.AddWithValue("name", period.Name);
    command.Parameters.AddWithValue("yearStart", period.YearStart);
    command.Parameters.AddWithValue("yearEnd", period.YearEnd);
    command.Parameters.AddWithValue("description", (object?)period.Description ?? DBNull.Value);
    await command.ExecuteNonQueryAsync();
}

var serviceHistories = await LoadYearRangesAsync(connection, """
    SELECT "Id", "StartYear", "EndYear" FROM "ServiceHistories" WHERE "StartYear" IS NOT NULL
    """);

foreach (var record in serviceHistories)
{
    if (ResolvePeriodId(record.StartYear, record.EndYear, periods) is not Guid periodId)
        continue;

    await using var command = new NpgsqlCommand(
        """UPDATE "ServiceHistories" SET "PeriodId" = @periodId WHERE "Id" = @id""",
        connection);
    command.Parameters.AddWithValue("periodId", periodId);
    command.Parameters.AddWithValue("id", record.Id);
    await command.ExecuteNonQueryAsync();
}

var historicalEvents = await LoadYearRangesAsync(connection, """
    SELECT "Id", "YearStart", "YearEnd" FROM "HistoricalEvents" WHERE "YearStart" IS NOT NULL
    """);

foreach (var record in historicalEvents)
{
    if (ResolvePeriodId(record.StartYear, record.EndYear, periods) is not Guid periodId)
        continue;

    await using var command = new NpgsqlCommand(
        """UPDATE "HistoricalEvents" SET "PeriodId" = @periodId WHERE "Id" = @id""",
        connection);
    command.Parameters.AddWithValue("periodId", periodId);
    command.Parameters.AddWithValue("id", record.Id);
    await command.ExecuteNonQueryAsync();
}

Console.WriteLine($"Applied {periods.Count} historical periods to database.");

static Guid? ResolvePeriodId(int year, int? endYear, IReadOnlyList<PeriodSeed> periods)
{
    foreach (var period in periods)
    {
        if (year < period.YearStart || year > period.YearEnd)
            continue;
        if (endYear is not null && endYear > period.YearEnd)
            continue;
        return period.Id;
    }

    return null;
}

static async Task<List<YearRangeRecord>> LoadYearRangesAsync(NpgsqlConnection connection, string sql)
{
    await using var command = new NpgsqlCommand(sql, connection);
    await using var reader = await command.ExecuteReaderAsync();
    var records = new List<YearRangeRecord>();
    while (await reader.ReadAsync())
    {
        records.Add(new YearRangeRecord(
            reader.GetGuid(0),
            reader.GetInt32(1),
            reader.IsDBNull(2) ? null : reader.GetInt32(2)));
    }

    return records;
}

static async Task ExecuteAsync(NpgsqlConnection connection, string sql)
{
    await using var command = new NpgsqlCommand(sql, connection);
    await command.ExecuteNonQueryAsync();
}

internal sealed record PeriodSeed(Guid Id, string Name, int YearStart, int YearEnd, string? Description);
internal sealed record YearRangeRecord(Guid Id, int StartYear, int? EndYear);
