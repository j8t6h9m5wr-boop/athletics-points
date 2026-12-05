import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
const data = new Uint8Array(await (await import('fs')).promises.readFile('/tmp/wa2022.pdf'));
const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
console.log('pages:', doc.numPages);
for (const p of [1, 25, 30, 31, 241, 271, 300, 511]) {
  const page = await doc.getPage(p);
  const tc = await page.getTextContent();
  const lines = {};
  for (const it of tc.items) {
    const y = Math.round(it.transform[5]);
    (lines[y] ??= []).push({ x: it.transform[4], s: it.str });
  }
  const ys = Object.keys(lines).map(Number).sort((a,b)=>b-a);
  console.log(`===== PAGE ${p} (${ys.length} lines) =====`);
  for (const y of ys.slice(0, 30)) {
    const row = lines[y].sort((a,b)=>a.x-b.x).map(i=>i.s).join(' | ');
    console.log(y, row);
  }
}
