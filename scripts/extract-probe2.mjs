import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'fs';
const data = new Uint8Array(await fs.promises.readFile('/tmp/wa2022.pdf'));
const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
for (const p of [241, 242, 245, 265, 269, 271, 272, 512, 513]) {
  const page = await doc.getPage(p);
  const tc = await page.getTextContent();
  const lines = {};
  for (const it of tc.items) {
    const y = Math.round(it.transform[5]);
    (lines[y] ??= []).push({ x: it.transform[4], s: it.str });
  }
  const ys = Object.keys(lines).map(Number).sort((a,b)=>b-a);
  console.log(`===== PAGE ${p} =====`);
  for (const y of ys.slice(0, 25)) {
    const row = lines[y].sort((a,b)=>a.x-b.x).map(i=>i.s).join(' | ');
    console.log(y, row.slice(0, 250));
  }
}
