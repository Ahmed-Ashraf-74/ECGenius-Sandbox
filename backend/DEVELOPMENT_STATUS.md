# ECGenius Backend — Development Status & Handoff

> **Scope:** `backend/` only. This file records the current backend implementation and handoff state; repository-wide guidance remains in `../AGENTS.md`.
> **Last updated:** 2026-11-27 (Week 5 Phase 5 integration testing).
> **Evidence level:** The development database results are from the earlier Database Foundation verification. Week 5 results are from the current build, test host, offline EF check, and live SQL Server tests on `ECGenius_Test`.

## 1. Current Status

**Database foundation: completed for the current approved schema.**

The active EF Core model and local `ECGeniusDB` use the approved 14-table design. `20261127001528_RemoveSupportTickets` was applied successfully after `20261120024242_InitialCreate`. Both Support Ticket tables were removed. The surviving account, clinical, device, notification, and audit relationships were preserved.

**Current focus.** Week 5 backend implementation and validation are complete. Week 6 authentication and authorization work awaits approval and contract agreement.

`Patient`, `Doctor`, and `Admin` are the three approved application roles. The design assigns Admin user management, role and permission management, monitoring, audit-log review, and system management. Authorized Doctors retain clinical ECG review and report approval.

**Future application work** includes account registration, authentication (Login, JWT, OTP/2FA), authorization, Admin APIs, permission-management workflows, monitoring, other business services and endpoints, actual ECG-device and AI integration, and production deployment. Frontend mock flows do not establish backend functionality.

## 2. Technology and Paths

| Item | Current state |
| --- | --- |
| API project | `backend/ECGenius.API/` |
| Framework | ASP.NET Core Web API, C#, .NET 10 |
| Database server | `DESKTOP-BDN3ET4`, local SQL Server 2022 with Windows Authentication |
| Local development database | `ECGeniusDB` |
| ORM | EF Core 10.0.14 with `Microsoft.EntityFrameworkCore.SqlServer` |
| Design-time support | `Microsoft.EntityFrameworkCore.Design` 10.0.14; `dotnet-ef` 10.0.14; `Data/ECGeniusDbContextFactory.cs` |
| Runtime DB registration | `backend/ECGenius.API/Program.cs` uses `ConnectionStrings:ECGenius` |
| Connection credentials | Managed locally with .NET User Secrets / environment configuration; **not stored in Git** |
| Primary diagrams | `docs/diagrams/ECGenius_ERD.drawio` and `docs/diagrams/ECGenius_Tables.drawio` |

**Note:** The design-time factory can construct the EF model without opening a connection. Database operations still require an explicitly verified target connection. Never infer that a successful offline model check means a database has been updated.

## 3. Completed Work and Verification

| Area | Implemented / confirmed | Evidence and notes |
| --- | --- | --- |
| Database design | 14 entities, 12 enum conversions, and 127 scalar properties | Offline EF Core model verified |
| Entity classes | Current models include required `DoctorReview.ExaminationId` | Clinical integrity constraints preserved |
| DbContext | `Data/ECGeniusDbContext.cs` with 14 `DbSet<T>` and `ApplyConfigurationsFromAssembly` | EF model constructed and validated offline |
| Fluent API | 14 configuration classes in `Data/Configurations/` | 14 primary keys, 25 foreign keys, five composite foreign keys, and three alternate keys |
| Delete behavior | All 25 foreign keys use restrictive deletion | SQL Server uses `ON DELETE NO ACTION` |
| Indexes and checks | 31 indexes, including eight unique indexes, and one check constraint | Includes the deciding-review filtered unique index and the report predecessor check |
| Database diagrams | ERD and Tables `.drawio` show the active 14-table model | Editable XML with matching table and column coverage. Historical archive retained. |
| Design-time tools | EF Core Design package and a provider-only design-time factory | `dotnet ef` was able to construct the model and generate SQL offline |
| Build and offline validation | `dotnet build backend/ECGenius.API/ECGenius.API.csproj` succeeded with 0 errors and 0 warnings | No shadow foreign keys, duplicate relationships, cascade deletes, or pending model changes |
| Database application | `InitialCreate` and `RemoveSupportTickets` successfully applied to local `ECGeniusDB` | Phase 3D verified both history entries, both ticket tables absent, and the surviving schema and row counts preserved |

