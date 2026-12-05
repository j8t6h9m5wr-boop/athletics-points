import fs from 'fs';
const rows = JSON.parse(fs.readFileSync('/tmp/wa-rows.json', 'utf8'));

const EVENTS = {
  m: ['100m','200m','400m','800m','1500m','110mH','400mH','LJ','TJ','HJ','PV','SP','DT','HT','JT'],
  f: ['100m','200m','400m','800m','1500m','100mH','400mH','LJ','TJ','HJ','PV','SP','DT','HT','JT'],
};
const KIND = { '100m':'track','200m':'track','400m':'track','800m':'track','1500m':'track','110mH':'track','100mH':'track','400mH':'track','LJ':'jump','TJ':'jump','HJ':'jump','PV':'jump','SP':'throw','DT':'throw','HT':'throw','JT':'throw' };

function dataFor(gender, ev, minPts) {
  const kind = KIND[ev];
  return rows.filter(r => r.gender === gender && r.event === ev && r.points >= minPts)
    .map(r => ({ p: r.points, x: kind === 'jump' ? +(r.value * 100).toFixed(0) : r.value }))
    .sort((a, b) => a.x - b.x);
}

function feasible(pts, B, C, dir) {
  let lo = 0, hi = Infinity;
  for (const { p, x } of pts) {
    const base = dir * (x - B);
    if (base <= 0) return null;
    const s = Math.pow(base, C);
    lo = Math.max(lo, p / s);
    hi = Math.min(hi, (p + 1) / s);
  }
  return lo < hi ? { lo, hi } : null;
}

function bestA(B, C, pts) {
  let num = 0, den = 0;
  for (const { p, x } of pts) { const b = Math.pow(x - B, C); num += p * b; den += b * b; }
  return num / den;
}
function sse(A, B, C, pts) {
  let s = 0;
  for (const { p, x } of pts) { s += (p - A * Math.pow(x - B, C)) ** 2; }
  return s;
}
const TRACK_B_GUESS = {
  m: { '100m': 17, '200m': 35.5, '400m': 79, '800m': 182, '1500m': 385, '110mH': 25.8, '400mH': 95.5 },
  f: { '100m': 22, '200m': 45.5, '400m': 110, '800m': 250, '1500m': 540, '100mH': 30, '400mH': 130 },
};

function fitTrackLSQ(pts, guessB, guessC) {
  const maxX = Math.max(...pts.map(d => d.x));
  const sse = (A, B, C) => { let s = 0; for (const { p, x } of pts) s += (p - A * (B - x) ** C) ** 2; return s; };
  const bestA = (B, C) => { let num = 0, den = 0; for (const { p, x } of pts) { const b = (B - x) ** C; num += p * b; den += b * b; } return num / den; };
  let B = guessB, C = guessC;
  let stepB = 0.5, stepC = 0.002;
  let best = sse(bestA(B, C), B, C);
  for (let i = 0; i < 30000; i++) {
    let improved = false;
    for (const [dB, dC] of [[stepB, 0], [-stepB, 0], [0, stepC], [0, -stepC]]) {
      const B2 = B + dB, C2 = C + dC;
      if (C2 < 1.5 || B2 <= maxX + 0.001) continue;
      const s = sse(bestA(B2, C2), B2, C2);
      if (s < best) { best = s; B = B2; C = C2; improved = true; break; }
    }
    if (!improved) { stepB /= 2; stepC /= 2; if (stepB < 1e-12) break; }
  }
  return { A: bestA(B, C), B, C };
}

function fitLSQ(pts, guessB, guessC) {
  let B = guessB, C = guessC;
  let stepB = Math.max(0.2, Math.abs(guessB) * 0.1), stepC = 0.01;
  let best = sse(bestA(B, C, pts), B, C, pts);
  for (let i = 0; i < 30000; i++) {
    let improved = false;
    for (const [dB, dC] of [[stepB,0],[-stepB,0],[0,stepC],[0,-stepC]]) {
      const B2 = B + dB, C2 = C + dC;
      if (C2 < 0.5) continue;
      const s = sse(bestA(B2, C2, pts), B2, C2, pts);
      if (s < best) { best = s; B = B2; C = C2; improved = true; break; }
    }
    if (!improved) { stepB /= 2; stepC /= 2; if (stepB < 1e-12) break; }
  }
  return { A: bestA(B, C, pts), B, C };
}

function niceA(a, lo, hi) {
  for (const dec of [2, 3, 4, 5, 6]) {
    const v = +a.toFixed(dec);
    if (v >= lo && v < hi) return v;
  }
  return +a.toFixed(6);
}

const constants = {};
const reference = {};
const report = [];
for (const gender of ['m', 'f']) {
  constants[gender] = {};
  for (const ev of EVENTS[gender]) {
    const kind = KIND[ev];
    const core = dataFor(gender, ev, 150);
    const full = dataFor(gender, ev, 50);
    const all = rows.filter(r => r.gender === gender && r.event === ev);
    let c, exact = false;
    if (kind === 'track') {
      const bGuess = TRACK_B_GUESS[gender][ev];
      let found = null;
      for (let i = -2000; i <= 2000; i++) {
        const B = +(bGuess + i * 0.0005).toFixed(4);
        const f = feasible(core, B, 2, -1);
        if (f) { found = { B, ...f }; break; }
      }
      if (found) {
        c = { a: niceA((found.lo + found.hi) / 2, found.lo, found.hi), b: found.B, c: 2 };
        exact = true;
      } else {
        const lsq = fitTrackLSQ(core, bGuess, 2);
        c = { a: +lsq.A.toFixed(6), b: +lsq.B.toFixed(4), c: +lsq.C.toFixed(4) };
      }
    } else {
      const guessB = kind === 'jump' ? Math.min(...full.map(d => d.x)) - 40 : Math.min(...full.map(d => d.x)) - 0.5;
      const r = fitLSQ(full, guessB, kind === 'jump' ? 1.058 : 1.0155);
      c = { a: +r.A.toFixed(6), b: +r.B.toFixed(4), c: +r.C.toFixed(4) };
    }
    constants[gender][ev] = { kind, ...c };
    let maxErr = 0, sum = 0, maxErrCore = 0;
    for (const { p, x } of full) {
      const s = kind === 'track' ? (c.b - x) : (x - c.b);
      const e = Math.abs(Math.floor(c.a * s ** c.c) - p);
      maxErr = Math.max(maxErr, e); sum += e;
      if (p >= 150) maxErrCore = Math.max(maxErrCore, e);
    }
    const picks = [];
    for (const target of [1200, 800, 400]) {
      const row = all.reduce((bR, r) => Math.abs(r.points - target) < Math.abs(bR.points - target) ? r : bR, all[0]);
      picks.push({ performance: row.raw, points: row.points });
    }
    reference[`${gender}:${ev}`] = picks;
    report.push({ key: `${gender}:${ev}`, ...c, exact, maxErr, maxErrCore, meanErr: +(sum / full.length).toFixed(3) });
    console.log(gender, ev, JSON.stringify(c), exact ? 'EXACT' : 'LSQ  ', 'coreMaxErr=' + maxErrCore, 'tailMaxErr=' + maxErr);
  }
}
fs.writeFileSync('/tmp/constants.json', JSON.stringify({ constants, reference, report }, null, 2));
console.log('done');
