using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class CommunityPostLikeConfiguration : IEntityTypeConfiguration<CommunityPostLike>
{
    public void Configure(EntityTypeBuilder<CommunityPostLike> builder)
    {
        builder.HasKey(l => new { l.PostId, l.UserId });
        builder.HasOne(l => l.Post).WithMany(p => p.Likes).HasForeignKey(l => l.PostId);
        builder.HasOne(l => l.User).WithMany(u => u.CommunityPostLikes).HasForeignKey(l => l.UserId);
    }
}
