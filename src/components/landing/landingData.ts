import {
  BrainCircuit,
  ShieldCheck,
  BellRing,
  HeartPulse,
  Cpu,
  Radio,
  FileCheck2,
  MessageSquareHeart,
} from "lucide-react";

export const interactiveServices = [
  {
    id: "acquisition",
    title: "12-Lead Acquisition",
    short: "Direct ECG hardware & WFDB sync",
    detail:
      "Seamless real-time capture from connected ECG machines or digital WFDB/CSV files with automatic lead ordering.",
    metric: "12 Leads • 500Hz",
    icon: Cpu,
  },
  {
    id: "quality",
    title: "Signal Quality AI",
    short: "Noise & flatline detection",
    detail:
      "Pre-inference validation flags baseline wander, powerline interference, and lead disconnection before diagnosis.",
    metric: "99.4% Noise Filter",
    icon: ShieldCheck,
  },
  {
    id: "xai",
    title: "Explainable XAI",
    short: "Lead-level saliency heatmaps",
    detail:
      "Integrated Gradients & Saliency highlight exact P-QRS-T segments driving every AI prediction for full clinical trust.",
    metric: "Lead-by-Lead Focus",
    icon: BrainCircuit,
  },
  {
    id: "triage",
    title: "Critical Red Alerts",
    short: "Automated risk prioritization",
    detail:
      "High-risk arrhythmias trigger instant red-alert badges on the Doctor Dashboard so urgent cases are reviewed first.",
    metric: "< 1.5s Alert Sync",
    icon: BellRing,
  },
  {
    id: "patient",
    title: "Patient Companion",
    short: "AI explainer & daily habits",
    detail:
      "Translates doctor-approved reports into plain language with a RAG medical assistant and personalized heart habits.",
    metric: "24/7 Guided Care",
    icon: HeartPulse,
  },
];

export const workflowStages = [
  {
    step: "01",
    title: "Hardware & Signal Capture",
    role: "ECG Device / Technician",
    duration: "0.4 sec",
    summary:
      "12-lead voltage streams directly from the clinical ECG unit or uploaded WFDB records with automatic baseline noise filtering.",
    highlights: [
      "500Hz synchronous sampling",
      "Automatic lead-off detection",
      "Encrypted TLS ingestion",
    ],
    icon: Radio,
  },
  {
    step: "02",
    title: "Deep Learning & XAI Saliency",
    role: "ECGenius AI Engine",
    duration: "0.8 sec",
    summary:
      "Multi-label neural models classify rhythm and ischemia patterns while generating lead-by-lead saliency maps on P-QRS-T waves.",
    highlights: [
      "Calibrated confidence scoring",
      "PR, QRS & QTc interval extraction",
      "Visual ST-segment attribution",
    ],
    icon: BrainCircuit,
  },
  {
    step: "03",
    title: "Clinician Review & Sign-Off",
    role: "Cardiologist Portal",
    duration: "Priority Triage",
    summary:
      "Critical findings surface at the top of the Doctor Dashboard with red-alert flags, historical ECG comparison, and one-click report approval.",
    highlights: [
      "Accept, override, or annotate AI",
      "Side-by-side prior ECG diff",
      "Digital clinical signature",
    ],
    icon: FileCheck2,
  },
  {
    step: "04",
    title: "Guided Patient Follow-Up",
    role: "Patient Companion",
    duration: "24/7 Care",
    summary:
      "Once approved by the physician, patients receive a plain-language summary, personalized daily heart habits, and a medical RAG assistant.",
    highlights: [
      "Jargon-free report translation",
      "Daily medication & habit tracker",
      "Doctor-verified guardrails",
    ],
    icon: MessageSquareHeart,
  },
];
