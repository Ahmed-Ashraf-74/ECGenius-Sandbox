using System.Data;
using System.Data.Common;
using System.Text.RegularExpressions;
using ECGenius.API.Constants;
using ECGenius.API.Data;
using ECGenius.API.Data.Queries;
using ECGenius.API.Models;
using ECGenius.API.Models.Enums;
using ECGenius.API.Services;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.EntityFrameworkCore.Storage;
using Xunit;

namespace ECGenius.API.Tests;

public sealed class SqlServerExaminationTests
{
    [SqlServerFact]
    [Trait("Category", "SqlServer")]
    public async Task ScopedLookupExecutesOnSqlServerAndProjectsOnlyTheSummary()
    {
        using var cancellation = new CancellationTokenSource(TimeSpan.FromSeconds(30));
        var token = cancellation.Token;
        await using var connection = await SqlServerTestTarget.OpenVerifiedAsync(token);
        var capture = new ExaminationReadInterceptor();
        await using var context = CreateContext(connection, capture);
        await using var transaction = await context.Database.BeginTransactionAsync(token);
        var sqlTransaction = (SqlTransaction)transaction.GetDbTransaction();
        var (owner, otherPatient, examination) = await AddSyntheticExaminationAsync(context, connection, sqlTransaction, token);
        context.ChangeTracker.Clear();
        capture.Reads.Clear();
        var service = new ExaminationQueryService(new ExaminationQueries(context));

        var summary = await service.GetSummaryForPatientAsync(examination.ExaminationId, owner.PatientId, token);
        var missingId = Guid.NewGuid();
        Assert.Null(await service.GetSummaryForPatientAsync(examination.ExaminationId, otherPatient.PatientId, token));
        Assert.Null(await service.GetSummaryForPatientAsync(missingId, owner.PatientId, token));

        Assert.NotNull(summary);
        Assert.Equal(examination.ExaminationId, summary.ExaminationId);
        Assert.Equal(ExaminationStatus.Completed, summary.Status);
        Assert.Equal(examination.PerformedAt, summary.PerformedAt);
        Assert.Equal(DateTimeKind.Unspecified, summary.PerformedAt.Kind);
        Assert.Empty(context.ChangeTracker.Entries());
        Assert.Collection(capture.Reads,
            read => AssertSummaryRead(read, examination.ExaminationId, owner.PatientId, token),
            read => AssertSummaryRead(read, examination.ExaminationId, otherPatient.PatientId, token),
            read => AssertSummaryRead(read, missingId, owner.PatientId, token));

        await using var statusCommand = new SqlCommand(
            "SELECT [status] FROM [dbo].[examinations] WHERE [examination_id] = @id", connection, sqlTransaction);
        statusCommand.Parameters.Add("@id", SqlDbType.UniqueIdentifier).Value = examination.ExaminationId;
        Assert.Equal("Completed", await statusCommand.ExecuteScalarAsync(token));

        using var cancelled = new CancellationTokenSource();
        cancelled.Cancel();
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() =>
            service.GetSummaryForPatientAsync(examination.ExaminationId, owner.PatientId, cancelled.Token));

