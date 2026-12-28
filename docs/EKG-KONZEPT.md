# EKG-Trainer — Konzept

Stand: 28.12.2026 · Status: Phase 2 umgesetzt (5 Fälle, eingereicht)

## Zweck und Grenzen

Trainingsmodul zum Befunden von 12-Kanal- und Rhythmus-EKGs, zugeschnitten auf die Ausdrucke des
**corpuls C3**. Pharos stellt keine Diagnose. Jede Einschätzung der App ist eine Lernhilfe und nennt
Möglichkeiten, die Diagnose stellt ausschließlich der Mensch. Dieser Hinweis steht sichtbar an jeder
Einschätzung, nicht nur im Consent.

Die MDR-Einordnung hängt an der Zweckbestimmung, nicht am Disclaimer. Deshalb bleibt der Upload
erkennbar eine Übung: Die App bietet zuerst den eigenen Befund an und zeigt die KI-Einschätzung als
Vergleich. Der eigene Befund ist optional (Entscheidung 28.12.2026); wer ihn überspringt, sieht die
Einschätzung mit demselben Lernhilfe-Hinweis und ohne Vergleichsansicht.

## Bausteine

**1. Fallbibliothek.** Kuratierte, nachgestellte Fälle und echte Community-Fälle. Jeder Fall hat einen
Status: `eingereicht` (sichtbar markiert, nicht als Referenz genutzt) oder `geprüft` (freigegeben,
Pflichtfelder `verifiziertVon` und `verifiziertAm`). Nur geprüfte Fälle dienen als Übungsfälle und als
Vergleichsbasis für Einschätzungen.

**2. Übungsmodus.** Befundungs-Wizard in fester Reihenfolge, gebaut aus den Medigabe-Bausteinen
(`StepFrame`, `SegPick`, `CheckRow`): Rhythmus → Frequenz → Lagetyp → Zeiten (PQ, QRS, QTc) →
Erregungsrückbildung je Ableitung → Gesamtbefund → präklinische Konsequenz. Abgleich gegen die
Musterlösung ist deterministisch und läuft offline. Die Lokalisationslogik (z. B. II, III, aVF inferior;
V1–V4 anterior; reziproke Senkungen) liegt seiteneffektfrei in `lib/` und hat Tests.

**3. Eigenes EKG hochladen.**
1. Foto oder Scan des Ausdrucks aufnehmen.
2. Zuschnitt im Browser nach corpuls-Layoutvorlage: Kopfzeile mit Patienten-, Einsatz- und Gerätedaten
   wird entfernt, Vorschau, Nutzer bestätigt. Neu kodiert über Canvas, dadurch keine EXIF-Daten.
3. Eigener Befund im Wizard (optional, überspringbar).
4. KI-Einschätzung (Claude Vision über den Proxy): strukturiert, mit Unsicherheiten und den ähnlichsten
   geprüften Lernfällen. Das Bild wird nach der Antwort verworfen, nicht gespeichert, nicht geloggt.
5. Optional als Community-Fall einreichen, mit Bestätigung, dass keine personenbezogenen Daten sichtbar
   sind und die Rechte am Bild vorliegen.

Zusätzlich prüft der Server jedes Bild vor der Auswertung auf erkennbaren Personen- oder Einsatztext und
lehnt es dann ab.

## corpuls C3: Layoutvorlagen

Aus den Beispielausdrucken werden Vorlagen abgeleitet: 12-Kanal (Anordnung, Rhythmusstreifen) und
Rhythmusausdruck. Je Vorlage: Lage der Kopfzeile (Zuschnitt), Raster 1 mm/5 mm, Papiervorschub
25 oder 50 mm/s, Verstärkung (Standard 10 mm/mV), Kalibrierzacke. Daraus kalibriert sich der Messzirkel
im Bildbetrachter: zwei Punkte ergeben Millisekunden und Herzfrequenz.

## Datenmodell Fall

```json
{
  "id": "stemi-inferior-001",
  "status": "geprüft",
  "herkunft": "real | simuliert | community",
  "bild": "ekg/stemi-inferior-001.webp",
  "vorlage": "corpuls-c3-12kanal",
  "vorschubMmS": 25,
  "verstaerkungMmMv": 10,
  "loesung": {
    "rhythmus": "Sinusrhythmus",
    "frequenz": 78,
    "lagetyp": "Normaltyp",
    "zeiten": { "pq": 160, "qrs": 90, "qtc": 420 },
    "st": [{ "ableitung": "III", "befund": "Hebung", "mm": 3 }],
    "region": "inferior",
    "gesamtbefund": "…",
    "konsequenz": "…",
    "lernpunkt": "…"
  },
  "verifiziertVon": "…",
  "verifiziertAm": "2026-12-28"
}
```

## Phasen

| Phase | Inhalt | Status |
|---|---|---|
| 1 | SINNHAFT-Trainer entfernen | erledigt |
| 2 | Modul-Grundgerüst, kuratierte Fallbibliothek, Befundungs-Wizard, Bildbetrachter mit Messzirkel (offline) | umgesetzt, Fälle warten auf Freigabe |
| 3 | Upload mit Zuschnitt und KI-Einschätzung | danach |
| 4 | Community-Einreichung und Prüf-Workflow | danach |

## Aufbereitung der Bilder

`scripts/ekg/rectify.py` (OpenCV, Entwicklerwerkzeug) findet die rosa Rasterfläche, entzerrt das Foto
perspektivisch, entfernt blaue Stiftmarkierungen und misst das Raster (`pxPerMm`, aus dem 5-mm-Raster).
Liegt die Erkennung daneben, werden die Ecken mit `--ecken` vorgegeben. Grenze: Markierungen direkt über
der Kurve lassen sich nicht spurlos entfernen, ohne die Kurve zu beschädigen. Für Lernfälle daher immer
das unmarkierte Original verwenden.

Fotos vom Bildschirm sind die Notlösung: Spiegelungen und Perspektive kosten Genauigkeit. Besser ist der
PDF- oder Bildexport aus der corpuls-Software.

## Offene Entscheidungen

- **Speicher und Login für Community-Fälle.** Dateien auf dem Hetzner-Server wie der Enrich-Cache sind
  einfach, aber ohne Login offen für Spam. Supabase (Storage, Datenbank, Login, Rollen für Prüfer) ist
  belastbarer. Entscheidung vor Phase 4.
- **Wer prüft Fälle** (`verifiziertVon`): Projektinhaber, zusätzlich Notarzt?
- **KI-Kosten:** Rate-Limit und Modellwahl für Bildauswertung.
