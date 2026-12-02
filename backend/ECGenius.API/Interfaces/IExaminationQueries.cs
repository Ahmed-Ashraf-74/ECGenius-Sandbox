using ECGenius.API.DTOs.Examinations;

namespace ECGenius.API.Interfaces;

public interface IExaminationQueries
{
    Task<ExaminationSummaryResponse?> FindSummaryForPatientAsync(
        Guid examinationId,
        Guid trustedPatientId,
        CancellationToken cancellationToken);
}
