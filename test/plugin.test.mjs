import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  cacheTripItinerary,
  exportTripIcs,
  planMultimodalTrip,
} from '../dist/core/engine.js';
import { apply, inject, name } from '../dist/plugin/index.js';

test('trip-kit catches 90m domestic flight buffer violation & Monday museum closure, caches offline & exports ICS', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-trip-kit-'));
  try {
    // 2027-01-04 is Monday
    const planned = planMultimodalTrip({
      title: '北京冬季出差',
      cityOrRegion: '北京',
      segments: [
        {
          kind: 'museum',
          title: '国家博物馆',
          location: '天安门广场东侧',
          startIso: '2027-01-04T09:00:00Z',
          endIso: '2027-01-04T12:00:00Z',
        },
        {
          kind: 'flight_domestic',
          title: 'CA1501 北京-上海',
          location: '首都国际机场 T3',
          startIso: '2027-01-04T13:00:00Z',
          endIso: '2027-01-04T15:10:00Z',
        },
      ],
    });
    assert.equal(planned.feasibility.feasible, false);
    const codes = planned.feasibility.issues.map((i) => i.code);
    assert.ok(codes.includes('MONDAY_MUSEUM_CLOSURE'));
    assert.ok(codes.includes('DOMESTIC_FLIGHT_BUFFER_TOO_SHORT'));

    const cachePath = join(dir, 'trip.json');
    cacheTripItinerary({ cachePath, action: 'save', itinerary: planned.itinerary });
    const loaded = cacheTripItinerary({ cachePath, action: 'load' });
    assert.equal(loaded.itinerary?.tripId, planned.itinerary.tripId);

    const icsPath = join(dir, 'trip.ics');
    const exp = exportTripIcs({ itinerary: planned.itinerary, outputIcsPath: icsPath });
    assert.equal(exp.eventCount, 2);
    assert.ok(readFileSync(icsPath, 'utf8').includes('BEGIN:VCALENDAR'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('plugin entry registers 4 tools', () => {
  assert.equal(name, 'dsh-trip-kit');
  assert.deepEqual(inject, ['tools']);
  const registered = [];
  let cleanup;
  apply({
    fiber: { uid: 11, signal: { aborted: false } },
    tools: {
      register(t) {
        registered.push(t.name);
        return () => {};
      },
    },
    effect(fn) {
      cleanup = fn();
    },
  });
  assert.equal(registered.length, 4);
  cleanup();
});
