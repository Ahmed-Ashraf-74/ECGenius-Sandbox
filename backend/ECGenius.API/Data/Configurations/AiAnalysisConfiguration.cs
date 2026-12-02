using ECGenius.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ECGenius.API.Data.Configurations;

internal sealed class AiAnalysisConfiguration : IEntityTypeConfiguration<AiAnalysis>
{
    public void Configure(EntityTypeBuilder<AiAnalysis> builder)
    {
        builder.ToTable("ai_analyses");
        builder.HasKey(analysis => analysis.AnalysisId);

        builder.Property(analysis => analysis.ModelName).HasMaxLength(150);
        builder.Property(analysis => analysis.ModelVersion).HasMaxLength(50);
        builder.Property(analysis => analysis.Status).HasConversion<string>().HasMaxLength(32);

        // Provisional storage precision for either normalized or percentage scores.
        builder.Property(analysis => analysis.ConfidenceScore).HasPrecision(9, 6);
        builder.Property(analysis => analysis.ProcessingTimeMs).HasPrecision(12, 3);

        builder.HasOne(analysis => analysis.Examination)
            .WithMany(examination => examination.AiAnalyses)
            .HasForeignKey(analysis => analysis.ExaminationId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(analysis => analysis.InputFile)
            .WithMany(file => file.AiAnalyses)
            .HasForeignKey(analysis => new { analysis.InputFileId, analysis.ExaminationId })
            .HasPrincipalKey(file => new { file.FileId, file.ExaminationId })
            .OnDelete(DeleteBehavior.Restrict);
    }
}
