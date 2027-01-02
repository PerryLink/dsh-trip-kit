# dsh-trip-kit

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | **Français** | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Orchestrateur d'itinéraires multimodaux et validateur de faisabilité physique pour DeepSeek Harness : détecte les marges insuffisantes pour vols intérieurs (90 min), internationaux (150 min) et TGV (30–45 min), les chevauchements et la fermeture des musées le lundi, avec cache hors ligne et export RFC 5545 `.ics`.**

> Compatibilité : DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zéro dépendance native

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-trip-kit
```

Vérifiez que `perrylink-trip-kit` est monté dans votre profil puis validez vos itinéraires depuis le chat.

## Capacités clés

- **Contrôle des marges de correspondance** : Applique 90 min (vol intérieur), 150 min (vol international) et 30/45 min (correspondance ferroviaire).
- **Fermeture du lundi et chevauchements** : Repère les visites de musée le lundi sans `openOnMonday: true` et les conflits horaires (hors nuitées d'hôtel).
- **Cache hors ligne et export `.ics`** : Enregistre l'itinéraire JSON en local et génère un calendrier RFC 5545 standard.

## Commandes et outils

| Outil | Risque / Accès | Rôle |
| --- | --- | --- |
| `trip_plan_multimodal` | R0 (lecture seule) | Structurer vols, trains, hôtels et visites par date et vérifier la faisabilité |
| `trip_verify_transfers` | R0 (lecture seule) | Vérifier marges de correspondance, chevauchements et fermetures du lundi |
| `trip_cache_itinerary` | R1 (lecture/écriture locale) | Enregistrer ou charger le cache JSON hors ligne |
| `trip_export_ics` | R1 (écriture locale) | Exporter l'itinéraire validé au format RFC 5545 `.ics` |

## Configuration

Aucune clé supplémentaire n'est requise ; `cordis.patch.yml` monte le plugin automatiquement (Cordis ID : `perrylink-trip-kit`).

## Limites de sécurité et restrictions

- Exécution locale hors ligne sans réservation ni paiement.
- Vérifiez toujours l'état en temps réel des vols et trains le jour du départ.

## Développement et licence

```bash
pnpm install
pnpm run check
```

Publié sous licence [Apache-2.0](LICENSE).
