using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CCB_API.Migrations
{
    /// <inheritdoc />
    public partial class AddCommunityAppealBankImageUrl : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "BankImageUrl",
                table: "CommunityAppeals",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BankImageUrl",
                table: "CommunityAppeals");
        }
    }
}
