import { useMemo } from 'react';
import { eventLabel } from '../data/events';
import { formatDate } from '../lib/format';
import { pbKey } from '../lib/performances';
import type { Performance } from '../types';

const COLORS = [
  '#a3e635',
  '#38bdf8',
  '#f472b6',
  '#fbbf24',
  '#34d399',
  '#f87171',
  '#c084fc',
  '#fb923c',
  '#22d3ee',
  '#e879f9',
];

const W = 760;
const H = 320;
const PAD = { l: 44, r: 16, t: 16, b: 28 };

interface Series {
  key: string;
  label: string;
  color: string;
  dots: { x: number; y: number; date: string; points: number }[];
  line: { x: number; y: number }[];
}

export default function HistoryChart({ performances }: { performances: Performance[] }) {
  const { series, yMax, xDomain } = useMemo(() => {
    const byKey = new Map<string, Performance[]>();
    for (const p of performances) {
      const key = pbKey(p.gender, p.eventId);
      if (!byKey.has(key)) byKey.set(key, []);
      byKey.get(key)!.push(p);
    }

    const times = performances.map((p) => new Date(`${p.date}T00:00:00`).getTime());
    let minT = Math.min(...times);
    let maxT = Math.max(...times);
    if (!Number.isFinite(minT)) {
      minT = 0;
      maxT = 1;
    }
    if (minT === maxT) {
      minT -= 86400000;
      maxT += 86400000;
    }
    let maxPts = 0;
    for (const p of performances) maxPts = Math.max(maxPts, p.points);
    const yMaxValue = Math.max(400, Math.ceil((maxPts * 1.1) / 200) * 200);

    const x = (t: number) => PAD.l + ((t - minT) / (maxT - minT)) * (W - PAD.l - PAD.r);
    const y = (pts: number) => H - PAD.b - (pts / yMaxValue) * (H - PAD.t - PAD.b);

    const result: Series[] = [];
    let i = 0;
    for (const [key, items] of byKey) {
      items.sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt);
      const color = COLORS[i % COLORS.length];
      i += 1;
      const dots = items.map((p) => ({
        x: x(new Date(`${p.date}T00:00:00`).getTime()),
        y: y(p.points),
        date: p.date,
        points: p.points,
      }));
      let running = 0;
      const line = items.map((p) => {
        running = Math.max(running, p.points);
        return { x: x(new Date(`${p.date}T00:00:00`).getTime()), y: y(running) };
      });
      const first = items[0];
      result.push({
        key,
        label: `${first.gender === 'm' ? 'M' : 'W'} ${eventLabel(first.eventId)}`,
        color,
        dots,
        line,
      });
    }
    result.sort((a, b) => a.label.localeCompare(b.label));
    return { series: result, yMax: yMaxValue, xDomain: { minT, maxT } };
  }, [performances]);

  if (!series.length) {
    return (
      <section className="rounded-2xl bg-zinc-900 p-5 ring-1 ring-zinc-800">
        <h2 className="font-semibold">Points history</h2>
        <p className="mt-2 text-sm text-zinc-500">
          Log performances to see your points develop per event over time.
        </p>
      </section>
    );
  }

  const yTicks: number[] = [];
  for (let v = 200; v <= yMax; v += 200) yTicks.push(v);

  const xLabel = (t: number) =>
    new Date(t).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });

  return (
    <section className="rounded-2xl bg-zinc-900 p-5 ring-1 ring-zinc-800">
      <h2 className="font-semibold">Points history</h2>
      <p className="mt-1 text-xs text-zinc-500">
        Lines show your running best per event; dots are individual performances.
      </p>

      <div className="mt-3 overflow-x-auto">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full min-w-[560px]"
          role="img"
          aria-label="Points per event over time"
        >
          {yTicks.map((v) => {
            const gy = H - PAD.b - (v / yMax) * (H - PAD.t - PAD.b);
            return (
              <g key={v}>
                <line
                  x1={PAD.l}
                  x2={W - PAD.r}
                  y1={gy}
                  y2={gy}
                  stroke="#3f3f46"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
                <text x={PAD.l - 6} y={gy + 3} textAnchor="end" fontSize="10" fill="#71717a">
                  {v}
                </text>
              </g>
            );
          })}
          <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} stroke="#52525b" strokeWidth="1" />
          <text x={PAD.l} y={H - 8} fontSize="10" fill="#71717a">
            {xLabel(xDomain.minT)}
          </text>
          <text
            x={(PAD.l + W - PAD.r) / 2}
            y={H - 8}
            textAnchor="middle"
            fontSize="10"
            fill="#71717a"
          >
            {xLabel((xDomain.minT + xDomain.maxT) / 2)}
          </text>
          <text x={W - PAD.r} y={H - 8} textAnchor="end" fontSize="10" fill="#71717a">
            {xLabel(xDomain.maxT)}
          </text>

          {series.map((s) => (
            <g key={s.key}>
              {s.line.length > 1 && (
                <polyline
                  points={s.line.map((pt) => `${pt.x},${pt.y}`).join(' ')}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  opacity="0.9"
                />
              )}
              {s.dots.map((d, i) => (
                <circle key={i} cx={d.x} cy={d.y} r="3" fill={s.color}>
                  <title>{`${s.label}: ${d.points} pts (${formatDate(d.date)})`}</title>
                </circle>
              ))}
            </g>
          ))}
        </svg>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
        {series.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5 text-xs text-zinc-400">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
            {s.label}
          </span>
        ))}
      </div>
    </section>
  );
}
