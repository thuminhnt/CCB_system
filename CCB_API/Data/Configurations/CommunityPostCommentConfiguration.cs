using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class CommunityPostCommentConfiguration : IEntityTypeConfiguration<CommunityPostComment>
{
    public void Configure(EntityTypeBuilder<CommunityPostComment> builder)
    {
        builder.HasKey(c => c.Id);
        builder.Property(c => c.Content).IsRequired().HasMaxLength(2000);
        builder.HasQueryFilter(c => c.DeletedAt == null);
        builder.HasOne(c => c.Post).WithMany(p => p.Comments).HasForeignKey(c => c.PostId);
        builder.HasOne(c => c.Author).WithMany(u => u.CommunityPostComments).HasForeignKey(c => c.AuthorId);
        builder.HasOne(c => c.ParentComment).WithMany().HasForeignKey(c => c.ParentCommentId);
    }
}
