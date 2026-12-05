import fs from 'fs';

const rows = JSON.parse(fs.readFileSync('/tmp/wa-rows.json', 'utf8'));

const EVENTS = {
  m: ['100m', '200m', '400m', '800m', '1500m', '110mH', '400mH', 'LJ', 'TJ', 'HJ', 'PV', 'SP', 'DT', 'HT', 'JT'],
  f: ['100m', '200m', '400m', '800m', '1500m', '100mH', '400mH', 'LJ', 'TJ', 'HJ', 'PV', 'SP', 'DT', 'HT', 'JT'],
};
const KIND = { '100m':'track','200m':'track','400m':'track','800m':'track','1500m':'track','110mH':'track','100mH':'track','400mH':'track','LJ':'jump','TJ':'jump','HJ':'jump','PV':'jump','SP':'throw','DT':'throw','HT':'throw','JT':'throw' };

function sse(A, B, C, pts) {
  let s = 0;
  for (const { p, x } of pts) {
    const base = x - B; // field/jump/throw (jump x in cm)
    const v = A * Math.pow(base, C);
    s += (p - v) ** 2;
  }
  return s;
}

function bestA(B, C, pts) {
  let num = 0, den = 0;
  for (const { p, x } of pts) {
    const b = Math.pow(x - B, C);
    num += p * b; den += b * b;
  }
  return num / den;
}

function fit(pts, guessB, guessC) {
  let B = guessB, C = guessC;
  let stepB = Math.max(0.5, Math.abs(B) * 0.2), stepC = 0.1;
  let best = sse(bestA(B, C, pts), B, C, pts);
  for (let iter = 0; iter < 2000; iter++) {
    let improved = false;
    for (const [dB, dC] of [[stepB,0],[-stepB,0],[0,stepC],[0,-stepC]]) {
      const B2 = B + dB, C2 = C + dC;
      if (C2 <= 0.2) continue;
      const A2 = bestA(B2, C2, pts);
      const s = sse(A2, B2, C2, pts);
      if (s < best) { best = s; B = B2; C = C2; improved = true; break; }
    }
    if (!improved) { stepB /= 2; stepC /= 2; if (stepB < 1e-9 && stepC < 1e-9) break; }
  }
  return { A: bestA(B, C, pts), B, C, sse: best };
}

const out = {};
for (const gender of ['m', 'f']) {
  for (const ev of EVENTS[gender]) {
    const kind = KIND[ev];
    let pts = rows.filter(r => r.gender === gender && r.event === ev)
      .filter(r => r.points >= 100)
      .map(r => ({ p: r.points, x: kind === 'jump' ? r.value * 100 : r.value, raw: r.raw }));
    if (!pts.length) continue;
    // initial guesses
    const xs = pts.map(d => d.x);
    const maxX = Math.max(...xs);
    let guessB, guessC;
    if (kind === 'track') { guessB = maxX + 5; guessC = 1.7; }
    else { guessB = Math.min(...xs) - 50; guessC = kind === 'jump' ? 1.4 : 1.1; }
    const res = fit(pts, guessB, guessC);
    // validation over all points >= 50
    const val = rows.filter(r => r.gender === gender && r.event === ev && r.points >= 50)
      .map(r => ({ p: r.points, x: kind === 'jump' ? r.value * 100 : r.value }));
    let maxErr = 0, bad = 0;
    for (const { p, x } of val) {
      const fitted = Math.floor(res.A * Math.pow(x - res.B, res.C));
      const err = Math.abs(fitted - p);
      if (err > maxErr) maxErr = err;
      if (err > 2) bad++;
    }
    out[`${gender}:${ev}`] = { kind, ...{ A: +res.A.toFixed(6), B: +res.B.toFixed(4), C: +res.C.toFixed(4) }, maxErr, bad, n: val.length };
    console.log(gender, ev, kind, 'A=' + out[`${gender}:${ev}`].A, 'B=' + out[`${gender}:${ev}`].B, 'C=' + out[`${gender}:${ev}`].C, 'maxErr=' + maxErr, 'bad(>2pts)=' + bad + '/' + val.length);
  }
}
fs.writeFileSync('/tmp/fitted-raw.json', JSON.stringify(out, null, 2));
