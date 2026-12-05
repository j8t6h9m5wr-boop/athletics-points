import { LEVELS, type LevelBand } from '../data/levels';

export function levelForPoints(points: number): LevelBand {
  let current = LEVELS[0];
  for (const band of LEVELS) {
    if (points >= band.min) current = band;
  }
  return current;
}

export function nextLevel(points: number): LevelBand | null {
  return LEVELS.find((band) => band.min > points) ?? null;
}

export function progressToNext(points: number): number {
  const next = nextLevel(points);
  if (!next) return 1;
  const current = levelForPoints(points);
  if (next.min <= current.min) return 0;
  return Math.min(1, Math.max(0, (points - current.min) / (next.min - current.min)));
}

export function pointsToNextLevel(points: number): number | null {
  const next = nextLevel(points);
  return next ? next.min - points : null;
}
