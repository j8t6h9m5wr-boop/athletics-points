import { describe, expect, it } from 'vitest';
import type { Performance } from '../../types';
import { beatsExistingPb, pbKey, personalBests } from '../performances';

function perf(partial: Partial<Performance>): Performance {
  return {
    id: partial.id ?? Math.random().toString(36).slice(2),
    gender: 'm',
    eventId: '100m',
    performance: 11,
    wind: null,
    competition: '',
    date: '2025-01-01',
    points: 800,
    createdAt: 1,
    ...partial,
  };
}

describe('pbKey', () => {
  it('separates gender and event', () => {
    expect(pbKey('m', '100m')).toBe('m:100m');
    expect(pbKey('f', '100m')).toBe('f:100m');
  });
});

describe('personalBests', () => {
  it('keeps the highest-points performance per gender and event', () => {
    const bests = personalBests([
      perf({ id: 'a', points: 800 }),
      perf({ id: 'b', points: 950 }),
      perf({ id: 'c', gender: 'f', points: 700 }),
      perf({ id: 'd', gender: 'f', points: 600 }),
      perf({ id: 'e', eventId: 'LJ', points: 1100 }),
    ]);
    expect(bests.size).toBe(3);
    expect(bests.get('m:100m')!.id).toBe('b');
    expect(bests.get('f:100m')!.id).toBe('c');
    expect(bests.get('m:LJ')!.id).toBe('e');
  });

  it('breaks points ties by earlier date', () => {
    const bests = personalBests([
      perf({ id: 'late', date: '2025-06-01', points: 800 }),
      perf({ id: 'early', date: '2025-01-01', points: 800 }),
    ]);
    expect(bests.get('m:100m')!.id).toBe('early');
  });
});

describe('beatsExistingPb', () => {
  it('is true when the candidate beats every same-event performance', () => {
    const existing = [perf({ points: 800 }), perf({ points: 780, eventId: 'LJ' })];
    expect(beatsExistingPb({ gender: 'm', eventId: '100m', points: 801 }, existing)).toBe(true);
  });

  it('is false when equalled or beaten', () => {
    const existing = [perf({ points: 800 })];
    expect(beatsExistingPb({ gender: 'm', eventId: '100m', points: 800 }, existing)).toBe(false);
    expect(beatsExistingPb({ gender: 'm', eventId: '100m', points: 799 }, existing)).toBe(false);
  });

  it('ignores other events and genders', () => {
    const existing = [perf({ points: 1400, eventId: 'LJ' }), perf({ gender: 'f', points: 1400 })];
    expect(beatsExistingPb({ gender: 'm', eventId: '100m', points: 500 }, existing)).toBe(true);
  });
});
