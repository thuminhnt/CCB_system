using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CCB_API.Migrations
{
    /// <inheritdoc />
    public partial class AddCommunityAppealComments : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "CommentCount",
                table: "CommunityAppeals",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateTable(
                name: "CommunityAppealComments",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false, defaultValueSql: "gen_random_uuid()"),
                    AppealId = table.Column<Guid>(type: "uuid", nullable: false),
                    AuthorId = table.Column<Guid>(type: "uuid", nullable: false),
                    Content = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: false),
                    ParentCommentId = table.Column<Guid>(type: "uuid", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false, defaultValueSql: "now()"),
                    DeletedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CommunityAppealComments", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CommunityAppealComments_CommunityAppealComments_ParentComment~",
                        column: x => x.ParentCommentId,
                        principalTable: "CommunityAppealComments",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_CommunityAppealComments_CommunityAppeals_AppealId",
                        column: x => x.AppealId,
                        principalTable: "CommunityAppeals",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_CommunityAppealComments_Users_AuthorId",
                        column: x => x.AuthorId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CommunityAppealComments_AppealId",
                table: "CommunityAppealComments",
                column: "AppealId");

            migrationBuilder.CreateIndex(
                name: "IX_CommunityAppealComments_AuthorId",
                table: "CommunityAppealComments",
                column: "AuthorId");

            migrationBuilder.CreateIndex(
                name: "IX_CommunityAppealComments_ParentCommentId",
                table: "CommunityAppealComments",
                column: "ParentCommentId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CommunityAppealComments");

            migrationBuilder.DropColumn(
                name: "CommentCount",
                table: "CommunityAppeals");
        }
    }
}
