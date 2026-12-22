// Fallback smoke test when no Chromium can start (no root, missing system libraries). Renders lessons and drives every widget in jsdom.
// Setup (outside the repo):  mkdir /tmp/js && cd /tmp/js && npm i jsdom
// Run:  NODE_PATH=/tmp/js/node_modules node tools/smoke-jsdom.mjs [lessonIds, e.g. 49,50]   (canvas drawing is NOT exercised: jsdom has no canvas)
import { createRequire } from 'node:module';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { JSDOM } = createRequire(import.meta.url)('jsdom');
const engineUrl = new URL('../site/src/legacy/engine.js', import.meta.url).href;
const ids = (process.argv[2] || '47,48,49,50,51,52').split(',').map(Number);
const dom = new JSDOM('<!doctype html><html><body><div id="app"></div></body></html>', { url: 'https://example.org/#/home', pretendToBeVisual: true });
const w = dom.window; const errs = [];
for (const k of ['window', 'document', 'localStorage', 'navigator', 'getComputedStyle', 'Event', 'HTMLElement', 'requestAnimationFrame', 'cancelAnimationFrame', 'location', 'history', 'MutationObserver', 'IntersectionObserver'])
  try { Object.defineProperty(globalThis, k, { value: k === 'window' ? w : (k in w ? w[k] : undefined), configurable: true, writable: true }); } catch (e) {}
globalThis.IntersectionObserver ??= class { observe() {} disconnect() {} unobserve() {} };
w.scrollTo = () => {}; w.matchMedia ??= () => ({ matches: false, addEventListener() {}, addListener() {} });
globalThis.matchMedia = w.matchMedia; w.addEventListener('error', e => errs.push('ERR ' + e.message));
const { startCourse, Course } = await import(engineUrl);
startCourse();
for (const id of ids) {
  w.location.hash = '#/lesson/' + id; w.dispatchEvent(new w.HashChangeEvent('hashchange'));
  await new Promise(r => setTimeout(r, 50));
  const widgets = [...w.document.querySelectorAll('#app .widget')]; let acts = 0;
  for (const wd of widgets) {
    try {
      wd.querySelectorAll('input[type=range]').forEach(r => { for (const v of [r.min, r.max, r.value]) { r.value = v; r.dispatchEvent(new w.Event('input', { bubbles: true })); acts++; } });
      wd.querySelectorAll('input[type=checkbox]').forEach(c => { c.checked = !c.checked; c.dispatchEvent(new w.Event('change', { bubbles: true })); acts++; });
      wd.querySelectorAll('select').forEach(s => { for (let i = 0; i < s.options.length; i++) { s.value = s.options[i].value; s.dispatchEvent(new w.Event('change', { bubbles: true })); acts++; } });
      wd.querySelectorAll('button').forEach(b => { b.click(); b.click(); acts++; });
    } catch (e) { errs.push(`L${id} widget "${wd.querySelector('h4')?.textContent}": ${e.message}`); }
  }
  const text = [...widgets].map(x => x.querySelector('h4')?.textContent).join(' | ');
  console.log(`lesson ${id}: ${widgets.length} widgets, ${acts} actions, sections ${w.document.querySelectorAll('#app .sec').length}, code blocks ${w.document.querySelectorAll('#app pre').length}`);
  console.log('   ', text);
}
console.log(errs.length ? errs.join('\n') : 'NO ERRORS');
process.exit(errs.length ? 1 : 0);
