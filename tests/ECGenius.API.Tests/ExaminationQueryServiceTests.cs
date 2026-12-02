using ECGenius.API.DTOs.Examinations;
using ECGenius.API.Interfaces;
using ECGenius.API.Models.Enums;
using ECGenius.API.Services;
using Xunit;

namespace ECGenius.API.Tests;

public sealed class ExaminationQueryServiceTests
{
    [Theory]
    [InlineData(true, "examinationId")]
    [InlineData(false, "trustedPatientId")]
    public async Task RejectsEmptyIdentifiersBeforeQuerying(bool emptyExaminationId, string parameterName)
    {
        var query = new RecordingQuery(null);
        var service = new ExaminationQueryService(query);
        var examinationId = emptyExaminationId ? Guid.Empty : Guid.NewGuid();
        var patientId = emptyExaminationId ? Guid.NewGuid() : Guid.Empty;

        await Assert.ThrowsAsync<ArgumentException>(parameterName,
            () => service.GetSummaryForPatientAsync(examinationId, patientId, CancellationToken.None));
        Assert.Null(query.Arguments);
    }

    [Fact]
    public async Task ForwardsBothIdentifiersAndCancellationTokenAndReturnsTheQueryResult()
    {
        var examinationId = Guid.NewGuid();
        var patientId = Guid.NewGuid();
        var expected = new ExaminationSummaryResponse(examinationId, ExaminationStatus.Completed,
            new DateTime(2026, 11, 27, 8, 0, 0, DateTimeKind.Unspecified));
        var query = new RecordingQuery(expected);
        var service = new ExaminationQueryService(query);
        using var cancellation = new CancellationTokenSource();

        var result = await service.GetSummaryForPatientAsync(examinationId, patientId, cancellation.Token);

        Assert.Same(expected, result);
        Assert.Equal((examinationId, patientId, cancellation.Token), query.Arguments);
    }

    [Fact]
    public void SummaryExposesOnlyTheThreeApprovedFields()
    {
        var shape = typeof(ExaminationSummaryResponse).GetProperties()
            .OrderBy(property => property.Name, StringComparer.Ordinal)
            .Select(property => (property.Name, property.PropertyType));

        Assert.Equal(new[]
        {
            ("ExaminationId", typeof(Guid)),
            ("PerformedAt", typeof(DateTime)),
            ("Status", typeof(ExaminationStatus))
        }, shape);
    }

    private sealed class RecordingQuery(ExaminationSummaryResponse? result) : IExaminationQueries
    {
        public (Guid ExaminationId, Guid PatientId, CancellationToken Token)? Arguments { get; private set; }

        public Task<ExaminationSummaryResponse?> FindSummaryForPatientAsync(
            Guid examinationId, Guid trustedPatientId, CancellationToken cancellationToken)
        {
            Arguments = (examinationId, trustedPatientId, cancellationToken);
            return Task.FromResult(result);
        }
    }
}