        await transaction.RollbackAsync(token);
        Assert.False(await context.Examinations.AnyAsync(row => row.ExaminationId == examination.ExaminationId, token));
        Assert.False(await context.Patients.AnyAsync(row =>
            row.PatientId == owner.PatientId || row.PatientId == otherPatient.PatientId, token));
        Assert.False(await context.Users.AnyAsync(row => row.UserId == owner.UserId || row.UserId == otherPatient.UserId, token));
    }

    [SqlServerFact]
    [Trait("Category", "SqlServer")]
    public async Task MigratedSchemaPreservesTheApprovedTablesAndClinicalConstraints()
    {
        using var cancellation = new CancellationTokenSource(TimeSpan.FromSeconds(30));
        var token = cancellation.Token;
        await using var connection = await SqlServerTestTarget.OpenVerifiedAsync(token);
        await using var context = CreateContext(connection);

        Assert.Equal(new[] { "20261120024242_InitialCreate", "20261127001528_RemoveSupportTickets" },
            await context.Database.GetAppliedMigrationsAsync(token));
        Assert.Equal(14, context.Model.GetEntityTypes().Count());
        var tables = context.Model.GetRelationalModel().Tables.ToArray();
        Assert.Equal(14, tables.Length);

        await using var catalog = new SqlCommand("""
            SELECT name FROM sys.tables WHERE is_ms_shipped = 0 AND name <> N'__EFMigrationsHistory';

            SELECT fk.name, fkc.constraint_column_id, dependent.name, dependentColumn.name, principal.name,
                principalColumn.name, fk.delete_referential_action, fk.is_disabled, fk.is_not_trusted
            FROM sys.foreign_keys AS fk
            JOIN sys.foreign_key_columns AS fkc ON fkc.constraint_object_id = fk.object_id
            JOIN sys.tables AS dependent ON dependent.object_id = fkc.parent_object_id
            JOIN sys.columns AS dependentColumn ON dependentColumn.object_id = dependent.object_id
                AND dependentColumn.column_id = fkc.parent_column_id
            JOIN sys.tables AS principal ON principal.object_id = fkc.referenced_object_id
            JOIN sys.columns AS principalColumn ON principalColumn.object_id = principal.object_id
                AND principalColumn.column_id = fkc.referenced_column_id;

            SELECT
                (SELECT COUNT(*) FROM sys.check_constraints
                 WHERE parent_object_id = OBJECT_ID(N'dbo.reports') AND name = N'ck_reports_no_self_predecessor'
                   AND is_disabled = 0 AND is_not_trusted = 0
                   AND definition LIKE N'%supersedes_report_id%IS NULL%OR%supersedes_report_id%<>%report_id%'),
                (SELECT COUNT(*) FROM sys.indexes
                 WHERE object_id = OBJECT_ID(N'dbo.doctor_reviews') AND name = N'ux_doctor_reviews_deciding_report'
                   AND is_unique = 1 AND is_disabled = 0 AND has_filter = 1
                   AND REPLACE(REPLACE(REPLACE(filter_definition, N'(', N''), N')', N''), N' ', N'') = N'[is_deciding]=1'
                   AND INDEX_COL(N'dbo.doctor_reviews', index_id, 1) = N'report_id');
            """, connection);
        await using var reader = await catalog.ExecuteReaderAsync(token);
        var tableNames = new List<string>();
        while (await reader.ReadAsync(token))
        {
            tableNames.Add(reader.GetString(0));
        }

        Assert.Equal(tables.Select(table => table.Name).Order(StringComparer.Ordinal),
            tableNames.Order(StringComparer.Ordinal));

        Assert.True(await reader.NextResultAsync(token));
        var actualColumns = new List<ForeignKeyColumn>();
        while (await reader.ReadAsync(token))
        {
            Assert.Equal((byte)0, reader.GetByte(6)); // NO ACTION
            Assert.False(reader.GetBoolean(7));
            Assert.False(reader.GetBoolean(8));
            actualColumns.Add(new ForeignKeyColumn(reader.GetString(0), reader.GetInt32(1), reader.GetString(2),
                reader.GetString(3), reader.GetString(4), reader.GetString(5)));
        }

        var foreignKeys = tables.SelectMany(table => table.ForeignKeyConstraints).ToArray();
        Assert.Equal(25, foreignKeys.Length);
        var expectedColumns = foreignKeys.SelectMany(key => key.Columns.Select((column, index) =>
            new ForeignKeyColumn(key.Name, index + 1, key.Table.Name, column.Name, key.PrincipalTable.Name,
                key.PrincipalColumns[index].Name)));
        Assert.Equal(OrderColumns(expectedColumns), OrderColumns(actualColumns));
        Assert.Equal(5, actualColumns.Count(column => column.Ordinal == 2));

        Assert.True(await reader.NextResultAsync(token));
        Assert.True(await reader.ReadAsync(token));
        Assert.Equal(1, reader.GetInt32(0));
        Assert.Equal(1, reader.GetInt32(1));
    }

    [Theory]
    [InlineData("Server=DESKTOP-BDN3ET4;Database=ECGeniusDB;Integrated Security=True")]
    [InlineData("Server=other-server;Database=ECGenius_Test;Integrated Security=True")]
    [InlineData("Server=DESKTOP-BDN3ET4;Database=ECGenius_Test;Integrated Security=False")]
    public void ConnectionGuardRejectsUnapprovedTargetsBeforeOpening(string connectionString)
    {
        Assert.Throws<InvalidOperationException>(() => SqlServerTestTarget.Parse(connectionString));
    }

    private static ECGeniusDbContext CreateContext(SqlConnection connection, params IInterceptor[] interceptors) =>
        new(new DbContextOptionsBuilder<ECGeniusDbContext>()
            .UseSqlServer(connection)
            .AddInterceptors(interceptors)
            .Options);

    private static async Task<(Patient Owner, Patient OtherPatient, Examination Examination)> AddSyntheticExaminationAsync(
        ECGeniusDbContext context, SqlConnection connection, SqlTransaction transaction, CancellationToken token)
    {
        var role = await context.Roles.SingleOrDefaultAsync(row => row.RoleName == ApplicationRoles.Patient, token)
            ?? new Role { RoleName = ApplicationRoles.Patient };
        var marker = Guid.NewGuid().ToString("N");
        var owner = CreatePatient(role, $"owner-{marker}");
        var otherPatient = CreatePatient(role, $"other-{marker}");
        var examination = new Examination
        {
            ExaminationId = Guid.NewGuid(),
            Patient = owner,
            PerformedAt = new DateTime(2026, 11, 27, 8, 15, 30, DateTimeKind.Unspecified).AddTicks(1234567),
            Status = ExaminationStatus.Completed,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        context.AddRange(examination, otherPatient);
        await SqlServerTestTarget.VerifyAsync(connection, transaction, token);
        await context.SaveChangesAsync(token);
        return (owner, otherPatient, examination);
    }

    private static Patient CreatePatient(Role role, string marker) => new()
    {
        PatientId = Guid.NewGuid(),
        DateOfBirth = new DateOnly(2000, 1, 1),
        CreatedAt = DateTime.UtcNow,
        User = new User
        {
            UserId = Guid.NewGuid(),
            FullName = $"Synthetic ECGenius test {marker}",
            Email = $"{marker}@example.invalid",
            PasswordHash = "synthetic-placeholder-no-password",
            Role = role,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        }
    };

    private static void AssertSummaryRead(ExaminationRead read, Guid examinationId, Guid patientId, CancellationToken token)
    {
        var from = read.Sql.IndexOf("FROM [examinations]", StringComparison.Ordinal);
        Assert.True(from > 0);
        var projectedColumns = Regex.Matches(read.Sql[..from], @"\[[^\]]+\]\.\[(?<column>[^\]]+)\]")
            .Select(match => match.Groups["column"].Value);
        Assert.Equal(new[] { "examination_id", "status", "performed_at" }, projectedColumns);

        var where = read.Sql.IndexOf("WHERE ", StringComparison.Ordinal);
        Assert.True(where > from);
        var predicate = read.Sql[where..];
        Assert.Contains(" AND ", predicate);
        Assert.Equal(2, read.Parameters.Count);
        Assert.Contains("[examination_id] = " + ParameterFor(examinationId), predicate);
        Assert.Contains("[patient_id] = " + ParameterFor(patientId), predicate);
        Assert.Equal(token, read.Token);

        string ParameterFor(Guid value) => Assert.Single(read.Parameters, parameter => parameter.Value == value).Key;
    }

    private static IOrderedEnumerable<ForeignKeyColumn> OrderColumns(IEnumerable<ForeignKeyColumn> columns) =>
        columns.OrderBy(column => column.Name, StringComparer.Ordinal).ThenBy(column => column.Ordinal);

    private sealed record ForeignKeyColumn(string Name, int Ordinal, string DependentTable, string DependentColumn,
        string PrincipalTable, string PrincipalColumn);

    private sealed record ExaminationRead(string Sql, IReadOnlyDictionary<string, Guid> Parameters, CancellationToken Token);

    private sealed class ExaminationReadInterceptor : DbCommandInterceptor
    {
        public List<ExaminationRead> Reads { get; } = [];

        public override ValueTask<DbDataReader> ReaderExecutedAsync(DbCommand command, CommandExecutedEventData eventData,
            DbDataReader result, CancellationToken cancellationToken = default)
        {
            if (command.CommandText.Contains("FROM [examinations]", StringComparison.Ordinal))
            {
                var ids = command.Parameters.Cast<DbParameter>().Where(parameter => parameter.Value is Guid)
                    .ToDictionary(parameter => parameter.ParameterName, parameter => (Guid)parameter.Value!);
                Reads.Add(new ExaminationRead(command.CommandText, ids, cancellationToken));
            }

            return ValueTask.FromResult(result);
        }
    }
}

