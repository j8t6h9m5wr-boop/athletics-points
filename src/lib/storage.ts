import type { Performance } from '../types';

export interface PerformanceRepository {
  getAll(): Performance[];
  save(perf: Performance): void;
  remove(id: string): void;
  replaceAll(perfs: Performance[]): void;
}

const STORAGE_KEY = 'athletics-points:performances';

export class LocalStorageRepository implements PerformanceRepository {
  private readonly key: string;

  constructor(key: string = STORAGE_KEY) {
    this.key = key;
  }

  getAll(): Performance[] {
    try {
      const raw = localStorage.getItem(this.key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Performance[]) : [];
    } catch {
      return [];
    }
  }

  save(perf: Performance): void {
    const all = this.getAll();
    const idx = all.findIndex((p) => p.id === perf.id);
    if (idx >= 0) all[idx] = perf;
    else all.push(perf);
    this.replaceAll(all);
  }

  remove(id: string): void {
    this.replaceAll(this.getAll().filter((p) => p.id !== id));
  }

  replaceAll(perfs: Performance[]): void {
    try {
      localStorage.setItem(this.key, JSON.stringify(perfs));
    } catch {
      return;
    }
  }
}

export const repository: PerformanceRepository = new LocalStorageRepository();
