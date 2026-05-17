using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class ServiceHistoryConfiguration : IEntityTypeConfiguration<ServiceHistory>
{
    public void Configure(EntityTypeBuilder<ServiceHistory> builder)
    {
        builder.HasKey(sh => sh.Id);
        builder.HasOne(sh => sh.Veteran).WithMany(v => v.ServiceHistories).HasForeignKey(sh => sh.VeteranId);
        builder.HasOne(sh => sh.Unit).WithMany(u => u.ServiceHistories).HasForeignKey(sh => sh.UnitId);
        builder.HasOne(sh => sh.Region).WithMany(r => r.ServiceHistories).HasForeignKey(sh => sh.RegionId);
        builder.HasOne(sh => sh.Period).WithMany(p => p.ServiceHistories).HasForeignKey(sh => sh.PeriodId);
    }
}
