using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class MilitaryUnitConfiguration : IEntityTypeConfiguration<MilitaryUnit>
{
    public void Configure(EntityTypeBuilder<MilitaryUnit> builder)
    {
        builder.HasKey(u => u.Id);
        builder.HasIndex(u => u.Code).IsUnique();
        builder.Property(u => u.Name).IsRequired().HasMaxLength(200);
        builder.HasOne(u => u.Region)
               .WithMany(r => r.MilitaryUnits)
               .HasForeignKey(u => u.RegionId)
               .OnDelete(DeleteBehavior.SetNull);
    }
}
