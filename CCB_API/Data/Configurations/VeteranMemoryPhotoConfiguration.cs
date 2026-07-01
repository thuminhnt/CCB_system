using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class VeteranMemoryPhotoConfiguration : IEntityTypeConfiguration<VeteranMemoryPhoto>
{
    public void Configure(EntityTypeBuilder<VeteranMemoryPhoto> builder)
    {
        builder.HasKey(p => p.Id);
        builder.Property(p => p.Reflection).HasMaxLength(4000);
        builder.HasOne(p => p.Album)
            .WithMany(a => a.Photos)
            .HasForeignKey(p => p.AlbumId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.HasOne(p => p.MediaFile)
            .WithMany()
            .HasForeignKey(p => p.MediaFileId)
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasIndex(p => new { p.AlbumId, p.SortOrder });
    }
}
