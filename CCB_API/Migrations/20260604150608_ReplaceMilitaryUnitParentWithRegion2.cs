using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CCB_API.Migrations
{
    /// <inheritdoc />
    public partial class ReplaceMilitaryUnitParentWithRegion2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_MilitaryUnits_MilitaryUnits_ParentId",
                table: "MilitaryUnits");

            migrationBuilder.DropIndex(
                name: "IX_MilitaryUnits_ParentId",
                table: "MilitaryUnits");

            migrationBuilder.DropColumn(
                name: "ParentId",
                table: "MilitaryUnits");

            migrationBuilder.AddColumn<Guid>(
                name: "RegionId",
                table: "MilitaryUnits",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_MilitaryUnits_RegionId",
                table: "MilitaryUnits",
                column: "RegionId");

            migrationBuilder.AddForeignKey(
                name: "FK_MilitaryUnits_Regions_RegionId",
                table: "MilitaryUnits",
                column: "RegionId",
                principalTable: "Regions",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_MilitaryUnits_Regions_RegionId",
                table: "MilitaryUnits");

            migrationBuilder.DropIndex(
                name: "IX_MilitaryUnits_RegionId",
                table: "MilitaryUnits");

            migrationBuilder.DropColumn(
                name: "RegionId",
                table: "MilitaryUnits");

            migrationBuilder.AddColumn<Guid>(
                name: "ParentId",
                table: "MilitaryUnits",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_MilitaryUnits_ParentId",
                table: "MilitaryUnits",
                column: "ParentId");

            migrationBuilder.AddForeignKey(
                name: "FK_MilitaryUnits_MilitaryUnits_ParentId",
                table: "MilitaryUnits",
                column: "ParentId",
                principalTable: "MilitaryUnits",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
