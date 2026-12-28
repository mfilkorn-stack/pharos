// Einfachauswahl als Liste großer Schaltflächen (Touch ≥ 44 px), Zustand per aria-pressed.
export function Auswahl({ optionen, wert, onWahl, labelId }) {
  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col gap-2">
      {optionen.map((o) => {
        const an = wert === o.value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={an}
            onClick={() => onWahl(an ? null : o.value)}
            className={`min-h-12 px-4 py-2.5 rounded-lg border text-left text-sm font-medium transition-colors ${
              an ? "border-accent bg-accent/10 text-text-primary" : "border-border bg-card text-text-secondary hover:bg-card-hover"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

// Lernhilfe-Hinweis: steht an jeder Einschätzung, nicht nur im Consent.
export function Lernhinweis({ className = "" }) {
  return (
    <p className={`text-xs text-text-muted border border-border rounded-lg px-3 py-2 ${className}`}>
      Lernhilfe, keine Diagnose. Die Diagnose stellt ausschließlich der Mensch.
    </p>
  );
}
