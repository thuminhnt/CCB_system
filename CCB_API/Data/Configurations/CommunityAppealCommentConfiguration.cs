using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class CommunityAppealCommentConfiguration : IEntityTypeConfiguration<CommunityAppealComment>
{
    public void Configure(EntityTypeBuilder<CommunityAppealComment> builder)
    {
        builder.HasKey(c => c.Id);
        builder.Property(c => c.Content).IsRequired().HasMaxLength(2000);
        builder.HasQueryFilter(c => c.DeletedAt == null);
        builder.HasOne(c => c.Appeal).WithMany(a => a.Comments).HasForeignKey(c => c.AppealId);
        builder.HasOne(c => c.Author).WithMany(u => u.CommunityAppealComments).HasForeignKey(c => c.AuthorId);
        builder.HasOne(c => c.ParentComment).WithMany().HasForeignKey(c => c.ParentCommentId);
    }
}
