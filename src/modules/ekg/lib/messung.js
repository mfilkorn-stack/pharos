// Messzirkel: Pixelabstand im entzerrten Bild → Millimeter → Millisekunden → Frequenz.
// Rein, ohne Seiteneffekte.

export function mmAusPx(px, pxPerMm) {
  if (!(pxPerMm > 0)) return null;
  return Math.abs(px) / pxPerMm;
}

// Bei 25 mm/s entspricht 1 mm 40 ms, bei 50 mm/s 20 ms.
export function msAusMm(mm, vorschubMmS = 25) {
  if (mm == null || !(vorschubMmS > 0)) return null;
  return (mm / vorschubMmS) * 1000;
}

export function frequenzAusMs(ms) {
  if (!(ms > 0)) return null;
  return 60000 / ms;
}

export function messen(pxA, pxB, { pxPerMm, vorschubMmS = 25 }) {
  const mm = mmAusPx(pxB - pxA, pxPerMm);
  const ms = msAusMm(mm, vorschubMmS);
  return { mm, ms, frequenz: frequenzAusMs(ms) };
}
