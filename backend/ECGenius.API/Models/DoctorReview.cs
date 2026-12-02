using ECGenius.API.Models.Enums;

namespace ECGenius.API.Models;

public class DoctorReview
{
    public Guid ReviewId { get; set; }
    public Guid? AnalysisId { get; set; }
    public Guid ReportId { get; set; }
    public Guid ExaminationId { get; set; }
    public Guid DoctorId { get; set; }
    public DoctorReviewDecision Decision { get; set; }
    public bool IsDeciding { get; set; } = false;
    public string? Notes { get; set; }
    public DateTime ReviewedAt { get; set; }
    public AiAnalysis? Analysis { get; set; }
    public Report Report { get; set; } = null!;
    public Doctor Doctor { get; set; } = null!;
}