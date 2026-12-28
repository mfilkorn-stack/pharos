import { useRef, useState } from "react";
import Button from "../../lexikon/components/ui/Button.jsx";
import { messen } from "../lib/messung.js";

const ZOOMSTUFEN = [1, 1.5, 2, 3];
// Auf schmalen Bildschirmen ist das ganze 12-Kanal-EKG bei 100 % zu klein zum Befunden.
const START_ZOOM = typeof window !== "undefined" && window.matchMedia?.("(max-width: 640px)").matches ? 2 : 1;

// Entzerrtes EKG mit Zoom und Messzirkel. Der Zirkel misst horizontale Abstände
// (Zeiten): zwei Taps setzen Anfang und Ende, die App rechnet in mm, ms und /min um.
export default function EkgViewer({ fall }) {
  const imgRef = useRef(null);
  const [zoom, setZoom] = useState(START_ZOOM);
  const [natur, setNatur] = useState(null);
  const [zirkel, setZirkel] = useState(false);
  const [punkte, setPunkte] = useState([]);

  const tippen = (e) => {
    if (!zirkel || !natur || !imgRef.current) return;
    const r = imgRef.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * natur.w;
    setPunkte((p) => (p.length >= 2 ? [x] : [...p, x]));
  };

  const ergebnis = punkte.length === 2 ? messen(punkte[0], punkte[1], { pxPerMm: fall.pxPerMm, vorschubMmS: fall.vorschubMmS }) : null;
  const zi = ZOOMSTUFEN.indexOf(zoom);

  return (
    <section aria-label="EKG-Ansicht" className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center gap-2 flex-wrap px-3 py-2 border-b border-border">
        <Button variant="ghost" size="sm" onClick={() => setZoom(ZOOMSTUFEN[Math.max(0, zi - 1)])} disabled={zi === 0} aria-label="Verkleinern">−</Button>
        <span className="font-mono text-xs text-text-secondary w-12 text-center" aria-live="polite">{Math.round(zoom * 100)} %</span>
        <Button variant="ghost" size="sm" onClick={() => setZoom(ZOOMSTUFEN[Math.min(ZOOMSTUFEN.length - 1, zi + 1)])} disabled={zi === ZOOMSTUFEN.length - 1} aria-label="Vergrößern">+</Button>
        <div className="flex-1" />
        <Button
          variant={zirkel ? "primary" : "subtle"}
          size="sm"
          aria-pressed={zirkel}
          onClick={() => { setZirkel((z) => !z); setPunkte([]); }}
          disabled={!fall.pxPerMm}
          title={fall.pxPerMm ? "Zwei Punkte antippen, z. B. R-Zacke zu R-Zacke" : "Für dieses Bild ist das Raster nicht kalibriert"}
        >
          Messzirkel
        </Button>
      </div>

      <div tabIndex={0} aria-label="EKG-Bild, mit Pfeiltasten verschieben" className="overflow-auto max-h-[70vh] bg-white overscroll-contain" style={{ touchAction: "pan-x pan-y" }}>
        <div className="relative" style={{ width: `${zoom * 100}%` }} onClick={tippen}>
          <img
            ref={imgRef}
            src={fall.bild}
            alt={`EKG von Fall ${fall.nr}, 12-Kanal-Übersicht, ${fall.vorschubMmS} mm/s`}
            className={`block w-full h-auto select-none ${zirkel ? "cursor-crosshair" : ""}`}
            draggable={false}
            onLoad={(e) => setNatur({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          />
          {natur && punkte.map((x, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="absolute top-0 bottom-0 w-0.5 bg-info/80 pointer-events-none"
              style={{ left: `${(x / natur.w) * 100}%` }}
            />
          ))}
        </div>
      </div>

      {zirkel ? (
        <div className="px-3 py-2 border-t border-border text-sm" role="status" aria-live="polite">
          {ergebnis ? (
            <span className="font-mono text-text-primary">
              {ergebnis.mm.toFixed(1)} mm = {Math.round(ergebnis.ms)} ms
              {ergebnis.frequenz ? <span className="text-accent"> → {Math.round(ergebnis.frequenz)}/min</span> : null}
            </span>
          ) : (
            <span className="text-text-secondary">{punkte.length === 0 ? "Ersten Punkt antippen, z. B. eine R-Zacke." : "Zweiten Punkt antippen, z. B. die nächste R-Zacke."}</span>
          )}
          <span className="block text-[11px] text-text-muted mt-0.5">
            Raster aus dem Foto abgeleitet, Abweichung von einigen Prozent möglich.
          </span>
        </div>
      ) : null}
    </section>
  );
}
