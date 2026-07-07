using Npgsql;
var conn = new NpgsqlConnection("Host=localhost;Port=5432;Database=ccb_system;Username=postgres;Password=123123");
conn.Open();
using var cmd = new NpgsqlCommand("""ALTER TABLE "CommunityAppeals" ADD COLUMN IF NOT EXISTS "BankImageUrl" character varying(500) NULL;""", conn);
cmd.ExecuteNonQuery();
Console.WriteLine("Column added successfully");
