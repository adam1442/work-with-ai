// FAKE2D=1 gives canvases a fake 2D context so the drawing code runs too.
// Smoke test (dev only, not needed to read the site): renders every lesson in jsdom and clicks every widget in lessons >= 12.
// jsdom is NOT stored in the repo. Run from a folder outside it:  mkdir /tmp/jsd && cd /tmp/jsd && npm i jsdom
//   NODE_PATH=/tmp/jsd/node_modules node <repo>/tools/smoke-site.cjs
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs');
const html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
let errors = [];
function load(hash) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(hash + ' JSDOMERR ' + (e.detail && e.detail.stack || e.message).split('\n').slice(0, 3).join(' | ')));
  vc.on('error', e => errors.push(hash + ' console.error ' + e));
  const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/index.html#' + hash, pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) { w.HTMLCanvasElement.prototype.getContext = t => (process.env.FAKE2D && t === '2d') ? new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => ({ addColorStop() {} })), set: (o, k, v) => { o[k] = v; return true; } }) : null; w.scrollTo = () => {}; w.matchMedia = w.matchMedia || (() => ({ matches: false, addListener() {}, addEventListener() {} })); } });
  return dom;
}
(async () => {
  const total = (html.match(/^  id: \d+, title:/gm) || []).length;
  for (let n = 1; n <= total; n++) {
    const dom = load('/lesson/' + n); await new Promise(r => setTimeout(r, 150));
    const d = dom.window.document;
    const widgets = d.querySelectorAll('.widget').length, steps = d.querySelectorAll('[id^="L' + n + '-s"]').length, code = d.querySelectorAll('pre').length;
    let clicks = 0;
    if (n >= 12) {
      d.querySelectorAll('.widget').forEach(w => {
        w.querySelectorAll('input[type=range]').forEach(r => { [r.min, r.max, r.value].forEach(v => { r.value = v; r.dispatchEvent(new dom.window.Event('input')); clicks++; }); });
        w.querySelectorAll('input[type=checkbox]').forEach(c => { c.click(); c.click(); clicks += 2; });
        w.querySelectorAll('select').forEach(s => { for (let i = 0; i < s.options.length; i++) { s.selectedIndex = i; s.dispatchEvent(new dom.window.Event('change')); clicks++; } });
        w.querySelectorAll('button').forEach(b => { try { b.click(); clicks++; } catch (e) { errors.push(n + ' click ' + e.message); } });
      });
    }
    console.log(`lesson ${n}: title="${(d.querySelector('h1') || {}).textContent}" widgets=${widgets} pre=${code} clicks=${clicks} progress=${!!d.querySelector('.pbar')}`);
    dom.window.close();
  }
  for (const r of ['/', '/roadmap']) { const dom = load(r); await new Promise(x => setTimeout(x, 100)); const d = dom.window.document; console.log('route', r, 'len', d.body.textContent.length, 'roadlinks', [...d.querySelectorAll('a[href^="#/lesson/1"]')].length); dom.window.close(); }
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'NO JS ERRORS');
})();