### Database schema summary

- **14 application tables** plus the EF migration-history table (`__EFMigrationsHistory`). The 127 model properties map to **127 application columns**.
- Enums stored as strings (`nvarchar(32)` as configured).
- `AiAnalysis.ConfidenceScore`: **provisional** `decimal(9,6)`; `ProcessingTimeMs`: `decimal(12,3)`; `EcgFile.DurationSeconds`: `decimal(10,3)`.
- `Doctor.RequestedFacilityName`: optional, max 200; `Doctor.VerificationNotes`: optional, max 500.
- Report predecessor self-reference and its direct-self-reference check are mapped; **branching/cycle workflow rules are not yet settled**.

### Week 5 application and test evidence

Week 5 added the typed Health response, centralized Problem Details, and the internal patient-scoped examination summary. The service rejects empty examination and patient IDs, then forwards both IDs and the cancellation token. The query returns only `ExaminationId`, `Status`, and `PerformedAt`. Missing and out-of-scope records both return `null`. The Phase 5 work adds tests and handoff documentation. See the [backend API contract](../docs/api/backend-contract.md).

Phase 5 created `ECGenius_Test` on the default `DESKTOP-BDN3ET4` instance of SQL Server 2022 Developer Edition (`16.0.1220.3`) with Windows Authentication. The existing `20261120024242_InitialCreate` and `20261127001528_RemoveSupportTickets` migrations were applied from EF-generated scripts. Each script verified the active server and database in the same session before applying changes. The `sqlcmd` session used `-I` to enable `QUOTED_IDENTIFIER` for the filtered index. Both migrations are recorded in the test database's `__EFMigrationsHistory`. The development database was protected throughout.

| Verification | Actual result |
| --- | --- |
| SQL Server schema | 14 application tables, 25 enabled and trusted foreign keys with `NO ACTION` deletes, five composite foreign keys, zero Support Ticket tables. The report predecessor check and unique filtered deciding-review index were verified in the SQL Server catalog. |
| SQL Server lookup | An owning patient received the three-field summary. A different patient and a missing ID both received `null`. The executed SQL filtered on both IDs and selected only the summary columns. Status round-tripped as an enum backed by a stored name. `PerformedAt` round-tripped at full `datetime2` precision with `DateTimeKind.Unspecified`. The cancellation token reached EF, and a cancelled call was cancelled. |
| Synthetic fixtures | Two synthetic users and patient profiles, one examination, and a `Patient` role when needed. The fixture transaction was rolled back and the test database was retained. |
| API test host | Health returned `200` with the typed UTC response. Development OpenAPI and Swagger UI returned `200`. Unknown routes returned `404` Problem Details. Test-only filters exercised automatic `400 ValidationProblemDetails` and sanitized `500` responses with trace IDs. The existing Health action takes no request DTO. |
| Service and DI | Both empty identifiers were rejected before query execution. IDs and cancellation were forwarded. The host resolved `ECGeniusDbContext`, `IExaminationQueries` as `ExaminationQueries`, and `ExaminationQueryService` with scoped lifetimes. |
| Build and EF | The API build succeeded with zero errors. NuGet audit reported `NU1900` because its vulnerability service index was unreachable. EF reported no pending model changes. |
| Automated suite | 15 passed, 0 failed, 0 skipped with the isolated SQL Server connection configured. The unconfigured run passed 13 tests and skipped both live SQL Server cases. |

