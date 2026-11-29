import type {
  PatientDto,
  ExaminationDto,
  ConsultationThreadDto,
} from "../../types/ecg.types";


export interface ClinicalNotificationDto {
  id: string;
  category:
    | "Critical Alert"
    | "New Exam Arrival"
    | "Report Finalized"
    | "Patient Update";
  title: string;
  createdAt: string;
  to: string;
  read: boolean;
}

export interface ConsultationDoctorDto {
  doctorId: string;
  fullName: string;
  specialty: string;
  hospital: string;
  rating: number;
  reviewsCount: number;
  experienceYears: number;
  responseTimeLabel: string;
  isPrimaryForCurrentPatient: boolean;
  feeEgp: number;
  online: boolean;
}

export const AVAILABLE_DOCTORS: ConsultationDoctorDto[] = [
  {
    doctorId: "doc-1",
    fullName: "Dr. Ahmed Ashraf",
    specialty: "Consultant Interventional Cardiologist",
    hospital: "Cairo Heart Institute • Primary Care",
    rating: 4.9,
    reviewsCount: 218,
    experienceYears: 16,
    responseTimeLabel: "~10 mins reply",
    isPrimaryForCurrentPatient: true,
    feeEgp: 0,
    online: true,
  },
  {
    doctorId: "doc-2",
    fullName: "Dr. Mariam Soliman",
    specialty: "Electrophysiology & Arrhythmia Specialist",
    hospital: "Al-Salam International Hospital",
    rating: 4.8,
    reviewsCount: 164,
    experienceYears: 12,
    responseTimeLabel: "~15 mins reply",
    isPrimaryForCurrentPatient: false,
    feeEgp: 250,
    online: true,
  },
  {
    doctorId: "doc-3",
    fullName: "Dr. Khaled Abdel-Nasser",
    specialty: "Heart Failure & Echocardiography Consultant",
    hospital: "Dar Al-Fouad Heart Center",
    rating: 4.95,
    reviewsCount: 310,
    experienceYears: 20,
    responseTimeLabel: "~8 mins reply",
    isPrimaryForCurrentPatient: false,
    feeEgp: 350,
    online: true,
  },
  {
    doctorId: "doc-4",
    fullName: "Dr. Nourhan Tarek",
    specialty: "Preventive Cardiology & ECG Diagnostics",
    hospital: "Cleopatra Hospital Group",
    rating: 4.7,
    reviewsCount: 95,
    experienceYears: 9,
    responseTimeLabel: "~20 mins reply",
    isPrimaryForCurrentPatient: false,
    feeEgp: 180,
    online: true,
  },
];


export const INITIAL_PATIENTS: PatientDto[] = [
  {
    patientId: "pat-1001",
    userId: "usr-2001",
    fullName: "Mahmoud Abdel-Rahman",
    email: "mahmoud.abdelrahman@example.com",
    phoneNumber: "+20 100 412 8890",
    dateOfBirth: "1968-04-14",
    age: 58,
    gender: "Male",
    bloodType: "A+",
    address: "Egypt, Giza, 14 Dokki St.",
    profileStatus: "Active",
    latestRiskLevel: "Critical",
    examinationsCount: 2,
    createdAt: "2026-09-12T09:30:00Z",
  },
  {
    patientId: "pat-1002",
    userId: "usr-2002",
    fullName: "Nadia El-Sayed Hassan",
    email: "nadia.elsayed@example.com",
    phoneNumber: "+20 101 884 2210",
    dateOfBirth: "1975-11-02",
    age: 51,
    gender: "Female",
    bloodType: "O+",
    address: "Egypt, Cairo, Nasr City, Abbas El-Akkad",
    profileStatus: "Active",
    latestRiskLevel: "Moderate",
    examinationsCount: 1,
    createdAt: "2026-10-03T11:15:00Z",
  },
  {
    patientId: "pat-1003",
    userId: "usr-2003",
    fullName: "Tarek Mostafa Kamel",
    email: "tarek.kamel@example.com",
    phoneNumber: "+20 112 339 7741",
    dateOfBirth: "1989-07-21",
    age: 37,
    gender: "Male",
    bloodType: "B+",
    address: "Egypt, Alexandria, Smouha",
    profileStatus: "Active",
    latestRiskLevel: "Normal",
    examinationsCount: 1,
    createdAt: "2026-10-19T14:40:00Z",
  },
  {
    patientId: "pat-1004",
    userId: "usr-2004",
    fullName: "Salma Ibrahim Farouk",
    email: "salma.farouk@example.com",
    phoneNumber: "+20 122 509 6134",
    dateOfBirth: "1962-01-30",
    age: 64,
    gender: "Female",
    bloodType: "AB-",
    address: "Egypt, Giza, Sheikh Zayed District 4",
    profileStatus: "Active",
    latestRiskLevel: "Moderate",
    examinationsCount: 1,
    createdAt: "2026-11-01T08:50:00Z",
  },
];

