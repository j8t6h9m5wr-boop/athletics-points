import { SCORING_CONSTANTS } from '../data/scoringConstants';
import { EVENT_MAP } from '../data/events';
import type { EventId, Gender } from '../types';
import { parsePerformanceInput } from './format';

export function calcPoints(
  gender: Gender,
  eventId: EventId,
  performance: number,
): number | null {
  const c = SCORING_CONSTANTS[gender][eventId];
  if (!c || !Number.isFinite(performance) || performance <= 0) return null;

  let base: number;
  if (c.kind === 'track') {
    base = c.b - performance;
  } else if (c.kind === 'jump') {
    base = performance * 100 - c.b;
  } else {
    base = performance - c.b;
  }
  if (base <= 0) return null;

  return Math.floor(c.a * Math.pow(base, c.c));
}

export function pointsFromInput(
  gender: Gender,
  eventId: EventId,
  text: string,
): number | null {
  const performance = parsePerformanceInput(eventId, text);
  if (performance === null) return null;
  return calcPoints(gender, eventId, performance);
}

export function unitFor(eventId: EventId): string {
  return EVENT_MAP[eventId]?.input === 'time' ? '' : 'm';
}
