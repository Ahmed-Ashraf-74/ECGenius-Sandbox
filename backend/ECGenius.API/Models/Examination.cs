
using ECGenius.API.Models.Enums;

namespace ECGenius.API.Models;

public class Examination
{
    // Primary Key
    public Guid ExaminationId { get; set; }

    // Foreign Keys
    public Guid PatientId { get; set; }
    public Guid? RequestedByDoctorId { get; set; }
    public Guid? CreatedByUserId { get; set; }
    public Guid? DeviceId { get; set; }

    // Examination Details
    public ExaminationSourceType SourceType { get; set; }
        = ExaminationSourceType.Unknown;

    public ExaminationStatus Status { get; set; }
        = ExaminationStatus.Recorded;

    // Timestamps
    public DateTime PerformedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    // Navigation Properties
    public Patient Patient { get; set; } = null!;

    public Doctor? RequestedByDoctor { get; set; }

    public User? CreatedByUser { get; set; }

    public EcgDevice? Device { get; set; }

    public ICollection<EcgFile> EcgFiles { get; set; }
        = new List<EcgFile>();

    public ICollection<AiAnalysis> AiAnalyses { get; set; }
        = new List<AiAnalysis>();

    public ICollection<Report> Reports { get; set; }
        = new List<Report>();
}

