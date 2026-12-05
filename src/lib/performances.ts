import type { Gender, EventId, Performance } from '../types';

export function pbKey(gender: Gender, eventId: EventId): string {
  return `${gender}:${eventId}`;
}

export function personalBests(perfs: Performance[]): Map<string, Performance> {
  const best = new Map<string, Performance>();
  for (const p of perfs) {
    const key = pbKey(p.gender, p.eventId);
    const cur = best.get(key);
    if (!cur || p.points > cur.points || (p.points === cur.points && p.date < cur.date)) {
      best.set(key, p);
    }
  }
  return best;
}

export function beatsExistingPb(
  candidate: { gender: Gender; eventId: EventId; points: number },
  existing: Performance[],
): boolean {
  return existing.every(
    (p) =>
      !(p.gender === candidate.gender && p.eventId === candidate.eventId && p.points >= candidate.points),
  );
}
