import Chip from "../../lexikon/components/ui/Chip.jsx";
import { Auswahl } from "./Auswahl.jsx";
import { RHYTHMEN, QRS_BREITE, SCHENKELBLOCK, EINORDNUNG } from "../lib/optionen.js";
import { ABLEITUNGEN, regionenAusHebungen, regionLabel } from "../lib/lokalisation.js";
import { SCHRITT_TITEL } from "../lib/bewertung.js";

function Ableitungswahl({ titel, id, gewaehlt = [], onChange }) {
  const umschalten = (a) => onChange(gewaehlt.includes(a) ? gewaehlt.filter((x) => x !== a) : [...gewaehlt, a]);
  return (
    <div>
      <div id={id} className="text-xs text-text-muted mb-2">{titel}</div>
      <div role="group" aria-labelledby={id} className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
        {ABLEITUNGEN.map((a) => (
          <Chip key={a} active={gewaehlt.includes(a)} onClick={() => umschalten(a)}>{a}</Chip>
        ))}
      </div>
    </div>
  );
}

// Ein Schritt des Befundungs-Wizards. Antworten liegen im Speicher, nichts wird persistiert.
export default function Befundung({ schritt, antwort = {}, onAntwort }) {
  const titelId = `ekg-schritt-${schritt}`;
  const setze = (patch) => onAntwort({ ...antwort, ...patch });

  return (
    <section aria-labelledby={titelId} className="flex flex-col gap-4">
      <h2 id={titelId} className="text-base font-semibold text-text-primary">{SCHRITT_TITEL[schritt]}</h2>

      {schritt === "rhythmus" ? (
        <Auswahl optionen={RHYTHMEN} wert={antwort.rhythmus} onWahl={(rhythmus) => setze({ rhythmus })} labelId={titelId} />
      ) : null}

      {schritt === "frequenz" ? (
        <div>
          <label htmlFor="ekg-frequenz" className="block text-xs text-text-muted mb-2">Kammerfrequenz pro Minute</label>
          <input
            id="ekg-frequenz"
            type="number"
            inputMode="numeric"
            min="0"
            max="350"
            value={antwort.frequenz ?? ""}
            onChange={(e) => setze({ frequenz: e.target.value })}
            className="w-40 h-12 px-3 bg-card border border-border rounded-lg text-base text-text-primary"
            placeholder="/min"
          />
          <p className="text-xs text-text-muted mt-2">
            Tipp: Mit dem Messzirkel den Abstand zweier R-Zacken messen. Bei unregelmäßigem Rhythmus die Kammerkomplexe im Rhythmusstreifen zählen.
          </p>
        </div>
      ) : null}

      {schritt === "qrs" ? (
        <>
          <div>
            <div id="ekg-qrs-breite" className="text-xs text-text-muted mb-2">Breite</div>
            <Auswahl optionen={QRS_BREITE} wert={antwort.qrsBreite} onWahl={(qrsBreite) => setze({ qrsBreite })} labelId="ekg-qrs-breite" />
          </div>
          <div>
            <div id="ekg-qrs-block" className="text-xs text-text-muted mb-2">Schenkelblock</div>
            <Auswahl optionen={SCHENKELBLOCK} wert={antwort.schenkelblock} onWahl={(schenkelblock) => setze({ schenkelblock })} labelId="ekg-qrs-block" />
          </div>
        </>
      ) : null}

      {schritt === "st" ? (
        <>
          <Ableitungswahl titel="Ableitungen mit ST-Hebung" id="ekg-hebung" gewaehlt={antwort.hebungen} onChange={(hebungen) => setze({ hebungen })} />
          <Ableitungswahl titel="Ableitungen mit ST-Senkung" id="ekg-senkung" gewaehlt={antwort.senkungen} onChange={(senkungen) => setze({ senkungen })} />
          <p className="text-xs text-text-secondary" role="status" aria-live="polite">
            {(() => {
              const r = regionenAusHebungen(antwort.hebungen);
              return r.length ? `Deine Auswahl entspricht: ${r.map(regionLabel).join(", ")}` : "Keine Region mit zwei benachbarten Hebungen ausgewählt.";
            })()}
          </p>
        </>
      ) : null}

      {schritt === "einordnung" ? (
        <Auswahl optionen={EINORDNUNG} wert={antwort.einordnung} onWahl={(einordnung) => setze({ einordnung })} labelId={titelId} />
      ) : null}
    </section>
  );
}
