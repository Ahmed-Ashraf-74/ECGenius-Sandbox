using ECGenius.API.DTOs.Examinations;
using ECGenius.API.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ECGenius.API.Data.Queries;

public sealed class ExaminationQueries(ECGeniusDbContext dbContext) : IExaminationQueries
{
    public Task<ExaminationSummaryResponse?> FindSummaryForPatientAsync(
        Guid examinationId,
        Guid trustedPatientId,
        CancellationToken cancellationToken)
    {
        return dbContext.Examinations
            .AsNoTracking()
            .Where(examination => examination.ExaminationId == examinationId &&
                                  examination.PatientId == trustedPatientId)
            .Select(examination => new ExaminationSummaryResponse(
                examination.ExaminationId,
                examination.Status,
                examination.PerformedAt))
            .SingleOrDefaultAsync(cancellationToken);
    }
}
