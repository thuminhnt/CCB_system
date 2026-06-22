using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class ArticleConfiguration : IEntityTypeConfiguration<Article>
{
    public void Configure(EntityTypeBuilder<Article> builder)
    {
        builder.HasKey(a => a.Id);
        builder.HasIndex(a => a.Slug).IsUnique();
        builder.Property(a => a.Title).IsRequired().HasMaxLength(500);
        builder.Property(a => a.Slug).IsRequired().HasMaxLength(500);
        builder.Property(a => a.Status).IsRequired().HasMaxLength(20).HasDefaultValue("draft");
        builder.Property(a => a.IsFeatured).HasDefaultValue(false);
        builder.Property(a => a.FeaturedOrder).HasDefaultValue(0);
        builder.Property(a => a.Excerpt).HasMaxLength(500);
        builder.Property(a => a.ViewCount).HasDefaultValue(0);
        builder.HasQueryFilter(a => a.DeletedAt == null);
        builder.HasOne(a => a.Author).WithMany(u => u.Articles).HasForeignKey(a => a.AuthorId);
        builder.HasOne(a => a.HistoricalEvent).WithMany().HasForeignKey(a => a.HistoricalEventId);
        builder.HasOne(a => a.CommunityEvent).WithMany(ce => ce.Articles).HasForeignKey(a => a.CommunityEventId);
    }
}
