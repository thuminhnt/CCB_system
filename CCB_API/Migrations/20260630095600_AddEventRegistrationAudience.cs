using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CCB_API.Migrations
{
    /// <inheritdoc />
    public partial class AddEventRegistrationAudience : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "RegistrationAudience",
                table: "CommunityEvents",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "veteran_only");

            migrationBuilder.DropForeignKey(
                name: "FK_EventRegistrations_Veterans_VeteranId",
                table: "EventRegistrations");

            migrationBuilder.DropIndex(
                name: "IX_EventRegistrations_EventId_VeteranId",
                table: "EventRegistrations");

            migrationBuilder.AddColumn<Guid>(
                name: "UserId",
                table: "EventRegistrations",
                type: "uuid",
                nullable: true);

            migrationBuilder.Sql(
                """
                UPDATE "EventRegistrations" er
                SET "UserId" = v."UserId"
                FROM "Veterans" v
                WHERE er."VeteranId" = v."Id"
                  AND v."UserId" IS NOT NULL;
                """);

            migrationBuilder.Sql(
                """
                UPDATE "EventRegistrations"
                SET "UserId" = '11111111-1111-1111-1111-111111111111'
                WHERE "UserId" IS NULL;
                """);

            migrationBuilder.AlterColumn<Guid>(
                name: "UserId",
                table: "EventRegistrations",
                type: "uuid",
                nullable: false,
                oldClrType: typeof(Guid),
                oldType: "uuid",
                oldNullable: true);

            migrationBuilder.AlterColumn<Guid>(
                name: "VeteranId",
                table: "EventRegistrations",
                type: "uuid",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uuid");

            migrationBuilder.CreateIndex(
                name: "IX_EventRegistrations_EventId_UserId",
                table: "EventRegistrations",
                columns: new[] { "EventId", "UserId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_EventRegistrations_UserId",
                table: "EventRegistrations",
                column: "UserId");

            migrationBuilder.AddForeignKey(
                name: "FK_EventRegistrations_Users_UserId",
                table: "EventRegistrations",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_EventRegistrations_Veterans_VeteranId",
                table: "EventRegistrations",
                column: "VeteranId",
                principalTable: "Veterans",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_EventRegistrations_Users_UserId",
                table: "EventRegistrations");

            migrationBuilder.DropForeignKey(
                name: "FK_EventRegistrations_Veterans_VeteranId",
                table: "EventRegistrations");

            migrationBuilder.DropIndex(
                name: "IX_EventRegistrations_EventId_UserId",
                table: "EventRegistrations");

            migrationBuilder.DropIndex(
                name: "IX_EventRegistrations_UserId",
                table: "EventRegistrations");

            migrationBuilder.DropColumn(
                name: "UserId",
                table: "EventRegistrations");

            migrationBuilder.DropColumn(
                name: "RegistrationAudience",
                table: "CommunityEvents");

            migrationBuilder.AlterColumn<Guid>(
                name: "VeteranId",
                table: "EventRegistrations",
                type: "uuid",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
                oldClrType: typeof(Guid),
                oldType: "uuid",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_EventRegistrations_EventId_VeteranId",
                table: "EventRegistrations",
                columns: new[] { "EventId", "VeteranId" },
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_EventRegistrations_Veterans_VeteranId",
                table: "EventRegistrations",
                column: "VeteranId",
                principalTable: "Veterans",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
