import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export type SegmentKind =
  | 'flight_domestic'
  | 'flight_international'
  | 'hsr'
  | 'hotel'
  | 'museum'
  | 'activity'
  | 'local_transit';

export interface TripSegment {
  id: string;
  kind: SegmentKind;
  title: string;
  location: string;
  hubName?: string;
  startIso: string;
  endIso: string;
  openOnMonday?: boolean;
  notes?: string;
}

export interface FeasibilityIssue {
  severity: 'error' | 'warning';
  code:
    | 'TIME_OVERLAP'
    | 'DOMESTIC_FLIGHT_BUFFER_TOO_SHORT'
    | 'INTL_FLIGHT_BUFFER_TOO_SHORT'
    | 'HSR_TRANSFER_BUFFER_TOO_SHORT'
    | 'MONDAY_MUSEUM_CLOSURE';
  segmentIds: string[];
  actualMinutes?: number;
  requiredMinutes?: number;
  message: string;
}

export interface TripItinerary {
  tripId: string;
  title: string;
  cityOrRegion: string;
  segments: TripSegment[];
  updatedAt: string;
}

function atomicWrite(filePath: string, content: string): void {
  const abs = resolve(filePath);
  mkdirSync(dirname(abs), { recursive: true, mode: 0o700 });
  const tmp = `${abs}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmp, content, { encoding: 'utf8', mode: 0o600 });
  renameSync(tmp, abs);
}

export function planMultimodalTrip(input: {
  title: string;
  cityOrRegion: string;
  segments: Array<Omit<TripSegment, 'id'> & { id?: string }>;
}): {
  itinerary: TripItinerary;
  feasibility: { feasible: boolean; issues: FeasibilityIssue[] };
  dayGroups: Array<{ date: string; segmentIds: string[] }>;
} {
  const normalized: TripSegment[] = input.segments
    .map((s, idx) => ({
      ...s,
      id: s.id ?? `seg_${idx + 1}_${createHash('sha256').update(`${s.title}:${s.startIso}`).digest('hex').slice(0, 6)}`,
    }))
    .sort((a, b) => Date.parse(a.startIso) - Date.parse(b.startIso));

  const tripId = `trip_${createHash('sha256').update(`${input.title}:${input.cityOrRegion}`).digest('hex').slice(0, 8)}`;
  const itinerary: TripItinerary = {
    tripId,
    title: input.title,
    cityOrRegion: input.cityOrRegion,
    segments: normalized,
    updatedAt: new Date().toISOString(),
  };

  const feasibility = verifyTripFeasibility(normalized);

  const dayMap = new Map<string, string[]>();
  for (const seg of normalized) {
    const day = seg.startIso.slice(0, 10);
    const list = dayMap.get(day) ?? [];
    list.push(seg.id);
    dayMap.set(day, list);
  }
  const dayGroups = Array.from(dayMap.entries()).map(([date, segmentIds]) => ({ date, segmentIds }));

  return { itinerary, feasibility, dayGroups };
}

export function verifyTripFeasibility(segments: TripSegment[]): {
  feasible: boolean;
  issues: FeasibilityIssue[];
} {
  const sorted = segments.slice().sort((a, b) => Date.parse(a.startIso) - Date.parse(b.startIso));
  const issues: FeasibilityIssue[] = [];

  for (const seg of sorted) {
    if (seg.kind === 'museum' && !seg.openOnMonday) {
      const d = new Date(seg.startIso);
      if (!Number.isNaN(d.getTime()) && d.getUTCDay() === 1) {
        issues.push({
          severity: 'error',
          code: 'MONDAY_MUSEUM_CLOSURE',
          segmentIds: [seg.id],
          message: `博物馆「${seg.title}」排在周一（${seg.startIso.slice(0, 10)}），国内及国际多数博物馆周一闭馆，请确认或调整日期。`,
        });
      }
    }
  }

  for (let i = 1; i < sorted.length; i += 1) {
    const prev = sorted[i - 1];
    const curr = sorted[i];
    if (prev.kind === 'hotel' || curr.kind === 'hotel') continue;

    const prevEnd = Date.parse(prev.endIso);
    const currStart = Date.parse(curr.startIso);
    if (Number.isNaN(prevEnd) || Number.isNaN(currStart)) continue;
    const gapMin = Math.round((currStart - prevEnd) / 60_000);

    if (gapMin < 0) {
      issues.push({
        severity: 'error',
        code: 'TIME_OVERLAP',
        segmentIds: [prev.id, curr.id],
        actualMinutes: gapMin,
        requiredMinutes: 0,
        message: `行程「${prev.title}」与「${curr.title}」时间重叠 ${Math.abs(gapMin)} 分钟。`,
      });
      continue;
    }

    if (curr.kind === 'flight_domestic' && gapMin < 90) {
      issues.push({
        severity: 'error',
        code: 'DOMESTIC_FLIGHT_BUFFER_TOO_SHORT',
        segmentIds: [prev.id, curr.id],
        actualMinutes: gapMin,
        requiredMinutes: 90,
        message: `国内航班「${curr.title}」前仅预留 ${gapMin} 分钟，低于 90 分钟值机安检安全线。`,
      });
    } else if (curr.kind === 'flight_international' && gapMin < 150) {
      issues.push({
        severity: 'error',
        code: 'INTL_FLIGHT_BUFFER_TOO_SHORT',
        segmentIds: [prev.id, curr.id],
        actualMinutes: gapMin,
        requiredMinutes: 150,
        message: `国际航班「${curr.title}」前仅预留 ${gapMin} 分钟，低于 150 分钟出境值机安全线。`,
      });
    } else if (curr.kind === 'hsr') {
      const sameHub = prev.hubName && curr.hubName && prev.hubName === curr.hubName;
      const required = sameHub ? 30 : 45;
      if (gapMin < required) {
        issues.push({
          severity: 'error',
          code: 'HSR_TRANSFER_BUFFER_TOO_SHORT',
          segmentIds: [prev.id, curr.id],
          actualMinutes: gapMin,
          requiredMinutes: required,
          message: `高铁「${curr.title}」前仅预留 ${gapMin} 分钟，低于 ${required} 分钟${sameHub ? '同站' : '跨站'}换乘缓冲。`,
        });
      }
    }
  }

  return {
    feasible: issues.every((i) => i.severity !== 'error'),
    issues,
  };
}

export function cacheTripItinerary(input: {
  cachePath: string;
  action: 'save' | 'load';
  itinerary?: TripItinerary;
}): { action: 'save' | 'load'; cachePath: string; itinerary: TripItinerary | null } {
  const abs = resolve(input.cachePath);
  if (input.action === 'save') {
    if (!input.itinerary) throw new Error('itinerary is required when action=save');
    atomicWrite(abs, JSON.stringify(input.itinerary, null, 2) + '\n');
    return { action: 'save', cachePath: abs, itinerary: input.itinerary };
  }
  if (!existsSync(abs)) {
    return { action: 'load', cachePath: abs, itinerary: null };
  }
  const loaded = JSON.parse(readFileSync(abs, 'utf8')) as TripItinerary;
  return { action: 'load', cachePath: abs, itinerary: loaded };
}

function toIcsUtc(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return iso.replace(/[-:]/g, '').slice(0, 15) + 'Z';
  }
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function exportTripIcs(input: {
  itinerary: TripItinerary;
  outputIcsPath?: string;
}): { eventCount: number; outputIcsPath: string | null; icsPreview: string } {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PerryLink//dsh-trip-kit//CN',
    'CALSCALE:GREGORIAN',
    `X-WR-CALNAME:${input.itinerary.title}`,
  ];

  for (const seg of input.itinerary.segments) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${seg.id}@dsh-trip-kit.local`,
      `DTSTART:${toIcsUtc(seg.startIso)}`,
      `DTEND:${toIcsUtc(seg.endIso)}`,
      `SUMMARY:[${seg.kind}] ${seg.title.replace(/[,;]/g, ' ')}`,
      `LOCATION:${seg.location.replace(/[,;]/g, ' ')}`,
      `DESCRIPTION:${(seg.notes ?? '').replace(/\n/g, ' ')}`,
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR', '');
  const content = lines.join('\r\n');

  let out: string | null = null;
  if (input.outputIcsPath) {
    out = resolve(input.outputIcsPath);
    atomicWrite(out, content);
  }

  return {
    eventCount: input.itinerary.segments.length,
    outputIcsPath: out,
    icsPreview: content.slice(0, 1800),
  };
}
