using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.Extensions.Configuration;
using Npgsql;

var repoRoot = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "..", ".."));
var apiDir = Path.Combine(repoRoot, "CCB_API");
var config = new ConfigurationBuilder()
    .SetBasePath(apiDir)
    .AddJsonFile("appsettings.Development.json", optional: false)
    .Build();

var connectionString = config.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("DefaultConnection is not configured.");

var seedDir = Path.Combine(apiDir, "Data", "Seed");
Directory.CreateDirectory(seedDir);

var tables = new (string Key, string Table)[]
{
    ("historicalPeriods", "HistoricalPeriods"),
    ("regions", "Regions"),
    ("militaryUnits", "MilitaryUnits"),
    ("tags", "Tags"),
    ("veterans", "Veterans"),
    ("serviceHistories", "ServiceHistories"),
    ("historicalEvents", "HistoricalEvents"),
    ("historicalFigures", "HistoricalFigures"),
    ("historicalEventTags", "HistoricalEventTags"),
    ("communityEvents", "CommunityEvents"),
    ("eventRegistrations", "EventRegistrations"),
    ("articles", "Articles"),
    ("articleTags", "ArticleTags"),
    ("veteranConnections", "VeteranConnections")
};

await using var conn = new NpgsqlConnection(connectionString);
await conn.OpenAsync();

var root = new JsonObject();

foreach (var (key, table) in tables)
{
    var whereClause = table switch
    {
        "Veterans" or "CommunityEvents" or "HistoricalEvents" or "Articles"
            => " WHERE \"DeletedAt\" IS NULL",
        _ => ""
    };

    var orderClause = table == "Regions"
        ? " ORDER BY CASE WHEN \"ParentId\" IS NULL THEN 0 ELSE 1 END, \"Name\""
        : "";

    await using var cmd = new NpgsqlCommand(
        $"SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json) FROM (SELECT * FROM \"{table}\"{whereClause}{orderClause}) t",
        conn);

    var json = (string?)await cmd.ExecuteScalarAsync() ?? "[]";
    root[key] = JsonNode.Parse(json);
    Console.WriteLine($"  {table}: {root[key]!.AsArray().Count}");
}

var seedUserIds = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
{
    "11111111-1111-1111-1111-111111111111",
    "22222222-2222-2222-2222-222222222222",
    "33333333-3333-3333-3333-333333333333"
};

foreach (var veteran in root["veterans"]!.AsArray())
{
    var userId = veteran?["UserId"]?.GetValue<string>();
    if (!string.IsNullOrEmpty(userId) && !seedUserIds.Contains(userId))
        veteran!["UserId"] = null;
}

var outputPath = Path.Combine(seedDir, "demo_data.json");
var output = root.ToJsonString(new JsonSerializerOptions { WriteIndented = true });
await File.WriteAllTextAsync(outputPath, output);

Console.WriteLine($"Exported demo seed data to: {outputPath}");
