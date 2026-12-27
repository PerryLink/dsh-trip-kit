# dsh-trip-kit

[简体中文](README.md) | English

> Multimodal travel itinerary builder with transfer feasibility verification, offline caching, and `.ics` calendar export (`perrylink-trip-kit`).

<!-- automd:compat -->
- **DSH Compatibility**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Data Flow**: Local-first itinerary engine and offline cache (`~/.dsh/trip-kit`); zero booking transactions
- **License**: Apache-2.0
<!-- /automd:compat -->

## Overview

`dsh-trip-kit` turns high-level travel ideas into realistic, time-checked itineraries. It structures multi-day schedules across flights, high-speed rail, and local transit, verifies minimum transfer buffers so you never miss a connection, caches an offline-ready travel pack, and exports timezone-aware `.ics` calendar events.

## Quick Start

Install the plugin in DeepSeek Harness:

```bash
dsh plugin add dsh-trip-kit
```

Or configure it in `cordis.patch.yml`:

```yaml
plugins:
  perrylink-trip-kit:
    cacheDir: ~/.dsh/trip-kit
    minFlightTransferMins: 90
    minRailTransferMins: 35
```

**First prompt to try**:

> Build a 4-day Tokyo–Kyoto itinerary combining flight arrival and Shinkansen transfer, verify every transfer buffer for feasibility, cache an offline travel summary, and export a timezone-aware `.ics` file.

## Core Capabilities

- **Multimodal Itinerary Structuring**: Organizes flights, rail, transit, lodging, and daily activities into a unified timeline (`trip_plan_multimodal`).
- **Transfer Feasibility Checker**: Flags impossible connections, tight airport-to-rail buffers, and timezone/overnight date-line errors (`trip_verify_transfers`).
- **Offline Trip Pack Caching**: Saves structured itineraries and confirmation references locally for zero-signal access (`trip_cache_itinerary`).
- **Timezone-Aware `.ics` Export**: Generates clean iCalendar files ready for Apple Calendar, Google Calendar, or Outlook (`trip_export_ics`).

## How It Works

1. Assemble legs and daily stops via `trip_plan_multimodal`.
2. Validate connection buffers and opening-hour conflicts via `trip_verify_transfers`.
3. Cache the final plan offline (`trip_cache_itinerary`) and export calendar events (`trip_export_ics`).

## Tools

| Tool | Purpose | Side Effects |
| --- | --- | --- |
| `trip_plan_multimodal` | Build or update a structured multi-day itinerary across transport modes | Writes local itinerary draft |
| `trip_verify_transfers` | Audit transfer buffers, overlaps, and timezone transitions for feasibility | Read-only |
| `trip_cache_itinerary` | Save an offline-ready Markdown/JSON travel pack locally | Writes local cache |
| `trip_export_ics` | Export timezone-aware `.ics` calendar events for all legs and bookings | Writes `.ics` file |

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `cacheDir` | `string` | `~/.dsh/trip-kit` | Local directory for offline travel caches and exports |
| `minFlightTransferMins` | `number` | `90` | Minimum safe buffer in minutes for airport connections |
| `minRailTransferMins` | `number` | `35` | Minimum safe buffer in minutes for rail station transfers |

## Security & Privacy Boundaries

- **Local-Only Travel Data**: Flight locators, hotel addresses, and personal schedules stay on your machine.
- **No Unattended Bookings**: Plans and validates itineraries without placing purchases or reservations.

## Compatibility

Tested against DeepSeek Harness `0.4.0-rc.1`, `@deepseek-ai/cordis` `4.2.x`, and Node.js `24.9+`.

## FAQ

**Does it handle cross-timezone flights cleanly?**
Yes. Every leg stores explicit IANA timezone offsets so transfer buffers and `.ics` exports reflect true elapsed time.

## Ecosystem

Part of the **PerryLink DSH Plugin Ecosystem**. Pairs with `dsh-expense-pack` (business travel reimbursement) and `dsh-home-docs` (passport/visa expiry alerts).

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the **Apache-2.0** License.

<!-- automd:footer -->
