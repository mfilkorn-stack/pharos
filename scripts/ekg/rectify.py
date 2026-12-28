"""EKG-Fotos für die Fallbibliothek aufbereiten (Entwicklerwerkzeug, läuft nicht in der App).

Findet die rosa Rasterfläche eines corpuls-EKGs auf einem Foto, entzerrt sie perspektivisch
zu einem Rechteck, entfernt blaue Handschrift-Markierungen und misst die Rastergröße.

Aufruf:  python scripts/ekg/rectify.py <eingabe.jpg> <ausgabe.webp> [--rotate cw|ccw|180]
Ausgabe auf stdout: JSON mit Bildgröße und pxPerMm.
Abhängigkeiten: opencv-python-headless, numpy (nicht Teil von package.json).

Datensparsamkeit: Kopfzeilen (Datum, Uhrzeit, Patientenfelder) liegen außerhalb der Rasterfläche
oder werden mit --crop-top abgeschnitten. Ergebnis vor dem Commit immer visuell prüfen.
"""
import argparse
import json
import sys

import cv2
import numpy as np


def raster_maske(img):
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    # Rosa/hellrot: Farbton um Rot, wenig bis mittlere Sättigung, hell.
    rosa = (((h <= 12) | (h >= 160)) & (s >= 12) & (s <= 120) & (v >= 150))
    m = rosa.astype(np.uint8) * 255
    k = cv2.getStructuringElement(cv2.MORPH_RECT, (25, 25))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, k, iterations=3)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, k, iterations=2)
    return m


def ecken(maske):
    cnts, _ = cv2.findContours(maske, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    c = max(cnts, key=cv2.contourArea)
    hull = cv2.convexHull(c)
    for eps in np.linspace(0.01, 0.08, 15):
        approx = cv2.approxPolyDP(hull, eps * cv2.arcLength(hull, True), True)
        if len(approx) == 4:
            return approx.reshape(4, 2).astype(np.float32)
    rect = cv2.minAreaRect(c)
    return cv2.boxPoints(rect).astype(np.float32)


def sortiere(p):
    s = p.sum(1)
    d = np.diff(p, axis=1).ravel()
    return np.array([p[np.argmin(s)], p[np.argmin(d)], p[np.argmax(s)], p[np.argmax(d)]], np.float32)


def entzerren(img, pts):
    tl, tr, br, bl = pts
    w = int(max(np.linalg.norm(tr - tl), np.linalg.norm(br - bl)))
    h = int(max(np.linalg.norm(bl - tl), np.linalg.norm(br - tr)))
    dst = np.array([[0, 0], [w - 1, 0], [w - 1, h - 1], [0, h - 1]], np.float32)
    M = cv2.getPerspectiveTransform(pts, dst)
    return cv2.warpPerspective(img, M, (w, h), flags=cv2.INTER_CUBIC)


def blau_entfernen(img):
    """Blaue Stiftmarkierungen (iPad-Markup: Kreise, Beschriftung) entfernen.
    Nur hell-gesättigtes Blau zählt als Stift: die EKG-Kurven auf dem Bildschirm sind dunkel
    und dürfen nicht angetastet werden. Der blasse Saum des Strichs wird mit erfasst."""
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    h, s, v = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    stift = (h >= 95) & (h <= 135) & (s >= 80) & (v >= 120)
    kern = cv2.dilate(stift.astype(np.uint8) * 255, np.ones((3, 3), np.uint8), iterations=3)
    if kern.sum() == 0:
        return img, 0
    # Saum: bläulich-violetter, blasser Rand direkt am Strich, aber keine dunkle Kurve.
    # Grenze: Ein heller Ring kann bleiben. Kurven werden nie übermalt; für Lernfälle daher
    # das unmarkierte Original verwenden (Fotos-App: Bearbeiten → Zurücksetzen).
    saum = ((h >= 95) & (h <= 170) & (s >= 15) & (v >= 150)).astype(np.uint8) * 255
    nah = cv2.dilate(kern, np.ones((3, 3), np.uint8), iterations=4)
    m = cv2.bitwise_or(kern, cv2.bitwise_and(saum, nah))
    return cv2.inpaint(img, m, 3, cv2.INPAINT_NS), int((m > 0).sum())


def raster_px_pro_mm(img):
    """1-mm-Kästchen über die Autokorrelation der roten Rasterlinien bestimmen.
    Gibt None zurück, wenn kein plausibles Raster (kleines Kästchen ≈ 1/5 großes) gefunden wird."""
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    rot = (((hsv[..., 0] <= 12) | (hsv[..., 0] >= 160)) & (hsv[..., 1] >= 35)).astype(np.float32)
    kandidaten = []
    for profil in (rot.mean(0), rot.mean(1)):
        p = profil - profil.mean()
        ac = np.correlate(p, p, mode="full")[len(p) - 1:]
        ac /= ac[0] if ac[0] else 1
        gross = None
        for lag in range(15, 120):  # großes Kästchen (5 mm)
            if ac[lag] > ac[lag - 1] and ac[lag] >= ac[lag + 1] and ac[lag] > 0.2:
                gross = lag
                break
        if gross:
            kandidaten.append(gross / 5)
    return float(np.median(kandidaten)) if kandidaten else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ein")
    ap.add_argument("aus")
    ap.add_argument("--rotate", choices=["cw", "ccw", "180"])
    ap.add_argument("--crop-top", type=float, default=0.0, help="Anteil oben abschneiden (0..0.3)")
    ap.add_argument("--breite", type=int, default=2000)
    ap.add_argument("--ecken", help="manuelle Ecken x1,y1,...,x4,y4 (Pixel im Eingabebild), falls die Erkennung danebenliegt")
    a = ap.parse_args()

    img = cv2.imread(a.ein)
    if img is None:
        sys.exit("Bild nicht lesbar")
    if a.ecken:
        z = [float(t) for t in a.ecken.split(",")]
        if len(z) != 8:
            sys.exit("--ecken braucht 8 Zahlen")
        pts = sortiere(np.array(z, np.float32).reshape(4, 2))
    else:
        pts = sortiere(ecken(raster_maske(img)))
    out = entzerren(img, pts)
    if a.rotate == "cw":
        out = cv2.rotate(out, cv2.ROTATE_90_CLOCKWISE)
    elif a.rotate == "ccw":
        out = cv2.rotate(out, cv2.ROTATE_90_COUNTERCLOCKWISE)
    elif a.rotate == "180":
        out = cv2.rotate(out, cv2.ROTATE_180)
    if a.crop_top:
        out = out[int(out.shape[0] * a.crop_top):]
    out, blau_px = blau_entfernen(out)
    f = a.breite / out.shape[1]
    out = cv2.resize(out, (a.breite, int(out.shape[0] * f)), interpolation=cv2.INTER_AREA)
    mm = raster_px_pro_mm(out)
    cv2.imwrite(a.aus, out, [cv2.IMWRITE_WEBP_QUALITY, 82])
    print(json.dumps({"breite": out.shape[1], "hoehe": out.shape[0], "pxPerMm": round(mm, 2) if mm else None, "blauEntferntPx": blau_px}))


if __name__ == "__main__":
    main()