To rerun the [automated suite](../tests/ECGenius.API.Tests/ECGenius.API.Tests.csproj), set `ECGENIUS_SQLSERVER_TEST_CONNECTION` in the current shell to a Windows Authentication connection for the already-migrated `ECGenius_Test` database on `DESKTOP-BDN3ET4`, then run `dotnet test tests/ECGenius.API.Tests/ECGenius.API.Tests.csproj`. The suite verifies the supplied target before opening the connection and checks the live SQL Server identity before fixture writes. It skips the live cases when the test setting is absent. HTTP tests use an isolated in-process host. Keep connection settings out of Git.

## 4. Main Implemented Entity and Integrity Changes

**Source directory:** `backend/ECGenius.API/Models/` (Enums under `Models/Enums/`). See the actual files for complete properties and relationships.

| Entity / area | Current design / reason |
| --- | --- |
| `Examination` | Created for a performed ECG; `PerformedAt` is required; requesting doctor and device links may be optional to support walk-in/imported digital ECG data. |
| `EcgFile` | Supports optional signal metadata (`SamplingRate`, `LeadCount`, `DurationSeconds`, format/unit) and links ECG files to analyses. |
| `AiAnalysis` | Processing status and not-yet-produced results support pending/failed inference; `ProcessingTimeMs` explicitly records units. |
| `User`, `Patient`, `Role` | Separate account and patient-profile records; optional registration actor; relevant unique IDs and role name mapped. |
| `Doctor` | License verification fields, optional requested facility name and explicit reviewer/facility relationships. Account verification workflow is still to be implemented. |
| `Report` | Optional `AiAnalysisId`; optional `SupersedesReportId` for previous report version; no stored `ReviewedAt` (derive from reviews). |
| `DoctorReview` | Required `ExaminationId`, optional `AnalysisId`, `IsDeciding = false` by default; each review retains its own `ReviewedAt`. |
| `DoctorPatient`, `Facility`, `EcgDevice` | Doctor–patient association, facility links and device status represented without assuming device-specific protocol support. |
| `AuditLog`, `Notification` | Audit events support optional details. Notifications retain their user relationship and notification type. |

**Database-level examination consistency:**

1. `AiAnalysis(InputFileId, ExaminationId)` → `EcgFile(FileId, ExaminationId)` prevents analyses from selecting an input file from another examination.
2. `Report(AiAnalysisId, ExaminationId)` → `AiAnalysis(AnalysisId, ExaminationId)` prevents an optional report analysis from referencing a different examination.
3. `Report(SupersedesReportId, ExaminationId)` → `Report(ReportId, ExaminationId)` keeps a predecessor within the same examination.
4. `DoctorReview(ReportId, ExaminationId)` → `Report(ReportId, ExaminationId)` ties the review to its report's examination.
5. `DoctorReview(AnalysisId, ExaminationId)` → `AiAnalysis(AnalysisId, ExaminationId)` keeps an optional cited analysis within that examination.

The review's `ExaminationId` must be derived from the chosen report in future write services, not trusted independently from client input. The filtered unique index on `DoctorReview.ReportId` where `IsDeciding = true` permits **at most one** deciding review for each report version; it does not by itself implement approval transactions or doctor authorization.

## 5. Key Files and Artifacts

```text
backend/
├── DEVELOPMENT_STATUS.md
└── ECGenius.API/
    ├── Constants/ApplicationRoles.cs      # Approved role names
    ├── Models/                            # 14 active entities
    │   └── Enums/                         # Entity status/type Enums
    ├── Data/
    │   ├── ECGeniusDbContext.cs
    │   ├── ECGeniusDbContextFactory.cs
    │   ├── Configurations/                 # 14 IEntityTypeConfiguration<T> files
    │   └── Migrations/
    │       ├── 20261120024242_InitialCreate.cs
    │       ├── 20261120024242_InitialCreate.Designer.cs
    │       ├── 20261127001528_RemoveSupportTickets.cs
    │       ├── 20261127001528_RemoveSupportTickets.Designer.cs
    │       └── ECGeniusDbContextModelSnapshot.cs
    ├── ECGenius.API.csproj
    └── Program.cs

docs/
├── database/
│   ├── InitialCreate_preview.sql           # Historical initial schema preview
│   └── RemoveSupportTickets_preview.sql    # Incremental migration preview
└── diagrams/
    ├── ECGenius_ERD.drawio
    └── ECGenius_Tables.drawio
```

