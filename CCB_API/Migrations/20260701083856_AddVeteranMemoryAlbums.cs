using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CCB_API.Migrations
{
    /// <inheritdoc />
    public partial class AddVeteranMemoryAlbums : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "VeteranMemoryAlbums",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false, defaultValueSql: "gen_random_uuid()"),
                    VeteranId = table.Column<Guid>(type: "uuid", nullable: false),
                    Title = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    SortOrder = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false, defaultValueSql: "now()"),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VeteranMemoryAlbums", x => x.Id);
                    table.ForeignKey(
                        name: "FK_VeteranMemoryAlbums_Veterans_VeteranId",
                        column: x => x.VeteranId,
                        principalTable: "Veterans",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "VeteranMemoryPhotos",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false, defaultValueSql: "gen_random_uuid()"),
                    AlbumId = table.Column<Guid>(type: "uuid", nullable: false),
                    MediaFileId = table.Column<Guid>(type: "uuid", nullable: false),
                    Reflection = table.Column<string>(type: "character varying(4000)", maxLength: 4000, nullable: true),
                    SortOrder = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false, defaultValueSql: "now()"),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VeteranMemoryPhotos", x => x.Id);
                    table.ForeignKey(
                        name: "FK_VeteranMemoryPhotos_MediaFiles_MediaFileId",
                        column: x => x.MediaFileId,
                        principalTable: "MediaFiles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_VeteranMemoryPhotos_VeteranMemoryAlbums_AlbumId",
                        column: x => x.AlbumId,
                        principalTable: "VeteranMemoryAlbums",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_VeteranMemoryAlbums_VeteranId_SortOrder",
                table: "VeteranMemoryAlbums",
                columns: new[] { "VeteranId", "SortOrder" });

            migrationBuilder.CreateIndex(
                name: "IX_VeteranMemoryPhotos_AlbumId_SortOrder",
                table: "VeteranMemoryPhotos",
                columns: new[] { "AlbumId", "SortOrder" });

            migrationBuilder.CreateIndex(
                name: "IX_VeteranMemoryPhotos_MediaFileId",
                table: "VeteranMemoryPhotos",
                column: "MediaFileId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "VeteranMemoryPhotos");

            migrationBuilder.DropTable(
                name: "VeteranMemoryAlbums");
        }
    }
}
