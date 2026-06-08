using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class VeteranImportBatchConfiguration : IEntityTypeConfiguration<VeteranImportBatch>
{
    public void Configure(EntityTypeBuilder<VeteranImportBatch> builder)
    {
        builder.HasKey(b => b.Id);
        builder.Property(b => b.FileName).IsRequired().HasMaxLength(255);

        builder.HasOne(b => b.ImportedByUser)
            .WithMany()
            .HasForeignKey(b => b.ImportedBy)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
