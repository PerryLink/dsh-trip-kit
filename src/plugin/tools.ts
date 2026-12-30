import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  cacheTripItinerary,
  exportTripIcs,
  planMultimodalTrip,
  verifyTripFeasibility,
} from '../core/engine.js'

const MAX_OUTPUT_BYTES = 7800

function boundedJson(payload: unknown): string {
  const text = JSON.stringify(payload, null, 2)
  if (Buffer.byteLength(text, 'utf8') <= MAX_OUTPUT_BYTES) return text
  return `${text.slice(0, MAX_OUTPUT_BYTES - 80)}\n... [truncated to <=8KB]`
}

function text(value: string): { type: 'text'; text: string }[] {
  return [{ type: 'text', text: value }]
}

const SEGMENT_PROPERTIES = {
  kind: {
    type: 'string',
    enum: ['flight_domestic', 'flight_international', 'hsr', 'hotel', 'museum', 'activity', 'local_transit'],
    required: true,
  },
  title: { type: 'string', required: true },
  location: { type: 'string', required: true },
  hubName: { type: 'string' },
  startIso: { type: 'string', required: true },
  endIso: { type: 'string', required: true },
  openOnMonday: { type: 'boolean' },
  notes: { type: 'string' },
} as const

const ITINERARY_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    tripId: { type: 'string', required: true },
    title: { type: 'string', required: true },
    cityOrRegion: { type: 'string', required: true },
    segments: {
      type: 'array',
      required: true,
      items: {
        type: 'object',
        additionalProperties: false,
        properties: { id: { type: 'string', required: true }, ...SEGMENT_PROPERTIES },
      },
    },
    updatedAt: { type: 'string', required: true },
  },
} as const

export function createTripKitTools() {
  const planTool = defineTool({
    name: 'trip_plan_multimodal',
    description:
      'Organize multimodal trip segments into day groups and automatically run the physical feasibility validator.',
    parameters: {
      title: { type: 'string', required: true, description: 'Trip title' },
      cityOrRegion: { type: 'string', required: true },
      segments: {
        type: 'array',
        required: true,
        items: {
          type: 'object',
          additionalProperties: false,
          properties: { id: { type: 'string' }, ...SEGMENT_PROPERTIES },
        },
      },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return boundedJson(planMultimodalTrip(args))
    },
  })

  const verifyTool = defineTool({
    name: 'trip_verify_transfers',
    description:
      'Verify physical transfer buffers (90m domestic flight, 150m international flight, 30m/45m HSR), time overlaps, and Monday museum closures.',
    parameters: {
      segments: {
        type: 'array',
        required: true,
        items: {
          type: 'object',
          additionalProperties: false,
          properties: { id: { type: 'string', required: true }, ...SEGMENT_PROPERTIES },
        },
      },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return boundedJson(verifyTripFeasibility(args.segments))
    },
  })

  const cacheTool = defineTool({
    name: 'trip_cache_itinerary',
    description: 'Save or load an offline JSON trip itinerary cache for low-connectivity travel.',
    parameters: {
      cachePath: { type: 'string', required: true, description: 'Local itinerary cache path' },
      action: { type: 'string', enum: ['save', 'load'], required: true },
      itinerary: ITINERARY_SCHEMA,
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: (args) => args.action === 'load',
    async execute(args) {
      return boundedJson(cacheTripItinerary(args))
    },
  })

  const exportIcsTool = defineTool({
    name: 'trip_export_ics',
    description: 'Export a validated trip itinerary into a standard RFC 5545 .ics calendar file.',
    parameters: {
      itinerary: { ...ITINERARY_SCHEMA, required: true },
      outputIcsPath: { type: 'string' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: (args) => !args.outputIcsPath,
    async execute(args) {
      return boundedJson(exportTripIcs(args))
    },
  })

  return [planTool, verifyTool, cacheTool, exportIcsTool]
}
