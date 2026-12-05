import { useMemo, useState } from 'react';
import HistoryChart from './components/HistoryChart';
import LevelCard from './components/LevelCard';
import PerformanceForm from './components/PerformanceForm';
import PerformanceList from './components/PerformanceList';
import PbTable from './components/PbTable';
import RankingTable from './components/RankingTable';
import TranslatePanel from './components/TranslatePanel';
import { SCORING_EDITION } from './data/scoringConstants';
import { usePerformances } from './hooks/usePerformances';
import { beatsExistingPb } from './lib/performances';
import { calcPoints } from './lib/scoring';
import type { Performance, PerformanceInput } from './types';

type Tab = 'log' | 'rankings' | 'pbs' | 'translate' | 'history';

const TABS: { id: Tab; label: string }[] = [
  { id: 'log', label: 'Log' },
  { id: 'rankings', label: 'Rankings' },
  { id: 'pbs', label: 'PBs' },
  { id: 'translate', label: 'Translate' },
  { id: 'history', label: 'History' },
];

export default function App() {
  const { performances, add, update, remove } = usePerformances();
  const [tab, setTab] = useState<Tab>('log');
  const [editing, setEditing] = useState<Performance | null>(null);
  const [newPbId, setNewPbId] = useState<string | null>(null);

  const bestPoints = useMemo(
    () => performances.reduce((max, p) => Math.max(max, p.points), 0),
    [performances],
  );

  function handleSave(input: PerformanceInput) {
    if (editing) {
      const others = performances.filter((p) => p.id !== editing.id);
      const points = calcPoints(input.gender, input.eventId, input.performance) ?? 0;
      update(editing.id, input);
      if (beatsExistingPb({ ...input, points }, others)) setNewPbId(editing.id);
      setEditing(null);
      return;
    }
    const perf = add(input);
    if (beatsExistingPb(perf, performances)) setNewPbId(perf.id);
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur">
        <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6">
          <h1 className="text-xl font-bold tracking-tight">
            <span className="text-lime-300">⚡</span> Athletics Points
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500">{SCORING_EDITION}</p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
        <LevelCard points={performances.length ? bestPoints : null} />

        <nav className="mt-5 flex gap-1 overflow-x-auto rounded-xl bg-zinc-900 p-1 ring-1 ring-zinc-800">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                tab === t.id ? 'bg-zinc-700/70 text-zinc-50' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="mt-5 space-y-5">
          {tab === 'log' && (
            <div className="grid gap-5 lg:grid-cols-2">
              <PerformanceForm
                editing={editing}
                onSave={handleSave}
                onCancelEdit={() => setEditing(null)}
              />
              <PerformanceList
                performances={performances}
                newPbId={newPbId}
                onEdit={(p) => {
                  setEditing(p);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onDelete={(id) => {
                  remove(id);
                  if (editing?.id === id) setEditing(null);
                }}
              />
            </div>
          )}

          {tab === 'rankings' && <RankingTable performances={performances} />}

          {tab === 'pbs' && <PbTable performances={performances} />}

          {tab === 'translate' && <TranslatePanel performances={performances} />}

          {tab === 'history' && <HistoryChart performances={performances} />}
        </div>
      </main>
    </div>
  );
}
