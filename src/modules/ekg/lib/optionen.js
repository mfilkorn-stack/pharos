// Antwortkataloge des Befundungs-Wizards. Eine Quelle für Wizard, Bewertung und Tests.

export const RHYTHMEN = [
  { value: "sinus", label: "Sinusrhythmus" },
  { value: "vhf", label: "Vorhofflimmern" },
  { value: "vorhofflattern", label: "Vorhofflattern" },
  { value: "avb1", label: "AV-Block I°" },
  { value: "avb2-wenckebach", label: "AV-Block II° Typ Wenckebach (Mobitz I)" },
  { value: "avb2-mobitz", label: "AV-Block II° Typ Mobitz II" },
  { value: "avb-hoehergradig", label: "Höhergradiger AV-Block (≥ 2 P in Folge blockiert)" },
  { value: "avb3", label: "AV-Block III° (totaler AV-Block)" },
  { value: "svt", label: "Supraventrikuläre Tachykardie" },
  { value: "vt", label: "Ventrikuläre Tachykardie" },
];

export const QRS_BREITE = [
  { value: "schmal", label: "Schmal (< 120 ms)" },
  { value: "breit", label: "Breit (≥ 120 ms)" },
];

export const SCHENKELBLOCK = [
  { value: "keiner", label: "Kein Schenkelblock" },
  { value: "rsb", label: "Rechtsschenkelblock" },
  { value: "lsb", label: "Linksschenkelblock" },
];

// Bewusst ohne Medikamente: Dosierungen gehören in die Medigabe nach SAA.
export const EINORDNUNG = [
  { value: "stemi", label: "Sofort: STEMI-Pfad, Zielklinik mit Herzkatheter voranmelden" },
  { value: "brady", label: "Sofort: Bradykardie-Pfad, Monitoring, Schrittmacherbereitschaft, NA" },
  { value: "abklaeren", label: "Zeitnah ärztlich abklären, Vor-EKG vergleichen" },
  { value: "keine", label: "Aus dem EKG allein keine akute Konsequenz" },
];

export function labelFuer(katalog, value) {
  return katalog.find((o) => o.value === value)?.label ?? "—";
}
