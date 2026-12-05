import { describe, expect, it } from 'vitest';
import {
  formatPerformance,
  formatTime,
  parseMarkInput,
  parsePerformanceInput,
  parseTimeInput,
} from '../format';

describe('parseTimeInput', () => {
  it('parses sprint times', () => {
    expect(parseTimeInput('11.25')).toBe(11.25);
    expect(parseTimeInput('9.58')).toBe(9.58);
  });

  it('parses middle-distance times', () => {
    expect(parseTimeInput('1:58.40')).toBe(118.4);
    expect(parseTimeInput('4:05.00')).toBe(245);
    expect(parseTimeInput('104.91')).toBe(104.91);
  });

  it('accepts comma decimals', () => {
    expect(parseTimeInput('11,25')).toBe(11.25);
  });

  it('rejects invalid input', () => {
    expect(parseTimeInput('')).toBeNull();
    expect(parseTimeInput('abc')).toBeNull();
    expect(parseTimeInput('0')).toBeNull();
    expect(parseTimeInput('-5')).toBeNull();
    expect(parseTimeInput('1:2:3:4')).toBeNull();
    expect(parseTimeInput('1:xx')).toBeNull();
  });
});

describe('parseMarkInput', () => {
  it('parses metres and commas', () => {
    expect(parseMarkInput('8.29')).toBe(8.29);
    expect(parseMarkInput('8,29')).toBe(8.29);
    expect(parseMarkInput('78.50')).toBe(78.5);
  });

  it('rejects invalid input', () => {
    expect(parseMarkInput('')).toBeNull();
    expect(parseMarkInput('0')).toBeNull();
    expect(parseMarkInput('m')).toBeNull();
  });
});

describe('parsePerformanceInput', () => {
  it('uses time parsing for track events', () => {
    expect(parsePerformanceInput('800m', '1:44.15')).toBe(104.15);
  });

  it('uses mark parsing for field events', () => {
    expect(parsePerformanceInput('LJ', '6.85')).toBe(6.85);
  });

  it('returns null for unknown events', () => {
    expect(parsePerformanceInput('marathon', '3:00:00')).toBeNull();
  });
});

describe('formatTime', () => {
  it('formats sub-minute times as seconds', () => {
    expect(formatTime(10.02)).toBe('10.02');
    expect(formatTime(9.58)).toBe('9.58');
  });

  it('formats minute times as m:ss.xx', () => {
    expect(formatTime(104.91)).toBe('1:44.91');
    expect(formatTime(245)).toBe('4:05.00');
    expect(formatTime(118.4)).toBe('1:58.40');
  });
});

describe('formatPerformance', () => {
  it('formats per event type', () => {
    expect(formatPerformance('100m', 10.02)).toBe('10.02');
    expect(formatPerformance('1500m', 224.5)).toBe('3:44.50');
    expect(formatPerformance('LJ', 6.851)).toBe('6.85');
    expect(formatPerformance('HJ', 1.9)).toBe('1.90');
  });
});
