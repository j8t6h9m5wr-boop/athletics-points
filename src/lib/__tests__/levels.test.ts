import { describe, expect, it } from 'vitest';
import { levelForPoints, nextLevel, pointsToNextLevel, progressToNext } from '../levels';

describe('levelForPoints', () => {
  it('classifies the documented bands', () => {
    expect(levelForPoints(0).label).toBe('Beginner');
    expect(levelForPoints(399).label).toBe('Beginner');
    expect(levelForPoints(400).label).toBe('Club');
    expect(levelForPoints(599).label).toBe('Club');
    expect(levelForPoints(600).label).toBe('Regional');
    expect(levelForPoints(799).label).toBe('Regional');
    expect(levelForPoints(800).label).toBe('National');
    expect(levelForPoints(999).label).toBe('National');
    expect(levelForPoints(1000).label).toBe('International');
    expect(levelForPoints(1199).label).toBe('International');
    expect(levelForPoints(1200).label).toBe('Elite');
    expect(levelForPoints(1500).label).toBe('Elite');
  });
});

describe('nextLevel', () => {
  it('returns the following band', () => {
    expect(nextLevel(500)?.label).toBe('Regional');
    expect(nextLevel(1199)?.label).toBe('Elite');
    expect(nextLevel(1200)).toBeNull();
  });
});

describe('progressToNext', () => {
  it('is 0 at a band start and 1 at the top', () => {
    expect(progressToNext(400)).toBe(0);
    expect(progressToNext(1200)).toBe(1);
  });

  it('is halfway halfway through the band', () => {
    expect(progressToNext(500)).toBeCloseTo(0.5, 5);
    expect(progressToNext(700)).toBeCloseTo(0.5, 5);
  });

  it('reports the remaining points', () => {
    expect(pointsToNextLevel(500)).toBe(100);
    expect(pointsToNextLevel(1150)).toBe(50);
    expect(pointsToNextLevel(1200)).toBeNull();
  });
});
