using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class HistoricalEventConfiguration : IEntityTypeConfiguration<HistoricalEvent>
{
    public void Configure(EntityTypeBuilder<HistoricalEvent> builder)
    {
        builder.HasKey(he => he.Id);
        builder.HasIndex(he => he.Slug).IsUnique();
        builder.Property(he => he.Title).IsRequired().HasMaxLength(500);
        builder.Property(he => he.Slug).IsRequired().HasMaxLength(500);
        builder.Property(he => he.Status).IsRequired().HasMaxLength(20).HasDefaultValue("draft");
        builder.Property(he => he.ViewCount).HasDefaultValue(0);
        builder.HasQueryFilter(he => he.DeletedAt == null);
        builder.HasOne(he => he.Period).WithMany(p => p.HistoricalEvents).HasForeignKey(he => he.PeriodId);
        builder.HasOne(he => he.Region).WithMany(r => r.HistoricalEvents).HasForeignKey(he => he.RegionId);
    }
}
