export type Gender = 'm' | 'f';
export type EventKind = 'track' | 'jump' | 'throw';
export type EventId = string;

export interface Performance {
  id: string;
  gender: Gender;
  eventId: EventId;
  performance: number;
  wind: number | null;
  competition: string;
  date: string;
  points: number;
  createdAt: number;
}

export interface PerformanceInput {
  gender: Gender;
  eventId: EventId;
  performance: number;
  wind: number | null;
  competition: string;
  date: string;
}
