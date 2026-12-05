import { SCORING_CONSTANTS } from '../data/scoringConstants';
import { EVENT_MAP } from '../data/events';
import type { EventId, Gender } from '../types';
import { formatPerformance } from './format';
import { calcPoints } from './scoring';

export interface Translation {
  performance: number;
  display: string;
  points: number;
}

export function translatePoints(
  gender: Gender,
  targetEventId: EventId,
  points: number,
): Translation | null {
  const c = SCORING_CONSTANTS[gender][targetEventId];
  if (!c || !Number.isFinite(points) || points <= 0) return null;

  const x = Math.pow(points / c.a, 1 / c.c);
  let perf: number;
  if (c.kind === 'track') {
    perf = c.b - x;
  } else if (c.kind === 'jump') {
    perf = (c.b + x) / 100;
  } else {
    perf = c.b + x;
  }
  if (!Number.isFinite(perf) || perf <= 0) return null;

  const rounded = Math.round(perf * 100) / 100;
  const meta = EVENT_MAP[targetEventId];
  return {
    performance: rounded,
    display: meta ? formatPerformance(targetEventId, rounded) : String(rounded),
    points: calcPoints(gender, targetEventId, rounded) ?? 0,
  };
}
