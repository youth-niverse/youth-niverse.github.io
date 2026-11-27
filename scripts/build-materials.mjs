// Builds the printable starter materials in public/materials from materials-src/*.md.
//   PDF:  rendered with headless Google Chrome (macOS path below, or set CHROME=/path/to/chrome)
//   DOCX: the policy template is also converted with macOS `textutil` so it can be edited in Word.
// Then writes src/data/materials-manifest.json with file sizes. Run: npm run materials
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { marked } from 'marked';

const root = resolve(import.meta.dirname, '..');
const srcDir = join(root, 'materials-src');
const outDir = join(root, 'public', 'materials');
const workDir = join(tmpdir(), 'youth-niverse-materials');
mkdirSync(outDir, { recursive: true });
mkdirSync(workDir, { recursive: true });

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const LICENCE = /\n\*From Youth-niverse[^\n]*\*\s*$/;

const css = `
@page { size: A4; margin: 18mm 16mm 20mm; }
* { box-sizing: border-box; }
body { font-family: 'Atkinson Hyperlegible Next', 'Atkinson Hyperlegible', Arial, sans-serif; color: #1B2A4A; font-size: 10.5pt; line-height: 1.5; margin: 0; }
h1, h2, h3 { font-family: 'Unbounded', 'Arial Black', sans-serif; letter-spacing: -0.02em; line-height: 1.2; break-after: avoid; }
h1 { font-size: 22pt; margin: 0 0 6mm; }
h2 { font-size: 14pt; margin: 8mm 0 3mm; padding-top: 2mm; border-top: 2px solid #1B2A4A; }
h3 { font-size: 11pt; margin: 5mm 0 2mm; }
p, li { orphans: 3; widows: 3; }
ul, ol { padding-left: 6mm; }
li { margin-bottom: 1mm; }
blockquote { margin: 4mm 0; padding: 3mm 4mm; background: #FFF6CF; border-left: 3px solid #FFD84D; }
table { width: 100%; border-collapse: collapse; margin: 4mm 0; font-size: 9.5pt; break-inside: auto; }
th, td { border-bottom: 1px solid #DCE1EC; padding: 2mm; text-align: left; vertical-align: top; }
th { border-bottom: 2px solid #1B2A4A; }
tr { break-inside: avoid; }
input[type=checkbox] { width: 4mm; height: 4mm; margin: 0 2mm 0 -6mm; vertical-align: -0.5mm; }
li:has(> input[type=checkbox]) { list-style: none; }
.brand { display: flex; align-items: center; gap: 3mm; font-family: 'Unbounded', sans-serif; font-weight: 700; font-size: 10pt; margin-bottom: 8mm; }
.brand i { width: 6mm; height: 6mm; border-radius: 1.5mm; background: #1B2A4A; display: inline-block; }
.licence { margin-top: 10mm; padding-top: 3mm; border-top: 1px solid #DCE1EC; font-size: 8.5pt; color: #48577A; }
.cards { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
.card { border: 1.5px dashed #9AA5BF; border-radius: 3mm; padding: 4mm; break-inside: avoid; min-height: 58mm; display: flex; flex-direction: column; }
.card h3 { margin: 0 0 2mm; font-size: 10.5pt; }
.card .prompt { flex: 1; font-size: 9.5pt; }
.card .tip { font-size: 8.5pt; background: #F4F6FA; padding: 2mm; border-radius: 2mm; margin: 2mm 0 0; }
.group { break-before: page; }
.group:first-of-type { break-before: auto; }
.group h2 { border: 0; padding: 2mm 4mm; border-radius: 2mm; display: inline-block; }
.g0 h2 { background: #FFD84D; } .g1 h2 { background: #FFA6C2; } .g2 h2 { background: #86E3C6; } .g3 h2 { background: #AFD2FF; }
`;

function page(title, body) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:ital,wght@0,400;0,700;1,400&family=Unbounded:wght@600;700&display=swap" rel="stylesheet">
<style>${css}</style></head><body><div class="brand"><i></i>Youth-niverse</div>${body}
<p class="licence">From Youth-niverse, a shared universe for youth workers and AI. Share, adapt and improve. Licence: CC BY-SA 4.0.</p></body></html>`;
}

function promptCardsHtml(md) {
  const [intro, ...groups] = md.split(/\n## /);
  let html = marked.parse(intro);
  groups.forEach((g, gi) => {
    const [heading, ...cards] = g.split(/\n### /);
    html += `<section class="group g${gi % 4}"><h2>${heading.trim()}</h2><div class="cards">`;
    for (const c of cards) {
      const [title, ...rest] = c.trim().split('\n');
      const text = rest.join('\n').trim();
      const tipMatch = text.match(/\nTip: ([\s\S]*)$/) || text.match(/^Tip: ([\s\S]*)$/);
      const prompt = tipMatch ? text.slice(0, tipMatch.index).trim() : text;
      html += `<div class="card"><h3>${title.trim()}</h3><div class="prompt">${marked.parseInline(prompt)}</div>${tipMatch ? `<p class="tip"><strong>Tip:</strong> ${marked.parseInline(tipMatch[1].trim())}</p>` : ''}</div>`;
    }
    html += '</div></section>';
  });
  return html;
}

function toPdf(htmlPath, pdfPath) {
  execFileSync(CHROME, [
    '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--run-all-compositor-stages-before-draw',
    '--virtual-time-budget=8000', `--print-to-pdf=${pdfPath}`, `file://${htmlPath}`,
  ], { stdio: 'ignore' });
}

for (const file of readdirSync(srcDir).filter((f) => f.endsWith('.md'))) {
  const name = file.replace(/\.md$/, '');
  const md = readFileSync(join(srcDir, file), 'utf8').replace(LICENCE, '\n');
  const title = (md.match(/^# (.+)$/m) || [null, name])[1];
  const body = name === 'prompt-cards' ? promptCardsHtml(md) : marked.parse(md);
  const htmlPath = join(workDir, `${name}.html`);
  writeFileSync(htmlPath, page(title, body));
  toPdf(htmlPath, join(outDir, `${name}.pdf`));
  console.log('PDF ', name);
  if (name === 'ai-policy-template') {
    // Plain HTML (no web fonts) converts more cleanly to Word.
    const plain = join(workDir, `${name}-plain.html`);
    writeFileSync(plain, `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title></head><body style="font-family: Arial; font-size: 11pt">${marked.parse(md)}<p><i>From Youth-niverse. Licence: CC BY-SA 4.0.</i></p></body></html>`);
    execFileSync('textutil', ['-convert', 'docx', plain, '-output', join(outDir, `${name}.docx`)]);
    console.log('DOCX', name);
  }
}

const manifest = {};
for (const f of readdirSync(outDir)) {
  manifest[`materials/${f}`] = { size: statSync(join(outDir, f)).size };
}
writeFileSync(join(root, 'src', 'data', 'materials-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log('Manifest written:', Object.keys(manifest).length, 'files', existsSync(CHROME) ? '' : '(Chrome not found!)');
