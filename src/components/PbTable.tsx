import { useMemo } from 'react';
import { eventLabel } from '../data/events';
import { formatDate, formatPerformance } from '../lib/format';
import { levelForPoints } from '../lib/levels';
import { personalBests } from '../lib/performances';
import type { Performance } from '../types';

export default function PbTable({ performances }: { performances: Performance[] }) {
  const pbs = useMemo(() => {
    const best = personalBests(performances);
    return [...best.values()].sort((a, b) => b.points - a.points);
  }, [performances]);

  if (!pbs.length) {
    return (
      <section className="rounded-2xl bg-zinc-900 p-5 ring-1 ring-zinc-800">
        <h2 className="font-semibold">Personal bests</h2>
        <p className="mt-2 text-sm text-zinc-500">
          Your best mark per event shows up here once you log performances.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl bg-zinc-900 p-5 ring-1 ring-zinc-800">
      <h2 className="font-semibold">Personal bests</h2>
      <ul className="mt-3 divide-y divide-zinc-800">
        {pbs.map((pb) => {
          const level = levelForPoints(pb.points);
          const count = performances.filter(
            (p) => p.gender === pb.gender && p.eventId === pb.eventId,
          ).length;
          return (
            <li key={`${pb.gender}:${pb.eventId}`} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{eventLabel(pb.eventId)}</span>
                  <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-400">
                    {pb.gender === 'm' ? 'M' : 'W'}
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${level.badge}`}>
                    {level.label}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-zinc-500">
                  {formatDate(pb.date)} · {count} logged
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold tabular-nums">
                  {formatPerformance(pb.eventId, pb.performance)}
                </p>
                <p className="text-sm font-bold tabular-nums text-lime-300">{pb.points} pts</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
