using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class VeteranConnectionConfiguration : IEntityTypeConfiguration<VeteranConnection>
{
    public void Configure(EntityTypeBuilder<VeteranConnection> builder)
    {
        builder.HasKey(vc => vc.Id);
        builder.Property(vc => vc.ConnectionType).IsRequired().HasMaxLength(20);
        builder.Property(vc => vc.Status).IsRequired().HasMaxLength(20).HasDefaultValue("pending");
        builder.HasOne(vc => vc.Veteran1)
               .WithMany(v => v.ConnectionsAsVeteran1)
               .HasForeignKey(vc => vc.VeteranId1)
               .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(vc => vc.Veteran2)
               .WithMany(v => v.ConnectionsAsVeteran2)
               .HasForeignKey(vc => vc.VeteranId2)
               .OnDelete(DeleteBehavior.Restrict);
    }
}
