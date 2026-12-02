using ECGenius.API.Models.Enums;

namespace ECGenius.API.Models;

public class Report
{
    public Guid ReportId { get; set; }
    public Guid ExaminationId { get; set; }
    public Guid? AiAnalysisId { get; set; }
    public Guid? CreatedByDoctorId { get; set; }
    public Guid? SupersedesReportId { get; set; }
    public string ReportTitle { get; set; } = string.Empty;
    public string ReportContent { get; set; } = string.Empty;
    public string? DoctorNotes { get; set; }
    public ReportStatus Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public DateTime? GeneratedAt { get; set; }
    public Examination Examination { get; set; } = null!;
    public AiAnalysis? AiAnalysis { get; set; }
    public Doctor? CreatedByDoctor { get; set; }
    public Report? SupersedesReport { get; set; }
    public ICollection<DoctorReview> DoctorReviews { get; set; } = new List<DoctorReview>();
} 