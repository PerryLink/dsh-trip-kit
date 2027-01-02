# dsh-trip-kit

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | **Deutsch** | [Русский](README-ru.md)

**Multimodaler Reiseplaner und Machbarkeitsprüfer für DeepSeek Harness: erkennt zu knappe Puffer bei Inlandsflügen (90 Min.), internationalen Flügen (150 Min.) und Hochgeschwindigkeitszügen (30–45 Min.), Zeitüberschneidungen sowie Montagsschließungen von Museen, inklusive Offline-Cache und RFC-5545-`.ics`-Export.**

> Kompatibilität: DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Keine nativen Abhängigkeiten

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-trip-kit
```

Prüfen Sie, ob `perrylink-trip-kit` im Profil aktiv ist, und starten Sie die Reiseprüfung im Chat.

## Kernfunktionen

- **Strenge Umsteigepuffer**: Prüft 90 Min. für Inlandsflüge, 150 Min. für internationale Flüge sowie 30/45 Min. bei Bahn-Umstiegen.
- **Montagsschließung & Überschneidungen**: Warnt bei Museumsbesuchen am Montag ohne `openOnMonday: true` und bei Zeitkonflikten (Hotelübernachtungen ausgenommen).
- **Offline-Cache & `.ics`-Export**: Speichert lokale JSON-Reisepläne und exportiert standardkonforme RFC-5545-Kalenderdateien.

## Befehle & Werkzeuge

| Werkzeug | Risiko / Zugriff | Zweck |
| --- | --- | --- |
| `trip_plan_multimodal` | R0 (nur Lesen) | Flüge, Züge, Hotels und Termine nach Datum ordnen und Machbarkeit prüfen |
| `trip_verify_transfers` | R0 (nur Lesen) | Umsteigepuffer, Zeitüberschneidungen und Montagsschließungen prüfen |
| `trip_cache_itinerary` | R1 (lokales Lesen/Schreiben) | Offline-JSON-Reiseplan speichern oder laden |
| `trip_export_ics` | R1 (lokales Schreiben) | Geprüften Reiseplan als RFC-5545-`.ics`-Datei exportieren |

## Konfiguration

Keine zusätzlichen Konfigurationsschlüssel erforderlich; `cordis.patch.yml` bindet das Plugin automatisch ein (Cordis-ID: `perrylink-trip-kit`).

## Sicherheitsgrenzen & Einschränkungen

- Läuft lokal offline ohne Ticketbuchung oder Zahlungen.
- Prüfen Sie am Reisetag stets aktuelle Flug- und Fahrplanmeldungen.

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run check
```

Lizenziert unter [Apache-2.0](LICENSE).
