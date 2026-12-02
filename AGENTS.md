# ECGenius — Project Context & Optional AI Assistant Instructions

> **Scope:** Entire ECGenius repository: `backend/`, `frontend/`, `ai-service/`, `cyber-security/`, `database/`, `devops/`, `docs/`, and `tests/`.
> **Audience:** Optional AI coding assistants (Codex or other assistants) and any contributors who want to consult shared project context. **Using Codex, another AI assistant, or this file is NOT required for every team member.**
> **Purpose:** Stable project background, engineering practices, and safe collaboration guidance. It is **not** a daily progress log and does not replace the README, approved specifications, PR reviews, or team decisions.

## 1. How This File Is Used — AI Is Optional

### Team members working without AI

- May work normally in **Visual Studio, VS Code, or other approved tools**. No installation, account, usage of Codex, or AI workflow is required.
- Follow the repository's code conventions, approved requirements, branch/PR workflow, and review process. These apply to everyone regardless of editor or use of AI.
- Exchange changes through source control, documentation, issues, and Pull Requests — **not through any one person's private AI chat**.
- Human developers remain free to code, test, and review manually. Nothing in this file grants an AI assistant authority over their work.

### Contributors who choose to use Codex or another AI assistant

- Assistants must use the **same project requirements and review standards** as human contributors, with the additional safety restrictions below.
- The AI assistant should read this file automatically if its tooling supports `AGENTS.md`; otherwise, the user may direct it to read the file. Do not assume every tool or chat automatically loads it.
- The person using an assistant owns the changes, checks the diff, validates the results, and obtains normal team review. AI-generated code is **not** automatically approved.
- Do not require other team members to install, enable, or use an AI tool to collaborate, run, test, or maintain the project.

**AI assistant workflow — before starting an assigned task:**

1. Read this `AGENTS.md` file.
2. Determine the relevant project area and inspect its real files and configuration. Do not guess file paths or frameworks.
3. For backend tasks, read `backend/DEVELOPMENT_STATUS.md` if present. Treat it as a handoff/status note, **not** proof that the latest code matches it; verify against the working tree.
4. Read any applicable requirements, ERD, technical specification, and API contract *if available*. If an artifact is missing or inconsistent, report the discrepancy.
5. Inspect `git status`, the current branch, and references affected by the requested change before modifying code.
6. Explain your proposed scope for nontrivial changes. Only implement what the requesting contributor has asked for or explicitly approved.
7. After a change, run the most relevant available validation and report the exact commands and outcomes. Never claim tests passed if they were not run.
8. Stop after completing the requested scope. Do not start the next entity, feature, or workstream automatically; leave the work reviewable by the contributor and their team.

**Never treat an earlier chat description as a substitute for the current code.** Code, documents, and approved decisions can differ or be out of date. Flag conflicts; do not silently rewrite product requirements.

## 2. Project Identity and Purpose

**Name:** ECGenius  
**Subtitle:** AI-Powered Digital ECG Analysis and Reporting System  
**Context:** Graduation / capstone healthcare technology project with backend, frontend, AI, security, and DevOps tracks.

ECGenius is intended to receive or import **digital electrocardiogram (ECG) signal data** from compatible devices or supported digital sources, process those data, use an AI service to generate analysis results, produce an **additional ECGenius report**, store the relevant information, and make it available to authorized clinical users for review.

### Non-negotiable product distinctions

- **Digital ECG signals, NOT photographs, screenshots, or scanned ECG paper.** Do not introduce image-based ECG analysis as a requirement.
- The **original ECG device paper output** and the **additional ECGenius report** are conceptually distinct. Do not claim the additional report prints on the same device/paper without verified device support.
- AI findings are **decision-support information**, not an autonomous definitive diagnosis. Human clinical review is part of the intended workflow.
- ECG device connectivity depends on real hardware/software capabilities. **USB transfer, automatic synchronization, live streaming, and device printing are unverified until demonstrated/documented** for the selected device.
- Do not represent an experimental or graduation-project implementation as certified, production-ready, clinically validated, or compliant with a particular regulation without evidence.

## 3. Expected End-to-End Workflow

The intended high-level process is:

