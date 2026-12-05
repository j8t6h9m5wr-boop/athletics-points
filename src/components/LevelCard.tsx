import { levelForPoints, nextLevel, pointsToNextLevel, progressToNext } from '../lib/levels';

interface Props {
  points: number | null;
}

export default function LevelCard({ points }: Props) {
  if (points === null) {
    return (
      <section className="rounded-2xl bg-zinc-900 p-5 ring-1 ring-zinc-800">
        <p className="text-sm text-zinc-400">Athlete level</p>
        <p className="mt-2 text-zinc-500">Log a performance to see your level.</p>
      </section>
    );
  }

  const level = levelForPoints(points);
  const next = nextLevel(points);
  const toNext = pointsToNextLevel(points);
  const progress = progressToNext(points);

  return (
    <section className="rounded-2xl bg-zinc-900 p-5 ring-1 ring-zinc-800">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Athlete level · best event
          </p>
          <div className="mt-2 flex items-center gap-3">
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${level.badge}`}>
              {level.label}
            </span>
            <span className="text-3xl font-bold tabular-nums text-lime-300">
              {points}
              <span className="ml-1 text-sm font-normal text-zinc-500">pts</span>
            </span>
          </div>
        </div>
        <p className="text-sm text-zinc-500">{level.description}</p>
      </div>

      <div className="mt-4">
        <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
          <div
            className={`h-full rounded-full ${level.bar}`}
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          {next && toNext !== null
            ? `${toNext} pts to ${next.label} (${next.min} pts)`
            : 'Top level reached'}
        </p>
      </div>
    </section>
  );
}
