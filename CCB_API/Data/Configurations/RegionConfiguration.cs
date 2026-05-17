using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class RegionConfiguration : IEntityTypeConfiguration<Region>
{
    public void Configure(EntityTypeBuilder<Region> builder)
    {
        builder.HasKey(r => r.Id);
        builder.Property(r => r.Name).IsRequired().HasMaxLength(200);
        builder.Property(r => r.Type).IsRequired().HasMaxLength(50);
        builder.HasOne(r => r.Parent)
               .WithMany(r => r.Children)
               .HasForeignKey(r => r.ParentId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}
