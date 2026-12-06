// Renders the demo video's slides at 1920x1080 from real factory output.
// Usage: node --experimental-strip-types video/scenes.mjs
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { generateSuite } from '../src/factory/engine.ts';
import { verify } from '../src/factory/verifier.ts';
import { dashboardSvg, renderPng } from '../scripts/factory-image.mjs';

const W = 1920, H = 1080;
const C = { bg: '#0c1a23', panel: '#132836', line: '#24404f', text: '#eef4f6', muted: '#93aab6',
  teal: '#35c6a6', red: '#e8705f', amber: '#f2b84b', gray: '#7d8f99', blue: '#5b9be0' };
const fontFiles = ['Vera.ttf', 'VeraBd.ttf'].map(n => fileURLToPath(new URL(`../scripts/factory-image-fonts/${n}`, import.meta.url)));

const [base, layout, data] = generateSuite(1);
const proof = verify(base);
const run = JSON.parse(await readFile('artifacts/sample-runs/93443577-0a2e-4654-be2b-a0de821924a9/manifest.json', 'utf8')).records[0];
const batch = JSON.parse(await readFile('artifacts/sample-runs/6ee252f9-9c7a-437a-827a-fe826e236e2d/manifest.json', 'utf8')).report.overall;
const scored = batch.completed + 1, correct = batch.correct + (run.status === 'correct' ? 1 : 0);
const hash = createHash('sha256').update(await renderPng(base)).digest('hex');

