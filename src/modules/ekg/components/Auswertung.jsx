import Badge from "../../lexikon/components/ui/Badge.jsx";
import { CheckCircleIcon, AlertTriangleIcon, InfoIcon } from "../../lexikon/components/ui/icons.jsx";
import { Lernhinweis } from "./Auswahl.jsx";
import { lokalisationsHinweise } from "../lib/lokalisation.js";

// Vergleich eigener Befund ↔ Musterlösung mit Lernpunkt. Zeigt den Prüfstatus des Falls.
export default function Auswertung({ fall, ergebnis }) {
  const { loesung } = fall;
  const hinweise = loesung.st ? lokalisationsHinweise(loesung.st) : [];

  return (
    <section aria-labelledby="ekg-auswertung" className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3 flex-wrap">
        <h2 id="ekg-auswertung" className="text-lg font-semibold text-text-primary">Auswertung: {fall.titel}</h2>
        <span className="font-mono text-sm text-accent" role="status">{ergebnis.richtig} von {ergebnis.gesamt} richtig</span>
      </div>

      {fall.status !== "geprüft" ? (
        <div className="flex items-start gap-2 border border-warning/40 bg-warning/5 rounded-lg px-3 py-2">
          <AlertTriangleIcon className="h-4 w-4 text-warning flex-shrink-0 mt-0.5" />
          <p className="text-xs text-text-secondary">
            <span className="font-semibold text-warning">Lösung noch nicht freigegeben.</span> Befund des Einsenders: „{fall.einsenderBefund}". Messwerte aus dem Foto abgelesen.
          </p>
        </div>
      ) : null}

      <ol className="flex flex-col gap-2">
        {ergebnis.schritte.filter((s) => s.bewertet).map((s) => (
          <li key={s.schritt} className={`border rounded-lg p-3 ${s.ok ? "border-success/40 bg-success/5" : "border-critical/40 bg-critical/5"}`}>
            <div className="flex items-center gap-2 mb-1">
              {s.ok ? <CheckCircleIcon className="h-4 w-4 text-success" /> : <AlertTriangleIcon className="h-4 w-4 text-critical" />}
              <span className="text-sm font-semibold text-text-primary">{s.titel}</span>
              <span className="sr-only">{s.ok ? "richtig" : "abweichend"}</span>
            </div>
            <dl className="text-sm grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
              <dt className="text-text-muted">Lösung</dt><dd className="text-text-primary">{s.soll}</dd>
              <dt className="text-text-muted">Deine</dt><dd className="text-text-secondary">{s.ist}</dd>
            </dl>
            {s.fehlend?.length || s.zuviel?.length ? (
              <p className="text-xs text-text-muted mt-1">
                {s.fehlend?.length ? `Nicht markiert: ${s.fehlend.join(", ")}. ` : ""}
                {s.zuviel?.length ? `Zusätzlich markiert: ${s.zuviel.join(", ")}.` : ""}
              </p>
            ) : null}
          </li>
        ))}
      </ol>

      <div className="border border-border bg-card rounded-lg p-4 flex flex-col gap-2">
        <div className="text-sm font-semibold text-text-primary">{loesung.gesamtbefund}</div>
        <p className="text-sm text-text-secondary leading-relaxed">{loesung.lernpunkt}</p>
        {hinweise.map((h, i) => (
          <p key={i} className="text-xs text-text-secondary flex gap-2">
            <InfoIcon className="h-4 w-4 text-info flex-shrink-0" />{h}
          </p>
        ))}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <Badge variant={fall.status === "geprüft" ? "success" : "warning"} size="sm">{fall.status}</Badge>
        <span className="text-[11px] text-text-muted">{fall.quelle}</span>
      </div>
      {fall.offen ? <p className="text-[11px] text-text-muted">Offener Prüfpunkt: {fall.offen}</p> : null}

      <Lernhinweis />
    </section>
  );
}
