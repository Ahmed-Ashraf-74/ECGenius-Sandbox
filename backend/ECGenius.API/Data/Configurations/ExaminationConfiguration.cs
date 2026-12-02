using ECGenius.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ECGenius.API.Data.Configurations;

internal sealed class ExaminationConfiguration : IEntityTypeConfiguration<Examination>
{
    public void Configure(EntityTypeBuilder<Examination> builder)
    {
        builder.ToTable("examinations");
        builder.HasKey(examination => examination.ExaminationId);

        builder.Property(examination => examination.SourceType).HasConversion<string>().HasMaxLength(32);
        builder.Property(examination => examination.Status).HasConversion<string>().HasMaxLength(32);

        builder.HasOne(examination => examination.Patient)
            .WithMany(patient => patient.Examinations)
            .HasForeignKey(examination => examination.PatientId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(examination => examination.RequestedByDoctor)
            .WithMany(doctor => doctor.Examinations)
            .HasForeignKey(examination => examination.RequestedByDoctorId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(examination => examination.CreatedByUser)
            .WithMany()
            .HasForeignKey(examination => examination.CreatedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(examination => examination.Device)
            .WithMany(device => device.Examinations)
            .HasForeignKey(examination => examination.DeviceId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
