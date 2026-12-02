
namespace ECGenius.API.Models;

public class EcgFile
{
    // Primary Key
    public Guid FileId { get; set; }

    // Foreign Key
    public Guid ExaminationId { get; set; }

    // File Information
    public string FileName { get; set; } = string.Empty;

    public string FilePath { get; set; } = string.Empty;

    public string FileType { get; set; } = string.Empty;

    public long FileSize { get; set; }

    public DateTime UploadedAt { get; set; }

    // ECG Signal Metadata
    public string? DataFormat { get; set; }

    public int? SamplingRate { get; set; }

    public int? LeadCount { get; set; }

    public decimal? DurationSeconds { get; set; }

    public string? SignalUnit { get; set; }

    // File Integrity
    public string Checksum { get; set; } = string.Empty;

    // Navigation Properties
    public Examination Examination { get; set; } = null!;

    public ICollection<AiAnalysis> AiAnalyses { get; set; }
        = new List<AiAnalysis>();
}
