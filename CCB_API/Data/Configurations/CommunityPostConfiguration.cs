using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class CommunityPostConfiguration : IEntityTypeConfiguration<CommunityPost>
{
    public void Configure(EntityTypeBuilder<CommunityPost> builder)
    {
        builder.HasKey(p => p.Id);
        builder.Property(p => p.Content).IsRequired().HasMaxLength(5000);
        builder.Property(p => p.Status).IsRequired().HasMaxLength(20).HasDefaultValue("published");
        builder.Property(p => p.LikeCount).HasDefaultValue(0);
        builder.Property(p => p.CommentCount).HasDefaultValue(0);
        builder.HasQueryFilter(p => p.DeletedAt == null);
        builder.HasOne(p => p.Author).WithMany(u => u.CommunityPosts).HasForeignKey(p => p.AuthorId);
    }
}
