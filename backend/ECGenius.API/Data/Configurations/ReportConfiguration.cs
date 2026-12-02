using ECGenius.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ECGenius.API.Data.Configurations;

internal sealed class ReportConfiguration : IEntityTypeConfiguration<Report>
{
    public void Configure(EntityTypeBuilder<Report> builder)
    {
        builder.ToTable("reports", table => table.HasCheckConstraint(
            "ck_reports_no_self_predecessor", "[supersedes_report_id] IS NULL OR [supersedes_report_id] <> [report_id]"));
        builder.HasKey(report => report.ReportId);

        builder.Property(report => report.ReportTitle).HasMaxLength(200);
        builder.Property(report => report.Status).HasConversion<string>().HasMaxLength(32);

        builder.HasOne(report => report.Examination)
            .WithMany(examination => examination.Reports)
            .HasForeignKey(report => report.ExaminationId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(report => report.AiAnalysis)
            .WithMany(analysis => analysis.Reports)
            .HasForeignKey(report => new { report.AiAnalysisId, report.ExaminationId })
            .HasPrincipalKey(analysis => new { analysis.AnalysisId, analysis.ExaminationId })
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(report => report.CreatedByDoctor)
            .WithMany(doctor => doctor.Reports)
            .HasForeignKey(report => report.CreatedByDoctorId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(report => report.SupersedesReport)
            .WithMany()
            .HasForeignKey(report => new { report.SupersedesReportId, report.ExaminationId })
            .HasPrincipalKey(report => new { report.ReportId, report.ExaminationId })
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
