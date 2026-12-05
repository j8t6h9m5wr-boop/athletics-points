import fs from 'fs';
const rows = JSON.parse(fs.readFileSync('/tmp/wa-rows.json', 'utf8'));
const TRACK = { m: ['100m','200m','400m','800m','1500m','110mH','400mH'], f: ['100m','200m','400m','800m','1500m','100mH','400mH'] };

function bestA(B, C, pts) {
  let num = 0, den = 0;
  for (const { p, x } of pts) { const b = Math.pow(B - x, C); num += p * b; den += b * b; }
  return num / den;
}
function sse(A, B, C, pts) {
  let s = 0;
  for (const { p, x } of pts) { s += (p - A * Math.pow(B - x, C)) ** 2; }
  return s;
}
function fit(pts, maxX) {
  let best = { s: Infinity, B: 0, C: 0 };
  for (let C = 1.0; C <= 2.4; C += 0.01) {
    for (let dB = 0.2; dB <= 20; dB += 0.2) {
      const B = maxX + dB;
      const A = bestA(B, C, pts);
      const s = sse(A, B, C, pts);
      if (s < best.s) best = { s, B, C, A };
    }
  }
  // refine
  let { B, C } = best;
  let stepB = 0.1, stepC = 0.005;
  let sBest = best.s;
  for (let i = 0; i < 4000; i++) {
    let improved = false;
    for (const [dB, dC] of [[stepB,0],[-stepB,0],[0,stepC],[0,-stepC]]) {
      const B2 = B + dB, C2 = C + dC;
      const A2 = bestA(B2, C2, pts);
      const s = sse(A2, B2, C2, pts);
      if (s < sBest) { sBest = s; B = B2; C = C2; improved = true; break; }
    }
    if (!improved) { stepB /= 2; stepC /= 2; if (stepB < 1e-10) break; }
  }
  return { A: bestA(B, C, pts), B, C };
}

const out = {};
for (const gender of ['m', 'f']) {
  for (const ev of TRACK[gender]) {
    const all = rows.filter(r => r.gender === gender && r.event === ev).map(r => ({ p: r.points, x: r.value }));
    const maxX = Math.max(...all.map(d => d.x));
    const pts = all.filter(d => d.p >= 200);
    const res = fit(pts, maxX);
    let stats = {};
    for (const band of [[50,400],[400,800],[800,1200],[1200,1500]]) {
      const sel = all.filter(d => d.p >= band[0] && d.p < band[1]);
      let maxErr = 0, sum = 0, bad = 0;
      for (const { p, x } of sel) {
        const e = Math.abs(Math.floor(res.A * Math.pow(res.B - x, res.C)) - p);
        maxErr = Math.max(maxErr, e); sum += e; if (e > 2) bad++;
      }
      stats[`${band[0]}-${band[1]}`] = { maxErr, mean: +(sum / sel.length).toFixed(2), bad, n: sel.length };
    }
    out[`${gender}:${ev}`] = { A: +res.A.toFixed(6), B: +res.B.toFixed(4), C: +res.C.toFixed(4) };
    console.log(gender, ev, JSON.stringify(out[`${gender}:${ev}`]), JSON.stringify(stats));
  }
}
fs.writeFileSync('/tmp/fitted-track.json', JSON.stringify(out, null, 2));
