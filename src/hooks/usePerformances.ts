import { useCallback, useEffect, useMemo, useState } from 'react';
import { calcPoints } from '../lib/scoring';
import { repository } from '../lib/storage';
import type { Performance, PerformanceInput } from '../types';

function withPoints(p: Performance): Performance {
  return { ...p, points: calcPoints(p.gender, p.eventId, p.performance) ?? 0 };
}

export function usePerformances() {
  const [performances, setPerformances] = useState<Performance[]>(() =>
    repository.getAll().map(withPoints),
  );

  useEffect(() => {
    repository.replaceAll(performances);
  }, [performances]);

  const sorted = useMemo(
    () =>
      [...performances].sort(
        (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt,
      ),
    [performances],
  );

  const add = useCallback((input: PerformanceInput): Performance => {
    const perf: Performance = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      ...input,
      points: calcPoints(input.gender, input.eventId, input.performance) ?? 0,
    };
    setPerformances((prev) => [...prev, perf]);
    return perf;
  }, []);

  const update = useCallback((id: string, input: PerformanceInput) => {
    setPerformances((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              ...input,
              points: calcPoints(input.gender, input.eventId, input.performance) ?? 0,
            }
          : p,
      ),
    );
  }, []);

  const remove = useCallback((id: string) => {
    setPerformances((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return { performances: sorted, add, update, remove };
}
