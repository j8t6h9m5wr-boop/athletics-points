import type { EventId, Gender } from '../types';

export type EventInput = 'time' | 'height' | 'distance';
export type EventGroup = 'sprints' | 'middle' | 'hurdles' | 'jumps' | 'throws';

export interface EventMeta {
  id: EventId;
  label: string;
  group: EventGroup;
  input: EventInput;
  genders: Gender[];
  placeholder: string;
}

export const GROUP_ORDER: EventGroup[] = ['sprints', 'middle', 'hurdles', 'jumps', 'throws'];

export const GROUP_LABELS: Record<EventGroup, string> = {
  sprints: 'Sprints',
  middle: 'Middle distance',
  hurdles: 'Hurdles',
  jumps: 'Jumps',
  throws: 'Throws',
};

const BOTH: Gender[] = ['m', 'f'];

export const EVENTS: EventMeta[] = [
  { id: '100m', label: '100m', group: 'sprints', input: 'time', genders: BOTH, placeholder: 'e.g. 11.25' },
  { id: '200m', label: '200m', group: 'sprints', input: 'time', genders: BOTH, placeholder: 'e.g. 22.80' },
  { id: '400m', label: '400m', group: 'sprints', input: 'time', genders: BOTH, placeholder: 'e.g. 50.20' },
  { id: '800m', label: '800m', group: 'middle', input: 'time', genders: BOTH, placeholder: 'e.g. 1:58.40' },
  { id: '1500m', label: '1500m', group: 'middle', input: 'time', genders: BOTH, placeholder: 'e.g. 4:05.00' },
  { id: '110mH', label: '110m hurdles', group: 'hurdles', input: 'time', genders: ['m'], placeholder: 'e.g. 14.50' },
  { id: '100mH', label: '100m hurdles', group: 'hurdles', input: 'time', genders: ['f'], placeholder: 'e.g. 13.80' },
  { id: '400mH', label: '400m hurdles', group: 'hurdles', input: 'time', genders: BOTH, placeholder: 'e.g. 55.00' },
  { id: 'LJ', label: 'Long jump', group: 'jumps', input: 'distance', genders: BOTH, placeholder: 'e.g. 6.85' },
  { id: 'TJ', label: 'Triple jump', group: 'jumps', input: 'distance', genders: BOTH, placeholder: 'e.g. 14.20' },
  { id: 'HJ', label: 'High jump', group: 'jumps', input: 'height', genders: BOTH, placeholder: 'e.g. 1.95' },
  { id: 'PV', label: 'Pole vault', group: 'jumps', input: 'height', genders: BOTH, placeholder: 'e.g. 4.60' },
  { id: 'SP', label: 'Shot put', group: 'throws', input: 'distance', genders: BOTH, placeholder: 'e.g. 12.50' },
  { id: 'DT', label: 'Discus', group: 'throws', input: 'distance', genders: BOTH, placeholder: 'e.g. 42.00' },
  { id: 'HT', label: 'Hammer', group: 'throws', input: 'distance', genders: BOTH, placeholder: 'e.g. 55.00' },
  { id: 'JT', label: 'Javelin', group: 'throws', input: 'distance', genders: BOTH, placeholder: 'e.g. 60.00' },
];

export const EVENT_MAP: Record<string, EventMeta> = Object.fromEntries(
  EVENTS.map((e) => [e.id, e]),
);

export function eventsForGender(gender: Gender): EventMeta[] {
  return EVENTS.filter((e) => e.genders.includes(gender));
}

export function eventLabel(id: EventId): string {
  return EVENT_MAP[id]?.label ?? id;
}
