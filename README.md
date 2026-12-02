# ECGenius
## AI-Powered Digital ECG Analysis and Reporting System

### About the Project
ECGenius is a Digital ECG analysis system that uses Artificial Intelligence to analyze digital ECG signals received from compatible ECG devices.

The system processes ECG data, sends it to an AI service for analysis, generates an additional detailed report, and saves the results in a database so doctors can review them through a dashboard.

**Note:** ECGenius works with digital ECG data, not ECG images.

### Project Goals
- Connect with compatible ECG devices.
- Receive and process digital ECG data.
- Analyze ECG signals using AI.
- Generate detailed ECG reports.
- Provide a dashboard for doctors.
- Store patient records and analysis results securely.

### How It Works
1. The patient performs an ECG examination.
2. Digital ECG data is transferred from the ECG device.
3. The backend sends the data to the AI service.
4. The AI analyzes the ECG signals.
5. The system generates an ECGenius report.
6. The results are saved in the database.
7. Doctors can view the reports through the dashboard.

### Technologies Used

**Frontend**
- React
- Next.js
- Tailwind CSS

**Backend**
- C#
- ASP.NET Core Web API
- Entity Framework Core

**Database**
- Microsoft SQL Server

**AI & Machine Learning**
- Python
- NumPy
- SciPy
- Pandas
- WFDB
- Matplotlib
- PyTorch
- Scikit-learn
- Captum

**DevOps**
- Docker
- GitHub Actions

**Cybersecurity**
- Security tools and technologies will be determined during development.

### Project Structure

```text
ECGenius/
│
├── frontend/
├── backend/
├── ai-service/
├── cyber-security/
├── database/
├── devops/
├── docs/
├── tests/
│
├── .gitignore
└── README.md
```

### Important Notes
- USB is a proposed method for transferring ECG data and must be tested with the actual device.
- The system generates an additional ECGenius report alongside the original ECG output.
- Device integration and report printing require technical verification.
- AI results are intended to assist doctors, not replace medical judgment.

### Project Status
The backend database foundation is complete on the local development database. See the [backend development status](backend/DEVELOPMENT_STATUS.md) for the applied migrations, verification results, and pending backend work.

**ECGenius — AI-Powered Digital ECG Analysis.**
