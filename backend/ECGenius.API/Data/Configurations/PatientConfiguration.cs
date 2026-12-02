using ECGenius.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ECGenius.API.Data.Configurations;

internal sealed class PatientConfiguration : IEntityTypeConfiguration<Patient>
{
    public void Configure(EntityTypeBuilder<Patient> builder)
    {
        builder.ToTable("patients");
        builder.HasKey(patient => patient.PatientId);

        builder.Property(patient => patient.Address).HasMaxLength(300);
        builder.Property(patient => patient.BloodType).HasMaxLength(10);
        builder.Property(patient => patient.Gender).HasConversion<string>().HasMaxLength(32);
        builder.Property(patient => patient.ProfileStatus).HasConversion<string>().HasMaxLength(32);

        builder.HasIndex(patient => patient.UserId).IsUnique();

        builder.HasOne(patient => patient.User)
            .WithOne(user => user.Patient)
            .HasForeignKey<Patient>(patient => patient.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(patient => patient.RegisteredByUser)
            .WithMany()
            .HasForeignKey(patient => patient.RegisteredByUserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
