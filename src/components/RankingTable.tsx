import { useMemo, useState } from 'react';
import { EVENT_MAP, GROUP_LABELS, GROUP_ORDER, eventLabel, type EventGroup } from '../data/events';
import { formatDate, formatPerformance } from '../lib/format';
import type { Performance } from '../types';

interface Filters {
  gender: 'all' | 'm' | 'f';
  group: 'all' | EventGroup;
  from: string;
  to: string;
}

const controlClass =
  'rounded-lg border-0 bg-zinc-800 px-2.5 py-1.5 text-sm text-zinc-100 ring-1 ring-inset ring-zinc-700 focus:outline-none focus:ring-2 focus:ring-lime-400';

export default function RankingTable({ performances }: { performances: Performance[] }) {
  const [filters, setFilters] = useState<Filters>({ gender: 'all', group: 'all', from: '', to: '' });

  const ranked = useMemo(() => {
    return performances
      .filter((p) => filters.gender === 'all' || p.gender === filters.gender)
      .filter((p) => filters.group === 'all' || EVENT_MAP[p.eventId]?.group === filters.group)
      .filter((p) => !filters.from || p.date >= filters.from)
      .filter((p) => !filters.to || p.date <= filters.to)
      .sort((a, b) => b.points - a.points);
  }, [performances, filters]);

  const best = ranked.length ? ranked[0].points : 0;

  return (
    <section className="rounded-2xl bg-zinc-900 p-5 ring-1 ring-zinc-800">
      <h2 className="font-semibold">Event ranking</h2>

      <div className="mt-3 flex flex-wrap gap-2">
        <select
          aria-label="Filter by gender"
          className={controlClass}
          value={filters.gender}
          onChange={(e) => setFilters({ ...filters, gender: e.target.value as Filters['gender'] })}
        >
          <option value="all">All</option>
          <option value="m">Men</option>
          <option value="f">Women</option>
        </select>
        <select
          aria-label="Filter by category"
          className={controlClass}
          value={filters.group}
          onChange={(e) => setFilters({ ...filters, group: e.target.value as Filters['group'] })}
        >
          <option value="all">All categories</option>
          {GROUP_ORDER.map((g) => (
            <option key={g} value={g}>
              {GROUP_LABELS[g]}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1 text-xs text-zinc-500">
          From
          <input
            type="date"
            aria-label="From date"
            className={controlClass}
            value={filters.from}
            onChange={(e) => setFilters({ ...filters, from: e.target.value })}
          />
        </label>
        <label className="flex items-center gap-1 text-xs text-zinc-500">
          To
          <input
            type="date"
            aria-label="To date"
            className={controlClass}
            value={filters.to}
            onChange={(e) => setFilters({ ...filters, to: e.target.value })}
          />
        </label>
      </div>

      {ranked.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">No performances match these filters.</p>
      ) : (
        <ol className="mt-4 space-y-2">
          {ranked.map((p, i) => (
            <li key={p.id} className="rounded-xl bg-zinc-800/50 p-3">
              <div className="flex items-center gap-3">
                <span className="w-6 shrink-0 text-right text-sm font-bold tabular-nums text-zinc-500">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-medium">{eventLabel(p.eventId)}</span>
                    <span className="text-xs text-zinc-500">
                      {p.gender === 'm' ? 'M' : 'W'} · {formatDate(p.date)}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-700/50">
                    <div
                      className="h-full rounded-full bg-lime-400/70"
                      style={{ width: `${best > 0 ? Math.max(2, (p.points / best) * 100) : 100}%` }}
                    />
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold tabular-nums">
                    {formatPerformance(p.eventId, p.performance)}
                  </p>
                  <p className="text-sm font-bold tabular-nums text-lime-300">{p.points} pts</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
