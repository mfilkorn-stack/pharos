// Abgleich des eigenen Befunds mit der Musterlösung eines Falls. Rein und deterministisch.
// Ein Lösungsfeld mit null wird bei diesem Fall nicht bewertet.
import { RHYTHMEN, QRS_BREITE, SCHENKELBLOCK, EINORDNUNG, labelFuer } from "./optionen.js";
import { regionenAusHebungen, regionLabel } from "./lokalisation.js";

export const SCHRITTE = ["rhythmus", "frequenz", "qrs", "st", "einordnung"];

export const SCHRITT_TITEL = {
  rhythmus: "Rhythmus und Überleitung",
  frequenz: "Kammerfrequenz",
  qrs: "QRS-Komplex",
  st: "ST-Strecke",
  einordnung: "Einordnung",
};

// Frequenz gilt als getroffen, wenn sie innerhalb von 15 % (mindestens ±5/min) liegt.
export function frequenzToleranz(soll) {
  return Math.max(5, Math.round(soll * 0.15));
}

function gleicheMenge(a = [], b = []) {
  const x = new Set(a);
  const y = new Set(b);
  return x.size === y.size && [...x].every((v) => y.has(v));
}

export function bewerteSchritt(schritt, antwort, loesung) {
  switch (schritt) {
    case "rhythmus": {
      if (loesung.rhythmus == null) return { bewertet: false };
      return {
        bewertet: true,
        ok: antwort?.rhythmus === loesung.rhythmus || (loesung.auchRichtig?.rhythmus || []).includes(antwort?.rhythmus),
        soll: labelFuer(RHYTHMEN, loesung.rhythmus),
        ist: labelFuer(RHYTHMEN, antwort?.rhythmus),
      };
    }
    case "frequenz": {
      if (loesung.frequenz == null) return { bewertet: false };
      const ist = Number(antwort?.frequenz);
      const tol = frequenzToleranz(loesung.frequenz);
      return {
        bewertet: true,
        ok: Number.isFinite(ist) && Math.abs(ist - loesung.frequenz) <= tol,
        soll: `ca. ${loesung.frequenz}/min (±${tol})`,
        ist: Number.isFinite(ist) && antwort?.frequenz !== "" ? `${ist}/min` : "—",
      };
    }
    case "qrs": {
      const teile = [];
      let ok = true;
      if (loesung.qrsBreite != null) {
        ok = ok && antwort?.qrsBreite === loesung.qrsBreite;
        teile.push(labelFuer(QRS_BREITE, loesung.qrsBreite));
      }
      if (loesung.schenkelblock != null) {
        ok = ok && antwort?.schenkelblock === loesung.schenkelblock;
        teile.push(labelFuer(SCHENKELBLOCK, loesung.schenkelblock));
      }
      if (!teile.length) return { bewertet: false };
      const istTeile = [labelFuer(QRS_BREITE, antwort?.qrsBreite)];
      if (loesung.schenkelblock != null) istTeile.push(labelFuer(SCHENKELBLOCK, antwort?.schenkelblock));
      return { bewertet: true, ok, soll: teile.join(" · "), ist: istTeile.join(" · ") };
    }
    case "st": {
      if (loesung.st == null) return { bewertet: false };
      const sollRegionen = regionenAusHebungen(loesung.st.hebungen);
      const istRegionen = regionenAusHebungen(antwort?.hebungen);
      const fehlend = loesung.st.hebungen.filter((a) => !(antwort?.hebungen || []).includes(a));
      const zuviel = (antwort?.hebungen || []).filter((a) => !loesung.st.hebungen.includes(a));
      const regionText = (ids) => (ids.length ? ids.map(regionLabel).join(", ") : "keine Region");
      return {
        bewertet: true,
        // Entscheidend ist die betroffene Region, nicht jede einzelne Ableitung.
        ok: gleicheMenge(sollRegionen, istRegionen),
        soll: loesung.st.hebungen.length ? `Hebung ${loesung.st.hebungen.join(", ")} → ${regionText(sollRegionen)}` : "Keine ST-Hebung",
        ist: (antwort?.hebungen || []).length ? `Hebung ${antwort.hebungen.join(", ")} → ${regionText(istRegionen)}` : "Keine ST-Hebung",
        fehlend,
        zuviel,
      };
    }
    case "einordnung": {
      if (loesung.einordnung == null) return { bewertet: false };
      return {
        bewertet: true,
        ok: antwort?.einordnung === loesung.einordnung || (loesung.auchRichtig?.einordnung || []).includes(antwort?.einordnung),
        soll: labelFuer(EINORDNUNG, loesung.einordnung),
        ist: labelFuer(EINORDNUNG, antwort?.einordnung),
      };
    }
    default:
      return { bewertet: false };
  }
}

export function bewerteFall(antworten, loesung) {
  const schritte = SCHRITTE.map((s) => ({ schritt: s, titel: SCHRITT_TITEL[s], ...bewerteSchritt(s, antworten[s], loesung) }));
  const bewertet = schritte.filter((s) => s.bewertet);
  return { schritte, richtig: bewertet.filter((s) => s.ok).length, gesamt: bewertet.length };
}
