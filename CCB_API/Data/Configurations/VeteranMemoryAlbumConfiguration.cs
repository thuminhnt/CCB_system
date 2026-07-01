using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class VeteranMemoryAlbumConfiguration : IEntityTypeConfiguration<VeteranMemoryAlbum>
{
    public void Configure(EntityTypeBuilder<VeteranMemoryAlbum> builder)
    {
        builder.HasKey(a => a.Id);
        builder.Property(a => a.Title).HasMaxLength(200).IsRequired();
        builder.HasOne(a => a.Veteran)
            .WithMany(v => v.MemoryAlbums)
            .HasForeignKey(a => a.VeteranId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.HasIndex(a => new { a.VeteranId, a.SortOrder });
    }
}
