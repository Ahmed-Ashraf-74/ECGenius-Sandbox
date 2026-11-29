const fs = require("fs");
const lines = fs.readFileSync("src/pages/doctor/PatientProfilePage.tsx", "utf8").split(/\r?\n/);
console.log("=== PatientProfilePage (1..185) ===");
lines.slice(0, 185).forEach((l, i) => console.log(String(i + 1).padStart(4, " ") + ": " + l));
console.log("=== PatientProfilePage (219..320) ===");
lines.slice(218, 320).forEach((l, i) => console.log(String(i + 219).padStart(4, " ") + ": " + l));
console.log("=== PatientProfilePage (640..714) ===");
lines.slice(639).forEach((l, i) => console.log(String(i + 640).padStart(4, " ") + ": " + l));
