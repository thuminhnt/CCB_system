using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class VeteranConfiguration : IEntityTypeConfiguration<Veteran>
{
    public void Configure(EntityTypeBuilder<Veteran> builder)
    {
        builder.HasKey(v => v.Id);
        builder.Property(v => v.FullName).IsRequired().HasMaxLength(200);
        builder.Property(v => v.Status).IsRequired().HasMaxLength(20).HasDefaultValue("active");
        builder.HasQueryFilter(v => v.DeletedAt == null);
    }
}
