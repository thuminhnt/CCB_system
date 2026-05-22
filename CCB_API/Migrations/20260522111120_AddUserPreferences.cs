using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CCB_API.Migrations
{
    /// <inheritdoc />
    public partial class AddUserPreferences : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "PreferredLanguage",
                table: "Users",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "PreferredTheme",
                table: "Users",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("11111111-1111-1111-1111-111111111111"),
                columns: new[] { "PasswordHash", "PreferredLanguage", "PreferredTheme" },
                values: new object[] { "$2a$12$Tm3k2iPaKIH796Il0k0wE.iRr.Vso2nMvG2rvj56tuChHhSHTmagy", "vi", "system" });

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("22222222-2222-2222-2222-222222222222"),
                columns: new[] { "PasswordHash", "PreferredLanguage", "PreferredTheme" },
                values: new object[] { "$2a$12$Tm3k2iPaKIH796Il0k0wE.iRr.Vso2nMvG2rvj56tuChHhSHTmagy", "vi", "system" });

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("33333333-3333-3333-3333-333333333333"),
                columns: new[] { "PasswordHash", "PreferredLanguage", "PreferredTheme" },
                values: new object[] { "$2a$12$Tm3k2iPaKIH796Il0k0wE.iRr.Vso2nMvG2rvj56tuChHhSHTmagy", "vi", "system" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PreferredLanguage",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "PreferredTheme",
                table: "Users");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("11111111-1111-1111-1111-111111111111"),
                column: "PasswordHash",
                value: "$2a$12$LJ3m4ys3VZfNGLoIhJLcxOKgNcIC15mZbQ8N0IqvyXXPrkWKAnwXq");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("22222222-2222-2222-2222-222222222222"),
                column: "PasswordHash",
                value: "$2a$12$LJ3m4ys3VZfNGLoIhJLcxOKgNcIC15mZbQ8N0IqvyXXPrkWKAnwXq");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("33333333-3333-3333-3333-333333333333"),
                column: "PasswordHash",
                value: "$2a$12$LJ3m4ys3VZfNGLoIhJLcxOKgNcIC15mZbQ8N0IqvyXXPrkWKAnwXq");
        }
    }
}
