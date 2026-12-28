import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { regionenAusHebungen, lokalisationsHinweise, ABLEITUNGEN } from "../src/modules/ekg/lib/lokalisation.js";
import { messen, msAusMm, frequenzAusMs } from "../src/modules/ekg/lib/messung.js";
import { bewerteFall, bewerteSchritt, frequenzToleranz } from "../src/modules/ekg/lib/bewertung.js";
import { RHYTHMEN, QRS_BREITE, SCHENKELBLOCK, EINORDNUNG } from "../src/modules/ekg/lib/optionen.js";
import daten from "../src/modules/ekg/data/faelle.json";

describe("EKG-Lokalisation", () => {
  it("ordnet zwei benachbarte Hebungen der Region zu", () => {
    expect(regionenAusHebungen(["II", "III", "aVF"])).toEqual(["hinterwand"]);
    expect(regionenAusHebungen(["V2", "V3"])).toEqual(["vorderwand"]);
    expect(regionenAusHebungen(["I", "aVL"])).toEqual(["seitenwand"]);
  });

  it("wertet eine einzelne Ableitung nicht als Region", () => {
    expect(regionenAusHebungen(["III"])).toEqual([]);
    expect(regionenAusHebungen(["V1", "V3"])).toEqual([]);
  });

  it("erkennt mehrere Regionen gleichzeitig", () => {
    expect(regionenAusHebungen(["II", "III", "aVF", "V1", "V2", "V3", "V4", "V5"])).toEqual(["hinterwand", "vorderwand"]);
  });

  it("gibt bei Hinterwand den Hinweis auf V4r und bei Senkung V1–V3 den auf V7–V9", () => {
    expect(lokalisationsHinweise({ hebungen: ["II", "III", "aVF"] }).join(" ")).toMatch(/V4r/);
    expect(lokalisationsHinweise({ hebungen: [], senkungen: ["V1", "V2", "V3"] }).join(" ")).toMatch(/V7–V9/);
  });
});

describe("EKG-Messzirkel", () => {
  it("rechnet bei 25 mm/s 1 mm in 40 ms um", () => {
    expect(msAusMm(1, 25)).toBe(40);
    expect(msAusMm(1, 50)).toBe(20);
  });

  it("ergibt 75/min bei 20 mm RR-Abstand", () => {
    const r = messen(100, 260, { pxPerMm: 8, vorschubMmS: 25 });
    expect(r.mm).toBe(20);
    expect(r.ms).toBe(800);
    expect(Math.round(r.frequenz)).toBe(75);
  });

  it("liefert ohne Kalibrierung keinen Wert", () => {
    expect(messen(0, 100, { pxPerMm: null }).mm).toBeNull();
    expect(frequenzAusMs(0)).toBeNull();
  });
});

describe("EKG-Bewertung", () => {
  const loesung = {
    rhythmus: "sinus", frequenz: 75, qrsBreite: "schmal", schenkelblock: "keiner",
    st: { hebungen: ["II", "III", "aVF"], senkungen: ["aVL"] }, einordnung: "stemi",
  };

  it("akzeptiert die Frequenz innerhalb der Toleranz", () => {
    expect(frequenzToleranz(75)).toBe(11);
    expect(frequenzToleranz(20)).toBe(5);
    expect(bewerteSchritt("frequenz", { frequenz: "84" }, loesung).ok).toBe(true);
    expect(bewerteSchritt("frequenz", { frequenz: "90" }, loesung).ok).toBe(false);
  });

  it("bewertet ST nach Region, nicht nach jeder einzelnen Ableitung", () => {
    const r = bewerteSchritt("st", { hebungen: ["II", "III"] }, loesung);
    expect(r.ok).toBe(true);
    expect(r.fehlend).toEqual(["aVF"]);
    expect(bewerteSchritt("st", { hebungen: ["V2", "V3"] }, loesung).ok).toBe(false);
  });

  it("überspringt Felder, die in der Lösung null sind", () => {
    const e = bewerteFall({}, { ...loesung, st: null, schenkelblock: null });
    expect(e.schritte.find((s) => s.schritt === "st").bewertet).toBe(false);
    expect(e.gesamt).toBe(4);
  });

  it("nimmt alternative Antworten aus auchRichtig an", () => {
    const l = { ...loesung, rhythmus: "avb-hoehergradig", auchRichtig: { rhythmus: ["avb2-mobitz"] } };
    expect(bewerteSchritt("rhythmus", { rhythmus: "avb2-mobitz" }, l).ok).toBe(true);
    expect(bewerteSchritt("rhythmus", { rhythmus: "avb3" }, l).ok).toBe(false);
  });

  it("zählt einen vollständig richtigen Befund", () => {
    const e = bewerteFall({
      rhythmus: { rhythmus: "sinus" }, frequenz: { frequenz: "76" }, qrs: { qrsBreite: "schmal", schenkelblock: "keiner" },
      st: { hebungen: ["II", "III", "aVF"] }, einordnung: { einordnung: "stemi" },
    }, loesung);
    expect(e.richtig).toBe(5);
    expect(e.gesamt).toBe(5);
  });
});

describe("EKG-Falldaten", () => {
  const werte = (k) => new Set(k.map((o) => o.value));
  const R = werte(RHYTHMEN), Q = werte(QRS_BREITE), S = werte(SCHENKELBLOCK), E = werte(EINORDNUNG);

  it.each(daten.faelle.map((f) => [f.id, f]))("%s ist vollständig und konsistent", (_id, f) => {
    expect(existsSync(join(process.cwd(), "public", f.bild))).toBe(true);
    expect(["eingereicht", "geprüft"]).toContain(f.status);
    if (f.status === "geprüft") {
      expect(f.verifiziertVon).toBeTruthy();
      expect(f.verifiziertAm).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    const l = f.loesung;
    if (l.rhythmus != null) expect(R.has(l.rhythmus)).toBe(true);
    if (l.qrsBreite != null) expect(Q.has(l.qrsBreite)).toBe(true);
    if (l.schenkelblock != null) expect(S.has(l.schenkelblock)).toBe(true);
    if (l.einordnung != null) expect(E.has(l.einordnung)).toBe(true);
    if (l.st) [...l.st.hebungen, ...l.st.senkungen].forEach((a) => expect(ABLEITUNGEN).toContain(a));
    expect(f.pxPerMm == null || f.pxPerMm > 0).toBe(true);
  });

  it("enthält keine Dosierungen (die gehören in die Medigabe nach SAA)", () => {
    const text = JSON.stringify(daten);
    expect(text).not.toMatch(/\d\s?(mg|µg|mcg|ml|I\.E\.)\b/i);
  });
});