Both SQL previews are retained for review. `InitialCreate` is the historical baseline. `RemoveSupportTickets` drops `support_ticket_messages` before `support_tickets`. Its `Down()` recreates empty tables with their original schema, keys, and indexes. Recovering dropped rows requires a recoverable backup or export.

## 6. Applied Migrations and Backup — Local Database

The target was `DESKTOP-BDN3ET4` / `ECGeniusDB` with Windows Authentication. Phase 3D confirmed exactly these two applied migrations in `dbo.__EFMigrationsHistory`:

1. `20261120024242_InitialCreate`
2. `20261127001528_RemoveSupportTickets`

SQL Server created a full copy-only backup with checksums in the instance's configured backup directory outside the Git repository. `RESTORE VERIFYONLY WITH CHECKSUM` passed before the destructive migration. A full test restore has not been performed.

Both ticket tables contained zero rows immediately before the update. After the update, live catalog checks confirmed both tables were absent, all 14 application tables and 25 foreign keys remained, and the surviving table row counts matched the pre-migration baseline. This milestone covers the database foundation. API CRUD and end-to-end workflows remain future validation work.

Suggested optional read-only verification if needed:

```sql
USE [ECGeniusDB];
SELECT name FROM sys.tables WHERE is_ms_shipped = 0 ORDER BY name;
SELECT MigrationId, ProductVersion FROM dbo.__EFMigrationsHistory ORDER BY MigrationId;
```

**Team synchronization.** The other backend developer should use the reviewed entity, configuration, and migration files with their own local connection settings. Check the target database and its migration history before applying any pending migration. Keep connection secrets and database backups outside Git.

## 7. Decisions Still Pending / Deferred Work

Review any subsequent schema change and introduce it through a new migration. Preserve both applied migrations as historical artifacts.

- **AI data contract:** Confirm whether confidence is 0–1 or 0–100, its semantics and required precision; `decimal(9,6)` is provisional. Confirm supported ECG signal metadata and file checksum timing.
- **Report workflow:** Which doctor may finalize a report; whether a Doctor–Patient relationship alone grants authority; when patients can view reports; treatment of an already-approved version while a successor is pending; whether revisions may branch; prevention of longer revision cycles.
- **Clinical review semantics:** Decide whether a doctor review may cite another analysis from the **same** examination, and how report status changes are performed atomically with a deciding review.
- **Doctor license approval:** Implement eligibility checks and, when agreed, update verification status and user account activation transactionally.
- **Device integration:** USB/export format, live streaming, direct print support and device compatibility are **not confirmed** without an actual device/software protocol.
- **Security and application layer:** Define DTOs, validation, permissions, API routes, services, audit/retention rules and integration contracts before building production workflows.

## 8. Next Backend Tasks — Not Automatically Started

1. Review `git status` and the full change set; coordinate a reviewed branch/PR with the other backend engineer. **No automatic commit/push.**
2. Optionally run the two read-only SQL checks above and save the verification result in team notes.
3. Agree on Week 6 authentication, server-side identity, role permissions, patient ownership checks, and Doctor resource-access rules. Resolve the [Frontend contract differences](../docs/api/backend-contract.md#frontend-compatibility) before enabling live clinical integration.
4. Implement only the next explicitly agreed task. Do not start Authentication, clinical approval workflow or new migrations merely because database creation is complete.

**Handoff rule:** Actual files, Git state, and applied database migration history are the source of truth. If they differ from this status report, investigate before changing code. Never assume an offline validation applies a schema change to SQL Server.
