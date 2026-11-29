export const ECG_TIMELINE_STEPS = [
  {
    step: "01",
    title: "Signal / ECG Image Ingestion",
    desc: "Calibrating 500Hz grid & digitizing 12-lead trace contours",
  },
  {
    step: "02",
    title: "Baseline Drift & R-Peak Extraction",
    desc: "Isolating P-QRS-T complexes and scanning beat regularity",
  },
  {
    step: "03",
    title: "ResNet1D-XAI Inference & Saliency",
    desc: "Detecting ST-segment & T-wave abnormalities across leads",
  },
  {
    step: "04",
    title: "Patient Record & Report Sync",
    desc: "Full 12-lead diagnostic signal mapped with all detected anomalies",
  },
];
