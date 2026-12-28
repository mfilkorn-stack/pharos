import { useState } from "react";
import daten from "./data/faelle.json";
import EkgViewer from "./components/EkgViewer.jsx";
import Befundung from "./components/Befundung.jsx";
import Auswertung from "./components/Auswertung.jsx";
import { Lernhinweis } from "./components/Auswahl.jsx";
import Button from "../lexikon/components/ui/Button.jsx";
import Badge from "../lexikon/components/ui/Badge.jsx";
import ActionBar from "../../shell/ActionBar.jsx";
import { ChevronLeftIcon, ArrowRightIcon, CheckCircleIcon } from "../lexikon/components/ui/icons.jsx";
import { SCHRITTE, bewerteFall } from "./lib/bewertung.js";

const FAELLE = daten.faelle;

// EKG-Trainer: kuratierte corpuls-Fälle befunden und mit der Musterlösung vergleichen.
// Zustand bleibt im Speicher (keine Persistenz), Bilder sind ohne Kopfzeile aufbereitet.
export default function Ekg() {
  const [fallId, setFallId] = useState(null);
  const [schritt, setSchritt] = useState(0);
  const [antworten, setAntworten] = useState({});
  const [fertig, setFertig] = useState(false);
  const [ergebnisse, setErgebnisse] = useState({});

  const fall = FAELLE.find((f) => f.id === fallId) || null;

  const oeffnen = (id) => {
    setFallId(id);
    setSchritt(0);
    setAntworten({});
    setFertig(false);
    window.scrollTo({ top: 0 });
  };
  const zurUebersicht = () => { setFallId(null); setFertig(false); window.scrollTo({ top: 0 }); };

  if (!fall) {
    return (
      <main id="main" tabIndex={-1} className="flex-1 min-w-0 outline-none">
        <div className="max-w-2xl mx-auto px-4 pt-6 pb-28 lg:pb-10 w-full flex flex-col gap-5">
          <div>
            <h1 className="text-xl font-bold text-text-primary tracking-tight">EKG-Trainer</h1>
            <p className="text-sm text-text-secondary mt-1">
              12-Kanal-EKGs vom corpuls befunden: Rhythmus, Frequenz, QRS, ST-Strecke, Einordnung. Danach Vergleich mit der Musterlösung.
            </p>
          </div>
          <Lernhinweis />
          <ul className="flex flex-col gap-2">
            {FAELLE.map((f) => {
              const e = ergebnisse[f.id];
              return (
                <li key={f.id}>
                  <button
                    type="button"
                    onClick={() => oeffnen(f.id)}
                    className="w-full min-h-14 flex items-center gap-3 px-4 py-3 rounded-xl border border-border bg-card hover:bg-card-hover text-left transition-colors"
                  >
                    <span className="font-mono text-xs text-text-muted w-8">#{String(f.nr).padStart(2, "0")}</span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-semibold text-text-primary">Fall {f.nr} · 12-Kanal</span>
                      <span className="block text-xs text-text-muted">{e ? f.titel : "Diagnose verborgen bis zur Auswertung"}</span>
                    </span>
                    {e ? (
                      <span className="inline-flex items-center gap-1 text-xs font-mono text-success">
                        <CheckCircleIcon className="h-4 w-4" />{e.richtig}/{e.gesamt}
                      </span>
                    ) : null}
                    {f.status !== "geprüft" ? <Badge variant="warning" size="sm">ungeprüft</Badge> : null}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-text-muted">
            Eigene EKGs hochladen und Fälle für die Community einreichen folgt in einer späteren Ausbaustufe.
          </p>
        </div>
      </main>
    );
  }

  const aktuellerSchritt = SCHRITTE[schritt];
  const ergebnis = fertig ? bewerteFall(antworten, fall.loesung) : null;
  const letzter = schritt === SCHRITTE.length - 1;
  const idx = FAELLE.findIndex((f) => f.id === fall.id);
  const naechster = FAELLE[idx + 1] || null;

  const auswerten = () => {
    const e = bewerteFall(antworten, fall.loesung);
    setErgebnisse((alt) => ({ ...alt, [fall.id]: { richtig: e.richtig, gesamt: e.gesamt } }));
    setFertig(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main id="main" tabIndex={-1} className="flex-1 min-w-0 outline-none">
      <div className="max-w-3xl mx-auto px-4 pt-5 pb-48 w-full flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="text-lg font-semibold text-text-primary">Fall {fall.nr}</h1>
          {!fertig ? (
            <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-text-muted">Schritt {schritt + 1} / {SCHRITTE.length}</span>
          ) : null}
        </div>
        {!fertig ? (
          <div className="flex gap-1" role="progressbar" aria-label="Fortschritt Befundung" aria-valuemin={1} aria-valuemax={SCHRITTE.length} aria-valuenow={schritt + 1}>
            {SCHRITTE.map((_, i) => <span key={i} className={`flex-1 h-1 rounded-full ${i <= schritt ? "bg-accent" : "bg-border"}`} />)}
          </div>
        ) : null}

        <EkgViewer fall={fall} />

        {fertig ? (
          <Auswertung fall={fall} ergebnis={ergebnis} />
        ) : (
          <Befundung
            schritt={aktuellerSchritt}
            antwort={antworten[aktuellerSchritt]}
            onAntwort={(a) => setAntworten((alt) => ({ ...alt, [aktuellerSchritt]: a }))}
          />
        )}
      </div>

      <ActionBar maxWidthClass="max-w-3xl">
        {fertig ? (
          <>
            <Button variant="ghost" size="lg" onClick={zurUebersicht} aria-label="Zur Übersicht" className="px-3 sm:px-5">
              <ChevronLeftIcon className="h-4 w-4" /> <span className="hidden sm:inline">Übersicht</span>
            </Button>
            <Button variant="subtle" size="lg" onClick={() => oeffnen(fall.id)} className="px-3 sm:px-5">Nochmal</Button>
            <div className="flex-1 min-w-0">
              {naechster ? (
                <Button variant="primary" size="lg" className="w-full" onClick={() => oeffnen(naechster.id)}>Nächster Fall <ArrowRightIcon className="h-4 w-4" /></Button>
              ) : (
                <Button variant="primary" size="lg" className="w-full" onClick={zurUebersicht}>Zur Übersicht</Button>
              )}
            </div>
          </>
        ) : (
          <>
            <Button variant="ghost" size="lg" onClick={schritt === 0 ? zurUebersicht : () => setSchritt((s) => s - 1)}>
              <ChevronLeftIcon className="h-4 w-4" /> {schritt === 0 ? "Übersicht" : "Zurück"}
            </Button>
            <div className="flex-1">
              {letzter ? (
                <Button variant="primary" size="lg" className="w-full" onClick={auswerten}>Auswerten</Button>
              ) : (
                <Button variant="primary" size="lg" className="w-full" onClick={() => setSchritt((s) => s + 1)}>
                  Weiter <ArrowRightIcon className="h-4 w-4" />
                </Button>
              )}
            </div>
          </>
        )}
      </ActionBar>
    </main>
  );
}
