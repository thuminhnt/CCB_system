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

await ExecuteAsync(connection, """
    UPDATE "ServiceHistories" SET "UnitId" = NULL, "RegionId" = NULL;
    UPDATE "HistoricalEvents" SET "RegionId" = NULL;
    UPDATE "CommunityEvents" SET "RegionId" = NULL;
    DELETE FROM "MilitaryUnits";
    DELETE FROM "Regions";
    """);

var regionCount = 0;
foreach (var region in root.GetProperty("regions").EnumerateArray())
{
    await using var command = new NpgsqlCommand("""
        INSERT INTO "Regions" ("Id", "Name", "Type", "Coordinates", "ParentId")
        VALUES (@id, @name, @type, @coordinates, NULL)
        """, connection);
    command.Parameters.AddWithValue("id", Guid.Parse(region.GetProperty("Id").GetString()!));
    command.Parameters.AddWithValue("name", region.GetProperty("Name").GetString()!);
    command.Parameters.AddWithValue("type", region.GetProperty("Type").GetString()!);
    command.Parameters.AddWithValue(
        "coordinates",
        region.TryGetProperty("Coordinates", out var coordinates) && coordinates.ValueKind != JsonValueKind.Null
            ? coordinates.GetString()!
            : DBNull.Value);
    await command.ExecuteNonQueryAsync();
    regionCount++;
}

var unitCount = 0;
foreach (var unit in root.GetProperty("militaryUnits").EnumerateArray())
{
    await using var command = new NpgsqlCommand("""
        INSERT INTO "MilitaryUnits" ("Id", "Name", "Code", "Description", "ParentId", "CreatedAt")
        VALUES (@id, @name, @code, @description, NULL, @createdAt)
        """, connection);
    command.Parameters.AddWithValue("id", Guid.Parse(unit.GetProperty("Id").GetString()!));
    command.Parameters.AddWithValue("name", unit.GetProperty("Name").GetString()!);
    command.Parameters.AddWithValue(
        "code",
        unit.TryGetProperty("Code", out var code) && code.ValueKind != JsonValueKind.Null
            ? code.GetString()!
            : DBNull.Value);
    command.Parameters.AddWithValue(
        "description",
        unit.TryGetProperty("Description", out var description) && description.ValueKind != JsonValueKind.Null
            ? description.GetString()!
            : DBNull.Value);
    command.Parameters.AddWithValue("createdAt", DateTime.Parse(unit.GetProperty("CreatedAt").GetString()!).ToUniversalTime());
    await command.ExecuteNonQueryAsync();
    unitCount++;
}

Console.WriteLine($"Applied {regionCount} regions and {unitCount} military units to database.");

static async Task ExecuteAsync(NpgsqlConnection connection, string sql)
{
    await using var command = new NpgsqlCommand(sql, connection);
    await command.ExecuteNonQueryAsync();
}
