using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CCB_API.Migrations
{
    /// <inheritdoc />
    public partial class PendingModelCheck : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "AppealType",
                table: "CommunityAppeals",
                type: "character varying(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "community_activity",
                oldClrType: typeof(string),
                oldType: "character varying(30)",
                oldMaxLength: 30,
                oldDefaultValue: "general_notice");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "AppealType",
                table: "CommunityAppeals",
                type: "character varying(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "general_notice",
                oldClrType: typeof(string),
                oldType: "character varying(30)",
                oldMaxLength: 30,
                oldDefaultValue: "community_activity");
        }
    }
}
