using ECGenius.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ECGenius.API.Data.Configurations;

internal sealed class DoctorPatientConfiguration : IEntityTypeConfiguration<DoctorPatient>
{
    public void Configure(EntityTypeBuilder<DoctorPatient> builder)
    {
        builder.ToTable("doctor_patients");
        builder.HasKey(assignment => assignment.DoctorPatientId);

        builder.Property(assignment => assignment.RelationshipStatus).HasConversion<string>().HasMaxLength(32);
        builder.HasIndex(assignment => new { assignment.DoctorId, assignment.PatientId }).IsUnique();

        builder.HasOne(assignment => assignment.Doctor)
            .WithMany(doctor => doctor.DoctorPatients)
            .HasForeignKey(assignment => assignment.DoctorId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(assignment => assignment.Patient)
            .WithMany(patient => patient.DoctorPatients)
            .HasForeignKey(assignment => assignment.PatientId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
