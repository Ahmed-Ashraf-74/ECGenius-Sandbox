
using ECGenius.API.Models.Enums;

namespace ECGenius.API.Models;

public class AiAnalysis
{
    // Primary Key
    public Guid AnalysisId { get; set; }

    // Foreign Keys
    public Guid ExaminationId { get; set; }
    public Guid InputFileId { get; set; }

    // AI Model Information
    public string ModelName { get; set; } = string.Empty;
    public string ModelVersion { get; set; } = string.Empty;

    // AI Analysis Results
    public string? PredictedResult { get; set; }
    public decimal? ConfidenceScore { get; set; }
    public string? Findings { get; set; }
    public string? RawResponse { get; set; }

    // Analysis Status
    public AiAnalysisStatus Status { get; set; }
        = AiAnalysisStatus.Pending;

    // Processing Details
    public decimal? ProcessingTimeMs { get; set; }
    public string? ErrorMessage { get; set; }

    // Timestamps
    public DateTime CreatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }

    // Navigation Properties
    public Examination Examination { get; set; } = null!;

    public EcgFile InputFile { get; set; } = null!;

    public ICollection<Report> Reports { get; set; }
        = new List<Report>();
}
