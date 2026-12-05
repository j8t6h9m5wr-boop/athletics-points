import { useMemo, useState } from 'react';
import { EVENT_MAP, eventLabel, eventsForGender } from '../data/events';
import { formatPerformance } from '../lib/format';
import { translatePoints } from '../lib/translate';
import type { Gender, Performance } from '../types';

interface Props {
  performances: Performance[];
}

const controlClass =
  'w-full rounded-lg border-0 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 ring-1 ring-inset ring-zinc-700 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-lime-400';
const labelClass = 'mb-1 block text-xs font-medium uppercase tracking-wider text-zinc-500';

export default function TranslatePanel({ performances }: Props) {
  const [gender, setGender] = useState<Gender>('m');
  const [sourceEvent, setSourceEvent] = useState('100m');
  const [targetEvent, setTargetEvent] = useState('LJ');
  const [pointsText, setPointsText] = useState('');
  const [sourcePerfId, setSourcePerfId] = useState('');

  const genderEvents = useMemo(() => eventsForGender(gender), [gender]);
  const points = Number(pointsText.replace(',', '.'));
  const pointsValid = pointsText.trim() !== '' && Number.isFinite(points) && points > 0;
  const translation = pointsValid ? translatePoints(gender, targetEvent, points) : null;
  const meta = EVENT_MAP[targetEvent];

  const myPerfs = useMemo(
    () =>
      performances
        .filter((p) => p.gender === gender && p.eventId === sourceEvent)
        .sort((a, b) => b.points - a.points)
        .slice(0, 10),
    [performances, gender, sourceEvent],
  );

  function setGenderAndFix(g: Gender) {
    setGender(g);
    const events = eventsForGender(g);
    if (!events.some((e) => e.id === sourceEvent)) setSourceEvent(events[0].id);
    if (!events.some((e) => e.id === targetEvent)) setTargetEvent(events[0].id);
    setSourcePerfId('');
  }

  return (
    <section className="rounded-2xl bg-zinc-900 p-5 ring-1 ring-zinc-800">
      <h2 className="font-semibold">Event translation</h2>
      <p className="mt-1 text-sm text-zinc-500">
        Convert a points score into the equivalent performance in another event.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {(['m', 'f'] as Gender[]).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGenderAndFix(g)}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              gender === g
                ? 'bg-lime-400 text-zinc-950'
                : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {g === 'm' ? 'Men' : 'Women'}
          </button>
        ))}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="source-event">
            My event
          </label>
          <select
            id="source-event"
            className={controlClass}
            value={sourceEvent}
            onChange={(e) => {
              setSourceEvent(e.target.value);
              setSourcePerfId('');
            }}
          >
            {genderEvents.map((e) => (
              <option key={e.id} value={e.id}>
                {e.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="target-event">
            Equivalent in
          </label>
          <select
            id="target-event"
            className={controlClass}
            value={targetEvent}
            onChange={(e) => setTargetEvent(e.target.value)}
          >
            {genderEvents.map((e) => (
              <option key={e.id} value={e.id}>
                {e.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3">
        <label className={labelClass} htmlFor="points">
          Points
        </label>
        <input
          id="points"
          className={`${controlClass} text-lg font-semibold tabular-nums`}
          value={pointsText}
          onChange={(e) => {
            setPointsText(e.target.value);
            setSourcePerfId('');
          }}
          placeholder="e.g. 850"
          inputMode="numeric"
          autoComplete="off"
        />
      </div>

      {myPerfs.length > 0 && (
        <div className="mt-3">
          <label className={labelClass} htmlFor="my-perf">
            Or load one of my {eventLabel(sourceEvent)} performances
          </label>
          <select
            id="my-perf"
            className={controlClass}
            value={sourcePerfId}
            onChange={(e) => {
              setSourcePerfId(e.target.value);
              const perf = myPerfs.find((p) => p.id === e.target.value);
              if (perf) setPointsText(String(perf.points));
            }}
          >
            <option value="">Choose a performance…</option>
            {myPerfs.map((p) => (
              <option key={p.id} value={p.id}>
                {formatPerformance(p.eventId, p.performance)} · {p.points} pts
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="mt-4 rounded-xl bg-zinc-800/50 p-4 text-center">
        {!pointsValid ? (
          <p className="text-sm text-zinc-500">Enter a points score to translate it.</p>
        ) : translation === null ? (
          <p className="text-sm text-amber-400">
            No equivalent {meta?.label ?? targetEvent} performance for {points} pts.
          </p>
        ) : (
          <>
            <p className="text-xs uppercase tracking-wider text-zinc-500">
              {points} pts in {eventLabel(targetEvent)}
            </p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-lime-300">
              {translation.display}
              {meta.input !== 'time' && (
                <span className="ml-1 text-base font-normal text-zinc-500">m</span>
              )}
            </p>
            <p className="mt-2 text-xs text-zinc-500">
              scores {translation.points} pts ({translation.points >= points ? '+' : ''}
              {translation.points - points} from rounding)
            </p>
          </>
        )}
      </div>
    </section>
  );
}