const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const t = (x, y, size, str, { fill = C.text, weight = 'normal', anchor = 'start', opacity = 1 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${anchor}" opacity="${opacity}">${esc(str)}</text>`;
const box = (x, y, w, h, { fill = C.panel, stroke = C.line, r = 18, sw = 2 } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const pill = (x, y, label, color, size = 26) => {
  const w = label.length * size * 0.62 + size * 1.4;
  return `<rect x="${x}" y="${y - size * 1.05}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${color}"/>` +
    t(x + w / 2, y, size, label, { fill: C.bg, weight: 'bold', anchor: 'middle' });
};
const mark = (cx, cy, ok, r = 20) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${ok ? C.teal : C.red}"/>` + (ok
  ? `<path d="M${cx - r * 0.45} ${cy + r * 0.02} L${cx - r * 0.1} ${cy + r * 0.38} L${cx + r * 0.5} ${cy - r * 0.35}" stroke="${C.bg}" stroke-width="${r * 0.22}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  : `<path d="M${cx - r * 0.35} ${cy - r * 0.35} L${cx + r * 0.35} ${cy + r * 0.35} M${cx + r * 0.35} ${cy - r * 0.35} L${cx - r * 0.35} ${cy + r * 0.35}" stroke="${C.bg}" stroke-width="${r * 0.22}" stroke-linecap="round"/>`);
const arrow = (x1, y, x2, color = C.teal) =>
  `<line x1="${x1}" y1="${y}" x2="${x2 - 18}" y2="${y}" stroke="${color}" stroke-width="6" stroke-linecap="round"/>` +
  `<polygon points="${x2},${y} ${x2 - 26},${y - 16} ${x2 - 26},${y + 16}" fill="${color}"/>`;
const dash = (task, x, y, w) => {
  const h = w * 432 / 1104;
  return `<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="14" fill="#f3f6f6"/>` +
    dashboardSvg(task).replace('width="1104" height="432"', `x="${x}" y="${y}" width="${w}" height="${h}"`);
};
const logo = (x, y, s = 1) => `<rect x="${x}" y="${y}" width="${96 * s}" height="${96 * s}" rx="${22 * s}" fill="${C.teal}"/>` +
  t(x + 48 * s, y + 70 * s, 64 * s, 'P', { fill: C.bg, weight: 'bold', anchor: 'middle' });
const header = (kicker, title) => t(110, 120, 26, kicker.toUpperCase(), { fill: C.teal, weight: 'bold' }) + t(110, 185, 54, title, { weight: 'bold' });
const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${C.bg}"/><g font-family="Bitstream Vera Sans">${body}</g></svg>`;

// Scales a point in dashboard coordinates (1104 wide) into the slide.
const at = (x, y, w, px, py) => [x + px * w / 1104, y + py * w / 1104];
const rowHighlight = (x, y, w, quarterSlot, rowIndex, color) => {
  const rowH = (259 - 75) / 4, cy = 98 + 75 + rowH * (rowIndex + 0.5);
  const [ax, ay] = at(x, y, w, 24 + 536 * quarterSlot + 10, cy - 20);
  const s = w / 1104;
  return `<rect x="${ax}" y="${ay}" width="${500 * s}" height="${40 * s}" rx="${8 * s}" fill="none" stroke="${color}" stroke-width="5"/>`;
};

const scenes = [];
const scene = (id, frames) => scenes.push({ id, frames });

// 1. Title
scene('title', [{ at: 0, body: logo(110, 300, 1.3) +
  t(110, 520, 110, 'Picasso', { weight: 'bold' }) + t(110, 620, 76, 'Visual Task Factory', { fill: C.teal, weight: 'bold' }) +
  t(110, 710, 40, 'Can an AI model really read your dashboard?', { fill: C.muted }) +
  `<g opacity="0.9">${dash(base, 1060, 330, 760)}</g>` }]);

// 2. Problem
const q = 'Which regions met the target in both quarters?';
const problemBase = header('The problem', 'Vision models answer questions about charts') + dash(base, 110, 300, 900) +
  box(1080, 300, 730, 130) + t(1110, 352, 24, 'ANALYST ASKS', { fill: C.muted, weight: 'bold' }) + t(1110, 400, 27, q);
const problemReply = box(1080, 470, 730, 130) + t(1110, 522, 24, 'MODEL REPLIES', { fill: C.muted, weight: 'bold' }) + t(1110, 572, 40, 'North, South', { weight: 'bold' });
scene('problem', [
  { at: 0, body: problemBase },
  { at: 0.4, body: problemBase + problemReply },
  { at: 0.7, body: problemBase + problemReply + t(1110, 700, 46, 'Is that right?', { fill: C.amber, weight: 'bold' }) +
    t(1110, 760, 32, 'You need ground truth, not a guess.', { fill: C.muted }) },
]);

// 3. Generate
const table = (x, y) => box(x, y, 470, 360) + t(x + 30, y + 55, 24, 'REGION', { fill: C.muted, weight: 'bold' }) +
  t(x + 300, y + 55, 24, 'Q1', { fill: C.muted, weight: 'bold', anchor: 'end' }) + t(x + 430, y + 55, 24, 'Q2', { fill: C.muted, weight: 'bold', anchor: 'end' }) +
  base.rows.map((r, i) => t(x + 30, y + 120 + i * 62, 32, r.region) + t(x + 300, y + 120 + i * 62, 32, r.q1, { anchor: 'end', weight: 'bold' }) +
    t(x + 430, y + 120 + i * 62, 32, r.q2, { anchor: 'end', weight: 'bold' })).join('') +
  t(x + 30, y + 400, 24, `Revenue in $k  ·  target $${base.target}k`, { fill: C.muted });
const seedBox = box(110, 390, 250, 160, { stroke: C.teal, sw: 3 }) + t(235, 450, 26, 'SEED', { fill: C.muted, weight: 'bold', anchor: 'middle' }) +
  t(235, 520, 64, '#1', { weight: 'bold', anchor: 'middle' });
const genHeader = header('Step 1 · Generate', 'Seeded data, rendered as a dashboard');
scene('generate', [
  { at: 0, body: genHeader + seedBox },
  { at: 0.25, body: genHeader + seedBox + arrow(380, 470, 470) + table(490, 290) },
  { at: 0.55, body: genHeader + seedBox + arrow(380, 470, 470) + table(490, 290) + arrow(980, 470, 1070) + dash(base, 1090, 330, 720) },
  { at: 0.8, body: genHeader + seedBox + arrow(380, 470, 470) + table(490, 290) + arrow(980, 470, 1070) + dash(base, 1090, 330, 720) +
    t(1090, 690, 26, 'Same seed, same rows, same pixels', { fill: C.teal, weight: 'bold' }) +
    t(1090, 735, 22, `PNG sha256  ${hash.slice(0, 32)}…`, { fill: C.muted }) },
]);

// 4. Ask
const askBase = header('Step 2 · Ask', 'The model sees only pixels and a question') + dash(base, 110, 250, 1180) +
  box(110, 760, 1180, 150) + t(150, 820, 24, 'QUESTION', { fill: C.muted, weight: 'bold' }) +
  t(150, 872, 31, 'Which regions met or exceeded the revenue target in both quarters?');
const chip = (y, ok, label) => box(1360, y, 450, 110) + mark(1415, y + 55, ok, 24) + t(1460, y + 66, 30, label, { weight: 'bold' });
scene('ask', [
  { at: 0, body: askBase },
  { at: 0.45, body: askBase + chip(300, true, 'Dashboard image') + chip(440, true, 'Question + format') },
  { at: 0.7, body: askBase + chip(300, true, 'Dashboard image') + chip(440, true, 'Question + format') + chip(580, false, 'Underlying data') },
]);

// 5. Verify
const evidence = (highlight) => box(110, 250, 1000, 560) +
  t(150, 310, 24, 'INDEPENDENT VERIFIER  ·  computed from the data', { fill: C.muted, weight: 'bold' }) +
  base.rows.map((r, i) => {
    const y = 400 + i * 105, ok = r.q1 >= base.target && r.q2 >= base.target;
    const cmp = v => `${v} ${v >= base.target ? '≥' : '<'} ${base.target}`;
    return (highlight && ok ? `<rect x="130" y="${y - 52}" width="960" height="86" rx="14" fill="${C.teal}" opacity="0.14"/>` : '') +
      t(160, y, 36, r.region, { weight: 'bold' }) + t(400, y, 30, 'Q1  ' + cmp(r.q1), { fill: r.q1 >= base.target ? C.text : C.red }) +
      t(700, y, 30, 'Q2  ' + cmp(r.q2), { fill: r.q2 >= base.target ? C.text : C.red }) + mark(1040, y - 10, ok, 26);
  }).join('');
const verifyHeader = header('Step 3 · Verify', 'Ground truth comes from the data, not the image');
const answerCard = box(1170, 250, 640, 260) + t(1210, 310, 24, 'VERIFIED ANSWER', { fill: C.muted, weight: 'bold' }) +
  t(1210, 390, 56, proof.answer, { weight: 'bold', fill: C.teal });
const replyCard = box(1170, 550, 640, 260) + t(1210, 610, 24, `MODEL REPLY  ·  ${run.model}`, { fill: C.muted, weight: 'bold' }) +
  t(1210, 690, 56, run.raw, { weight: 'bold' }) + pill(1210, 775, 'CORRECT', C.teal, 30);
scene('verify', [
  { at: 0, body: verifyHeader + evidence(false) },
  { at: 0.3, body: verifyHeader + evidence(true) + answerCard },
  { at: 0.72, body: verifyHeader + evidence(true) + answerCard + replyCard },
]);

// 6. Layout swap
const pairHeader = (k, title) => header(k, title);
const under = (x, label, answer, color = C.text) => t(x, 690, 24, label, { fill: C.muted, weight: 'bold' }) + t(x, 745, 44, answer, { weight: 'bold', fill: color });
const layoutBody = pairHeader('Matched pair 1 · Layout swap', 'Charts trade places. Data is untouched.') +
  t(110, 290, 28, 'ORIGINAL', { fill: C.muted, weight: 'bold' }) + dash(base, 110, 320, 820) +
  t(990, 290, 28, 'LAYOUT SWAP', { fill: C.amber, weight: 'bold' }) + dash(layout, 990, 320, 820);
scene('layout', [
  { at: 0, body: layoutBody },
  { at: 0.55, body: layoutBody + under(110, 'VERIFIED ANSWER', verify(base).answer) + under(990, 'VERIFIED ANSWER', verify(layout).answer) +
    pill(110, 870, 'SAME DATA  =  SAME ANSWER', C.teal, 30) },
]);

// 7. Data change
const dataBody = pairHeader('Matched pair 2 · Data change', 'One value crosses the target.') +
  t(110, 290, 28, 'ORIGINAL', { fill: C.muted, weight: 'bold' }) + dash(base, 110, 320, 820) +
  t(990, 290, 28, 'DATA CHANGE', { fill: C.amber, weight: 'bold' }) + dash(data, 990, 320, 820);
const north = base.rows.findIndex(r => r.region === 'North');
const changeMarks = rowHighlight(110, 320, 820, 1, north, C.teal) + rowHighlight(990, 320, 820, 1, north, C.amber) +
  t(990, 700, 34, `North Q2:  ${base.rows[north].q2}`, { weight: 'bold' }) + arrow(1285, 688, 1365, C.amber) +
  t(1380, 700, 34, `${data.rows[north].q2}   (target $${base.target}k)`, { weight: 'bold', fill: C.amber });
scene('data', [
  { at: 0, body: dataBody },
  { at: 0.3, body: dataBody + changeMarks },
  { at: 0.62, body: dataBody + changeMarks + under(110, 'VERIFIED ANSWER', verify(base).answer).replaceAll('690', '800').replaceAll('745', '855') +
    under(990, 'VERIFIED ANSWER', verify(data).answer, C.amber).replaceAll('690', '800').replaceAll('745', '855') },
]);

// 8. Scoring
const tile = (x, color, label, sub1, sub2) => box(x, 250, 405, 250) + `<rect x="${x}" y="250" width="405" height="10" rx="4" fill="${color}"/>` +
  t(x + 30, 330, 38, label, { weight: 'bold', fill: color }) + t(x + 30, 395, 25, sub1, { fill: C.muted }) + t(x + 30, 435, 25, sub2, { fill: C.muted });
const tiles = header('Step 4 · Score', 'Every outcome counted separately') +
  tile(110, C.teal, 'Correct', 'Matches the', 'verified answer') + tile(540, C.red, 'Incorrect', 'Well-formed,', 'wrong answer') +
  tile(970, C.amber, 'Malformed', 'Ambiguous or', 'explanatory reply') + tile(1400, C.gray, 'Unavailable', 'Provider error,', 'not a model mistake');
const pairRule = box(110, 550, 830, 330) + t(150, 615, 24, 'PAIR RULE', { fill: C.muted, weight: 'bold' }) +
  t(150, 680, 34, 'A pair passes only if both', { weight: 'bold' }) + t(150, 728, 34, 'answers match their own', { weight: 'bold' }) +
  t(150, 776, 34, 'verified result.', { weight: 'bold' }) + mark(170, 840, true, 20) + mark(220, 840, true, 20) + t(260, 850, 28, 'pass', { fill: C.teal }) +
  mark(400, 840, true, 20) + mark(450, 840, false, 20) + t(490, 850, 28, 'fail', { fill: C.red });
const replay = box(980, 550, 830, 330) + t(1020, 615, 24, 'REPLAY  ·  no model call', { fill: C.muted, weight: 'bold' }) +
  ['Check the image hash', 'Recompute the evidence', 'Re-score the stored reply'].map((s, i) => mark(1040, 675 + i * 62, true, 18) + t(1075, 686 + i * 62, 32, s)).join('') +
  t(1020, 855, 22, `sha256 ${run.imageHash.slice(0, 40)}…`, { fill: C.muted });
scene('scoring', [
  { at: 0, body: tiles },
  { at: 0.42, body: tiles + pairRule },
  { at: 0.7, body: tiles + pairRule + replay },
]);

// 9. Results
const results = header('First live runs', 'Gemini on the factory, 2026-12-06') +
  t(110, 520, 220, `${correct} / ${scored}`, { weight: 'bold', fill: C.teal }) + t(115, 600, 36, `scored replies correct  ·  ${run.model}`, { fill: C.muted });
scene('results', [
  { at: 0, body: results },
  { at: 0.45, body: results + box(110, 680, 1700, 200) + `<rect x="110" y="680" width="12" height="200" rx="4" fill="${C.gray}"/>` +
    t(160, 755, 40, `${batch.providerErrors} calls stopped by a free-tier quota`, { weight: 'bold' }) +
    t(160, 820, 32, 'Recorded as unavailable, not as mistakes. No completed matched pair yet.', { fill: C.muted }) },
]);

// 10. Close
scene('close', [{ at: 0, body: logo(110, 330, 1.2) + t(110, 540, 96, 'Picasso Visual Task Factory', { weight: 'bold' }) +
  t(110, 630, 52, 'Every score comes with its proof.', { fill: C.teal, weight: 'bold' }) +
  t(110, 780, 30, 'github.com/silverbolt08/Innodata_Hackathon', { fill: C.muted }) }]);

await mkdir('video/build/frames', { recursive: true });
const manifest = [];
for (const s of scenes) {
  const frames = [];
  for (const [i, f] of s.frames.entries()) {
    const file = `video/build/frames/${s.id}-${i}.png`;
    const png = new Resvg(svg(f.body), { font: { loadSystemFonts: false, fontFiles, defaultFontFamily: 'Bitstream Vera Sans' } }).render().asPng();
    await writeFile(file, png);
    frames.push({ file, at: f.at });
  }
  manifest.push({ id: s.id, frames });
}
await writeFile('video/build/frames.json', JSON.stringify(manifest, null, 2));
console.log(manifest.map(s => `${s.id}:${s.frames.length}`).join(' '));
