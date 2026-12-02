# ECGenius backend API contract

## Current endpoint

`GET /api/Health` checks that the API process is responding. It returns HTTP `200` with a `HealthStatusResponse`. The action checks application liveness independently of SQL Server and external services.

| JSON field | Type | Meaning |
| --- | --- | --- |
| `status` | string | `Healthy` |
| `service` | string | `ECGenius API` |
| `timestampUtc` | string with OpenAPI format `date-time` | Response time in UTC |

```json
{
  "status": "Healthy",
  "service": "ECGenius API",
  "timestampUtc": "2026-11-27T08:12:00Z"
}
```

The Development OpenAPI document is at `/openapi/v1.json`. The smoke request in `backend/ECGenius.API/ECGenius.API.http` uses the existing local host variable.

The Week 5 test host verified Health `200` with a UTC timestamp, the Development OpenAPI document and Swagger UI, `404` Problem Details, automatic `400 ValidationProblemDetails`, and sanitized `500` responses with trace IDs. The test host used synthetic model-state errors and exceptions on the existing Health route. See the [test results and setup](../../backend/DEVELOPMENT_STATUS.md#week-5-application-and-test-evidence).

## JSON conventions

- Use camelCase property names and purpose-specific request and response DTOs. Response fields must be selected for the caller and use case. Keep entity internals such as password hashes and storage paths private.
- Return the typed response directly on success. Document the HTTP status and response type in OpenAPI.
- Serialize timestamps verified as UTC as ISO 8601 strings with a `Z` suffix. Confirm source timestamp semantics before defining a wire format. Represent a calendar date as `YYYY-MM-DD`.
- Document each optional field, including whether the request may omit it or supply `null`. Define whether an unavailable response field is absent or has an explicit `null`. Preserve meaningful values such as zero and `false`.
- Agree on enum values and casing per endpoint. Database enum storage and application role constants are internal representations.

## HTTP errors and Problem Details

Standard errors use `application/problem+json`. The exception handler returns `500` for unexpected exceptions before the response starts. Status-code pages supply Problem Details for otherwise empty errors, such as an unknown route. Existing response bodies, including MVC validation errors, retain their own format.

| Status | Convention |
| --- | --- |
| `400 Bad Request` | Malformed requests, model binding failures, or invalid input. Use MVC `ValidationProblemDetails` for field-level errors. |
| `404 Not Found` | Unknown route or resource. Agree on whether protected endpoints use this status to conceal unavailable records. |
| `409 Conflict` | A recognized conflict with existing state. Define the specific conflict in the future endpoint contract. |
| `500 Internal Server Error` | An unexpected server error with a generic client response. |

The standard fields are `type` for the problem category, `title` for its short description, and `status` for the HTTP status. Include `detail` only when a safe explanation helps the client correct the request. Include `instance` only when there is a safe identifier for the occurrence. Generic errors omit the request path and query. Use `traceId` to correlate a response with server diagnostics. Handled exception logs contain the exception type and trace ID. Keep raw exception messages, stack traces, credentials, SQL text, file paths, and patient or clinical data out of error responses and application error logs.

### Validation

Use `[ApiController]` so malformed JSON, model binding failures, and DTO validation failures produce automatic HTTP `400` responses with `ValidationProblemDetails`. The current Health action has no request DTO. Apply these conventions when adding a request contract:

- Mark required fields explicitly when omission or `null` must produce a field error. For value types, use a nullable property with `[Required]` when a default such as zero or `false` has meaning and omission must be distinguishable.
- Bind identifiers as `Guid` values. Malformed GUIDs are binding errors. Validate `Guid.Empty` separately for inputs that require a non-empty identifier, including optional identifiers when supplied.
- Define string length bounds and numeric ranges from the approved field requirements. Use built-in Data Annotations where they express the contract. Specify units for measurements and whether range boundaries are inclusive.
- For nullable fields, document the meaning of omission and explicit `null`. When they mean different things, preserve that distinction during binding.
- Define supported enum values and the accepted wire format. Reject undefined values. For string-only contracts, reject numeric input too.
- Keep messages actionable and field-specific. Review default binding errors and avoid echoing submitted values, credentials, or clinical data.

MVC returns field messages in the `errors` dictionary of `ValidationProblemDetails`. The dictionary uses model-state keys, which may reflect CLR property casing. Agree on field-key mapping before binding these errors to frontend form controls.

```json
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": {
    "Name": ["The Name field is required."]
  },
  "traceId": "00-0123456789abcdef0123456789abcdef-0123456789abcdef-00"
}
```

## Frontend compatibility

The review covers `frontend/src/services/api.ts`, `frontend/src/services/clinicalMockService.ts`, `frontend/src/types/ecg.types.ts`, the Patient and Doctor dashboards, the Doctor examination list and detail pages, and `frontend/.env.example`. These findings describe client behavior and mock contracts.

| Classification | Verified behavior and integration impact |
| --- | --- |
| Already compatible | `VITE_API_BASE_URL` has a fallback of `http://localhost:5255/api`, which aligns with the backend HTTP launch profile. The frontend can address the health route with an endpoint suffix of `/Health`. `apiRequest<T>` parses bare JSON and handles `204`. Axios callers use `response.data`. The clinical types use camelCase, and the session and clinical mocks store timestamps as strings generated with `toISOString()`. |
| Requires team agreement | The frontend uses `patient`, `doctor`, and `admin`. Backend role constants are `Patient`, `Doctor`, and `Admin`. Decide the wire casing and account-state vocabulary. The frontend mock uses `active`, `pending`, and `deactivated` for login, and `created` and `pending_approval` for registration. Backend account states include `PendingApproval`, `Active`, `Suspended`, and `Rejected`. Agree on live DTO field names and optionality, including `medicalLicense` and `hospitalName` versus `LicenseNumber` and nullable `RequestedFacilityName`. |
| Requires team agreement | `PatientDto` expects a required `phoneNumber`. The current account model has nullable `User.Phone`. The mock `ExaminationDto` requires sampling rate and duration, and `AiAnalysisDto` requires confidence and completed results. The model can lack signal measurements or analysis results. Optional nested mock values often use `?`, so distinguish missing properties from explicit `null` before publishing those DTOs. Agree on how to present profile, examination, review, and report states. For example, mock report states `Draft` and `Finalized` differ from backend states such as `PendingReview` and `Approved`. |
| Requires team agreement | `frontend/.env.example` sets `VITE_API_BASE_URL` to `http://localhost:8000/api`. Agree on the local port, deployed base URLs, HTTPS, and permitted CORS origins before enabling browser integration. The frontend also defines `PaginatedResponse<T>` with `items`, `page`, `pageSize`, `totalCount`, and `totalPages`. Settle ordering, page limits, and whether totals are needed for each future list. |
| Future integration work | Auth keeps `USE_MOCK_API = true` and clinical data comes from a local mock service. `apiRequest<T>` throws the raw response text on non-success. Axios rejects `AxiosError` and clears the mock session on `401`. There is no shared parser for `ValidationProblemDetails.errors`. Agree on field-key mapping, safe fallback messages, and how the client surfaces the optional `traceId`. The auth transport, session flow, and role claims need Week 6 agreement. |
| Examination summary | The Doctor dashboard and examination pages read from `clinicalMockService.ts`. The Patient dashboard is a placeholder. The mock uses camelCase names such as `examinationId` and `performedAt`, string IDs such as `exam-5001`, and ISO 8601 UTC strings that the examination list parses for display in the browser's locale. The internal backend DTO uses a `Guid` and a `DateTime` whose UTC semantics are unverified. |
| Examination summary | The mock status values are `Pending`, `Completed`, `Reviewed`, and `Flagged`. `Completed` is the only shared name with the backend enum. The mock also expects demographics, signal measurements, and risk, with optional `aiAnalysis` and `report` properties. The internal summary has three required fields. Any future public contract needs an agreed field set, status mapping, and distinction between absent and `null` fields. The detail view currently falls back to the first mock examination for an unmatched ID. A live detail view needs to handle unavailable records without substituting another examination. |

## Examination Summary Contract

**INTERNAL — NOT AN HTTP ENDPOINT**

`ExaminationQueryService.GetSummaryForPatientAsync` takes a `Guid examinationId`, a `Guid trustedPatientId`, and a `CancellationToken`. It throws `ArgumentException` naming the offending parameter when either identifier is `Guid.Empty`. This is internal argument validation and performs no query on invalid input.

For valid identifiers, the service forwards both IDs and the cancellation token to `IExaminationQueries.FindSummaryForPatientAsync`. `ExaminationQueries` applies both `Examination.ExaminationId` and `Examination.PatientId` filters in SQL and projects a single summary without tracking. A match returns the DTO. Missing and out-of-scope examinations both return `null`, so callers cannot distinguish them through the lookup.

The Week 5 SQL Server test captured the executed query on `ECGenius_Test` and verified both predicates, the three selected columns, and the same `null` result for both unavailable-record cases. Synthetic fixtures were rolled back after the test.

| Internal DTO field | C# type | Source |
| --- | --- | --- |
| `ExaminationId` | `Guid` | `Examination.ExaminationId` |
| `Status` | `ExaminationStatus` | `Examination.Status` |
| `PerformedAt` | `DateTime` | `Examination.PerformedAt` |

All three fields are non-nullable. The projection excludes patient contact details, raw ECG waveform data, internal file paths, raw AI responses, doctor information, and report approval details.

`PerformedAt` preserves the materialized value and its `DateTime.Kind` without conversion. SQL Server stores it as a required `datetime2` without an offset. The stored values have no verified UTC guarantee. Confirm what existing and newly imported timestamps represent before defining a public `performedAt` format.

### Examination status

| `ExaminationStatus` member | C# numeric value | SQL Server `status` value (`nvarchar(32)`) |
| --- | --- | --- |
| `Recorded` | `0` | `Recorded` |
| `Processing` | `1` | `Processing` |
| `Completed` | `2` | `Completed` |
| `Failed` | `3` | `Failed` |

The DTO carries the C# enum. EF uses a string conversion for storage. This summary has no current JSON representation over HTTP. With the current MVC JSON defaults, an enum would serialize as a number if exposed directly.

For a future public DTO, propose explicit string values such as `"Recorded"`, `"Processing"`, `"Completed"`, and `"Failed"`, scoped to that contract and documented in OpenAPI. Agree on names, casing, and any mapping to the UI's review or risk states. If an endpoint accepts status input, specify the accepted strings and reject numeric and unknown values. This proposal requires agreement before adding a converter or mapping.

### Authentication and authorization dependencies

`trustedPatientId` represents the verified `Patient.PatientId` for the caller's scope. A future HTTP caller must authenticate the user, resolve the authorized patient scope from server-side identity, and enforce role and resource access before invoking the service. Patients require an ownership check against their linked patient record. Doctor access needs an approved resource-access policy for the examination. Admin permissions cover administrative and operational work. Clinical report approval is reserved for authorized Doctors. Keep missing and out-of-scope results indistinguishable in any future public contract.

## Future APIs

Patient, Doctor, Admin, and digital ECG ingestion APIs are proposals for later phases. Health is the only current API controller. Authentication and authorization are planned for Week 6. Protected routes require server-side identity, role, and resource-level authorization. Patients access authorized personal records, Doctors perform clinical review and report approval, and Admin responsibilities cover approved administrative and operational work.
