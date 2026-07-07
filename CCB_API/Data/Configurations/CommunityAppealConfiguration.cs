using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class CommunityAppealConfiguration : IEntityTypeConfiguration<CommunityAppeal>
{
    public void Configure(EntityTypeBuilder<CommunityAppeal> builder)
    {
        builder.HasKey(a => a.Id);
        builder.HasIndex(a => a.Slug).IsUnique();
        builder.Property(a => a.Title).IsRequired().HasMaxLength(500);
        builder.Property(a => a.Slug).IsRequired().HasMaxLength(500);
        builder.Property(a => a.Excerpt).HasMaxLength(500);
        builder.Property(a => a.AppealType).IsRequired().HasMaxLength(30).HasDefaultValue("community_activity");
        builder.Property(a => a.OrganizationName).HasMaxLength(300);
        builder.Property(a => a.BankName).HasMaxLength(200);
        builder.Property(a => a.BankAccount).HasMaxLength(50);
        builder.Property(a => a.BankImageUrl).HasMaxLength(500);
        builder.Property(a => a.TransferNote).HasMaxLength(500);
        builder.Property(a => a.ContactPhone).HasMaxLength(30);
        builder.Property(a => a.ContactEmail).HasMaxLength(200);
        builder.Property(a => a.Status).IsRequired().HasMaxLength(20).HasDefaultValue("draft");
        builder.Property(a => a.ViewCount).HasDefaultValue(0);
        builder.Property(a => a.CommentCount).HasDefaultValue(0);
        builder.HasQueryFilter(a => a.DeletedAt == null);
        builder.HasOne(a => a.Author).WithMany(u => u.CommunityAppeals).HasForeignKey(a => a.AuthorId);
    }
}
