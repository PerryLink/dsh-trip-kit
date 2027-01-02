# dsh-trip-kit

[简体中文](README.md) | **English** | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Multimodal trip orchestrator and physical feasibility validator for DeepSeek Harness — deterministically catches domestic flight (90 min), international flight (150 min), and HSR (30–45 min) transfer buffer violations, time overlaps, and Monday museum closures, with offline JSON caching and RFC 5545 `.ics` export.**

> Compatibility: DSH `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps · See [Market Detail (EN)](docs/MARKET-en.md) / [市场详情（中文）](docs/MARKET-zh.md)

## Quick Start

1. Install the plugin in your DSH workspace:

```bash
dsh plugin --profile <name> add dsh-trip-kit
```

2. Verify `perrylink-trip-kit` is mounted in your profile:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-trip-kit'
```

Try in chat: `Validate this Jan 4 Beijing business trip (9:00-12:00 National Museum, 13:00 PEK flight to Shanghai) for physical feasibility, flag all transfer or closure conflicts, and export an offline .ics calendar file.`

## Core Capabilities

- **Strict transfer buffer checks**: Enforces **90 min** domestic flight check-in buffer, **150 min** international flight buffer, and **30 min** same-station / **45 min** cross-station HSR transfer buffers.
- **Monday museum closure guardrail**: Flags Monday museum visits unless `openOnMonday: true` is explicitly set.
- **Overlap detection**: Pinpoints exact overlap minutes across segments while excluding overnight `kind: 'hotel'` stays from false positives.
- **Offline cache & RFC 5545 `.ics` export**: Atomically writes local JSON itinerary caches and standard calendar files for iOS, Android, and Outlook.

## Commands & Tools

Registers four core tools with no standalone Web UI:

| Tool | Risk / Access | Purpose |
| --- | --- | --- |
| `trip_plan_multimodal` | R0 (read-only) | Group flights, HSR, hotels, and sights by date and run feasibility checks |
| `trip_verify_transfers` | R0 (read-only) | Verify transfer buffers, time overlaps, and Monday museum closures |
| `trip_cache_itinerary` | R1 (local read/write) | Save or load offline JSON itinerary snapshots for low-connectivity travel |
| `trip_export_ics` | R1 (local write) | Export validated itineraries as RFC 5545 `.ics` calendar files |

## Configuration

No extra config keys are required; `cordis.patch.yml` mounts the plugin automatically (Cordis ID: `perrylink-trip-kit`):

```yaml
- insert:
    - id: perrylink-trip-kit
      name: 'dsh-trip-kit'
```

## Security Boundaries & Limitations

- **Two-axis privacy boundary**: All validation, offline caching, and `.ics` generation run locally (`Plugin Local-Only`); itinerary segments and conflict alerts enter the host LLM context (`Egress: Unknown (Host-Managed)`).
- **No ticket booking or payments**: Validates scheduled timetables only; always verify live carrier status on travel day.
- **Ecosystem**: Pairs with `dsh-cal`, `dsh-expense-pack`, and `dsh-keyseam`.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).
