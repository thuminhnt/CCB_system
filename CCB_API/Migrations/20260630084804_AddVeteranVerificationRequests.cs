using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CCB_API.Migrations
{
    /// <inheritdoc />
    public partial class AddVeteranVerificationRequests : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "VeteranVerificationRequests",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false, defaultValueSql: "gen_random_uuid()"),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    VeteranId = table.Column<Guid>(type: "uuid", nullable: false),
                    ImageUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    NationalId = table.Column<string>(type: "character varying(12)", maxLength: 12, nullable: true),
                    ExtractedFullName = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    ExtractedBirthYear = table.Column<int>(type: "integer", nullable: true),
                    ExtractedHometown = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                    AiRawJson = table.Column<string>(type: "text", nullable: true),
                    Status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    RejectReason = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    ReviewedBy = table.Column<Guid>(type: "uuid", nullable: true),
                    SubmittedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    ReviewedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VeteranVerificationRequests", x => x.Id);
                    table.ForeignKey(
                        name: "FK_VeteranVerificationRequests_Users_ReviewedBy",
                        column: x => x.ReviewedBy,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "FK_VeteranVerificationRequests_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_VeteranVerificationRequests_Veterans_VeteranId",
                        column: x => x.VeteranId,
                        principalTable: "Veterans",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_VeteranVerificationRequests_ReviewedBy",
                table: "VeteranVerificationRequests",
                column: "ReviewedBy");

            migrationBuilder.CreateIndex(
                name: "IX_VeteranVerificationRequests_Status_SubmittedAt",
                table: "VeteranVerificationRequests",
                columns: new[] { "Status", "SubmittedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_VeteranVerificationRequests_UserId",
                table: "VeteranVerificationRequests",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_VeteranVerificationRequests_VeteranId",
                table: "VeteranVerificationRequests",
                column: "VeteranId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "VeteranVerificationRequests");
        }
    }
}
