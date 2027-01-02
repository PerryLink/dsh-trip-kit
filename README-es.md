# dsh-trip-kit

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | **Español** | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Orquestador multimodal de viajes y validador de viabilidad física para DeepSeek Harness: detecta márgenes insuficientes en vuelos nacionales (90 min), internacionales (150 min) y trenes de alta velocidad (30–45 min), solapamientos y cierres de museos los lunes, con caché offline y exportación RFC 5545 `.ics`.**

> Compatibilidad: DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Cero dependencias nativas

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-trip-kit
```

Verifica que `perrylink-trip-kit` esté montado en tu perfil y ejecuta la validación de itinerarios desde el chat.

## Capacidades principales

- **Validación estricta de márgenes**: Exige 90 min para vuelos nacionales, 150 min para internacionales y 30/45 min para transbordos de tren de alta velocidad.
- **Cierre de museos los lunes y solapamientos**: Detecta visitas en lunes sin `openOnMonday: true` y conflictos horarios (excluyendo estancias de hotel nocturnas).
- **Caché offline y exportación `.ics`**: Guarda itinerarios JSON locales y exporta calendarios RFC 5545 estándar.

## Comandos y herramientas

| Herramienta | Riesgo / Acceso | Propósito |
| --- | --- | --- |
| `trip_plan_multimodal` | R0 (solo lectura) | Organizar vuelos, trenes, hoteles y visitas por fecha y validar viabilidad |
| `trip_verify_transfers` | R0 (solo lectura) | Comprobar márgenes de transbordo, solapamientos y cierres de lunes |
| `trip_cache_itinerary` | R1 (lectura/escritura local) | Guardar o cargar caché JSON offline del itinerario |
| `trip_export_ics` | R1 (escritura local) | Exportar el itinerario validado en formato RFC 5545 `.ics` |

## Configuración

No requiere claves adicionales; `cordis.patch.yml` monta el complemento automáticamente (Cordis ID: `perrylink-trip-kit`).

## Límites de seguridad y restricciones

- Todas las validaciones se ejecutan localmente sin reservas ni pagos automáticos.
- Comprueba siempre el estado en tiempo real de vuelos y trenes el día del viaje.

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

Publicado bajo la licencia [Apache-2.0](LICENSE).