1. **ECG acquisition:** The patient undergoes an ECG recording using a compatible ECG device.
2. **Digital data transfer/import:** Supported digital ECG data are transferred by an available method (potentially USB or another device-supported method) or imported as a digital file.
3. **Examination record:** ECGenius registers an examination **after the ECG has been performed** once the necessary information is available to the system.
4. **Signal file/metadata:** Store or securely reference the digital file(s) and extract applicable metadata such as lead count, sampling rate, duration, units, and format.
5. **AI analysis:** A Python-based AI service processes the digital signals. The backend tracks pending, processing, success, and error states.
6. **Additional report:** The system generates an ECGenius report associated with the examination and, where applicable, the AI analysis.
7. **Doctor review:** An authorized doctor can review a report and record a decision/notes.
8. **Dashboard and audit:** Authorized users see relevant records; important operations are logged appropriately.

**Business decisions already established:**

- The examination record is created when/after the ECG is performed, **not simply when a doctor orders it**. Keep `Examination.PerformedAt` required in the current design unless this workflow changes.
- A prior doctor order is **not required** for every ECG; `Examination.RequestedByDoctorId` is optional.
- ECG devices may not all be centrally managed or automatically connected. Preserve a path for imported digital files.

## 4. People, Roles, and Permissions

The only application roles are `Patient`, `Doctor`, and `Admin`, as defined in `backend/ECGenius.API/Constants/ApplicationRoles.cs`. The Technical Support role and Support Ticket functionality have been retired.

| Role | Main use |
| --- | --- |
| `Patient` | Manage permitted information on their own account, submit digital ECG data through supported workflows, and access their own authorized reports. |
| `Doctor` | Access authorized patient examinations, review ECG analyses, review and approve clinical reports, and manage permitted clinical activities. |
| `Admin` | Manage users, roles and permissions, monitoring, audit logs, and permitted system settings. |

- **User management** covers basic account information, account assistance, activation, deactivation, and reactivation of eligible accounts. Admins manage Doctor registration, create Doctor accounts when public registration is unavailable, and handle administrative license verification.
- **Role and permission management** covers authorized role and permission assignments.
- **Monitoring** covers system activity, user and profile counts, uploaded ECG files, generated reports, and safe summaries of operational failures.
- **Audit logs** cover authorized review of relevant user and system events.
- **System management** covers essential service health, status, operational alerts and failures, and permitted system settings.
- The data model represents an Admin as a `User` linked to a `Role` named `Admin`. Doctor license reviewers reference `User`.
- Medical ECG interpretation and clinical report review and approval are reserved for authorized Doctors. Admin actions require explicit server-side authorization. Limit Admin access to the data needed for each permitted operation.
- Identity, role, session, and authorization decisions must be enforced on the backend. Frontend route guards are UI conveniences, not security boundaries.
- Patients have user accounts in the current design. A User record may precede completion of Patient profile fields; any created Patient profile must be linked to its User.

## 5. Technologies — Confirmed Choices vs. Planned Integrations

Treat tool choices below as project context, not evidence of installed packages or implemented features. Inspect source/configuration before coding.

### Backend and database

- **Language/framework:** C#, ASP.NET Core Web API, **.NET 10**.
- **IDE/editor:** Team members can use Visual Studio 2026 and/or VS Code with the **same repository**. Use of Codex is a personal choice, not a project requirement.
- **Database:** **SQL Server 2022** is the selected relational database.
- **ORM/configuration direction:** Entity Framework Core with explicit Fluent API configuration is planned for mappings and relationships. Verify project dependencies before attempting migrations or use of EF APIs.
- **API documentation:** OpenAPI/Swagger is part of the backend workflow; verify current setup and installed packages.
- A past local development run used `http://localhost:5255`; do not hardcode or assume this is the permanent API address.

### Frontend

- A reviewed frontend snapshot uses **React + TypeScript + Vite + Tailwind CSS** and Axios. Inspect `frontend/package.json` to confirm the current state.
- Do not assume Next.js is active merely because it was considered earlier.
- In the reviewed frontend snapshot, `src/services/api.ts` had `USE_MOCK_API = true`. Do **not** assume Auth flows, 2FA, or Backend API integration work end-to-end just because UI exists.
- Align frontend/backend DTOs, role names, error formats, auth flows, and API base URLs through an agreed contract before integration.

### AI

- **Python** is intended for ECG signal processing and inference.
- Consider WFDB, NumPy, SciPy, Pandas, PyTorch, scikit-learn, and relevant explainability tooling **only when confirmed by the actual AI team's implementation**.
- PTB-XL and MIT-BIH have been discussed as data resources, but do not assume a particular model, deployment, lead configuration, or validated performance has been selected.
- Keep model version, input provenance, inference status, output, and errors traceable.

### DevOps and security

- Git and GitHub, team branches, Pull Requests, future deployment/CI, and dedicated security workstream.
- Exact hosting, infrastructure, secrets management, and operational controls must be confirmed from repository configuration and approved architecture.

