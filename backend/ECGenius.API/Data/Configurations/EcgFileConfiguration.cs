using ECGenius.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ECGenius.API.Data.Configurations;

internal sealed class EcgFileConfiguration : IEntityTypeConfiguration<EcgFile>
{
    public void Configure(EntityTypeBuilder<EcgFile> builder)
    {
        builder.ToTable("ecg_files");
        builder.HasKey(file => file.FileId);

        builder.Property(file => file.FileName).HasMaxLength(260);
        builder.Property(file => file.FilePath).HasMaxLength(600);
        builder.Property(file => file.FileType).HasMaxLength(80);
        builder.Property(file => file.DataFormat).HasMaxLength(80);
        builder.Property(file => file.SignalUnit).HasMaxLength(40);
        builder.Property(file => file.Checksum).HasMaxLength(128);
        builder.Property(file => file.DurationSeconds).HasPrecision(10, 3);

        builder.HasOne(file => file.Examination)
            .WithMany(examination => examination.EcgFiles)
            .HasForeignKey(file => file.ExaminationId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
