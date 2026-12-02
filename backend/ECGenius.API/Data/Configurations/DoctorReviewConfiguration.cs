using ECGenius.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ECGenius.API.Data.Configurations;

internal sealed class DoctorReviewConfiguration : IEntityTypeConfiguration<DoctorReview>
{
    public void Configure(EntityTypeBuilder<DoctorReview> builder)
    {
        builder.ToTable("doctor_reviews");
        builder.HasKey(review => review.ReviewId);

        builder.Property(review => review.Decision).HasConversion<string>().HasMaxLength(32);
        builder.Property(review => review.IsDeciding).HasDefaultValue(false);

        builder.HasIndex(review => review.ReportId);
        builder.HasIndex(review => review.ReportId, "ux_doctor_reviews_deciding_report")
            .IsUnique()
            .HasFilter("[is_deciding] = 1");

        builder.HasOne(review => review.Report)
            .WithMany(report => report.DoctorReviews)
            .HasForeignKey(review => new { review.ReportId, review.ExaminationId })
            .HasPrincipalKey(report => new { report.ReportId, report.ExaminationId })
            .IsRequired()
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(review => review.Doctor)
            .WithMany(doctor => doctor.DoctorReviews)
            .HasForeignKey(review => review.DoctorId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(review => review.Analysis)
            .WithMany()
            .HasForeignKey(review => new { review.AnalysisId, review.ExaminationId })
            .HasPrincipalKey(analysis => new { analysis.AnalysisId, analysis.ExaminationId })
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
