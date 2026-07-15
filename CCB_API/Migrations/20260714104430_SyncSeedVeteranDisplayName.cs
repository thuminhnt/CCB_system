using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CCB_API.Migrations
{
    /// <inheritdoc />
    public partial class SyncSeedVeteranDisplayName : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("22222222-2222-2222-2222-222222222222"),
                column: "FullName",
                value: "Bế Xuân Trường");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("22222222-2222-2222-2222-222222222222"),
                column: "FullName",
                value: "Nguyễn Văn Cựu Binh");
        }
    }
}
