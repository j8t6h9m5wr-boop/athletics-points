import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'fs';

const data = new Uint8Array(await fs.promises.readFile('/tmp/wa2022.pdf'));
const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;

function parseMark(s) {
  s = s.trim();
  if (!s || s === '-') return null;
  if (s.includes(':')) {
    const parts = s.split(':').map(Number);
    return parts.reduce((acc, v) => acc * 60 + v, 0);
  }
  const v = parseFloat(s);
  return isNaN(v) ? null : v;
}

const rows = [];
for (let p = 5; p <= doc.numPages; p++) {
  const page = await doc.getPage(p);
  const tc = await page.getTextContent();
  const lines = {};
  for (const it of tc.items) {
    const y = Math.round(it.transform[5]);
    (lines[y] ??= []).push({ x: it.transform[4], s: it.str });
  }
  const ys = Object.keys(lines).map(Number).sort((a, b) => b - a);
  if (!ys.length) continue;
  const headerLine = (lines[571] || []).sort((a, b) => a.x - b.x).map(i => i.s).join('').replace(/\s+/g, ' ');
  const colLine = (lines[557] || []).sort((a, b) => a.x - b.x).map(i => i.s).join(' ').trim();
  if (!colLine) continue;
  const cols = colLine.split(/\s{2,}/).map(s => s.trim()).filter(Boolean);
  const pointsFirst = cols[0] === 'Points';
  const events = pointsFirst ? cols.slice(1) : cols.slice(0, -1);
  if (!pointsFirst && cols[cols.length - 1] !== 'Points') continue;
  const gender = /WOMEN/.test(headerLine) ? 'f' : 'm';
  for (const y of ys) {
    if (y >= 557) continue;
    const cells = lines[y].sort((a, b) => a.x - b.x).map(i => i.s.trim()).filter(s => s !== '');
    if (!cells.length) continue;
    const pts = pointsFirst ? parseInt(cells[0], 10) : parseInt(cells[cells.length - 1], 10);
    const marks = pointsFirst ? cells.slice(1) : cells.slice(0, -1);
    if (isNaN(pts)) continue;
    if (marks.length !== events.length) continue;
    events.forEach((ev, i) => {
      const v = parseMark(marks[i]);
      if (v !== null) rows.push({ gender, section: headerLine, event: ev, points: pts, value: v, raw: marks[i] });
    });
  }
}
fs.writeFileSync('/tmp/wa-rows.json', JSON.stringify(rows));
const events = {};
for (const r of rows) {
  const k = `${r.gender}|${r.event}`;
  events[k] = (events[k] || 0) + 1;
}
console.log('total rows:', rows.length);
for (const need of ['100m','200m','400m','800m','1500m','110mH','400mH','100mH','LJ','TJ','HJ','PV','SP','DT','HT','JT']) {
  console.log(need, 'm:', events['m|'+need] || 0, 'f:', events['f|'+need] || 0);
}
const sections = [...new Set(rows.map(r => r.section))];
console.log(sections);
