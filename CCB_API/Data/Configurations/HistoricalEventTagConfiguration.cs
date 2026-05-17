using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class HistoricalEventTagConfiguration : IEntityTypeConfiguration<HistoricalEventTag>
{
    public void Configure(EntityTypeBuilder<HistoricalEventTag> builder)
    {
        builder.HasKey(het => new { het.HistoricalEventId, het.TagId });
        builder.HasOne(het => het.HistoricalEvent).WithMany(he => he.HistoricalEventTags).HasForeignKey(het => het.HistoricalEventId);
        builder.HasOne(het => het.Tag).WithMany(t => t.HistoricalEventTags).HasForeignKey(het => het.TagId);
    }
}
