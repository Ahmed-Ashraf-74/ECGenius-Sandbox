using ECGenius.API.DTOs.Examinations;
using ECGenius.API.Interfaces;

namespace ECGenius.API.Services;

public sealed class ExaminationQueryService(IExaminationQueries examinationQueries)
{
    /// <summary>
    /// Reads a summary within a patient scope verified by the caller.
    /// </summary>
    /// <param name="examinationId">The requested examination identifier.</param>
    /// <param name="trustedPatientId">The verified PatientId for the caller's scope.</param>
    /// <param name="cancellationToken">A token to cancel the read.</param>
    /// <returns>The summary when available in the patient scope, otherwise null.</returns>
    /// <exception cref="ArgumentException">Either identifier is <see cref="Guid.Empty"/>.</exception>
    public Task<ExaminationSummaryResponse?> GetSummaryForPatientAsync(
        Guid examinationId,
        Guid trustedPatientId,
        CancellationToken cancellationToken)
    {
        if (examinationId == Guid.Empty)
        {
            throw new ArgumentException("Examination identifier must be non-empty.", nameof(examinationId));
        }

        if (trustedPatientId == Guid.Empty)
        {
            throw new ArgumentException("Trusted patient identifier must be non-empty.", nameof(trustedPatientId));
        }

        return examinationQueries.FindSummaryForPatientAsync(examinationId, trustedPatientId, cancellationToken);
    }
}