## 6. Repository Map

Expected top-level areas (inspect actual working tree; do not recreate missing folders automatically):

```text
ECGenius/
├── AGENTS.md                       # Stable, repo-wide instructions
├── ai-service/                     # ECG processing / model inference
├── backend/                        # ASP.NET Core backend
│   ├── DEVELOPMENT_STATUS.md       # Backend progress and handoff notes
│   └── ECGenius.API/               # Current API project
├── cyber-security/                 # Security documentation and testing
├── database/                       # Database-related artifacts
├── devops/                         # Infrastructure / automation
├── docs/                           # Requirements and diagrams
├── frontend/                       # React web application
└── tests/                          # Cross-project tests if present
```

Do not rename `ai-service`, `cyber-security`, or other top-level directories without approval. Avoid duplicating a project/solution because an editor cannot display a particular folder.

## 7. General Software Engineering Standards

- **Prefer minimal, coherent, reviewable changes.** One task at a time. Avoid unrelated refactors or sweeping renames. This applies to code written manually or with AI assistance.
- **Read before editing.** Search existing types, endpoint definitions, navigation properties, interface contracts, and usages first.
- Keep established namespaces, naming conventions, and folder boundaries unless there is an approved reason to change them.
- Prefer clear types, explicit nullability, validation at boundaries, and meaningful error handling.
- Do not introduce packages, services, external APIs, or infrastructure just because they seem convenient. Explain the tradeoffs and seek approval for consequential additions.
- Avoid placeholder code masquerading as a completed integration. Make mock data and unimplemented features explicit.
- Never expose credentials, passwords, tokens, connection strings with secrets, or private patient data in source, generated examples, logs, screenshots, issues, or responses.
- Do not use actual identifiable clinical records in local tests/fixtures unless a specifically approved, secure workflow exists. Prefer synthetic data.
- Use UTC consistently for persisted timestamps and document any time-zone conversions.
- For medical measurements, store documented units and precision; do not infer a confidence score's scale or sensor sample rate.

## 8. Backend and EF Core Guardrails

When editing `backend/`:

1. Read `backend/DEVELOPMENT_STATUS.md` and inspect the actual `backend/ECGenius.API` files.
2. When asked to review entities, focus only on the requested entity and any strictly required supporting enum file; stop before the next one.
3. Use nullability deliberately: missing/not-yet-produced analysis results should generally be nullable, rather than fake zero/empty values.
4. Navigation collections should have safe initializers; nullable foreign keys and navigation references must agree.
5. Use separate enum files under `Models/Enums/` when applicable; coordinate enum values, database string conversion, and migration impacts.
6. **Do not create the DbContext, new migrations, modify SQL Server, or execute schema-changing commands unless explicitly requested.**
7. When DbContext is authorized, inspect relationships for ambiguity (e.g., multiple foreign keys to `User`) and define key/relationship constraints explicitly.
8. Prevent unintended cascade deletion of clinical records. `DeleteBehavior.Restrict` is the current default design preference; verify behavior and design deletion/archival carefully.
9. Consider one-to-one uniqueness for `Doctor.UserId` and `Patient.UserId`; uniqueness for relevant identifiers such as User email, Doctor license number, ECG device serial number, and DoctorPatient pair.
10. Include sensible string lengths and decimal precision. Validate units and score ranges with the relevant team before finalizing schema constraints.
11. The AI input file must belong to the analysis' examination; cross-entity integrity may require application-level validation beyond simple foreign keys.
12. Do not include password hashes, raw tokens, secrets, or unnecessary personal health information in `AuditLog.OldValues`/`NewValues`.
13. Patient/doctor account registration, actual authentication, JWT, OTP/2FA, and authorization APIs are **separate future implementation tasks**. Their existence in requirements does not authorize building them now.

## 9. AI and Device Integration Guardrails

- Never conflate **Digital ECG waveform data** with ECG images.
- Do not assume a certain manufacturer's device supports direct programmatic USB, serial, network export, live streaming, or printing integration.
- Validate actual signal representation: channel/lead order, sample frequency, units, scaling/gain, duration, record identity, and data quality.
- Do not store a model confidence value without knowing its scale and meaning.
- Distinguish processing errors, invalid data, and clinically uncertain AI outputs. An AI error must not appear as a normal/negative diagnosis.
- Keep original input provenance and result/model versions traceable when practical.
- Avoid presenting diagnostic outputs as confirmed medical advice; preserve authorized clinician review.

## 10. Frontend and API Contract Guardrails

