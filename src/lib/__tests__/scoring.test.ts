import { describe, expect, it } from 'vitest';
import { EVENT_MAP } from '../../data/events';
import { REFERENCE_MARKS } from '../../data/referencePerformances';
import { parsePerformanceInput } from '../format';
import { calcPoints, pointsFromInput } from '../scoring';

const TOLERANCE: Record<string, number> = { track: 1, throw: 2, jump: 4 };

function kindFor(eventId: string): string {
  const group = EVENT_MAP[eventId].group;
  if (group === 'jumps') return 'jump';
  if (group === 'throws') return 'throw';
  return 'track';
}

describe('calcPoints', () => {
  it('scores official World Athletics 2022 reference marks within tolerance', () => {
    for (const ref of REFERENCE_MARKS) {
      const perf = parsePerformanceInput(ref.eventId, ref.raw);
      expect(perf, `${ref.gender} ${ref.eventId} ${ref.raw}`).not.toBeNull();
      const pts = calcPoints(ref.gender, ref.eventId, perf!);
      expect(pts, `${ref.gender} ${ref.eventId} ${ref.raw}`).not.toBeNull();
      expect(Math.abs(pts! - ref.points), `${ref.gender} ${ref.eventId} ${ref.raw}`).toBeLessThanOrEqual(
        TOLERANCE[kindFor(ref.eventId)],
      );
    }
  });

  it('reproduces the men 100m table exactly', () => {
    expect(calcPoints('m', '100m', 10.02)).toBe(1199);
    expect(calcPoints('m', '100m', 11.3)).toBe(800);
    expect(calcPoints('m', '100m', 12.97)).toBe(400);
  });

  it('reproduces the women 800m table exactly', () => {
    expect(calcPoints('f', '800m', 117.93)).toBe(1200);
  });

  it('rounds points down to the nearest integer', () => {
    expect(calcPoints('m', '100m', 11)).toBe(Math.floor(24.63 * 36));
    expect(calcPoints('m', '100m', 11)).toBe(886);
  });

  it('scores jumps using the mark in centimetres', () => {
    const pts = calcPoints('m', 'LJ', 8.0);
    expect(pts).not.toBeNull();
    expect(pts!).toBeGreaterThan(1000);
  });

  it('returns null outside the scorable range', () => {
    expect(calcPoints('m', '100m', 17)).toBeNull();
    expect(calcPoints('m', '100m', 20)).toBeNull();
    expect(calcPoints('m', '100m', 0)).toBeNull();
    expect(calcPoints('m', '100m', -5)).toBeNull();
    expect(calcPoints('m', 'SP', 0.5)).toBeNull();
  });

  it('uses different tables per gender', () => {
    expect(calcPoints('m', '100m', 11.3)).not.toBe(calcPoints('f', '100m', 11.3));
  });

  it('parses and scores formatted input', () => {
    expect(pointsFromInput('m', '800m', '1:44.15')).toBe(calcPoints('m', '800m', 104.15));
    expect(pointsFromInput('f', 'LJ', '6,85')).toBe(calcPoints('f', 'LJ', 6.85));
  });
});
