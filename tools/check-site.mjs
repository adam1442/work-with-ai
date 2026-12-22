// Dev check (not needed to read the site). Run: node tools/check-site.mjs
// Checks every lesson in site/src/legacy/lessons.js: code blocks <= 15 lines, 3 quiz questions, >= 2 interactions,
// every widget exists, and (lessons >= 3) every code line really exists in /app (or its snapshot).
import fs from 'node:fs';
import path from 'node:path';

const html = fs.readFileSync('site/src/legacy/lessons.js', 'utf8'); // lesson data lives here since the React/coss ui rebuild
const start = html.indexOf('const LESSONS = [');
const end = html.indexOf('\n];\n', start);
const dd = s => s.replace(/^\n/, '').replace(/\s+$/, '');
const lessons = new Function('dd', 'return ' + html.slice(start + 'const LESSONS = '.length, end + 2))(dd);
const widgetNames = new Set([...fs.readFileSync('site/src/legacy/engine.js', 'utf8').matchAll(/\bW\.(\w+) =/g)].map(m => m[1]));

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? (['bin', 'obj'].includes(e.name) ? [] : walk(p)) : [p];
  });
}
const files = walk('app').concat(['global.json', '.gitignore']);
const norm = s => s.replace(/\s+/g, ' ').trim();
let problems = 0;
const fail = m => { problems++; console.log('✗', m); };

for (const L of lessons) {
  const tag = `lesson ${L.id}`;
  const blocks = [...L.steps.flatMap(s => s.code), { file: L.exercise.answerFile, src: L.exercise.answer, ex: true }];
  for (const c of blocks) {
    const n = c.src.split('\n').length;
    if (n > 15) fail(`${tag}: ${c.file} has ${n} lines (>15)`);
  }
  if (L.quiz.length !== 3) fail(`${tag}: quiz must have 3 questions`);
  const used = [L.hookWidget, ...L.steps.flatMap(s => s.widgets || [])].filter(Boolean);
  if (used.length < 2) fail(`${tag}: needs >= 2 interactions`);
  used.forEach(w => { if (!widgetNames.has(w)) fail(`${tag}: widget ${w} is not defined`); });
  if (L.steps.length < 3 || L.steps.length > 5) fail(`${tag}: needs 3-5 steps`);
  if (L.id >= 3) {
    for (const c of L.steps.flatMap(s => s.code)) {
      if (c.file === 'ترمینال') continue;
      const base = path.basename(c.file);
      const cands = files.filter(f => path.basename(f) === base || path.basename(f) === base + '.txt');
      if (!cands.length) { fail(`${tag}: ${c.file} not found in app/`); continue; }
      const hay = new Set(cands.flatMap(f => fs.readFileSync(f, 'utf8').split('\n').map(norm)));
      for (const line of c.src.split('\n').map(norm).filter(Boolean))
        if (!hay.has(line)) fail(`${tag}: ${c.file}: line not in app: ${line.slice(0, 70)}`);
    }
  }
  console.log(`✓ lesson ${L.id}: ${L.steps.length} steps, ${blocks.length} code blocks (max ${Math.max(...blocks.map(b => b.src.split('\n').length))} lines), ${used.length} interactions`);
}
console.log(problems ? `\n${problems} problem(s)` : '\nAll checks passed.');
process.exit(problems ? 1 : 0);
