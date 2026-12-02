using ECGenius.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ECGenius.API.Data.Configurations;

internal sealed class DoctorConfiguration : IEntityTypeConfiguration<Doctor>
{
    public void Configure(EntityTypeBuilder<Doctor> builder)
    {
        builder.ToTable("doctors");
        builder.HasKey(doctor => doctor.DoctorId);

        builder.Property(doctor => doctor.Specialization).HasMaxLength(100);
        builder.Property(doctor => doctor.LicenseNumber).HasMaxLength(100);
        builder.Property(doctor => doctor.RequestedFacilityName).HasMaxLength(200);
        builder.Property(doctor => doctor.VerificationNotes).HasMaxLength(500);
        builder.Property(doctor => doctor.LicenseVerificationStatus).HasConversion<string>().HasMaxLength(32);

        builder.HasIndex(doctor => doctor.LicenseNumber).IsUnique();
        builder.HasIndex(doctor => doctor.UserId).IsUnique();

        builder.HasOne(doctor => doctor.User)
            .WithOne(user => user.Doctor)
            .HasForeignKey<Doctor>(doctor => doctor.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(doctor => doctor.ReviewedByUser)
            .WithMany()
            .HasForeignKey(doctor => doctor.ReviewedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(doctor => doctor.Facility)
            .WithMany(facility => facility.Doctors)
            .HasForeignKey(doctor => doctor.FacilityId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
