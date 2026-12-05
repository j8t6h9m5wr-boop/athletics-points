import { eventLabel } from '../data/events';
import { formatDate, formatPerformance, formatWind } from '../lib/format';
import type { Performance } from '../types';

interface Props {
  performances: Performance[];
  newPbId: string | null;
  onEdit: (perf: Performance) => void;
  onDelete: (id: string) => void;
}

export default function PerformanceList({ performances, newPbId, onEdit, onDelete }: Props) {
  if (!performances.length) {
    return (
      <section className="rounded-2xl bg-zinc-900 p-5 ring-1 ring-zinc-800">
        <h2 className="font-semibold">Your performances</h2>
        <p className="mt-2 text-sm text-zinc-500">
          Nothing logged yet. Add your first performance to start scoring points.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl bg-zinc-900 p-5 ring-1 ring-zinc-800">
      <h2 className="font-semibold">Your performances</h2>
      <ul className="mt-3 divide-y divide-zinc-800">
        {performances.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{eventLabel(p.eventId)}</span>
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-400">
                  {p.gender === 'm' ? 'M' : 'W'}
                </span>
                {p.id === newPbId && (
                  <span className="animate-pulse rounded-full bg-lime-400/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-lime-300 ring-1 ring-inset ring-lime-400/40">
                    New PB!
                  </span>
                )}
              </div>
              <p className="mt-0.5 truncate text-xs text-zinc-500">
                {formatDate(p.date)}
                {p.competition && ` · ${p.competition}`}
                {p.wind !== null && ` · ${formatWind(p.wind)} wind`}
              </p>
            </div>
            <div className="text-right">
              <p className="font-semibold tabular-nums">
                {formatPerformance(p.eventId, p.performance)}
              </p>
              <p className="text-sm font-bold tabular-nums text-lime-300">{p.points} pts</p>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => onEdit(p)}
                aria-label={`Edit ${eventLabel(p.eventId)} performance`}
                className="rounded-lg px-2 py-1 text-xs text-zinc-400 ring-1 ring-inset ring-zinc-700 hover:text-zinc-100 hover:ring-zinc-500"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Delete this performance?')) onDelete(p.id);
                }}
                aria-label={`Delete ${eventLabel(p.eventId)} performance`}
                className="rounded-lg px-2 py-1 text-xs text-red-400 ring-1 ring-inset ring-zinc-700 hover:text-red-300 hover:ring-red-400/40"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
