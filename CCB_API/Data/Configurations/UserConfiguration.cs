using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.HasKey(u => u.Id);
        builder.HasIndex(u => u.Email)
            .IsUnique()
            .HasFilter("\"Email\" IS NOT NULL");
        builder.HasIndex(u => u.NationalId)
            .IsUnique()
            .HasFilter("\"NationalId\" IS NOT NULL");

        builder.Property(u => u.FullName).IsRequired().HasMaxLength(200);
        builder.Property(u => u.Email).HasMaxLength(200);
        builder.Property(u => u.NationalId).HasMaxLength(12);
        builder.Property(u => u.Phone).HasMaxLength(20);
        builder.Property(u => u.VerificationStatus).IsRequired().HasMaxLength(20).HasDefaultValue("none");
        builder.Property(u => u.MustChangePassword).HasDefaultValue(false);
        builder.Property(u => u.PasswordHash).IsRequired();
        builder.Property(u => u.IsActive).HasDefaultValue(true);

        builder.HasOne(u => u.Veteran)
               .WithOne(v => v.User)
               .HasForeignKey<Veteran>(v => v.UserId);
    }
}
