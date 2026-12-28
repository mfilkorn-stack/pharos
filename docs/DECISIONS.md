# Entscheidungen

Eine Zeile je Entscheidung. Später ergänzen, nie löschen.

2026-09-15 · Claude-Setup · CLAUDE.md, .claude/settings.json und diese Datei aus dem Ist-Stand des Repos erzeugt (kein Interview, Projekt war die Quelle) · Projekt lief seit 2026-06 ohne Setup-Doku, README und DEPLOY-Dateien waren nach dem Modul-Refactoring auf veraltete Pfade gelaufen.
2026-09-15 · Datenquelle Medigabe · SAA und BPR 2025 (6-Länder-AG, Stand 30.04.2025) als harte Regel festgeschrieben, inkl. Pflichtfelder saaSeite und verifiziert · belegt durch src/modules/medigabe/data/dosing.json und die Batch-Commits 6f0a676 bis 4df547d.
2026-09-15 · Datenquelle Lexikon · data.json/atc_index.json/atc_group_map.json sind reiner Pipeline-Output, Änderungen nur über scripts/seed.json und npm run data; zusätzlich als Edit-Deny in settings.json abgesichert · belegt durch scripts/README.md und scripts/build-data.mjs.
2026-09-15 · Architektur-Default · Die persönliche Single-File-Vorgabe (app.jsx) gilt für Pharos nicht; die modulare Struktur src/modules/<modul>/ mit Vite-Build bleibt · drei getrennte Module mit eigenem Zustand und ~9.200 Zeilen Quellcode.
2026-09-15 · Erweiterungen · Kein Test-Hook, kein code-reviewer-Agent, kein Deploy-Skill angelegt · bewusste Entscheidung, Pflegeaufwand und Kontextverbrauch niedrig halten; bei wachsender Dosis-Logik ist der code-reviewer-Agent der erste Kandidat.
2026-09-15 · Einsatzkontext · Offen gelassen (privat / DRK-intern / MadforMed-Produkt) · CLAUDE.md enthält nur die im Code belegten Compliance-Sätze (kein Medizinprodukt, Datensparsamkeit, Key serverseitig). Lizenz, Impressum und AVV mit Anthropic sind erst mit dem Kontext entscheidbar.
2026-12-28 · SINNHAFT-Übergabetrainer · Modul, Proxy-Endpunkte /uebergabe/* und Navigation komplett entfernt · Platz für den EKG-Trainer, Entscheidung des Projektinhabers.
2026-12-28 · EKG-Modul · Als Trainingsmodul für corpuls-C3-Ausdrucke, nicht als Diagnosewerkzeug; Einschätzungen zu hochgeladenen EKGs sind Lernhilfe, die Diagnose stellt der Mensch · Konzept in docs/EKG-KONZEPT.md.
2026-12-28 · Datensparsamkeit EKG · Patientendaten auf Ausdrucken werden grundsätzlich abgeschnitten, bevor ein Bild das Gerät verlässt; Pharos verarbeitet keine Patientendaten · datenschutzrechtliche Klärung laut Projektinhaber erfolgt.
2026-12-28 · EKG-Bildquellen · Nur eigene oder freigegebene Aufnahmen; Fotos von Vortragsfolien (u. a. grundkurs-ekg.de) und Lehrbuchseiten werden nicht übernommen · Urheberrecht; diese Motive dienen nur als Wunschliste für selbst simulierte Fälle.
2026-12-28 · EKG-Fälle Phase 2 · Fünf corpuls-Bildschirmfotos des Projektinhabers als Fälle 1–5 mit Status eingereicht; Lösungen aus seiner Beschriftung, Messwerte abgelesen · Freigabe (geprüft) erst nach seiner Bestätigung.
2026-12-28 · EKG-Fälle 3 und 5 geprüft · Fall 3 als höhergradiger AV-Block 4:1 (statt beschriftet 1:3), Fall 5 mit Hebungen V1–V5 und II/III/aVF, Senkung aVL · vom Projektinhaber bestätigt; Fälle 1, 2, 4 bleiben eingereicht.
2026-12-28 · EKG-Herkunft · Die fünf Fälle sind echte Patienten-EKGs, ohne Kopfzeile und Datum · herkunft "real" ergänzt.
2026-12-28 · EKG-Upload-Reihenfolge · Eigener Befund vor der KI-Einschätzung ist optional · Entscheidung des Projektinhabers; MDR-Abgrenzung stützt sich auf Zweckbestimmung Training und den Lernhilfe-Hinweis an jeder Einschätzung.
2026-12-28 · EKG-Fälle 2 und 4 geprüft · Lösungen inkl. abgelesener Frequenzen (Fall 2 ca. 32/min, Fall 4 ca. 50/min) vom Projektinhaber bestätigt; Fall 1 bleibt eingereicht bis zum unmarkierten Original.