- Inspect actual frontend code before claiming a flow exists.
- Do not implement backend endpoint definitions solely from mock UI behavior without agreeing on the API contract.
- Frontend must not send `PasswordHash`; backend handles password hashing and verification.
- Never trust a role supplied by a registration request or a role read from browser storage as authorization evidence.
- Avoid localStorage/token design changes without a planned security review; do not claim current mock sessions are production authentication.
- Confirm CORS and API base URLs in the actual environments when integration work begins.

## 11. Security and Clinical Data Handling

- Principle of least privilege, scoped access to patient records, and auditable sensitive actions.
- Protection against cross-patient and cross-facility data exposure is a first-class design concern.
- Enforce server-side authorization for doctor review, Admin operations, report access, and audit inspection. Record sensitive administrative actions, including Doctor license decisions, and protect audit records from unauthorized modification or deletion.
- Handle secrets via appropriate configuration or secret stores; never commit `.env` files or real secrets.
- Any feature claiming regulatory compliance, clinical certification, or production security must have real evidence; do not add such claims as marketing text or comments without authorization.
- Prefer clear status/audit trails over hard deletion of clinical data, subject to the actual retention and privacy requirements approved by the project.

## 12. Working Across Teams

**Tool-independent collaboration:** Different contributors may work with Codex, another assistant, or no assistant at all. Coordinate through accepted repository artifacts (source files, README/docs, interfaces, tickets, tests, PRs) rather than assuming shared access to any AI session. Do not change another track's code without coordinating with its owner. All proposed AI changes must undergo the same peer review as manually written changes.

- **Backend ↔ AI:** Agree on supported digital file format, request/response schema, ID correlation, model version, error codes, confidence representation, units, and processing states.
- **Backend ↔ Frontend:** Agree on DTOs, routes, response/error format, role/approval state, and auth contract before implementation.
- **Backend ↔ Security:** Review access policies, logging/retention, input validation, secrets, and auditing.
- **Backend ↔ DevOps:** Agree on environment configuration, hosting, CI/build, migration handling, and secure deployment.
- **Database ↔ Backend:** ERD is a design artifact; synchronize approved entity changes and database mappings deliberately rather than assuming diagrams are always current.

If a change requires another track, report the dependency and owner instead of silently modifying another team's area.

## 13. Git and Review Discipline

Repository reference: `https://github.com/Habiba650/ECGenius`.

- Prefer feature branches and Pull Requests according to team practice, **for AI-assisted and human-written changes alike**.
- Before changes, report the active branch and any preexisting uncommitted changes.
- Do not overwrite other developers' work, reset the working tree, or force edits through conflicts.
- **AI assistants:** Never automatically commit, push, merge, rebase, switch branches, force-push, or delete branches unless the requesting contributor explicitly authorizes that action. **Human contributors:** Follow the team Git/PR process normally.
- Do not automatically apply migrations or modify shared databases.
- **AI assistants:** After edits, give a concise summary of **changed files**, **reason**, **checks performed**, **results**, **remaining questions**, and **next step requiring approval**. Human contributors document changes in their usual commit/PR reviews.

## 14. Documentation and Status Updates

- Keep this root `AGENTS.md` focused on **stable project context and optional AI-assistant instructions**. Do not record every daily task or edit history here.
- Record backend milestones/confirmed work in `backend/DEVELOPMENT_STATUS.md` only after the responsible contributor or team confirms the change. Clearly distinguish verified status from reported status. **Updates may be made manually; AI usage is not required.**
- Keep architectural decisions and open questions explicit. Do not convert proposals to approved requirements without a decision.
- For an extensive change, suggest relevant updates to README, diagrams, or status records. Do not silently update all documents as a side effect.

## 15. Completion Criteria (AI-Assisted Tasks)

An AI assistant should check the following before claiming its assigned task is complete. Team members who do not use AI follow the normal coding, testing, and PR review process:

- [ ] The task scope and affected files were understood.
- [ ] Relevant code, decisions, and dependencies were inspected.
- [ ] Changes stayed within the approved scope.
- [ ] No sensitive information was added.
- [ ] Build/tests were run where possible; actual results were reported.
- [ ] Changes and possible ERD/API impacts are summarized.
- [ ] No unapproved Git, migration, package installation, or database operation was performed.
- [ ] The assistant has handed back reviewable work and is **waiting for the requesting contributor’s approval** before starting the next task.

**Default language for AI assistant responses to the current backend contributor:** Use clear Egyptian Arabic for explanations when requested, preserving code, commands, identifiers, and project documentation terms in English. This does **not** impose a language or AI-tool requirement on the rest of the team.
