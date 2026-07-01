using CCB_API.Constants;
using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class CommunityEventConfiguration : IEntityTypeConfiguration<CommunityEvent>
{
    public void Configure(EntityTypeBuilder<CommunityEvent> builder)
    {
        builder.HasKey(ce => ce.Id);
        builder.Property(ce => ce.Title).IsRequired().HasMaxLength(300);
        builder.Property(ce => ce.EventType).IsRequired().HasMaxLength(30);
        builder.Property(ce => ce.Status).IsRequired().HasMaxLength(20).HasDefaultValue("upcoming");
        builder.Property(ce => ce.RegistrationAudience).IsRequired().HasMaxLength(20)
            .HasDefaultValue(CommunityEventRegistrationAudience.VeteranOnly);
        builder.HasQueryFilter(ce => ce.DeletedAt == null);
        builder.HasOne(ce => ce.Creator).WithMany(u => u.CreatedEvents).HasForeignKey(ce => ce.CreatedBy);
        builder.HasOne(ce => ce.Region).WithMany(r => r.CommunityEvents).HasForeignKey(ce => ce.RegionId);
    }
}
