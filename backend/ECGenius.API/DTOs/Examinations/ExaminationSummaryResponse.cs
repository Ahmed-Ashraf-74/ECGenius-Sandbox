using ECGenius.API.Models.Enums;

namespace ECGenius.API.DTOs.Examinations;

public sealed record ExaminationSummaryResponse(Guid ExaminationId, ExaminationStatus Status, DateTime PerformedAt);