public sealed class SqlServerFactAttribute : FactAttribute
{
    public SqlServerFactAttribute()
    {
        if (string.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable(SqlServerTestTarget.ConfigurationKey)))
        {
            Skip = $"Set {SqlServerTestTarget.ConfigurationKey} to target the isolated SQL Server test database.";
        }
    }
}

internal static class SqlServerTestTarget
{
    internal const string ConfigurationKey = "ECGENIUS_SQLSERVER_TEST_CONNECTION";
    private const string Server = "DESKTOP-BDN3ET4";
    private const string Database = "ECGenius_Test";

    internal static SqlConnectionStringBuilder Parse(string? configured)
    {
        SqlConnectionStringBuilder settings;
        try
        {
            settings = new SqlConnectionStringBuilder(configured);
        }
        catch (ArgumentException)
        {
            throw new InvalidOperationException($"{ConfigurationKey} must be a valid SQL Server connection string.");
        }

        if (!string.Equals(settings.DataSource, Server, StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(settings.DataSource, "lpc:" + Server, StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException($"{ConfigurationKey} must name the approved default SQL Server instance.");
        }

        if (!string.Equals(settings.InitialCatalog, Database, StringComparison.Ordinal) ||
            !settings.IntegratedSecurity || settings.UserInstance ||
            !string.IsNullOrEmpty(settings.AttachDBFilename) || !string.IsNullOrEmpty(settings.FailoverPartner) ||
            !string.IsNullOrEmpty(settings.UserID) || !string.IsNullOrEmpty(settings.Password))
        {
            throw new InvalidOperationException($"{ConfigurationKey} must use Windows Authentication and explicitly target {Database}.");
        }

        settings.Pooling = false;
        return settings;
    }

    internal static async Task<SqlConnection> OpenVerifiedAsync(CancellationToken token)
    {
        var settings = Parse(Environment.GetEnvironmentVariable(ConfigurationKey));
        var connection = new SqlConnection(settings.ConnectionString);
        try
        {
            await connection.OpenAsync(token);
            await VerifyAsync(connection, null, token);
            return connection;
        }
        catch
        {
            await connection.DisposeAsync();
            throw;
        }
    }

    internal static async Task VerifyAsync(SqlConnection connection, SqlTransaction? transaction, CancellationToken token)
    {
        await using var command = new SqlCommand("""
            SELECT DB_NAME(), CONVERT(nvarchar(128), SERVERPROPERTY('ServerName')),
                CONVERT(int, SERVERPROPERTY('ProductMajorVersion')), SERVERPROPERTY('InstanceName'),
                CONVERT(nvarchar(20), CONNECTIONPROPERTY('auth_scheme'));
            """, connection, transaction);
        await using var reader = await command.ExecuteReaderAsync(token);
        if (!await reader.ReadAsync(token) ||
            !string.Equals(reader.GetString(0), Database, StringComparison.Ordinal) ||
            !string.Equals(reader.GetString(1), Server, StringComparison.OrdinalIgnoreCase) ||
            reader.GetInt32(2) != 16 || !reader.IsDBNull(3) || reader.GetString(4) is not ("NTLM" or "KERBEROS"))
        {
            throw new InvalidOperationException("The active connection does not match the approved SQL Server test target.");
        }
    }
}