export const INITIAL_EXAMINATIONS: ExaminationDto[] = [
  {
    examinationId: "exam-5001",
    patientId: "pat-1001",
    patientName: "Mahmoud Abdel-Rahman",
    patientAge: 58,
    patientGender: "Male",
    performedAt: "2026-11-24T10:15:00Z",
    samplingRateHz: 500,
    durationSeconds: 10,
    signalQuality: "Good",
    status: "Reviewed",
    riskLevel: "Critical",
    aiAnalysis: {
      analysisId: "ai-9001",
      examinationId: "exam-5001",
      predictedResult: "Anterior ST-Elevation Myocardial Infarction (STEMI)",
      confidenceScore: 96.4,
      modelVersion: "ResNet1D-ECG-v2.4 (XAI-GradCAM)",
      inferenceLatencyMs: 142,
      clinicalRationale:
        "Significant convex ST-segment elevation (+3.2 to +4.1 mm) across precordial leads V2–V4 with reciprocal ST depression in inferior leads.",
      measurements: {
        heartRateBpm: 108,
        prIntervalMs: 164,
        qrsDurationMs: 98,
        qtIntervalMs: 368,
        qtcMs: 446,
      },
      xaiLeadWeights: {
        I: 0.18,
        II: 0.24,
        III: 0.41,
        aVR: 0.15,
        aVL: 0.29,
        aVF: 0.36,
        V1: 0.62,
        V2: 0.89,
        V3: 0.95,
        V4: 0.84,
        V5: 0.38,
        V6: 0.21,
      },
    },
    report: {
      reportId: "rep-7001",
      examinationId: "exam-5001",
      reportTitle: "Acute Anterior STEMI Diagnostic Report",
      reportContent:
        "12-lead ECG demonstrates sinus tachycardia at 108 bpm with marked anterior ST-segment elevation in leads V2–V4 (peak +4.1 mm in V3), consistent with acute anterior wall myocardial injury.",
      doctorNotes:
        "Immediate cath-lab activation protocol initiated. Dual antiplatelet loading administered.",
      status: "Finalized",
    },
  },
  {
    examinationId: "exam-5002",
    patientId: "pat-1002",
    patientName: "Nadia El-Sayed Hassan",
    patientAge: 51,
    patientGender: "Female",
    performedAt: "2026-11-24T12:30:00Z",
    samplingRateHz: 500,
    durationSeconds: 10,
    signalQuality: "Good",
    status: "Flagged",
    riskLevel: "Moderate",
    aiAnalysis: {
      analysisId: "ai-9002",
      examinationId: "exam-5002",
      predictedResult:
        "Atrial Fibrillation (AFib) with Controlled Ventricular Rate",
      confidenceScore: 93.8,
      modelVersion: "ResNet1D-ECG-v2.4 (XAI-GradCAM)",
      inferenceLatencyMs: 135,
      clinicalRationale:
        "Irregularly irregular R-R intervals without discrete P-waves; low-amplitude fibrillatory baseline oscillations prominent in Lead II and V1.",
      measurements: {
        heartRateBpm: 88,
        prIntervalMs: 0,
        qrsDurationMs: 88,
        qtIntervalMs: 360,
        qtcMs: 422,
      },
      xaiLeadWeights: {
        I: 0.31,
        II: 0.91,
        III: 0.54,
        aVR: 0.19,
        aVL: 0.27,
        aVF: 0.66,
        V1: 0.86,
        V2: 0.44,
        V3: 0.33,
        V4: 0.28,
        V5: 0.25,
        V6: 0.22,
      },
    },
    report: {
      reportId: "rep-7002",
      examinationId: "exam-5002",
      reportTitle: "Atrial Fibrillation Rhythm Evaluation (Draft)",
      reportContent:
        "Irregularly irregular narrow-complex rhythm averaging 88 bpm with absent P-waves, compatible with atrial fibrillation.",
      doctorNotes:
        "Evaluate CHA2DS2-VASc score and confirm anticoagulation plan.",
      status: "Draft",
    },
  },
  {
    examinationId: "exam-5003",
    patientId: "pat-1003",
    patientName: "Tarek Mostafa Kamel",
    patientAge: 37,
    patientGender: "Male",
    performedAt: "2026-11-23T16:10:00Z",
    samplingRateHz: 500,
    durationSeconds: 10,
    signalQuality: "Good",
    status: "Reviewed",
    riskLevel: "Normal",
    aiAnalysis: {
      analysisId: "ai-9003",
      examinationId: "exam-5003",
      predictedResult: "Normal Sinus Rhythm",
      confidenceScore: 99.1,
      modelVersion: "ResNet1D-ECG-v2.4 (XAI-GradCAM)",
      inferenceLatencyMs: 121,
      clinicalRationale:
        "Regular upright P waves before every narrow QRS complex; normal axis and physiological PR/QTc intervals across all 12 leads.",
      measurements: {
        heartRateBpm: 72,
        prIntervalMs: 156,
        qrsDurationMs: 86,
        qtIntervalMs: 372,
        qtcMs: 404,
      },
      xaiLeadWeights: {
        I: 0.22,
        II: 0.35,
        III: 0.18,
        aVR: 0.12,
        aVL: 0.16,
        aVF: 0.24,
        V1: 0.19,
        V2: 0.25,
        V3: 0.27,
        V4: 0.23,
        V5: 0.21,
        V6: 0.18,
      },
    },
    report: {
      reportId: "rep-7003",
      examinationId: "exam-5003",
      reportTitle: "Pre-Operative 12-Lead ECG Clearance",
      reportContent:
        "Normal sinus rhythm at 72 bpm. No acute ischemic ST-T changes or conduction abnormalities.",
      doctorNotes: "Cleared for routine elective procedure.",
      status: "Finalized",
    },
  },
  {
    examinationId: "exam-5004",
    patientId: "pat-1004",
    patientName: "Salma Ibrahim Farouk",
    patientAge: 64,
    patientGender: "Female",
    performedAt: "2026-11-22T09:45:00Z",
    samplingRateHz: 500,
    durationSeconds: 10,
    signalQuality: "Good",
    status: "Completed",
    riskLevel: "Moderate",
    aiAnalysis: {
      analysisId: "ai-9004",
      examinationId: "exam-5004",
      predictedResult: "Complete Left Bundle Branch Block (LBBB)",
      confidenceScore: 95.2,
      modelVersion: "ResNet1D-ECG-v2.4 (XAI-GradCAM)",
      inferenceLatencyMs: 138,
      clinicalRationale:
        "Widened QRS complex (>128 ms) with broad notched monophasic R waves in lateral leads I, aVL, V5, and V6.",
      measurements: {
        heartRateBpm: 76,
        prIntervalMs: 178,
        qrsDurationMs: 134,
        qtIntervalMs: 392,
        qtcMs: 438,
      },
      xaiLeadWeights: {
        I: 0.81,
        II: 0.26,
        III: 0.22,
        aVR: 0.18,
        aVL: 0.79,
        aVF: 0.21,
        V1: 0.64,
        V2: 0.45,
        V3: 0.34,
        V4: 0.48,
        V5: 0.92,
        V6: 0.89,
      },
    },
    report: {
      reportId: "rep-7004",
      examinationId: "exam-5004",
      reportTitle: "Intraventricular Conduction Delay Report (Draft)",
      reportContent:
        "Sinus rhythm at 76 bpm with complete left bundle branch block morphology (QRS 134 ms) and secondary ST-T discordance.",
      doctorNotes:
        "Compare with prior baseline ECGs and schedule echocardiogram.",
      status: "Draft",
    },
  },
  {
    examinationId: "exam-5005",
    patientId: "pat-1001",
    patientName: "Mahmoud Abdel-Rahman",
    patientAge: 58,
    patientGender: "Male",
    performedAt: "2026-10-18T11:00:00Z",
    samplingRateHz: 500,
    durationSeconds: 10,
    signalQuality: "Good",
    status: "Reviewed",
    riskLevel: "Moderate",
    aiAnalysis: {
      analysisId: "ai-9005",
      examinationId: "exam-5005",
      predictedResult:
        "Sinus Rhythm with Borderline Anterior T-Wave Flattening",
      confidenceScore: 91.5,
      modelVersion: "ResNet1D-ECG-v2.4 (XAI-GradCAM)",
      inferenceLatencyMs: 129,
      clinicalRationale:
        "Baseline sinus rhythm at 78 bpm with mild T-wave flattening in V3–V4; no acute ST elevation at time of baseline visit.",
      measurements: {
        heartRateBpm: 78,
        prIntervalMs: 162,
        qrsDurationMs: 92,
        qtIntervalMs: 366,
        qtcMs: 416,
      },
      xaiLeadWeights: {
        I: 0.2,
        II: 0.28,
        III: 0.19,
        aVR: 0.14,
        aVL: 0.21,
        aVF: 0.23,
        V1: 0.31,
        V2: 0.49,
        V3: 0.68,
        V4: 0.61,
        V5: 0.27,
        V6: 0.22,
      },
    },
    report: {
      reportId: "rep-7005",
      examinationId: "exam-5005",
      reportTitle: "Baseline Cardiology Follow-Up ECG",
      reportContent:
        "Sinus rhythm at 78 bpm with non-specific anterior T-wave flattening. Retained as baseline reference study.",
      doctorNotes: "Follow up in 4 weeks or sooner if chest discomfort occurs.",
      status: "Finalized",
    },
  },
];

