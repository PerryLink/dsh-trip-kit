# Trip Kit (dsh-trip-kit)

Deterministic multimodal trip orchestrator and physical feasibility validator for DeepSeek Harness. Organizes flights, high-speed rail, hotels, and museums while catching tight transfer buffers, time overlaps, and Monday museum closures, with offline JSON caching and RFC 5545 `.ics` calendar export.

## Key Capabilities

- **Transfer buffer guardrails**: Flags domestic flights under 90 min, international flights under 150 min, and HSR transfers under 30 min (same station) / 45 min (cross-station).
- **Monday closure & overlap detection**: Catches Monday museum visits unless `openOnMonday: true` is set, and computes exact overlap minutes while excluding overnight hotel stays from false positives.
- **Offline cache & `.ics` export**: Persists local itinerary snapshots for low-connectivity travel and exports RFC 5545 `.ics` files for iOS, Android, and Outlook.

## Privacy & Boundaries

- Runs locally offline without booking tickets, storing payment credentials, or uploading travel history.
- Only itinerary segments and feasibility alerts enter the host LLM context.
