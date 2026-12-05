import { useEffect, useMemo, useState } from 'react';
import { EVENT_MAP, GROUP_LABELS, GROUP_ORDER, eventsForGender } from '../data/events';
import { formatPerformance, parsePerformanceInput } from '../lib/format';
import { calcPoints } from '../lib/scoring';
import type { Gender, Performance, PerformanceInput } from '../types';

interface Props {
  editing: Performance | null;
  onSave: (input: PerformanceInput) => void;
  onCancelEdit: () => void;
}

const inputClass =
  'w-full rounded-lg border-0 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 ring-1 ring-inset ring-zinc-700 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-lime-400';
const labelClass = 'mb-1 block text-xs font-medium uppercase tracking-wider text-zinc-500';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function PerformanceForm({ editing, onSave, onCancelEdit }: Props) {
  const [gender, setGender] = useState<Gender>('m');
  const [eventId, setEventId] = useState('100m');
  const [perfText, setPerfText] = useState('');
  const [windText, setWindText] = useState('');
  const [competition, setCompetition] = useState('');
  const [date, setDate] = useState(todayIso());
  const [error, setError] = useState<string | null>(null);

  const genderEvents = useMemo(() => eventsForGender(gender), [gender]);

  useEffect(() => {
    if (!EVENT_MAP[eventId]?.genders.includes(gender)) {
      setEventId(genderEvents[0].id);
    }
  }, [gender, genderEvents, eventId]);

  useEffect(() => {
    if (editing) {
      setGender(editing.gender);
      setEventId(editing.eventId);
      setPerfText(formatPerformance(editing.eventId, editing.performance));
      setWindText(editing.wind === null ? '' : String(editing.wind));
      setCompetition(editing.competition);
      setDate(editing.date);
    }
  }, [editing]);

  const meta = EVENT_MAP[eventId];
  const parsed = perfText.trim() ? parsePerformanceInput(eventId, perfText) : null;
  const previewPoints = parsed !== null ? calcPoints(gender, eventId, parsed) : null;
  const outOfRange = parsed !== null && previewPoints === null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const performance = parsePerformanceInput(eventId, perfText);
    if (performance === null) {
      setError(
        meta.input === 'time'
          ? 'Enter a valid time (e.g. 11.25 or 1:58.40).'
          : 'Enter a valid mark in metres.',
      );
      return;
    }
    if (calcPoints(gender, eventId, performance) === null) {
      setError('That mark is outside the scoring table range.');
      return;
    }
    if (!date) {
      setError('Pick a date.');
      return;
    }
    const wind = windText.trim() === '' ? null : Number(windText.replace(',', '.'));
    if (wind !== null && !Number.isFinite(wind)) {
      setError('Wind must be a number.');
      return;
    }
    setError(null);
    onSave({ gender, eventId, performance, wind, competition: competition.trim(), date });
    if (!editing) {
      setPerfText('');
      setWindText('');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-zinc-900 p-5 ring-1 ring-zinc-800">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">{editing ? 'Edit performance' : 'Log performance'}</h2>
        {editing && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-xs text-zinc-400 underline-offset-2 hover:text-zinc-200 hover:underline"
          >
            Cancel edit
          </button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {(['m', 'f'] as Gender[]).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGender(g)}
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

      <div className="mt-3">
        <label className={labelClass} htmlFor="event">
          Event
        </label>
        <select
          id="event"
          className={inputClass}
          value={eventId}
          onChange={(e) => setEventId(e.target.value)}
        >
          {GROUP_ORDER.map((group) => {
            const groupEvents = genderEvents.filter((ev) => ev.group === group);
            if (!groupEvents.length) return null;
            return (
              <optgroup key={group} label={GROUP_LABELS[group]}>
                {groupEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.label}
                  </option>
                ))}
              </optgroup>
            );
          })}
        </select>
      </div>

      <div className="mt-3">
        <label className={labelClass} htmlFor="performance">
          {meta.input === 'time' ? 'Time' : meta.input === 'height' ? 'Height (m)' : 'Distance (m)'}
        </label>
        <input
          id="performance"
          className={`${inputClass} text-lg font-semibold tabular-nums`}
          value={perfText}
          onChange={(e) => setPerfText(e.target.value)}
          placeholder={meta.placeholder}
          inputMode="decimal"
          autoComplete="off"
        />
      </div>

      {perfText.trim() !== '' && (
        <div className="mt-2 min-h-8 text-center">
          {previewPoints !== null ? (
            <p className="text-sm text-zinc-400">
              <span className="text-2xl font-bold tabular-nums text-lime-300">{previewPoints}</span>{' '}
              pts
            </p>
          ) : outOfRange ? (
            <p className="text-sm text-amber-400">Outside the scoring table range.</p>
          ) : null}
        </div>
      )}

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass} htmlFor="date">
            Date
          </label>
          <input
            id="date"
            type="date"
            className={inputClass}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="wind">
            Wind (m/s)
          </label>
          <input
            id="wind"
            className={inputClass}
            value={windText}
            onChange={(e) => setWindText(e.target.value)}
            placeholder="e.g. +1.2"
            autoComplete="off"
          />
        </div>
      </div>

      <div className="mt-3">
        <label className={labelClass} htmlFor="competition">
          Competition
        </label>
        <input
          id="competition"
          className={inputClass}
          value={competition}
          onChange={(e) => setCompetition(e.target.value)}
          placeholder="e.g. County Championships"
          autoComplete="off"
        />
      </div>

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      <button
        type="submit"
        className="mt-4 w-full rounded-lg bg-lime-400 px-4 py-2.5 font-semibold text-zinc-950 transition hover:bg-lime-300"
      >
        {editing ? 'Save changes' : 'Log performance'}
      </button>
    </form>
  );
}
