using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class VeteranVerificationRequestConfiguration : IEntityTypeConfiguration<VeteranVerificationRequest>
{
    public void Configure(EntityTypeBuilder<VeteranVerificationRequest> builder)
    {
        builder.HasKey(r => r.Id);

        builder.Property(r => r.ImageUrl).IsRequired().HasMaxLength(500);
        builder.Property(r => r.NationalId).HasMaxLength(12);
        builder.Property(r => r.ExtractedFullName).IsRequired().HasMaxLength(200);
        builder.Property(r => r.ExtractedHometown).HasMaxLength(300);
        builder.Property(r => r.Status).IsRequired().HasMaxLength(20);
        builder.Property(r => r.RejectReason).HasMaxLength(500);

        builder.HasIndex(r => new { r.Status, r.SubmittedAt });
        builder.HasIndex(r => r.UserId);

        builder.HasOne(r => r.User)
            .WithMany()
            .HasForeignKey(r => r.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(r => r.Veteran)
            .WithMany()
            .HasForeignKey(r => r.VeteranId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(r => r.Reviewer)
            .WithMany()
            .HasForeignKey(r => r.ReviewedBy)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
