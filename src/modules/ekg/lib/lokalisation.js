// Ableitungen und Infarkt-Lokalisation nach der im Rettungsdienst üblichen Einteilung.
// Rein, ohne Seiteneffekte. Eine Region gilt als betroffen, wenn mindestens zwei ihrer
// zusammenhängenden Ableitungen eine ST-Hebung zeigen.

export const ABLEITUNGEN = ["I", "II", "III", "aVR", "aVL", "aVF", "V1", "V2", "V3", "V4", "V5", "V6"];

export const REGIONEN = [
  { id: "hinterwand", label: "Hinterwand (inferior)", ableitungen: ["II", "III", "aVF"] },
  { id: "vorderwand", label: "Vorderwand (anteroseptal)", ableitungen: ["V1", "V2", "V3", "V4"] },
  { id: "seitenwand", label: "Seitenwand (lateral)", ableitungen: ["I", "aVL", "V5", "V6"] },
];

// Benachbarte Ableitungen innerhalb einer Region (zusammenhängend im Sinne der STEMI-Kriterien).
const NACHBARN = {
  hinterwand: [["II", "III"], ["III", "aVF"], ["II", "aVF"]],
  vorderwand: [["V1", "V2"], ["V2", "V3"], ["V3", "V4"]],
  seitenwand: [["I", "aVL"], ["V5", "V6"]],
};

export function regionenAusHebungen(hebungen = []) {
  const set = new Set(hebungen);
  return REGIONEN.filter((r) => NACHBARN[r.id].some(([a, b]) => set.has(a) && set.has(b))).map((r) => r.id);
}

export function regionLabel(id) {
  return REGIONEN.find((r) => r.id === id)?.label ?? id;
}

// Hinweise, die über die reine Regionszuordnung hinausgehen. Lernhilfe, keine Diagnose.
export function lokalisationsHinweise({ hebungen = [], senkungen = [] } = {}) {
  const h = new Set(hebungen);
  const s = new Set(senkungen);
  const hinweise = [];
  if (h.has("aVR") && senkungen.length >= 4) {
    hinweise.push("ST-Hebung in aVR mit verbreiteten Senkungen: an Hauptstamm- oder Mehrgefäßbeteiligung denken.");
  }
  if (["V1", "V2", "V3"].filter((a) => s.has(a)).length >= 2 && !regionenAusHebungen(hebungen).includes("vorderwand")) {
    hinweise.push("Senkungen V1–V3 können ein Spiegelbild einer Hinterwand (posterior) sein: V7–V9 ableiten.");
  }
  if (regionenAusHebungen(hebungen).includes("hinterwand")) {
    hinweise.push("Bei Hinterwandhebung rechtsventrikuläre Beteiligung bedenken: V4r ableiten.");
  }
  return hinweise;
}
