export interface LevelBand {
  min: number;
  label: string;
  description: string;
  badge: string;
  bar: string;
}

export const LEVELS: LevelBand[] = [
  {
    min: 0,
    label: 'Beginner',
    description: 'Getting started',
    badge: 'bg-zinc-500/15 text-zinc-300 ring-1 ring-inset ring-zinc-400/30',
    bar: 'bg-zinc-400',
  },
  {
    min: 400,
    label: 'Club',
    description: 'Competing at club level',
    badge: 'bg-sky-500/15 text-sky-300 ring-1 ring-inset ring-sky-400/30',
    bar: 'bg-sky-400',
  },
  {
    min: 600,
    label: 'Regional',
    description: 'Strong regional competitor',
    badge: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/30',
    bar: 'bg-emerald-400',
  },
  {
    min: 800,
    label: 'National',
    description: 'National-level performer',
    badge: 'bg-amber-500/15 text-amber-300 ring-1 ring-inset ring-amber-400/30',
    bar: 'bg-amber-400',
  },
  {
    min: 1000,
    label: 'International',
    description: 'Competing internationally',
    badge: 'bg-orange-500/15 text-orange-300 ring-1 ring-inset ring-orange-400/30',
    bar: 'bg-orange-400',
  },
  {
    min: 1200,
    label: 'Elite',
    description: 'Elite standard',
    badge: 'bg-fuchsia-500/15 text-fuchsia-300 ring-1 ring-inset ring-fuchsia-400/30',
    bar: 'bg-fuchsia-400',
  },
];
