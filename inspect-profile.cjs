const fs = require("fs");
const lines = fs.readFileSync("src/pages/doctor/PatientProfilePage.tsx", "utf8").split(/\r?\n/);
console.log("PATIENT_PROFILE_LINES:", lines.length);
lines.forEach((l, i) => {
  if (/function |const handle|const open|return \(|\{\/\*/.test(l)) {
    console.log(String(i + 1).padStart(4, " ") + ": " + l);
  }
});
