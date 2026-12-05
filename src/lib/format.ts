import { EVENT_MAP } from '../data/events';
import type { EventId } from '../types';

export function parseTimeInput(text: string): number | null {
  const t = text.trim().replace(',', '.');
  if (!t) return null;
  if (t.includes(':')) {
    const parts = t.split(':');
    if (parts.length > 3) return null;
    let seconds = 0;
    for (const part of parts) {
      if (!/^\d+(\.\d+)?$/.test(part)) return null;
      const v = Number(part);
      if (!Number.isFinite(v) || v < 0) return null;
      seconds = seconds * 60 + v;
    }
    return seconds > 0 ? seconds : null;
  }
  if (!/^\d*\.?\d+$/.test(t)) return null;
  const v = Number(t);
  return Number.isFinite(v) && v > 0 ? v : null;
}

export function parseMarkInput(text: string): number | null {
  const t = text.trim().replace(',', '.');
  if (!t || !/^\d*\.?\d+$/.test(t)) return null;
  const v = Number(t);
  return Number.isFinite(v) && v > 0 ? v : null;
}

export function parsePerformanceInput(eventId: EventId, text: string): number | null {
  const meta = EVENT_MAP[eventId];
  if (!meta) return null;
  return meta.input === 'time' ? parseTimeInput(text) : parseMarkInput(text);
}

export function formatTime(seconds: number): string {
  if (seconds < 60) return round2(seconds);
  const mins = Math.floor(seconds / 60);
  const rest = seconds - mins * 60;
  return `${mins}:${rest.toFixed(2).padStart(5, '0')}`;
}

export function round2(v: number): string {
  return (Math.round(v * 100) / 100).toFixed(2);
}

export function formatPerformance(eventId: EventId, value: number): string {
  const meta = EVENT_MAP[eventId];
  if (!meta) return String(value);
  return meta.input === 'time' ? formatTime(value) : round2(value);
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatWind(wind: number | null): string {
  if (wind === null || !Number.isFinite(wind)) return '';
  return `${wind > 0 ? '+' : ''}${wind.toFixed(1)} m/s`;
}
