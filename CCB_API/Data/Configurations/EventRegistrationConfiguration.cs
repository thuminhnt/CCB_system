using CCB_API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CCB_API.Data.Configurations;

public class EventRegistrationConfiguration : IEntityTypeConfiguration<EventRegistration>
{
    public void Configure(EntityTypeBuilder<EventRegistration> builder)
    {
        builder.HasKey(er => er.Id);
        builder.HasIndex(er => new { er.EventId, er.UserId }).IsUnique();
        builder.Property(er => er.Status).IsRequired().HasMaxLength(20).HasDefaultValue("registered");
        builder.HasOne(er => er.Event).WithMany(e => e.EventRegistrations).HasForeignKey(er => er.EventId);
        builder.HasOne(er => er.User).WithMany(u => u.EventRegistrations).HasForeignKey(er => er.UserId);
        builder.HasOne(er => er.Veteran).WithMany(v => v.EventRegistrations).HasForeignKey(er => er.VeteranId)
            .IsRequired(false);
    }
}
