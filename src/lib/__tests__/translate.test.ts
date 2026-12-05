import { describe, expect, it } from 'vitest';
import { EVENTS } from '../../data/events';
import { calcPoints } from '../scoring';
import { translatePoints } from '../translate';

describe('translatePoints', () => {
  it('inverts the scoring formula exactly before rounding', () => {
    const t = translatePoints('m', '100m', 800);
    expect(t).not.toBeNull();
    expect(t!.performance).toBeCloseTo(11.3, 2);
    expect(t!.display).toBe('11.30');
  });

  it('round-trips points through every other event for both genders', () => {
    for (const gender of ['m', 'f'] as const) {
      const events = EVENTS.filter((e) => e.genders.includes(gender)).map((e) => e.id);
      for (const points of [400, 600, 800, 1000, 1200]) {
        for (const target of events) {
          const t = translatePoints(gender, target, points);
          expect(t, `${gender} ${target} ${points}`).not.toBeNull();
          expect(t!.points, `${gender} ${target} ${points}`).toBeGreaterThan(0);
          expect(Math.abs(t!.points - points), `${gender} ${target} ${points}`).toBeLessThanOrEqual(8);
        }
      }
    }
  });

  it('agrees with calcPoints at the same mark', () => {
    const t = translatePoints('f', 'HJ', 700);
    expect(t).not.toBeNull();
    expect(t!.points).toBe(calcPoints('f', 'HJ', t!.performance));
  });

  it('formats times and distances per event units', () => {
    const time = translatePoints('m', '400m', 700);
    expect(time).not.toBeNull();
    expect(time!.display).toMatch(/^\d{2}\.\d{2}$/);

    const distance = translatePoints('m', 'DT', 700);
    expect(distance).not.toBeNull();
    expect(distance!.display).toMatch(/^\d+\.\d{2}$/);
  });

  it('returns null for invalid input', () => {
    expect(translatePoints('m', 'LJ', 0)).toBeNull();
    expect(translatePoints('m', 'LJ', -10)).toBeNull();
    expect(translatePoints('m', 'LJ', NaN)).toBeNull();
  });
});