export const INITIAL_NOTIFICATIONS: ClinicalNotificationDto[] = [
  {
    id: "ntf-1",
    category: "Critical Alert",
    title: "Anterior STEMI detected for Mahmoud Abdel-Rahman",
    createdAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    to: "/doctor/examinations/exam-5001",
    read: false,
  },
  {
    id: "ntf-2",
    category: "New Exam Arrival",
    title: "500Hz 12-lead recording uploaded for Nadia El-Sayed Hassan",
    createdAt: new Date(Date.now() - 28 * 60 * 1000).toISOString(),
    to: "/doctor/examinations/exam-5002",
    read: false,
  },
];

export const INITIAL_THREADS: ConsultationThreadDto[] = [
  {
    threadId: "thr-301",
    patientId: "pat-1001",
    patientName: "Mahmoud Abdel-Rahman",
    patientAge: 58,
    doctorId: "doc-1",
    doctorName: "Dr. Ahmed Ashraf",
    doctorSpecialty: "Consultant Interventional Cardiologist",
    tier: "PrimaryFree",
    isPaid: true,
    feeEgp: 0,
    status: "Active",
    unreadCount: 1, doctorUnreadCount: 1, patientUnreadCount: 0,
    lastMessageAt: "2026-11-25T10:20:00Z",
    messages: [
      {
        messageId: "msg-1",
        senderRole: "patient",
        senderName: "Mahmoud Abdel-Rahman",
        text: "Good morning Doctor, I uploaded my morning 12-lead ECG strip for your review.",
        sentAt: "2026-11-25T10:20:00Z",
        attachedExamId: "exam-5001",
      },
    ],
  },
  {
    threadId: "thr-302",
    patientId: "pat-1002",
    patientName: "Nadia El-Sayed Hassan",
    patientAge: 51,
    doctorId: "doc-2",
    doctorName: "Dr. Mariam Soliman",
    doctorSpecialty: "Electrophysiology & Arrhythmia Specialist",
    tier: "NewDoctorPaid",
    isPaid: false,
    feeEgp: 250,
    status: "AwaitingPayment",
    unreadCount: 0, doctorUnreadCount: 0, patientUnreadCount: 1,
    lastMessageAt: "2026-11-25T11:10:00Z",
    messages: [],
  },
  {
    threadId: "thr-303",
    patientId: null,
    patientName: "Omar Youssef (Guest Patient)",
    patientAge: 42,
    doctorId: "doc-3",
    doctorName: "Dr. Khaled Abdel-Nasser",
    doctorSpecialty: "Heart Failure & Echocardiography Consultant",
    tier: "OneTimeGuestPaid",
    isPaid: false,
    feeEgp: 300,
    status: "AwaitingPayment",
    unreadCount: 0, doctorUnreadCount: 0, patientUnreadCount: 1,
    lastMessageAt: "2026-11-25T11:45:00Z",
    messages: [],
  },
];

