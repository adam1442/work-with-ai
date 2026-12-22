import { LESSONS } from './lessons.js';

/* ---------- state (localStorage; wrapped because file:// can throw) ---------- */
const KEY = 'treemaker.v1';
const loadS = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const S = Object.assign({ theme: null, focus: false, done: {}, last: null, parking: [], quiz: {}, ui: {} }, loadS());
const emit = () => window.dispatchEvent(new Event('course:update'));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: progress just won't persist */ } emit(); };

/* ---------- tiny DOM helper ---------- */
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(kid));
  }
  return el;
}
const dd = s => s.replace(/^\n/, '').replace(/\s+$/, '');
const $ = id => document.getElementById(id);
let cleanups = [];

/* ---------- lessons data ---------- */
const DEFAULT_VERIFY = [['ok', '✅ API ها با منبع رسمی بررسی شد (جزئیات: پایان درس)'], ['ok', '✅ کد برنامه با dotnet build روی لینوکس سبز شد'], ['warn', '🧪 اجرای WPF/OpenGL روی ویندوز انجام نشد']];
export const ZIP = 'https://github.com/adam1442/work-with-ai/archive/refs/heads/main.zip';


/* ---------- roadmap (short mirror of ROADMAP.md) ---------- */
export const ROAD = [
  ['A — پنجره، OpenGL و ریاضیات', ['۱ پنجره و اولین مثلث|1', '۲ دوربین مداری و MVP|2', '۳ ماتریس Model + تست واحد|3', '۴ مش با ایندکس، نرمال، نور|4', '۵ Git برای پروژه|5']],
  ['B — MVVM و WPF', ['۶ ObservableObject|6', '۷ Binding + شبیه‌ساز|7', '۸ Command|8', '۹ Converter|9', '۱۰ ObservableProperty و field (جدید C# 14)|10', '۱۱ اتصال VM به صحنه + Core|11']],
  ['C — Style و تم', ['۱۲ Style و Trigger|12', '۱۳ ResourceDictionary|13', '۱۴ تم روشن/تیره|14']],
  ['D — تولید تنه و شاخه', ['۱۵ تنه: استوانه و پرچم کثیف|15', '۱۶ شاخه‌ی بازگشتی|16', '۱۷ seed و تکرارپذیری|17', '۱۸ برگ: کارت و gl_FrontFacing|18', '۱۹ Strategy برای رشد|19']],
  ['E — کنترل‌ها', ['۲۰ UserControl و DataContext|20', '۲۱ CustomControl و DependencyProperty|21', '۲۲ DI و ریشه‌ی ترکیب|22', '۲۳ لاگ و TreeBuilder|23']],
  ['F — متریال و رندر', ['۲۴ UV و رأس هشت‌عددی|24', '۲۵ تکسچر: بارگذاری، wrap، mipmap|25', '۲۶ Cutout و discard|26', '۲۷ حالت‌های رندر (enum)|27', '۲۸ متریال به‌عنوان داده|28']],
  ['G — گراف نود', ['۲۹ مدل گراف|29', '۳۰ ارزیابی گراف|30', '۳۱ ویرایشگر: نمایش|31', '۳۲ ویرایشگر: اتصال|32', '۳۳ مقدار پورت: union (جدید C# 15)|33']],
  ['H — Undo، ذخیره، بارگذاری', ['۳۴ Undo/Redo (Command)|34', '۳۵ ادغام تغییرات پیاپی|35', '۳۶ ذخیره با JSON|36', '۳۷ نسخه‌ی فایل و مهاجرت|37', '۳۸ async، لغو و خطا|38']],
  ['I — باد', ['۳۹ فنر و گام ثابت|39', '۴۰ باد و فنرِ درخت|40', '۴۱ شیدر رأس و ماتریس نرمال|41']],
  ['J — لود مدل', ['۴۲ OBJ: parser|42', '۴۳ OBJ: مثلث، جوش، صحنه|43', '۴۴ glTF (۱): GLB و accessor|44', '۴۵ glTF (۲): نودها و Open model|45']],
  ['K — داکینگ', ['۴۶ AvalonDock|46', '۴۷ داکینگ خودمان ۱: مدل|47', '۴۸ داکینگ خودمان ۲: رها کردن و JSON|48']],
  ['L — پرفورمنس', ['۴۹ پروفایل: اندازه بگیر|49', '۵۰ حافظه: Dispose و نشت|50', '۵۱ Instancing برای جنگل|51', '۵۲ تست یکپارچه و دیباگ OpenGL|52']]

];

/* ---------- progress ---------- */
const itemsOf = L => [...L.steps.map((_, i) => `L${L.id}.s${i + 1}`), `L${L.id}.ex`, `L${L.id}.quiz`];
function progOf(L) { const it = itemsOf(L); const d = it.filter(k => S.done[k]).length; return { d, n: it.length, pct: Math.round(100 * d / it.length) }; }
function progAll() { let d = 0, n = 0; LESSONS.forEach(L => { const p = progOf(L); d += p.d; n += p.n; }); return Math.round(100 * d / n); }
function refreshProgress() {
  document.querySelectorAll('[data-lprog]').forEach(el => {
    const L = LESSONS.find(x => x.id == el.dataset.lprog); const p = progOf(L);
    el.querySelector('i').style.width = p.pct + '%';
    const t = el.parentElement.querySelector('.ltxt'); if (t) t.textContent = `${p.d} از ${p.n} (${p.pct}٪)`;
  });
  emit();
}
function setDone(id, v) { if (v) S.done[id] = true; else delete S.done[id]; save(); refreshProgress(); }

/* ---------- code block (≤15 lines is enforced by a console warning) ---------- */
/* ---------- syntax highlighting (no library, works offline; hl:begin) ---------- */
const HL_ESC = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const HL_KW = 'abstract|as|async|await|base|break|case|catch|checked|class|const|continue|default|delegate|do|else|enum|event|explicit|extern|finally|fixed|for|foreach|get|goto|if|implicit|in|init|interface|internal|is|lock|namespace|new|null|operator|out|override|params|partial|private|protected|public|readonly|record|ref|required|return|sealed|set|sizeof|static|struct|switch|this|throw|true|false|try|typeof|unchecked|unsafe|using|virtual|volatile|when|where|while|yield|field|value|with|and|or|not|discard|uniform|layout|varying|attribute|precision|flat|smooth';
const HL_TY = 'bool|byte|char|decimal|double|dynamic|float|int|long|nint|object|sbyte|short|string|uint|ulong|ushort|var|void|vec2|vec3|vec4|mat3|mat4|ivec2|ivec3|sampler2D';
const HL_SH = 'git|dotnet|cd|mkdir|cp|mv|rm|echo|cat|grep|node|npm|npx|curl|export|sudo|ls';
const HL_RULES = {
  cs: [
    ['com doc', /\/\/\/.*/y], ['com', /\/\/.*/y], ['com', /\/\*[\s\S]*?(?:\*\/|$)/y],
    ['str', /"""[\s\S]*?(?:"""|$)/y], ['str', /[$@]*"(?:[^"\\\n]|\\.)*"?/y], ['str', /'(?:[^'\\\n]|\\.)'/y],
    ['pre', /#(?:region|endregion|if|else|endif|pragma|nullable|define|version)\b.*/y],
    ['attr', /(?<=\[)[A-Z]\w*(?=[\](])/y],
    ['num', /\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?[fFdDmMuUlL]{0,2}\b|\b0x[0-9a-fA-F_]+\b/y],
    ['ty', new RegExp(`\\b(?:${HL_TY})\\b`, 'y')], ['kw', new RegExp(`\\b(?:${HL_KW})\\b`, 'y')],
    ['gl', /\bgl_\w+/y], ['fld', /\b_[A-Za-z]\w*/y],
    ['type', /(?<=\bnew\s+)[A-Z]\w*/y], ['prop', /(?<=\.)[A-Za-z_]\w*(?!\w|\s*[(<])/y],
    ['fn', /\b[A-Za-z_]\w*(?=\s*(?:<[^<>\n]*>)?\()/y], ['type', /\b[A-Z][A-Za-z0-9_]*\b/y],
    ['op', /=>|[=<>!+\-*/%&|^~?:]+/y], ['pun', /[{}()\[\];,.]/y]
  ],
  xml: [
    ['com', /<!--[\s\S]*?(?:-->|$)/y],
    ['str', /"[^"\n]*"?/y, m => { const e = /^"\{(\w+(?::\w+)?)([^"]*)\}"$/.exec(m); return e ? [['pun', '"{'], ['fn', e[1]], ['str', e[2]], ['pun', '}"']] : null; }],
    ['tag', /<\/?[\w:.]+/y], ['pun', /\/?>/y], ['attr', /[\w:.]+(?=\s*=)/y], ['op', /=/y]
  ],
  sh: [
    ['com', /#.*/y], ['str', /"(?:[^"\\\n]|\\.)*"?|'[^'\n]*'?/y], ['var', /\$\w+/y], ['flag', /(?<=\s)--?[\w-]+/y],
    ['fn', new RegExp(`\\b(?:${HL_SH})\\b`, 'y')], ['num', /\b\d+\b/y], ['op', /[|&;<>=]+/y]
  ]
};
function hlLang(file) {
  if (file === 'ترمینال') return 'sh';
  if (/\.(cs|json|js|mjs|cjs)(\.txt)?$/.test(file)) return 'cs';
  if (/\.(xaml|csproj|xml|props)(\.txt)?$/.test(file)) return 'xml';
  return null;
}
const HL_NAME = { cs: 'C# / GLSL', xml: 'XAML / XML', sh: 'Terminal' };
function hlTokens(src, lang) {
  const rules = HL_RULES[lang], out = [];
  let i = 0, plain = '';
  const flush = () => { if (plain) { out.push(['', plain]); plain = ''; } };
  while (i < src.length) {
    let hit = null;
    for (const [cls, re, post] of rules) {
      re.lastIndex = i; const m = re.exec(src);
      if (m && m[0].length) { hit = [cls, m[0], post]; break; }
    }
    if (!hit) { plain += src[i++]; continue; }
    flush();
    const parts = hit[2] && hit[2](hit[1]);
    if (parts) parts.forEach(p => out.push(p)); else out.push([hit[0], hit[1]]);
    i += hit[1].length;
  }
  flush();
  return out;
}
function highlight(src, file) {
  const lang = hlLang(file);
  const toks = lang ? hlTokens(src, lang) : [['', src]];
  const lines = ['']; 
  for (const [cls, text] of toks)
    text.split('\n').forEach((part, k) => {
      if (k) lines.push('');
      if (part) lines[lines.length - 1] += cls ? `<span class="t-${cls.replace(' ', ' t-')}">${HL_ESC(part)}</span>` : HL_ESC(part);
    });
  return lines.map(l => `<span class="ln">${l}</span>`).join('');
}
/* hl:end */

function copyText(t, btn) {
  const ok = () => { const o = btn.textContent; btn.textContent = 'کپی شد ✓'; setTimeout(() => btn.textContent = o, 1200); };
  if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(t).then(ok, () => fallback()); } else fallback();
  function fallback() { const ta = h('textarea', { style: 'position:fixed;opacity:0' }); ta.value = t; document.body.append(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { btn.textContent = 'دستی کپی کن'; } ta.remove(); }
}
function codeBlock(c) {
  const n = c.src.split('\n').length;
  if (n > 15) console.warn('Code block longer than 15 lines:', c.file, n);
  const btn = h('button', { class: 'btn copy', type: 'button', onclick: () => copyText(c.src, btn) }, 'کپی');
  return h('figure', { class: 'code', 'data-lines': n, style: 'margin-inline:0' },
    h('header', null, h('span', { class: 'file' }, c.file), hlLang(c.file) ? h('span', { class: 'lang', title: 'رنگ‌آمیزی نحو' }, HL_NAME[hlLang(c.file)]) : null, h('span', { class: 'place', html: c.place }), btn),
    h('pre', null, h('code', { style: 'background:none;padding:0;font-size:inherit', html: highlight(c.src, c.file) })),
    h('figcaption', { html: '<b>چه می‌کند و چرا:</b> ' + c.why }));
}
function block(label, html) { return h('div', { class: 'block' }, h('h3', null, label), h('div', { html })); }
const ul = arr => '<ul>' + arr.map(x => `<li>${x}</li>`).join('') + '</ul>';

/* ---------- WebGL helpers (browser demos; column-major matrices, unlike OpenTK) ---------- */
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }
};
const M4 = {
  mul(a, b) { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  persp(fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; },
  look(e, t, up) { const z = V.norm(V.sub(e, t)), x = V.norm(V.cross(up, z)), y = V.cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]; }
};
function glProgram(gl, vsSrc, fsSrc) {
  const mk = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error((t === gl.VERTEX_SHADER ? 'VertexShader: ' : 'FragmentShader: ') + (gl.getShaderInfoLog(s) || 'compile error')); return s; };
  const p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, vsSrc)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}
function getGL(canvas) { return canvas.getContext('webgl', { antialias: true }) || canvas.getContext('experimental-webgl'); }
function fitCanvas(c) { const r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); const w = Math.max(2, Math.round(r.width * d)), hh = Math.max(2, Math.round(r.height * d)); if (c.width !== w || c.height !== hh) { c.width = w; c.height = hh; } }
function noGL(box) { box.append(h('div', { class: 'fb' }, 'مرورگرت WebGL را فعال نکرده؛ این دمو کار نمی‌کند. بقیه‌ی درس بدون آن هم کامل است.')); }

const VS_MVP = 'attribute vec3 aPos;attribute vec3 aColor;uniform mat4 uMvp;varying vec3 vColor;void main(){vColor=aColor;gl_Position=uMvp*vec4(aPos,1.0);}';
const FS_COL = 'precision mediump float;varying vec3 vColor;void main(){gl_FragColor=vec4(vColor,1.0);}';

/* a scene with grid + triangle, same geometry as MeshFactory */
function makeScene(canvas) {
  const gl = getGL(canvas); if (!gl) return null;
  const prog = glProgram(gl, VS_MVP, FS_COL);
  const grid = []; const half = 5;
  for (let i = -half; i <= half; i++) { const c = i === 0 ? .7 : .3; grid.push(-half, 0, i, c, c, c, half, 0, i, c, c, c, i, 0, -half, c, c, c, i, 0, half, c, c, c); }
  const tri = [-.5, 0, 0, 1, .3, .3, .5, 0, 0, .3, 1, .3, 0, 1, 0, .3, .5, 1];
  const mkbuf = a => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); return { b, n: a.length / 6 }; };
  const G = mkbuf(grid), T = mkbuf(tri);
  const aPos = gl.getAttribLocation(prog, 'aPos'), aCol = gl.getAttribLocation(prog, 'aColor'), uMvp = gl.getUniformLocation(prog, 'uMvp');
  const draw = (buf, mode) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf.b); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(aCol); gl.vertexAttribPointer(aCol, 3, gl.FLOAT, false, 24, 12); gl.drawArrays(mode, 0, buf.n); };
  return {
    pos(p) { const t = [0, .5, 0]; return [t[0] + p.dist * Math.cos(p.pitch) * Math.sin(p.yaw), t[1] + p.dist * Math.sin(p.pitch), t[2] + p.dist * Math.cos(p.pitch) * Math.cos(p.yaw)]; },
    draw(p) {
      fitCanvas(canvas); gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(.06, .07, .09, 1); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const e = this.pos(p), view = M4.look(e, [0, .5, 0], [0, 1, 0]), proj = M4.persp(p.fov * Math.PI / 180, canvas.width / canvas.height, .1, 100);
      gl.useProgram(prog); gl.uniformMatrix4fv(uMvp, false, new Float32Array(M4.mul(proj, view)));
      draw(G, gl.LINES); draw(T, gl.TRIANGLES);
    }
  };
}

/* ---------- widgets ---------- */
const W = {};

/* L1: triangle + clear color + "break the shader" */
W.triangle = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: مثلث، رنگ پس‌زمینه و خطای شیدر'),
    h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'این دمو در <b>مرورگر</b> (WebGL) است، نه WPF؛ ولی اصل کار یکی است: <code>ClearColor</code>، دو شیدر، سه رأس رنگی.' }));
  const canvas = h('canvas'); const log = h('pre', { class: 'log', 'aria-live': 'polite' }, '(بدون خطا)');
  const rgb = [.12, .13, .16]; let broken = false;
  const sliders = ['R', 'G', 'B'].map((n, i) => { const o = h('output', null, rgb[i].toFixed(2)); const r = h('input', { type: 'range', min: 0, max: 1, step: .01, value: rgb[i], 'aria-label': 'ClearColor ' + n, oninput: () => { rgb[i] = +r.value; o.textContent = rgb[i].toFixed(2); draw(); } }); return h('div', { class: 'row' }, h('label', null, 'ClearColor ' + n), r, o); });
  const btn = h('button', { class: 'btn', type: 'button', onclick: () => { broken = !broken; btn.textContent = broken ? '🔧 شیدر را درست کن' : '💥 شیدر را خراب کن'; draw(); } }, '💥 شیدر را خراب کن');
  box.append(canvas, ...sliders, h('div', { class: 'row' }, btn), log);
  let gl = null;
  const good = 'precision mediump float;varying vec3 vColor;void main(){gl_FragColor=vec4(vColor,1.0);}';
  const bad = 'precision mediump float;varying vec3 vColor;void main(){gl_FragColr=vec4(vColor,1.0);}';
  const VS = 'attribute vec3 aPos;attribute vec3 aColor;varying vec3 vColor;void main(){vColor=aColor;gl_Position=vec4(aPos,1.0);}';
  function draw() {
    if (!gl) return; fitCanvas(canvas); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(rgb[0], rgb[1], rgb[2], 1); gl.clear(gl.COLOR_BUFFER_BIT);
    try {
      const p = glProgram(gl, VS, broken ? bad : good); log.textContent = '(بدون خطا)';
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, -.5, 0, 1, 0, 0, .5, -.5, 0, 0, 1, 0, 0, .5, 0, 0, 0, 1]), gl.STATIC_DRAW);
      gl.useProgram(p); const a = gl.getAttribLocation(p, 'aPos'), c = gl.getAttribLocation(p, 'aColor');
      gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(c); gl.vertexAttribPointer(c, 3, gl.FLOAT, false, 24, 12);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } catch (e) { log.textContent = 'InvalidOperationException ← ' + e.message + '\n(در C# همین متن را از GL.GetShaderInfoLog می‌گیری؛ قالب لاگ به درایور بستگی دارد.)'; }
  }
  queueMicrotask(() => { gl = getGL(canvas); if (!gl) { canvas.remove(); noGL(box); return; } draw(); });
  const onR = () => draw(); window.addEventListener('resize', onR); cleanups.push(() => window.removeEventListener('resize', onR));
  return box;
};

/* L2 hook: auto orbit */
W.autoOrbit = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🎬 این چیزی است که امروز می‌سازیم (دموی مرورگر)'));
  const canvas = h('canvas'); box.append(canvas);
  let raf = 0, stop = false; cleanups.push(() => { stop = true; cancelAnimationFrame(raf); });
  queueMicrotask(() => {
    let sc; try { sc = makeScene(canvas); } catch (e) { sc = null; }
    if (!sc) { canvas.remove(); noGL(box); return; }
    const t0 = performance.now();
    const loop = t => { if (stop || !canvas.isConnected) return; sc.draw({ yaw: (t - t0) / 2500, pitch: .45, dist: 4.5, fov: 50 }); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
  });
  return box;
};

/* L2: camera sliders */
W.camera = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🎚 دوربین مداری: با اسلایدرها بازی کن'),
    h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'همان فرمول <code>Position</code> که نوشتی. دنبال این باش که <b>Pitch</b> را از ۹۰° رد کنی.' }));
  const canvas = h('canvas'); const P = { yaw: 35, pitch: 23, dist: 4, fov: 50 };
  const readout = h('pre', { class: 'log' }); const warn = h('div', { class: 'fb', style: 'display:none;border:1px solid var(--warn)' });
  let clamp = true, sc = null;
  const defs = [['yaw', 'Yaw (درجه)', -180, 180, 1], ['pitch', 'Pitch (درجه)', -100, 100, 1], ['dist', 'Distance', .5, 12, .1], ['fov', 'FOV (درجه)', 20, 100, 1]];
  const outs = {}, ins = {};
  const rows = defs.map(([k, label, mn, mx, st]) => { const o = h('output', null, P[k]); outs[k] = o; const r = h('input', { type: 'range', min: mn, max: mx, step: st, value: P[k], 'aria-label': label, oninput: () => { P[k] = +r.value; update(); } }); ins[k] = r; return h('div', { class: 'row' }, h('label', null, label), r, o); });
  const cb = h('input', { type: 'checkbox', checked: true, onchange: () => { clamp = cb.checked; ins.pitch.min = clamp ? -86 : -100; ins.pitch.max = clamp ? 86 : 100; if (clamp) { P.pitch = Math.max(-86, Math.min(86, P.pitch)); ins.pitch.value = P.pitch; } update(); } });
  const lab = h('label', { class: 'row' }, cb, h('span', null, 'قفل Pitch روی ±۸۶° (همان Clamp در C#)'));
  ins.pitch.min = -86; ins.pitch.max = 86;
  function update() {
    for (const k in P) outs[k].textContent = P[k];
    const d = Math.PI / 180, e = sc ? sc.pos({ yaw: P.yaw * d, pitch: P.pitch * d, dist: P.dist }) : [0, 0, 0];
    readout.textContent = `Position = (${e.map(x => x.toFixed(2)).join(', ')})   Target = (0, 0.50, 0)\nYaw=${(P.yaw * d).toFixed(3)} rad   Pitch=${(P.pitch * d).toFixed(3)} rad`;
    const over = Math.abs(P.pitch) > 90; warn.style.display = over ? 'block' : 'none';
    warn.innerHTML = over ? '⚠ از ۹۰° گذشتی: دوربین از روی «قطب» رد شد و تصویر <b>وارونه</b> شد. چون بردار «بالا» (UnitY) از آن طرف دیده می‌شود. به همین دلیل در C# قفل گذاشتیم.' : '';
    if (sc) sc.draw({ yaw: P.yaw * d, pitch: P.pitch * d, dist: P.dist, fov: P.fov });
  }
  box.append(canvas, ...rows, lab, readout, warn);
  queueMicrotask(() => { try { sc = makeScene(canvas); } catch (e) { sc = null; } if (!sc) { canvas.remove(); noGL(box); return; } update(); });
  const onR = () => update(); window.addEventListener('resize', onR); cleanups.push(() => window.removeEventListener('resize', onR));
  return box;
};

/* generic: guess the output */
function guessWidget(title, code, q, opts, ans, explain) {
  const box = h('div', { class: 'widget' }, h('h4', null, '🤔 ' + title));
  box.append(h('pre', { class: 'log', style: 'font-size:.85rem', html: highlight(code, 'guess.cs') }), h('p', { html: q, style: 'margin:6px 0' }));
  const fb = h('div', { class: 'fb', 'aria-live': 'polite' }, 'یکی را انتخاب کن (حدس‌زدن اشکال ندارد!)');
  const btns = opts.map((t, i) => h('button', { class: 'opt', type: 'button', onclick: () => { btns.forEach(b => b.classList.remove('right', 'wrong')); btns[i].classList.add(i === ans ? 'right' : 'wrong'); fb.innerHTML = (i === ans ? '✅ درست! ' : '🙂 نه کاملاً. ') + explain; if (i !== ans) btns[ans].classList.add('right'); } }, h('span', { class: 'mono', style: 'direction:ltr;unicode-bidi:isolate' }, t)));
  box.append(...btns, fb); return box;
}
W.guess1 = () => guessWidget('خروجی را حدس بزن', 'GL.ClearColor(1f, 0f, 0f, 1f);\n// no GL.Clear(...) call after this', 'بدون صدا زدن <code>GL.Clear</code>، رنگ پس‌زمینه چه می‌شود؟', ['قرمز', 'تغییری نمی‌کند (رنگ فقط ذخیره می‌شود)', 'استثنا پرتاب می‌شود'], 1, '<code>ClearColor</code> فقط یک «حالت» را تنظیم می‌کند؛ پاک‌کردن واقعی کار <code>Clear</code> است. (محتوای قبلی بافر ممکن است بماند؛ تعریف‌نشده است.)');
W.guess2 = () => guessWidget('خروجی را حدس بزن', 'var cam = new OrbitCamera\n{ Yaw = 0, Pitch = 0, Distance = 4 }; // Target = (0, 0.5, 0)\nConsole.WriteLine(cam.Position);', 'چه چاپ می‌شود؟', ['(0, 0.5, 4)', '(4, 0.5, 0)', '(0, 4.5, 0)'], 0, 'x = cos(0)·sin(0) = 0 و y = sin(0) = 0 و z = cos(0)·cos(0) = 1. پس 4×(0,0,1) + (0,0.5,0). با تغییر Yaw دوربین به سمت X می‌رود.');

/* generic: order the lines (tap to place) with rule-based checking so valid alternatives pass */
function orderWidget(title, intro, items, rules) {
  const box = h('div', { class: 'widget' }, h('h4', null, '🧩 ' + title), h('p', { style: 'margin:0', html: intro }));
  const pool = h('div', { class: 'pool' }), answer = h('div', { class: 'answer', 'aria-label': 'ترتیب تو' }), fb = h('div', { class: 'fb', 'aria-live': 'polite' }, 'خط‌ها را به ترتیبی که اجرا می‌شوند بزن.');
  let seq = [];
  const shuffled = [...items].map((x, i) => ({ x, i, r: Math.random() })).sort((a, b) => a.r - b.r).map(o => o.x);
  const poolBtns = {};
  const renderAns = () => { answer.replaceChildren(...seq.map((id, n) => h('button', { class: 'line', type: 'button', title: 'برای برداشتن بزن', onclick: () => { seq.splice(n, 1); poolBtns[id].classList.remove('used'); renderAns(); } }, `${n + 1}. ` + items.find(i => i.id === id).t))); };
  shuffled.forEach(it => { const b = h('button', { class: 'line', type: 'button', onclick: () => { seq.push(it.id); b.classList.add('used'); renderAns(); } }, it.t); poolBtns[it.id] = b; pool.append(b); });
  const check = h('button', { class: 'btn pri', type: 'button', onclick: () => {
    if (seq.length < items.length) { fb.textContent = 'هنوز ' + (items.length - seq.length) + ' خط مانده.'; return; }
    const pos = id => seq.indexOf(id); const bad = rules.filter(([a, b]) => pos(a) > pos(b));
    fb.innerHTML = bad.length ? '🙂 تقریباً! ' + bad.map(r => r[2]).join(' ') : '✅ عالی! ترتیب معتبر است.';
  } }, 'بررسی');
  const reset = h('button', { class: 'btn', type: 'button', onclick: () => { seq = []; Object.values(poolBtns).forEach(b => b.classList.remove('used')); renderAns(); fb.textContent = 'از نو.'; } }, 'از نو');
  box.append(pool, h('div', { class: 'muted', style: 'font-size:.85rem' }, 'ترتیب تو:'), answer, h('div', { class: 'row' }, check, reset), fb); return box;
}
W.order1 = () => orderWidget('مرتب کن: ساخت یک برنامه‌ی شیدر', 'این خط‌ها در <code>ShaderProgram</code> هستند؛ به ترتیب درست بچین (یک شیدر + لینک).', [
  { id: 'cs', t: 'int s = GL.CreateShader(type);' }, { id: 'src', t: 'GL.ShaderSource(s, source);' }, { id: 'cmp', t: 'GL.CompileShader(s);' }, { id: 'chk', t: 'GL.GetShader(s, ShaderParameter.CompileStatus, out int ok);' },
  { id: 'cp', t: '_handle = GL.CreateProgram();' }, { id: 'att', t: 'GL.AttachShader(_handle, s);' }, { id: 'lnk', t: 'GL.LinkProgram(_handle);' }, { id: 'lchk', t: 'GL.GetProgram(_handle, GetProgramParameterName.LinkStatus, out int ok2);' }
], [['cs', 'src', 'اول باید شیدر ساخته شود تا سورس بگیرد.'], ['src', 'cmp', 'کامپایل بدون سورس بی‌معناست.'], ['cmp', 'chk', 'وضعیت را بعد از کامپایل بپرس.'], ['cp', 'att', 'اول برنامه را بساز، بعد شیدر را بچسبان.'], ['att', 'lnk', 'لینک بعد از attach.'], ['cmp', 'lnk', 'شیدرها باید قبل از لینک کامپایل شده باشند.'], ['lnk', 'lchk', 'وضعیت لینک بعد از لینک.']]);
W.order2 = () => orderWidget('مرتب کن: داخل OnRender', 'این هفت خط درون <code>OnRender</code> هستند. چند ترتیب معتبر هست؛ قاعده‌ها را رعایت کن.', [
  { id: 'cr', t: 'if (!_ready) CreateScene();' }, { id: 'vp', t: 'GL.Viewport(0, 0, w, h);' }, { id: 'cl', t: 'GL.Clear(ClearBufferMask.ColorBufferBit | ClearBufferMask.DepthBufferBit);' }, { id: 'dt', t: 'GL.Enable(EnableCap.DepthTest);' },
  { id: 'us', t: '_shader.Use();' }, { id: 'sm', t: '_shader.SetMatrix("uMvp", ...);' }, { id: 'dr', t: '_grid.Draw();' }
], [['cr', 'us', 'صحنه (و شیدر) باید قبل از استفاده ساخته شود.'], ['us', 'sm', '<code>Use</code> قبل از <code>SetMatrix</code>: uniform روی برنامه‌ی فعلی اثر می‌گذارد.'], ['sm', 'dr', 'ماتریس را قبل از رسم بفرست.'], ['cl', 'dr', 'اول پاک کن، بعد بکش.'], ['vp', 'dr', 'Viewport قبل از رسم.'], ['dt', 'dr', 'DepthTest قبل از رسم.'], ['cr', 'cl', 'CreateScene اول از همه.']]);

/* generic: clickable class diagram */
function diagramWidget(title, nodes) {
  const box = h('div', { class: 'widget' }, h('h4', null, '🗺 ' + title), h('p', { class: 'muted', style: 'margin:0', html: 'روی هر کلاس کلیک کن: می‌بینی چه کاری می‌کند، چه چیزی <b>نمی‌داند</b> و به چه کسی وصل است.' }));
  const detail = h('div', { class: 'detail', 'aria-live': 'polite' }, 'یک کلاس را انتخاب کن.');
  const els = {};
  const grid = h('div', { class: 'diagram' }, nodes.map(n => { const el = h('button', { class: 'node', type: 'button', onclick: () => select(n) }, h('b', null, n.name), h('small', null, n.kind)); els[n.name] = el; return el; }));
  function select(n) {
    Object.values(els).forEach(e => e.classList.remove('on', 'rel')); els[n.name].classList.add('on'); n.uses.forEach(u => els[u] && els[u].classList.add('rel'));
    detail.innerHTML = `<b class="mono" style="direction:ltr;unicode-bidi:isolate">${n.name}</b> <span class="muted">(${n.file})</span><br>${n.role}<br><b>نمی‌داند:</b> ${n.not}<br><b>استفاده می‌کند از:</b> ${n.uses.length ? n.uses.map(u => '<code>' + u + '</code>').join(' ') : 'هیچ‌کدام'}`;
  }
  box.append(grid, detail); return box;
}
W.diag1 = () => diagramWidget('نمودار کلاس‌های درس ۱', [
  { name: 'MainWindow', kind: 'View (فعلاً همه‌کاره)', file: 'MainWindow.xaml(.cs)', role: 'پنجره را می‌سازد، کنترل را Start می‌کند و در Render تنظیمات فریم را می‌دهد.', not: 'جزئیات VAO و شیدر را نمی‌داند.', uses: ['GLWpfControl', 'TriangleRenderer'] },
  { name: 'GLWpfControl', kind: 'کتابخانه (OpenTK)', file: 'پکیج NuGet', role: 'فریم‌بافر OpenGL را در WPF نشان می‌دهد و رویداد Render را با context فعال می‌فرستد.', not: 'نمی‌داند چه رسم می‌کنیم.', uses: [] },
  { name: 'TriangleRenderer', kind: 'کلاس موقتی', file: 'Rendering/TriangleRenderer.cs', role: 'رأس‌ها را به GPU می‌برد و می‌کشد.', not: 'نمی‌داند پنجره WPF است (فقط GL).', uses: ['ShaderProgram'] },
  { name: 'ShaderProgram', kind: 'کپسوله‌ساز GL', file: 'Rendering/ShaderProgram.cs', role: 'کامپایل و لینک شیدر و بررسی خطا.', not: 'نمی‌داند شیدر چه رسم می‌کند.', uses: [] }
]);
W.diag2 = () => diagramWidget('نمودار کلاس‌های پایان درس ۲', [
  { name: 'MainWindow', kind: 'View', file: 'MainWindow.xaml.cs', role: 'ورودی ماوس را می‌گیرد، در هر فریم ماتریس را حساب و رسم را سفارش می‌دهد.', not: 'ریاضی دوربین و جزئیات VAO را نمی‌داند.', uses: ['OrbitCamera', 'ShaderProgram', 'ColoredMesh', 'MeshFactory', 'Shaders'] },
  { name: 'OrbitCamera', kind: 'ریاضی خالص', file: 'Rendering/OrbitCamera.cs', role: 'از Yaw/Pitch/Distance ماتریس View و Projection می‌دهد.', not: 'هیچ چیز از GL، WPF و پنجره.', uses: [] },
  { name: 'ColoredMesh', kind: 'منبع GPU', file: 'Rendering/ColoredMesh.cs', role: 'یک آرایه‌ی رأس را به VBO/VAO می‌برد و رسم می‌کند.', not: 'نمی‌داند شکل مثلث است یا شبکه.', uses: [] },
  { name: 'MeshFactory', kind: 'کارخانه‌ی داده', file: 'Rendering/MeshFactory.cs', role: 'داده‌ی شکل‌ها (مثلث، شبکه) را می‌سازد.', not: 'نمی‌داند GPU چطور کار می‌کند؛ فقط ColoredMesh می‌سازد.', uses: ['ColoredMesh'] },
  { name: 'Shaders', kind: 'ثابت‌ها', file: 'Rendering/Shaders.cs', role: 'متن GLSL را یک‌جا نگه می‌دارد.', not: 'کامپایل را نمی‌داند.', uses: [] },
  { name: 'ShaderProgram', kind: 'کپسوله‌ساز GL', file: 'Rendering/ShaderProgram.cs', role: 'کامپایل/لینک و حالا <code>SetMatrix</code>.', not: 'محتوای شیدر را نمی‌داند.', uses: [] }
]);


/* ===== lesson 3 + 4 widgets (added in the lessons 3-4 run) ===== */

/* L3 hook: model-matrix order. 2D top-down view, row vectors like OpenTK: the LEFT matrix is applied first. */
W.modelOrder = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🎚 ترتیب ضرب: جابه‌جایی، چرخش، مقیاس'),
    h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'نمای دوبعدی از بالا (ریاضی همان است، یک بعد کمتر). بردار <b>سطری</b> است مثل OpenTK: ماتریسِ <b>چپ‌تر</b> اول اعمال می‌شود. نقطه‌ی زرد «مبدأ خود شیء» است؛ سبز = ترتیب درست، قرمز = ترتیب برعکس.' }));
  const canvas = h('canvas', { style: 'width:100%;height:230px;display:block;border-radius:8px;background:var(--code)' });
  const P = { tx: 2, rot: 40, sc: 1.5 };
  const out = h('pre', { class: 'log', 'aria-live': 'polite' });
  const mul = (a, b) => a.map((r, i) => b[0].map((_, j) => r.reduce((s, _v, k) => s + a[i][k] * b[k][j], 0)));
  const mats = () => { const t = P.rot * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
    return { S: [[P.sc, 0, 0], [0, P.sc, 0], [0, 0, 1]], R: [[c, s, 0], [-s, c, 0], [0, 0, 1]], T: [[1, 0, 0], [0, 1, 0], [P.tx, 0, 1]] }; };
  const apply = (p, M) => [p[0] * M[0][0] + p[1] * M[1][0] + M[2][0], p[0] * M[0][1] + p[1] * M[1][1] + M[2][1]];
  const shape = [[-.4, 0], [.4, 0], [0, 1.2]];
  function draw() {
    fitCanvas(canvas); const ctx = canvas.getContext('2d');
    const w = canvas.width, hh = canvas.height, u = hh / 7, ox = w * 0.3, oy = hh * 0.8, cs = getComputedStyle(document.body);
    const X = x => ox + x * u, Y = y => oy - y * u, col = n => cs.getPropertyValue(n).trim() || '#888';
    const { S, R, T } = mats(), good = mul(mul(S, R), T), bad = mul(mul(T, R), S), f = n => n.toFixed(2);
    const g = apply([0, 0], good), b = apply([0, 0], bad);
    out.textContent = `S·R·T  → مبدأ شیء: (${f(g[0])}, ${f(g[1])})   ← دقیقاً همان Tx که دادی\nT·R·S  → مبدأ شیء: (${f(b[0])}, ${f(b[1])})   ← جابه‌جایی هم چرخید و بزرگ شد`;
    if (!ctx) return;
    ctx.clearRect(0, 0, w, hh); ctx.lineWidth = 1; ctx.strokeStyle = col('--line');
    for (let i = -5; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(X(i), 0); ctx.lineTo(X(i), hh); ctx.stroke(); }
    for (let j = -1; j <= 6; j++) { ctx.beginPath(); ctx.moveTo(0, Y(j)); ctx.lineTo(w, Y(j)); ctx.stroke(); }
    const poly = (M, color, fill) => { ctx.beginPath(); shape.forEach((p, k) => { const q = apply(p, M); k ? ctx.lineTo(X(q[0]), Y(q[1])) : ctx.moveTo(X(q[0]), Y(q[1])); }); ctx.closePath(); ctx.fillStyle = color; ctx.strokeStyle = color; ctx.globalAlpha = fill ? .35 : 1; if (fill) ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = 2; ctx.stroke(); };
    poly([[1, 0, 0], [0, 1, 0], [0, 0, 1]], col('--muted'), false);
    poly(bad, col('--bad'), true); poly(good, col('--accent'), true);
    const dot = (M) => { const q = apply([0, 0], M); ctx.beginPath(); ctx.arc(X(q[0]), Y(q[1]), 5, 0, 7); ctx.fillStyle = '#ffd34d'; ctx.fill(); return q; };
    dot(good); dot(bad);
  }
  const defs = [['tx', 'Tx (جابه‌جایی)', -2, 4, .1], ['rot', 'چرخش (درجه)', 0, 360, 1], ['sc', 'مقیاس', .5, 2.5, .1]];
  const rows = defs.map(([k, label, mn, mx, st]) => { const o = h('output', null, P[k]); const r = h('input', { type: 'range', min: mn, max: mx, step: st, value: P[k], 'aria-label': label, oninput: () => { P[k] = +r.value; o.textContent = P[k]; draw(); } }); return h('div', { class: 'row' }, h('label', null, label), r, o); });
  box.append(canvas, ...rows, out);
  queueMicrotask(draw);
  const onR = () => draw(); window.addEventListener('resize', onR); cleanups.push(() => window.removeEventListener('resize', onR));
  return box;
};

W.guess3a = () => guessWidget('خروجی را حدس بزن', 'var v = new Vector4(1f, 0f, 0f, 1f);\nv *= Matrix4.CreateTranslation(1f, 1f, 0f);\nConsole.WriteLine($"{v.X}, {v.Y}, {v.Z}");', 'چه چاپ می‌شود؟', ['2, 1, 0', '1, 1, 0', '0, 1, 0'], 0, 'انتقال به x و y یکی اضافه می‌کند، چون <code>w = 1</code> است (نقطه). این همان مثال آموزش رسمی OpenTK است. جهت‌ها <code>w = 0</code> دارند و جابه‌جا نمی‌شوند.');
W.guess3b = () => guessWidget('خروجی را حدس بزن', 'var p = new Vector4(1f, 0f, 0f, 1f);\nvar s = Matrix4.CreateScale(2f);\nvar t = Matrix4.CreateTranslation(1f, 0f, 0f);\nConsole.WriteLine((p * s * t).X);', 'چه چاپ می‌شود؟', ['3', '4', '2'], 0, 'بردار سطری است: اول Scale (۱→۲) و بعد Translation (۲→۳). اگر <code>p * t * s</code> بنویسی ۴ می‌شود. این را با تست واقعی اجرا کردیم (قدم ۴).');
W.order3 = () => orderWidget('مرتب کن: رسم یک مثلث در هر فریم', 'این شش خط در <code>OnRender</code> و <code>DrawTriangle</code> هستند. چند ترتیب معتبر هست؛ قاعده‌ها را رعایت کن.', [
  { id: 'cl', t: 'GL.Clear(ClearBufferMask.ColorBufferBit | ClearBufferMask.DepthBufferBit);' }, { id: 'sp', t: '_left.YawDegrees += 45f * (float)delta.TotalSeconds;' },
  { id: 'vp', t: 'var viewProj = _camera.View * _camera.Projection((float)w / h);' }, { id: 'us', t: '_shader.Use();' },
  { id: 'sm', t: '_shader.SetMatrix("uMvp", model.ToMatrix() * viewProj);' }, { id: 'dr', t: '_triangle.Draw();' }
], [['sp', 'sm', 'اول زاویه را به‌روز کن، بعد ماتریس را بساز.'], ['vp', 'sm', '<code>viewProj</code> باید قبل از استفاده ساخته شود.'], ['us', 'sm', '<code>Use</code> قبل از <code>SetMatrix</code>.'], ['sm', 'dr', 'ماتریس قبل از رسم.'], ['cl', 'dr', 'اول پاک کن، بعد بکش.']]);
W.diag3 = () => diagramWidget('نمودار پایان درس ۳', [
  { name: 'MainWindow', kind: 'View', file: 'MainWindow.xaml.cs', role: 'هر فریم Transformها را می‌چرخاند و برای هر شیء <code>Model * View * Projection</code> را می‌فرستد.', not: 'فرمول ماتریس‌ها را نمی‌داند.', uses: ['Transform', 'OrbitCamera', 'ColoredMesh', 'ShaderProgram'] },
  { name: 'Transform', kind: 'ریاضی خالص (جدید)', file: 'Rendering/Transform.cs', role: 'Position، YawDegrees و Scale را به یک Matrix4 تبدیل می‌کند.', not: 'GL، پنجره و مش را نمی‌داند.', uses: [] },
  { name: 'OrbitCamera', kind: 'ریاضی خالص', file: 'Rendering/OrbitCamera.cs', role: 'ماتریس View و Projection.', not: 'هر چیز مربوط به GL.', uses: [] },
  { name: 'TreeMaker.Tests', kind: 'پروژه‌ی تست (جدید)', file: 'app/TreeMaker.Tests', role: 'فقط فایل‌های ریاضی خالص را کامپایل می‌کند و رفتارشان را می‌آزماید.', not: 'WPF و OpenGL را نمی‌شناسد؛ روی هر سیستم‌عامل اجرا می‌شود.', uses: ['Transform', 'OrbitCamera'] },
  { name: 'ColoredMesh', kind: 'منبع GPU', file: 'Rendering/ColoredMesh.cs', role: 'یک مثلث و یک شبکه؛ مثلث دوبار با Model متفاوت رسم می‌شود.', not: 'مکان خود را نمی‌داند (Transform بیرون از آن است).', uses: [] },
  { name: 'ShaderProgram', kind: 'کپسوله‌ساز GL', file: 'Rendering/ShaderProgram.cs', role: 'uniform را می‌فرستد.', not: 'معنی ماتریس را نمی‌داند.', uses: [] }
]);

/* L4 hook: simple diffuse light on the six cube faces */
W.lightDemo = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '💡 نور ساده: روشنایی هر وجه = ۰٫۲۵ + ۰٫۷۵ × max(dot(نرمال, جهت نور), 0)'),
    h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'شش وجه مکعب، شش نرمال. مکعب را بچرخان و ببین کدام وجه روشن‌تر می‌شود. بعد تیک «نرمال را نچرخان» را بزن: همان باگی که با فراموش‌کردن <code>* mat3(uModel)</code> در شیدر می‌بینی.' }));
  const S = { az: 40, el: 55, yaw: 0, bug: false };
  const faces = [['+X', [1, 0, 0]], ['−X', [-1, 0, 0]], ['+Y (بالا)', [0, 1, 0]], ['−Y (پایین)', [0, -1, 0]], ['+Z', [0, 0, 1]], ['−Z', [0, 0, -1]]];
  const bars = faces.map(([n]) => ({ i: h('i'), o: h('output', null, '0'), n }));
  const list = h('div', null, bars.map(b => h('div', { class: 'row' }, h('span', { class: 'mono', style: 'min-width:6.5em;direction:ltr;unicode-bidi:isolate' }, b.n), h('div', { class: 'pbar', style: 'flex:1' }, b.i), b.o)));
  function update() {
    const az = S.az * Math.PI / 180, el = S.el * Math.PI / 180, th = S.yaw * Math.PI / 180;
    const L = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
    faces.forEach(([_, n], k) => {
      const r = S.bug ? n : [n[0] * Math.cos(th) + n[2] * Math.sin(th), n[1], -n[0] * Math.sin(th) + n[2] * Math.cos(th)]; // row-vector Ry, as OpenTK
      const b = .25 + .75 * Math.max(r[0] * L[0] + r[1] * L[1] + r[2] * L[2], 0);
      bars[k].i.style.width = Math.round(b * 100) + '%'; bars[k].o.textContent = b.toFixed(2);
    });
  }
  const defs = [['az', 'جهت نور (درجه)', 0, 360, 1], ['el', 'ارتفاع نور (درجه)', 0, 90, 1], ['yaw', 'چرخش مکعب (درجه)', 0, 360, 1]];
  const rows = defs.map(([k, label, mn, mx, st]) => { const o = h('output', null, S[k]); const r = h('input', { type: 'range', min: mn, max: mx, step: st, value: S[k], 'aria-label': label, oninput: () => { S[k] = +r.value; o.textContent = S[k]; update(); } }); return h('div', { class: 'row' }, h('label', null, label), r, o); });
  const chk = h('input', { type: 'checkbox', onchange: () => { S.bug = chk.checked; update(); } });
  box.append(...rows, h('label', { class: 'chk' }, chk, h('span', null, 'نرمال را نچرخان (باگ)')), list); update(); return box;
};

/* L4 step 2: what does an index buffer save, and why 24 not 8? */
W.indexCost = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🧮 مکعب: چند رأس و چند بایت؟'), h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'هر رأس ما ۶ عدد float = ۲۴ بایت است (موقعیت + نرمال). هر ایندکس <code>uint</code> = ۴ بایت.' }));
  const modes = [
    { n: 'بدون ایندکس (DrawArrays)', v: 36, i: 0, note: 'هر مثلث ۳ رأس کامل دارد؛ هر گوشه چند بار تکرار می‌شود. ساده، ولی پرتکرار.' },
    { n: 'ایندکس + ۸ رأس مشترک', v: 8, i: 36, note: '⚠ کم‌حجم‌ترین، ولی برای ما غلط: هر گوشه فقط یک نرمال می‌تواند داشته باشد، پس نور لبه‌ها «نرم» و اشتباه می‌شود.' },
    { n: 'ایندکس + ۲۴ رأس (انتخاب ما)', v: 24, i: 36, note: 'هر وجه ۴ رأس خودش را با نرمال خودش دارد؛ ایندکس‌ها فقط دو مثلثِ هر وجه را می‌سازند.' }
  ];
  const fb = h('div', { class: 'fb', 'aria-live': 'polite' }, 'یک گزینه را انتخاب کن.');
  const btns = modes.map((m, k) => h('button', { class: 'opt', type: 'button', onclick: () => { btns.forEach(b => b.classList.remove('right')); btns[k].classList.add('right'); fb.innerHTML = `<b>${m.v}</b> رأس × ۲۴ + <b>${m.i}</b> ایندکس × ۴ = <b>${m.v * 24 + m.i * 4}</b> بایت.<br>${m.note}`; } }, m.n));
  box.append(...btns, fb); return box;
};
W.order4 = () => orderWidget('مرتب کن: ساخت IndexedMesh', 'این هفت خط در سازنده‌ی <code>IndexedMesh</code> هستند. نکته‌ی اصلی: VAO صاحب اتصال EBO است.', [
  { id: 'vao', t: 'GL.BindVertexArray(_vao);' }, { id: 'bv', t: 'GL.BindBuffer(BufferTarget.ArrayBuffer, _vbo);' }, { id: 'dv', t: 'GL.BufferData(BufferTarget.ArrayBuffer, ...);' },
  { id: 'be', t: 'GL.BindBuffer(BufferTarget.ElementArrayBuffer, _ebo);' }, { id: 'de', t: 'GL.BufferData(BufferTarget.ElementArrayBuffer, ...);' },
  { id: 'ptr', t: 'GL.VertexAttribPointer(0, 3, ...);' }, { id: 'en', t: 'GL.EnableVertexAttribArray(0);' }
], [['vao', 'be', 'VAO باید قبل از EBO بسته شود؛ EBO به VAO فعلی وصل می‌شود.'], ['vao', 'bv', 'VAO اول از همه.'], ['bv', 'dv', 'اول bind، بعد داده.'], ['be', 'de', 'اول bind، بعد داده.'], ['bv', 'ptr', '<code>VertexAttribPointer</code> به VBO فعلی اشاره می‌کند؛ پس VBO قبل از آن bind باشد.'], ['dv', 'ptr', 'داده قبل از توضیح چیدمانش.'], ['ptr', 'en', 'اول تعریف، بعد فعال‌سازی.']]);
W.guess4 = () => guessWidget('خروجی را حدس بزن', '// data.Vertices.Length == 144 floats (24 vertices)\n// data.Indices.Length  == 36\nGL.DrawElements(PrimitiveType.Triangles, ???, DrawElementsType.UnsignedInt, 0);', 'به‌جای ??? چه عددی باید باشد؟', ['36 (تعداد ایندکس‌ها)', '24 (تعداد رأس‌ها)', '144 (تعداد floatها)'], 0, 'آموزش رسمی OpenTK: آرگومان دوم «تعداد چیزهایی است که رسم می‌شود» و برای EBO همان طول آرایه‌ی ایندکس است. هر ۳ ایندکس یک مثلث می‌سازد.');
W.guessNormal = () => guessWidget('خروجی را حدس بزن', '// vertex shader, mistake: the normal is NOT rotated\nvNormal = aNormal;            // forgot: * mat3(uModel)\n// the cube spins, the light stays fixed in the world', 'روی صفحه چه می‌بینی؟', ['روشنایی هر وجه ثابت می‌ماند؛ انگار نور همراه مکعب می‌چرخد', 'مکعب سیاه می‌شود', 'شیدر کامپایل نمی‌شود'], 0, 'نرمال هنوز در «فضای خود شیء» است ولی نور در «فضای جهان»؛ چرخش مکعب در dot دیده نمی‌شود. شیدر خطا نمی‌دهد؛ فقط نور اشتباه است. با ویجت بالای درس خودت امتحانش کن.');
W.diag4 = () => diagramWidget('نمودار پایان درس ۴ (SRP: «چه» جدا از «چطور» جدا از «کِی»)', [
  { name: 'MeshData', kind: 'داده‌ی خالص (جدید)', file: 'Rendering/MeshData.cs', role: 'آرایه‌ی رأس (موقعیت+نرمال) و آرایه‌ی ایندکس. فقط داده.', not: 'GL و GPU را نمی‌داند.', uses: [] },
  { name: 'Primitives', kind: 'کارخانه‌ی ریاضی (جدید)', file: 'Rendering/Primitives.cs', role: '<code>Cube()</code> را به‌صورت MeshData می‌سازد؛ تست‌پذیر.', not: 'نمی‌داند داده کجا می‌رود.', uses: ['MeshData'] },
  { name: 'IndexedMesh', kind: 'منبع GPU (جدید)', file: 'Rendering/IndexedMesh.cs', role: 'MeshData را به VBO + EBO + VAO می‌برد و با DrawElements می‌کشد.', not: 'شکل، رنگ یا نور را نمی‌داند.', uses: ['MeshData'] },
  { name: 'ShaderProgram', kind: 'کپسوله‌ساز GL', file: 'Rendering/ShaderProgram.cs', role: 'حالا <code>SetVector3</code> هم دارد.', not: 'معنی uniformها را نمی‌داند.', uses: [] },
  { name: 'Transform', kind: 'ریاضی خالص', file: 'Rendering/Transform.cs', role: 'جای مکعب؛ هم برای <code>uMvp</code> و هم برای <code>uModel</code>.', not: 'GL را نمی‌داند.', uses: [] },
  { name: 'MainWindow', kind: 'View (تصمیم «کِی»)', file: 'MainWindow.xaml.cs', role: 'هر فریم تصمیم می‌گیرد چه چیزی با کدام شیدر و ماتریس رسم شود.', not: 'چیدمان VBO/EBO و فرمول نور را نمی‌داند.', uses: ['IndexedMesh', 'Primitives', 'ShaderProgram', 'Transform'] }
]);

/* ===== lesson 5 widgets (added in the lesson 5 run) ===== */

/* L5 hook: the three places of git. v = file on disk, i = staging, h = last commit (letters = versions). */
W.gitAreas = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 سه جای git: دیسک، staging، تاریخچه'),
    h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'یک فایل (<code>Transform.cs</code>) و سه جا برای نسخه‌هایش. امتحان کن: <b>ویرایش ← add ← ویرایش دوباره ← commit</b> و ببین کدام نسخه وارد تاریخچه شد. اشتباه‌کردن اینجا هیچ هزینه‌ای ندارد.' }));
  const st = { v: 0, i: 0, h: 0, log: ['A'] };
  const L = n => String.fromCharCode(65 + n);
  const cell = (title, sub) => { const o = h('b', { style: 'font-size:1.5rem' }); return { o, el: h('div', { style: 'flex:1;min-width:110px;text-align:center;padding:8px;border:2px solid var(--line);border-radius:12px;background:var(--panel)' }, h('small', { class: 'muted' }, title), h('div', null, o), h('small', { class: 'muted' }, sub)) }; };
  const cw = cell('دیسک (working tree)', 'ویرایش اینجا'), ci = cell('staging', 'commit بعدی از اینجا'), ch = cell('تاریخچه (آخرین commit)', 'ثبت‌شده');
  const row = h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin:8px 0' }, cw.el, ci.el, ch.el);
  const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const fb = h('div', { class: 'fb', 'aria-live': 'polite' }, 'با «ویرایش» شروع کن.');
  function paint(msg) {
    cw.o.textContent = L(st.v); ci.o.textContent = L(st.i); ch.o.textContent = L(st.h);
    const staged = st.i !== st.h, unstaged = st.v !== st.i;
    let s = 'On branch main\n';
    if (staged) s += 'Changes to be committed:\n  (use "git restore --staged <file>..." to unstage)\n\tmodified:   Transform.cs\n\n';
    if (unstaged) s += 'Changes not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n\tmodified:   Transform.cs\n';
    if (!staged && !unstaged) s += 'nothing to commit, working tree clean';
    out.textContent = '$ git status\n' + s.trimEnd() + '\n\n$ git log --oneline\n' + st.log.map(x => 'commit with version ' + x).reverse().join('\n');
    if (msg) fb.innerHTML = msg;
  }
  const btn = (label, fn) => h('button', { class: 'btn', type: 'button', onclick: fn }, label);
  const bar = h('div', { class: 'row', style: 'flex-wrap:wrap' },
    btn('✏️ ویرایش فایل', () => { if (st.v >= 20) return; st.v++; paint('فقط <b>دیسک</b> عوض شد. نه staging خبر دارد نه تاریخچه.'); }),
    btn('git add', () => { if (st.i === st.v) { paint('چیزی برای add نبود: staging همین حالا همان نسخه‌ی دیسک است.'); return; } st.i = st.v; paint(`نسخه‌ی <b>${L(st.v)}</b> وارد staging شد. add یعنی «عکس از همین لحظه».`); }),
    btn('git commit', () => { if (st.i === st.h) { paint('<b>چیزی در staging نیست</b>؛ commit چیزی ثبت نمی‌کند، حتی اگر دیسک ویرایش شده باشد.'); return; } st.h = st.i; st.log.push(L(st.h)); paint(`نسخه‌ی <b>${L(st.h)}</b> ثبت شد.` + (st.v !== st.i ? ` ولی روی دیسک نسخه‌ی <b>${L(st.v)}</b> است که هنوز ثبت نشده؛ دوباره add کن.` : '')); }),
    btn('git restore --staged', () => { if (st.i === st.h) { paint('در staging چیزی نبود که برگردد.'); return; } st.i = st.h; paint('staging به آخرین commit برگشت؛ <b>ویرایش‌هایت روی دیسک سالم ماند</b>.'); }),
    btn('از نو', () => { st.v = st.i = st.h = 0; st.log = ['A']; paint('از نو.'); }));
  box.append(row, bar, out, fb); paint(); return box;
};

W.guess5a = () => guessWidget('خروجی را حدس بزن', '# file is version A in the last commit\n# edit -> B,  git add file,  edit -> C\ngit commit -m "x"', 'کدام نسخه وارد تاریخچه می‌شود؟', ['B (نسخه‌ای که add شد)', 'C (آخرین نسخه‌ی روی دیسک)', 'commit خطا می‌دهد'], 0, 'commit از staging ساخته می‌شود. نسخه‌ی C روی دیسک می‌ماند و در <code>git status</code> زیر «Changes not staged for commit» می‌آید. این را روی مخزن موقت اجرا کردیم؛ با ویجت بالا هم امتحانش کن.');
W.guess5b = () => guessWidget('خروجی را حدس بزن', 'git add -A\ngit diff --cached | grep -i "ghp_\\|token"\n# the terminal prints nothing', 'سکوت یعنی چه؟', ['در خط‌های تغییریافته‌ی staging این دو الگو پیدا نشد؛ ولی رازی با شکل دیگر را نمی‌بیند', 'commit قطعاً امن است', 'grep خراب شده است'], 0, '<code>grep</code> وقتی چیزی پیدا نکند چیزی چاپ نمی‌کند (با کد خروج ۱). پس این بررسی «شبکه‌ی ایمنی» است نه «تضمین»؛ برای همین <code>.gitignore</code> و credential helper هم لازم‌اند.');
W.guess5c = () => guessWidget('خروجی را حدس بزن', 'git switch --detach lesson-4-done\n# ...edit a file...\ngit commit -am "quick fix"\ngit switch main', 'commit «quick fix» چه می‌شود؟', ['به هیچ شاخه‌ای تعلق ندارد و فقط با hash پیدا می‌شود', 'tag به آن commit می‌رود', 'به main اضافه می‌شود'], 0, 'Pro Git: در detached HEAD، tag همان‌جا می‌ماند و commit جدید به هیچ شاخه‌ای تعلق ندارد، مگر با hash دقیق. اگر ارزش نگه‌داشتن دارد، همان لحظه <code>git switch -c نام</code> بزن (مستندات git-switch).');
W.order5 = () => orderWidget('مرتب کن: یک آزمایش با شاخه', 'این شش دستور یک آزمایش کامل‌اند (آزمایش خوب شد و می‌خواهیم نگهش داریم). چند ترتیب معتبر هست؛ قاعده‌ها را رعایت کن.', [
  { id: 'sw', t: 'git switch -c experiment/quaternion' }, { id: 'ad', t: 'git add -A' }, { id: 'cm', t: 'git commit -m "try: quaternion yaw"' },
  { id: 'bk', t: 'git switch main' }, { id: 'mg', t: 'git merge experiment/quaternion' }, { id: 'dl', t: 'git branch -d experiment/quaternion' }
], [['sw', 'ad', 'اول شاخه‌ی تازه، بعد کار روی آن؛ وگرنه تغییرها روی <code>main</code> می‌روند.'], ['ad', 'cm', '<code>add</code> قبل از <code>commit</code>: commit فقط staging را می‌گیرد.'], ['cm', 'bk', 'قبل از رفتن به main کارت را commit کن.'], ['bk', 'mg', 'merge روی شاخه‌ای انجام می‌شود که در آن هستی؛ ما می‌خواهیم داخل <code>main</code> ادغام کنیم.'], ['mg', 'dl', '<code>-d</code> تا merge نکرده‌ای امتناع می‌کند (not fully merged).']]);

/* ===== lessons 6-8 widgets (added in the run 4) ===== */
const selStyle = 'background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:3px 8px';
const miniCell = (title, valueEl, sub) => h('div', { style: 'flex:1;min-width:120px;text-align:center;padding:8px;border:2px solid var(--line);border-radius:12px;background:var(--panel)' }, h('small', { class: 'muted' }, title), h('div', { style: 'font-size:1.4rem' }, valueEl), sub ? h('small', { class: 'muted' }, sub) : null);
function logger(n) { const el = h('pre', { class: 'log', 'aria-live': 'polite' }); const lines = []; return { el, add(t) { lines.push(t); if (lines.length > n) lines.shift(); el.textContent = lines.join('\n'); }, clear() { lines.length = 0; el.textContent = ''; } }; }

/* L6 hook: who tells the UI that the ViewModel changed? */
W.pcSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: UI از کجا خبردار می‌شود؟'),
    h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'اسلایدر یک View است و <code>CubeSpeed</code> در ViewModel. نوع setter را انتخاب کن، بعد از «کد» مقدار را عوض کن و ببین اسلایدر جابه‌جا می‌شود یا نه. اسلایدر را هم خودت بکش.' }));
  const st = { vm: 20, ui: 20, mode: 'set', events: 0 };
  const lg = logger(6), fb = h('div', { class: 'fb', 'aria-live': 'polite' }, 'یک دکمه را بزن.');
  const vmOut = h('b'), uiOut = h('b'), evOut = h('b');
  const modes = [['set', 'setter با SetProperty'], ['plain', 'setter ساده (فقط فیلد)']];
  const slider = h('input', { type: 'range', min: 0, max: 180, step: 5, value: 20, 'aria-label': 'اسلایدر در UI', style: 'flex:1;min-width:160px', oninput: e => fromUi(+e.target.value) });
  const paint = () => { vmOut.textContent = st.vm; uiOut.textContent = st.ui; evOut.textContent = st.events; slider.value = st.ui; };
  const modeBtns = modes.map(([k, t]) => h('button', { class: 'btn', type: 'button', 'aria-pressed': String(k === st.mode), onclick: () => { st.mode = k; modeBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(modes[i][0] === k))); fb.textContent = 'حالت: ' + t; } }, t));
  function fromUi(v) {
    st.ui = v; lg.add(`Slider → Binding → vm.CubeSpeed = ${v};`);
    if (st.mode === 'set') { if (v !== st.vm) { st.vm = v; st.events++; lg.add('  SetProperty → true → PropertyChanged("CubeSpeed")'); } }
    else { st.vm = v; lg.add('  setter ساده: فقط فیلد عوض شد، رویدادی نیامد'); }
    fb.textContent = 'کشیدن اسلایدر همیشه ViewModel را عوض می‌کند (جهت هدف ← منبع)، چه رویداد باشد چه نه.'; paint();
  }
  function fromCode(v) {
    lg.add(`vm.CubeSpeed = ${v};`);
    if (st.mode === 'plain') { st.vm = v; lg.add('  فقط فیلد عوض شد؛ هیچ رویدادی نیامد'); fb.innerHTML = `⚠ ViewModel شد <b>${v}</b> ولی اسلایدر هنوز <b>${st.ui}</b> را نشان می‌دهد: UI خبردار نشد.`; }
    else if (v === st.vm) { lg.add('  SetProperty → false (مقدار برابر) → بدون رویداد'); fb.textContent = 'مقدار برابر بود؛ هیچ رویدادی نیامد و UI دست نخورد.'; }
    else { st.vm = v; st.ui = v; st.events++; lg.add('  SetProperty → true → PropertyChanged("CubeSpeed") → اسلایدر جابه‌جا شد'); fb.textContent = '✅ رویداد آمد و Binding اسلایدر را به‌روز کرد.'; }
    paint();
  }
  const btn = (t, fn) => h('button', { class: 'btn', type: 'button', onclick: fn }, t);
  box.append(h('div', { class: 'row' }, h('span', { class: 'muted' }, 'نوع setter:'), ...modeBtns),
    h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin:8px 0' }, miniCell('ViewModel.CubeSpeed', vmOut, 'در حافظه'), miniCell('آنچه UI نشان می‌دهد', uiOut, 'Slider'), miniCell('رویدادهای PropertyChanged', evOut)),
    h('div', { class: 'row' }, h('span', { class: 'muted' }, 'اسلایدر (UI):'), slider),
    h('div', { class: 'row', style: 'flex-wrap:wrap' }, btn('کد: vm.CubeSpeed = 90', () => fromCode(90)), btn('کد: vm.CubeSpeed = 20', () => fromCode(20)), btn('کد: دوباره همان مقدار فعلی', () => fromCode(st.vm)),
      btn('از نو', () => { st.vm = st.ui = 20; st.events = 0; lg.clear(); fb.textContent = 'از نو.'; paint(); })),
    lg.el, fb);
  paint(); return box;
};
W.diag6 = () => diagramWidget('نمودار MVVM در پایان قدم ۲ (فلش‌ها = «استفاده می‌کند از»)', [
  { name: 'MainWindow.xaml', kind: 'View (ظاهر)', file: 'MainWindow.xaml', role: 'اسلایدر و چیدمان پنجره؛ با Binding به ViewModel وصل است.', not: 'مقدار سرعت و منطق را نمی‌داند؛ فقط نام ویژگی (<code>CubeSpeed</code>) را.', uses: ['SceneViewModel'] },
  { name: 'MainWindow (code-behind)', kind: 'View + رندر', file: 'MainWindow.xaml.cs', role: '<code>DataContext</code> را می‌گذارد و در <code>DrawCube</code> سرعت را می‌خواند.', not: 'سرعت را خودش نگه نمی‌دارد.', uses: ['SceneViewModel', 'Transform'] },
  { name: 'SceneViewModel', kind: 'ViewModel (جدید)', file: 'ViewModels/SceneViewModel.cs', role: 'سرعت را نگه می‌دارد و با <code>SetProperty</code> خبر می‌دهد.', not: '<code>Slider</code>، <code>Window</code> و OpenGL را نمی‌شناسد.', uses: ['ObservableObject'] },
  { name: 'ObservableObject', kind: 'پایه‌ی پکیج', file: 'CommunityToolkit.Mvvm', role: '<code>INotifyPropertyChanged</code> و <code>SetProperty</code> را آماده می‌دهد.', not: 'نمی‌داند ViewModel چه ویژگی‌هایی دارد.', uses: [] },
  { name: 'Transform', kind: 'Model (ریاضی)', file: 'Rendering/Transform.cs', role: 'زاویه‌ی چرخش مکعب (<code>YawDegrees</code>) را نگه می‌دارد.', not: 'ViewModel و UI را نمی‌شناسد.', uses: [] }
]);
W.guess6a = () => guessWidget('خروجی را حدس بزن', 'var vm = new SceneViewModel(); // CubeSpeed == 20\nvm.PropertyChanged += (_, e) => Console.WriteLine(e.PropertyName);\nvm.CubeSpeed = 20;\nvm.CubeSpeed = 45;', 'چه چاپ می‌شود؟', ['CubeSpeed (یک بار)', 'CubeSpeed (دو بار)', 'چیزی چاپ نمی‌شود'], 0, 'خط سوم مقدار برابر است: <code>SetProperty</code> رویدادی نمی‌فرستد. خط چهارم مقدار را عوض می‌کند: یک رویداد. (تست <code>SettingTheSameValue_RaisesNothing</code> همین را تأیید می‌کند.)');
W.guess6b = () => guessWidget('خروجی را حدس بزن', '// inside SceneViewModel.cs (linked into the test project)\nset { MessageBox.Show("speed changed"); SetProperty(ref _cubeSpeed, value); }', 'پروژه‌ی تست (<code>net11.0</code>، لینوکس) چه می‌شود؟', ['کامپایل نمی‌شود: <code>System.Windows</code> در آن نیست', 'کامپایل می‌شود ولی تست‌ها <code>MessageBox</code> را رد می‌کنند', 'کامپایل می‌شود و پنجره‌ی پیام نشان می‌دهد'], 0, 'پروژه‌ی تست WPF ندارد، پس نوع <code>MessageBox</code> پیدا نمی‌شود. (⚠ این را عمداً امتحان نکردیم؛ دلیلش <code>TargetFramework</code> است.) نتیجه‌ی طراحی: ViewModel را بدون UI نگه دار تا تست‌پذیر بماند.');

/* L7 hook: Mode x UpdateSourceTrigger simulator */
W.bindSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 شبیه‌ساز Binding: جهت و زمان‌بندی'),
    h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'منبع = <code>vm.CubeSpeed</code> و هدف = یک <code>TextBox</code>. <code>Mode</code> و <code>UpdateSourceTrigger</code> را انتخاب کن؛ بعد در کادر تایپ کن، بیرونش کلیک کن (Tab)، یا از «کد» منبع را عوض کن. حتی <code>abc</code> تایپ کن.' }));
  const st = { src: 20, tgt: '20', mode: 'TwoWay', trig: 'LostFocus' };
  const lg = logger(8), srcOut = h('b', { class: 'mono' }), fb = h('div', { class: 'fb', 'aria-live': 'polite' });
  const pushes = () => st.mode === 'TwoWay' || st.mode === 'OneWayToSource';
  const pulls = () => st.mode === 'TwoWay' || st.mode === 'OneWay';
  const paint = () => { srcOut.textContent = st.src; };
  const input = h('input', { type: 'text', value: '20', 'aria-label': 'TextBox (هدف)', style: 'direction:ltr;width:9em;padding:4px 8px;border-radius:8px;border:1px solid var(--line);background:var(--panel)',
    oninput: e => { st.tgt = e.target.value; lg.add(`تایپ: Text = «${st.tgt}»`); if (!pushes()) lg.add(`  Mode=${st.mode}: هدف ← منبع خاموش است؛ منبع دست نخورد`); else if (st.trig === 'PropertyChanged') push('با هر کلید (PropertyChanged)'); else lg.add(`  منتظر ${st.trig === 'LostFocus' ? 'از دست رفتن فوکوس' : 'UpdateSource()'}…`); },
    onchange: () => { if (pushes() && st.trig === 'LostFocus') push('فوکوس رفت (LostFocus)'); } });
  function push(why) {
    const t = st.tgt.trim(), n = Number(t);
    if (t === '' || Number.isNaN(n)) { lg.add(`  ${why}: تبدیل «${st.tgt}» به عدد شکست خورد ← منبع دست نخورد (خطای اعتبارسنجی)`); return; }
    st.src = n; lg.add(`  ${why}: vm.CubeSpeed = ${n}`); paint();
  }
  const sel = (opts, key, label) => h('label', { class: 'row', style: 'margin:0' }, h('span', { class: 'muted' }, label), h('select', { style: selStyle, 'aria-label': label, onchange: e => { st[key] = e.target.value; reset(`${key === 'mode' ? 'Mode' : 'UpdateSourceTrigger'} = ${st[key]}`); } }, opts.map(o => h('option', { value: o, selected: st[key] === o }, o))));
  function reset(msg) { st.src = 20; st.tgt = '20'; input.value = '20'; lg.clear(); lg.add('— ' + msg + ' (همه چیز از نو: منبع = 20)'); fb.innerHTML = describe(); paint(); }
  function describe() {
    const a = pulls() ? 'منبع ← هدف: بله' : st.mode === 'OneTime' ? 'منبع ← هدف: فقط در شروع' : 'منبع ← هدف: نه';
    const b = pushes() ? `هدف ← منبع: بله (${st.trig})` : 'هدف ← منبع: نه';
    return `<b>${st.mode}</b>: ${a} · ${b}`;
  }
  const btn = (t, fn) => h('button', { class: 'btn', type: 'button', onclick: fn }, t);
  box.append(h('div', { class: 'row', style: 'flex-wrap:wrap' }, sel(['TwoWay', 'OneWay', 'OneTime', 'OneWayToSource'], 'mode', 'Mode:'), sel(['LostFocus', 'PropertyChanged', 'Explicit'], 'trig', 'UpdateSourceTrigger:')),
    h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0' }, miniCell('منبع: vm.CubeSpeed', srcOut), h('div', { class: 'card', style: 'padding:8px 12px' }, h('small', { class: 'muted' }, 'هدف: TextBox'), h('div', null, input))),
    h('div', { class: 'row', style: 'flex-wrap:wrap' },
      btn('کد: vm.CubeSpeed += 10', () => { st.src += 10; lg.add(`vm.CubeSpeed = ${st.src}  // PropertyChanged می‌آید`); if (pulls()) { st.tgt = String(st.src); input.value = st.tgt; lg.add('  Binding: هدف به‌روز شد'); } else lg.add(`  Mode=${st.mode}: هدف به‌روز نشد (کنترل خبری نگرفت)`); paint(); }),
      btn('UpdateSource()', () => { if (!pushes()) lg.add('UpdateSource(): این Mode منبع را عوض نمی‌کند.'); else if (st.trig !== 'Explicit') lg.add('UpdateSource(): لازم نیست؛ فقط برای Explicit است.'); else push('UpdateSource() صدا زده شد'); }),
      btn('از نو', () => reset('از نو'))),
    lg.el, fb);
  fb.innerHTML = describe(); paint(); return box;
};
W.guess7a = () => guessWidget('خروجی را حدس بزن', '<Slider ... Value="{Binding CubeSpeed, Mode=OneWay}" />\n<!-- you drag the slider thumb with the mouse -->', 'سرعت واقعی چرخش مکعب چه می‌شود؟', ['عوض نمی‌شود: جهت هدف ← منبع خاموش است و ViewModel هیچ‌وقت مقدار جدید را نمی‌گیرد', 'مکعب تند می‌شود ولی TextBox عوض نمی‌شود', 'برنامه هنگام کشیدن خطا می‌دهد'], 0, 'در <code>OneWay</code> فقط منبع ← هدف کار می‌کند. حرکت دادن دسته‌ی اسلایدر چیزی به <code>CubeSpeed</code> برنمی‌گرداند. با شبیه‌ساز بالای درس هم امتحان کن (<code>OneWay</code> + تایپ در کادر).');
W.order7 = () => orderWidget('مرتب کن: تایپ در TextBox ← برچسب', 'کاربر در <code>TextBox</code> عدد ۴۵ را تایپ می‌کند (<code>UpdateSourceTrigger=PropertyChanged</code>). هفت اتفاق را به ترتیب بچین.', [
  { id: 'key', t: 'user types "45" → TextBox.Text changes' }, { id: 'conv', t: 'Binding converts the string "45" to double 45' }, { id: 'set', t: 'vm.CubeSpeed = 45;  // the setter runs' },
  { id: 'sp', t: 'SetProperty(ref _cubeSpeed, 45) → true' }, { id: 'pc', t: 'PropertyChanged("CubeSpeed")' }, { id: 'pc2', t: 'OnPropertyChanged(nameof(RevolutionsPerMinute))' }, { id: 'tb', t: 'TextBlock re-reads RevolutionsPerMinute → "7.5 rev/min"' }
], [['key', 'conv', 'اول متن تایپ می‌شود، بعد تبدیل.'], ['conv', 'set', 'تبدیل قبل از صدا زدن setter.'], ['set', 'sp', 'setter است که <code>SetProperty</code> را صدا می‌زند.'], ['sp', 'pc', 'رویداد بعد از تغییر فیلد.'], ['pc', 'pc2', 'اول رویداد خود ویژگی (داخل SetProperty)، بعد اعلام وابسته.'], ['pc2', 'tb', 'برچسب بعد از اعلام وابسته دوباره می‌خواند.']]);
W.guess7b = () => guessWidget('خروجی را حدس بزن', 'public double RevolutionsPerMinute => _cubeSpeed / 6;\n// setter of CubeSpeed: only SetProperty(...)\n// no OnPropertyChanged(nameof(RevolutionsPerMinute))\n// at startup the label shows "3.3 rev/min"; you drag the slider to 120', 'برچسب چه می‌شود؟', ['روی <code>3.3 rev/min</code> می‌ماند', 'به <code>20.0 rev/min</code> تغییر می‌کند', 'خطای زمان اجرا'], 0, 'Binding فقط وقتی دوباره می‌خواند که <code>PropertyChanged</code> برای <b>همان نام</b> بیاید. <code>SetProperty</code> فقط نام ویژگی خودش را اعلام می‌کند، نه وابسته‌ها را.');
W.guess7c = () => guessWidget('خروجی را حدس بزن', '<TextBlock Text="{Binding CubeSped}" />\n<!-- typo: CubeSped instead of CubeSpeed -->', 'چه می‌شود؟', ['خطای کامپایل XAML', 'کامپایل می‌شود؛ متن خالی می‌ماند و فقط پیامی در لاگ Output می‌آید (⚠)', 'برنامه هنگام شروع می‌افتد'], 1, 'Binding در زمان اجرا حل می‌شود، پس کامپایلر نامش را نمی‌شناسد. (⚠ رفتار از دانش عمومی WPF؛ این اجرا دیده نشد.) برای همین نام‌های مهم را با <code>nameof</code> در C# و با دقت در XAML بنویس.');

/* L8 hook: CanExecute + NotifyCanExecuteChanged */
W.cmdSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: دکمه‌ی Reset از کجا می‌فهمد خاکستری شود؟'),
    h('p', { class: 'muted', style: 'margin:0 0 6px', html: '<code>CanReset() => CubeSpeed != 20</code>. اسلایدر را (از «کد») عوض کن. یک بار با «ViewModel خبر می‌دهد» و یک بار بدون آن.' }));
  const st = { speed: 20, uiEnabled: false, notify: true };
  const lg = logger(6), fb = h('div', { class: 'fb', 'aria-live': 'polite' });
  const spOut = h('b'), canOut = h('b'), uiOut = h('b');
  const can = () => st.speed !== 20;
  const slider = h('input', { type: 'range', min: 0, max: 180, step: 10, value: 20, 'aria-label': 'سرعت', style: 'flex:1;min-width:160px', oninput: e => setSpeed(+e.target.value) });
  const reset = h('button', { class: 'btn pri', type: 'button', onclick: () => { if (!st.uiEnabled) return; lg.add('Button click → Execute() → Reset()'); setSpeed(20); } }, 'Reset speed');
  const notifyChk = h('input', { type: 'checkbox', checked: true, onchange: e => { st.notify = e.target.checked; lg.add(st.notify ? '— ViewModel حالا NotifyCanExecuteChanged را صدا می‌زند' : '— ViewModel دیگر خبر نمی‌دهد (فراموش کرده‌ایم)'); } });
  function paint() { spOut.textContent = st.speed; canOut.textContent = can() ? 'true' : 'false'; uiOut.textContent = st.uiEnabled ? 'فعال' : 'خاکستری'; reset.disabled = !st.uiEnabled; slider.value = st.speed; uiOut.style.color = st.uiEnabled === can() ? '' : 'var(--bad)'; fb.innerHTML = st.uiEnabled === can() ? '✅ دکمه با <code>CanExecute()</code> هماهنگ است.' : '⚠ دکمه با <code>CanExecute()</code> هماهنگ نیست: کسی به آن نگفته دوباره بپرسد.'; }
  function setSpeed(v) {
    st.speed = v; lg.add(`vm.CubeSpeed = ${v}`);
    if (st.notify) { st.uiEnabled = can(); lg.add(`  NotifyCanExecuteChanged → Button می‌پرسد CanExecute() → ${can()}`); } else lg.add('  (خبری نیامد؛ Button دوباره نمی‌پرسد)');
    paint();
  }
  box.append(h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin:8px 0' }, miniCell('CubeSpeed', spOut), miniCell('اگر الان بپرسیم: CanExecute()', canOut), miniCell('دکمه در UI', uiOut)),
    h('div', { class: 'row' }, h('span', { class: 'muted' }, 'کد (ViewModel):'), slider),
    h('div', { class: 'row', style: 'flex-wrap:wrap' }, reset, h('label', { class: 'row', style: 'margin:0;cursor:pointer' }, notifyChk, h('span', null, 'ViewModel خبر می‌دهد')),
      h('button', { class: 'btn', type: 'button', onclick: () => { st.uiEnabled = can(); lg.add('ResetCommand.NotifyCanExecuteChanged() دستی'); paint(); } }, 'خبر بده (دستی)')),
    lg.el, fb);
  paint(); return box;
};
W.diag8 = () => diagramWidget('نمودار Command (فلش‌ها = «استفاده می‌کند از»)', [
  { name: 'Button', kind: 'View', file: 'MainWindow.xaml', role: '<code>Command</code> را با Binding می‌گیرد. کلیک ← <code>Execute</code>؛ فعال/غیرفعال‌بودنش از <code>CanExecute</code> می‌آید.', not: 'نمی‌داند «Reset» یعنی چه.', uses: ['ICommand'] },
  { name: 'ICommand', kind: 'اینترفیس WPF', file: 'System.Windows.Input', role: 'سه عضو: <code>Execute</code>، <code>CanExecute</code>، <code>CanExecuteChanged</code>.', not: 'نمی‌داند فرمان چه کاری می‌کند.', uses: [] },
  { name: 'RelayCommand', kind: 'پیاده‌سازی پکیج', file: 'CommunityToolkit.Mvvm.Input', role: 'یک <code>Action</code> و یک <code>Func&lt;bool&gt;</code> را به <code>ICommand</code> تبدیل می‌کند؛ <code>NotifyCanExecuteChanged</code> دارد.', not: 'نمی‌داند <code>CubeSpeed</code> چیست.', uses: ['ICommand'] },
  { name: 'SceneViewModel', kind: 'ViewModel', file: 'ViewModels/SceneViewModel.cs', role: 'فرمان‌ها را می‌سازد؛ <code>Reset</code> و <code>CanReset</code> دارد؛ هنگام تغییر سرعت خبر می‌دهد.', not: 'دکمه را نمی‌شناسد.', uses: ['RelayCommand'] },
  { name: 'MainWindow', kind: 'View + رندر', file: 'MainWindow.xaml.cs', role: '<code>IsPaused</code> را می‌خواند و چرخش مکعب را متوقف می‌کند.', not: 'نمی‌داند Pause چطور تغییر می‌کند.', uses: ['SceneViewModel'] }
]);
W.order8 = () => orderWidget('مرتب کن: کلیک روی Reset speed', 'سرعت ۹۰ است و دکمه فعال. کاربر کلیک می‌کند. هفت اتفاق را به ترتیب بچین.', [
  { id: 'en', t: 'Button is enabled (CanExecute() == true)' }, { id: 'cl', t: 'user clicks the Button' }, { id: 'ex', t: 'Button calls Command.Execute()' },
  { id: 'rs', t: 'Reset() runs: CubeSpeed = DefaultSpeed' }, { id: 'sp', t: 'SetProperty(ref _cubeSpeed, 20) → true' }, { id: 'nt', t: 'ResetCommand.NotifyCanExecuteChanged()' }, { id: 'as', t: 'Button asks CanExecute() again → false → grayed out' }
], [['en', 'cl', 'دکمه‌ی غیرفعال کلیک نمی‌خورد؛ فعال‌بودن اول است.'], ['cl', 'ex', 'کلیک، سپس Execute.'], ['ex', 'rs', 'Execute متد <code>Reset</code> را صدا می‌زند.'], ['rs', 'sp', 'Reset مقدار را از طریق setter عوض می‌کند.'], ['sp', 'nt', 'اعلام داخل بلاک if بعد از SetProperty.'], ['nt', 'as', 'دکمه بعد از خبر دوباره می‌پرسد.']]);
W.guess8a = () => guessWidget('خروجی را حدس بزن', '// setter of CubeSpeed (mistake):\nif (SetProperty(ref _cubeSpeed, value))\n    OnPropertyChanged(nameof(RevolutionsPerMinute));\n// no ResetCommand.NotifyCanExecuteChanged()\n// the slider goes from 20 to 90', 'دکمه‌ی Reset speed چه می‌شود؟', ['ممکن است همچنان خاکستری بماند، چون کسی خبر تغییر <code>CanExecute</code> را نداده', 'حتماً فعال می‌شود', 'برنامه خطا می‌دهد'], 0, '<code>CanExecuteChanged</code> همان خبر «جواب عوض شده» است؛ بدون آن، دکمه دوباره نمی‌پرسد. (🧪 رفتار دقیق دکمه روی ویندوز دیده نشد؛ شبیه‌ساز بالای درس همین را نشان می‌دهد.)');
W.guess8b = () => guessWidget('خروجی را حدس بزن', '// vm.CubeSpeed == 90, ResetCommand is enabled\nint raised = 0;\nvm.ResetCommand.CanExecuteChanged += (_, _) => raised++;\nvm.ResetCommand.Execute(null);\nConsole.WriteLine(raised);', 'چه چاپ می‌شود؟', ['1', '2', '0'], 0, '<code>Execute</code> فقط <code>Reset()</code> را صدا می‌زند؛ آن <code>CubeSpeed</code> را عوض می‌کند و setter یک بار <code>NotifyCanExecuteChanged</code> را صدا می‌زند. خودِ <code>Execute</code> رویدادی نمی‌فرستد. (تست <code>Reset_PutsTheSpeedBackAndDisablesItself</code> این را می‌شمارد.)');

/* ===== lessons 9-11 widgets (added in run 5) ===== */

/* L9 hook: value -> Converter -> output */
W.convSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: مقدار ← Converter ← خروجی'),
    h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'اسلایدر = <code>vm.CubeSpeed</code> و تیک = <code>vm.IsPaused</code>. هر مقدار از یک Converter رد می‌شود و نتیجه در UI نشان داده می‌شود. بعد جهت برگشت (<code>ConvertBack</code>) را با دو حالت <code>Mode</code> امتحان کن.' }));
  const st = { speed: 20, paused: false, mode: 'OneWay' };
  const lg = logger(6), fb = h('div', { class: 'fb', 'aria-live': 'polite' });
  const spOut = h('b'), brOut = h('b'), visOut = h('b');
  const sample = h('span', { class: 'mono', style: 'direction:ltr;unicode-bidi:isolate;font-weight:700' });
  const band = s => s >= 120 ? ['Crimson', '#dc143c'] : s >= 60 ? ['DarkOrange', '#ff8c00'] : ['SeaGreen', '#2e8b57'];
  function paint() {
    const [name, col] = band(st.speed);
    spOut.textContent = st.speed; brOut.textContent = name; brOut.style.color = col;
    visOut.textContent = st.paused ? 'Visible' : 'Collapsed';
    sample.textContent = (st.speed / 6).toFixed(1) + ' rev/min'; sample.style.color = col;
    pausedLbl.style.display = st.paused ? '' : 'none';
  }
  const pausedLbl = h('span', { class: 'tag', style: 'margin-inline-start:10px' }, 'Paused');
  const slider = h('input', { type: 'range', min: 0, max: 180, step: 5, value: 20, 'aria-label': 'سرعت', style: 'flex:1;min-width:160px', oninput: e => {
    st.speed = +e.target.value; const [n] = band(st.speed);
    lg.add(`vm.CubeSpeed = ${st.speed} → Convert(${st.speed}.0) → ${n}`); paint(); } });
  const chk = h('input', { type: 'checkbox', onchange: e => {
    st.paused = e.target.checked; lg.add(`vm.IsPaused = ${st.paused} → Convert(${st.paused}) → ${st.paused ? 'Visible' : 'Collapsed'}`); paint(); } });
  const sel = h('select', { style: selStyle, 'aria-label': 'Mode', onchange: e => { st.mode = e.target.value; fb.textContent = ''; lg.add('— Mode = ' + st.mode); } },
    ['OneWay', 'TwoWay'].map(o => h('option', { value: o }, o)));
  const back = h('button', { class: 'btn', type: 'button', onclick: () => {
    if (st.mode === 'OneWay') { lg.add('کاربر رنگ را از سمت UI عوض کرد ← Mode=OneWay: هدف ← منبع خاموش است؛ ConvertBack صدا زده نمی‌شود'); fb.innerHTML = '✅ بی‌خطر: <code>OneWay</code> فقط منبع ← هدف است (طبق تعریف <code>BindingMode</code>).'; }
    else { lg.add('کاربر رنگ را از سمت UI عوض کرد ← Mode=TwoWay: ConvertBack(Brush) صدا زده می‌شود ← NotSupportedException'); fb.innerHTML = '⚠ برای همین <code>ConvertBack</code> را صریحاً خطا می‌دهیم و Binding را <code>TwoWay</code> نمی‌کنیم. (رفتار دقیق WPF با استثنای مبدل را بررسی نکردم.)'; }
  } }, 'هدف عوض شد (هدف ← منبع)');
  box.append(h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin:8px 0' }, miniCell('CubeSpeed', spOut), miniCell('Convert(speed) = Brush', brOut), miniCell('Convert(IsPaused) = Visibility', visOut)),
    h('div', { class: 'row' }, h('span', { class: 'muted' }, 'سرعت:'), slider), h('div', { class: 'row', style: 'flex-wrap:wrap' }, h('label', { class: 'row', style: 'margin:0;cursor:pointer' }, chk, h('span', null, 'IsPaused')), h('span', { class: 'muted' }, 'Mode:'), sel, back),
    h('div', { style: 'margin:6px 0' }, 'این‌طور در پنجره دیده می‌شود: ', sample, pausedLbl), lg.el, fb);
  paint(); return box;
};
W.diag9 = () => diagramWidget('نمودار Converter (فلش‌ها = «استفاده می‌کند از»)', [
  { name: 'TextBlock', kind: 'View', file: 'MainWindow.xaml', role: '<code>Foreground</code> و <code>Visibility</code> را با Binding و <code>Converter</code> می‌گیرد.', not: 'نمی‌داند «سبز» یعنی چه.', uses: ['SpeedToBrushConverter', 'BooleanToVisibilityConverter', 'SceneViewModel'] },
  { name: 'IValueConverter', kind: 'اینترفیس WPF', file: 'System.Windows.Data', role: 'دو متد: <code>Convert</code> (منبع ← هدف) و <code>ConvertBack</code> (هدف ← منبع).', not: 'نمی‌داند چه چیزی را تبدیل می‌کنی.', uses: [] },
  { name: 'BooleanToVisibilityConverter', kind: 'آماده‌ی WPF', file: 'System.Windows.Controls', role: '<code>true</code> ← <code>Visible</code>، <code>false</code> ← <code>Collapsed</code>.', not: 'چیزی از برنامه‌ی ما نمی‌داند.', uses: ['IValueConverter'] },
  { name: 'SpeedToBrushConverter', kind: 'مبدل ما (جدید)', file: 'Converters/SpeedToBrushConverter.cs', role: 'عدد سرعت ← یکی از سه برس frozen.', not: '<code>SceneViewModel</code> و پنجره را نمی‌شناسد.', uses: ['IValueConverter'] },
  { name: 'SceneViewModel', kind: 'ViewModel (امروز بدون تغییر)', file: 'ViewModels/SceneViewModel.cs', role: 'فقط <code>IsPaused</code> (bool) و <code>CubeSpeed</code> (double).', not: 'رنگ و Visibility را نمی‌داند.', uses: [] }
]);
W.order9 = () => orderWidget('مرتب کن: اسلایدر را کشیدی، رنگ چطور عوض شد؟', 'سرعت از ۵۰ به ۹۰ می‌رود. هفت اتفاق را به ترتیب بچین.', [
  { id: 'dr', t: 'user drags the Slider → Slider.Value = 90' }, { id: 'bd', t: 'TwoWay Binding sets vm.CubeSpeed = 90' }, { id: 'pc', t: 'PropertyChanged("CubeSpeed")' },
  { id: 'rd', t: 'the Foreground Binding re-reads vm.CubeSpeed' }, { id: 'cv', t: 'SpeedToBrushConverter.Convert(90.0, ...)' }, { id: 'br', t: 'returns the frozen DarkOrange brush' }, { id: 'fg', t: 'TextBlock.Foreground = orange' }
], [['dr', 'bd', 'اول کاربر، بعد Binding دوطرفه.'], ['bd', 'pc', 'setter بعد از تغییر رویداد می‌دهد.'], ['pc', 'rd', 'Binding رنگ به همین نام گوش می‌دهد.'], ['rd', 'cv', 'مقدار خوانده‌شده از مبدل رد می‌شود.'], ['cv', 'br', 'خروجی Convert همان برس است.'], ['br', 'fg', 'برس روی هدف نشانده می‌شود.']]);
W.guess9a = () => guessWidget('خروجی را حدس بزن', '<TextBlock Foreground="{Binding CubeSpeed, Mode=OneWay,\n           Converter={StaticResource SpeedToBrush}}" />\n// SpeedToBrushConverter.ConvertBack throws NotSupportedException', 'وقتی اسلایدر را می‌کشی، <code>ConvertBack</code> چند بار صدا زده می‌شود؟', ['هیچ‌بار: <code>OneWay</code> فقط منبع ← هدف است', 'هر بار، و برنامه می‌افتد', 'یک بار موقع شروع'], 0, '<code>OneWay</code> یعنی هدف فقط وقتی منبع عوض شد به‌روز می‌شود؛ جهت هدف ← منبع که کار <code>ConvertBack</code> است، خاموش است (تعریف <code>BindingMode</code>؛ نتیجه‌گیری درباره‌ی «صدا نمی‌خورد» استنتاج است، نه جمله‌ی مستقیم مستندات). اگر <code>TwoWay</code> بود، همان <code>NotSupportedException</code> مهم می‌شد.');
W.guess9b = () => guessWidget('خروجی را حدس بزن', '<!-- TreeMaker.Tests.csproj -->\n<Compile Include="..\\TreeMaker\\Converters\\SpeedToBrushConverter.cs"\n         Link="Linked\\SpeedToBrushConverter.cs" />', 'چرا این خط (مثل چهار لینک قبلی) کار نمی‌کند؟', ['فایل به اسمبلی‌های WPF (<code>System.Windows.Data</code>، <code>System.Windows.Media</code>) وابسته است و پروژه‌ی تست <code>net11.0</code> آن‌ها را ندارد', 'چون کلاس <code>sealed</code> است', 'چون متدها <code>object?</code> برمی‌گردانند'], 0, 'لینک‌کردن فقط فایل را کامپایل می‌کند؛ نوع‌های WPF باید در دسترس باشند. فایل‌های «خالص» (فقط ریاضی و ViewModel) این مشکل را ندارند. اگر قاعده‌ی رنگ پیچیده شود، آن را در یک کلاس خالص می‌گذاریم و Converter فقط چسب می‌ماند.');

/* L10 hook: what do the attributes buy us? */
W.genSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: attributeها چه چیزی را می‌سازند؟'),
    h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'هر attribute یک خط در setter تولیدشده اضافه می‌کند (نسخه‌ی ساده‌شده‌ی کد واقعی). یکی را خاموش کن، بعد سرعت را از «کد» عوض کن و ببین UI از کجا جا می‌ماند.' }));
  const st = { nfRpm: true, nfCmd: true, speed: 20, uiRpm: 20 / 6, uiReset: false };
  const code = h('pre', { class: 'log', style: 'direction:ltr;text-align:left;font-size:.85rem' });
  const spOut = h('b'), rpmOut = h('b'), rstOut = h('b'), fb = h('div', { class: 'fb', 'aria-live': 'polite' });
  const cb = (label, key) => h('label', { class: 'row', style: 'margin:0;cursor:pointer;direction:ltr' }, h('input', { type: 'checkbox', checked: true, onchange: e => { st[key] = e.target.checked; paint(); } }), h('span', { class: 'mono' }, label));
  function paint() {
    code.textContent = ['set {', '  if (!Equals(field, value)) {', '    field = value;', '    OnPropertyChanged("CubeSpeed");',
      st.nfRpm ? '    OnPropertyChanged("RevolutionsPerMinute");' : '    // (no RevolutionsPerMinute notification)',
      st.nfCmd ? '    ResetCommand.NotifyCanExecuteChanged();' : '    // (no ResetCommand notification)', '  }', '}'].join('\n');
    spOut.textContent = st.speed; rpmOut.textContent = st.uiRpm.toFixed(1) + ' rev/min'; rstOut.textContent = st.uiReset ? 'فعال' : 'خاکستری';
    const rpmOk = Math.abs(st.uiRpm - st.speed / 6) < 1e-9, rstOk = st.uiReset === (st.speed !== 20);
    rpmOut.style.color = rpmOk ? '' : 'var(--bad)'; rstOut.style.color = rstOk ? '' : 'var(--bad)';
    fb.innerHTML = rpmOk && rstOk ? '✅ UI با ViewModel هماهنگ است.' : '⚠ ' + [!rpmOk && 'برچسب rev/min کهنه است (کسی خبرش نکرد)', !rstOk && 'دکمه‌ی Reset حالت قدیمی را نگه داشته'].filter(Boolean).join(' و ') + '.';
  }
  const slider = h('input', { type: 'range', min: 0, max: 180, step: 10, value: 20, 'aria-label': 'سرعت', style: 'flex:1;min-width:160px', oninput: e => {
    st.speed = +e.target.value; if (st.nfRpm) st.uiRpm = st.speed / 6; if (st.nfCmd) st.uiReset = st.speed !== 20; paint(); } });
  box.append(h('div', { class: 'row', style: 'flex-wrap:wrap' }, cb('[NotifyPropertyChangedFor(nameof(RevolutionsPerMinute))]', 'nfRpm'), cb('[NotifyCanExecuteChangedFor(nameof(ResetCommand))]', 'nfCmd')), code,
    h('div', { class: 'row' }, h('span', { class: 'muted' }, 'کد: vm.CubeSpeed ='), slider),
    h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin:8px 0' }, miniCell('CubeSpeed (ViewModel)', spOut), miniCell('برچسب در UI', rpmOut), miniCell('دکمه‌ی Reset', rstOut)), fb);
  paint(); return box;
};
W.diag10 = () => diagramWidget('نمودار پایان قدم ۱ (کلاس به دو نیمه تقسیم می‌شود)', [
  { name: 'SceneViewModel', kind: 'نیمه‌ی ما (partial)', file: 'ViewModels/SceneViewModel.cs', role: 'ویژگی‌های <code>partial</code> با attribute، متدهای <code>Reset</code> و <code>TogglePause</code> و <code>CanReset</code>.', not: 'دیگر <code>SetProperty</code> یا سازنده‌ی فرمان‌ها را نمی‌نویسد.', uses: ['ObservableObject'] },
  { name: 'SceneViewModel.g', kind: 'نیمه‌ی تولیدشده', file: 'obj/…/SceneViewModel.g.cs', role: 'getter و setter با <code>field</code>، رویدادها و ویژگی‌های <code>XxxCommand</code>.', not: 'در git نمی‌رود؛ هر build دوباره ساخته می‌شود.', uses: ['ObservableObject', 'RelayCommand'] },
  { name: 'ObservableObject', kind: 'کلاس پایه‌ی پکیج', file: 'CommunityToolkit.Mvvm.ComponentModel', role: '<code>PropertyChanged</code>، <code>SetProperty</code>، <code>OnPropertyChanged</code>.', not: 'نمی‌داند کدام ویژگی‌ها وجود دارند.', uses: [] },
  { name: 'RelayCommand', kind: 'کلاس پکیج', file: 'CommunityToolkit.Mvvm.Input', role: 'پیاده‌سازی <code>ICommand</code> که تولیدکننده می‌سازد.', not: 'نمی‌داند <code>CubeSpeed</code> چیست.', uses: [] },
  { name: 'MainWindow.xaml', kind: 'View (بدون تغییر)', file: 'MainWindow.xaml', role: 'Binding به <code>CubeSpeed</code>، <code>IsPaused</code>، <code>TogglePauseCommand</code> و <code>ResetCommand</code>.', not: 'نمی‌داند ویژگی‌ها دستی‌اند یا تولیدشده.', uses: ['SceneViewModel'] }
]);
W.order10 = () => orderWidget('مرتب کن: داخل setter تولیدشده‌ی CubeSpeed', 'مقدار از ۲۰ به ۹۰ می‌رود. این ترتیب را از فایل تولیدشده‌ی واقعی گرفته‌ام (ساده‌شده). هفت قدم را بچین.', [
  { id: 'eq', t: 'EqualityComparer.Equals(field, value) is false → continue' }, { id: 'ing', t: 'OnCubeSpeedChanging(value)  // your partial hook (optional)' }, { id: 'pcing', t: 'OnPropertyChanging(CubeSpeed, RevolutionsPerMinute)' },
  { id: 'fl', t: 'field = value' }, { id: 'ed', t: 'OnCubeSpeedChanged(value)  // your partial hook (optional)' }, { id: 'pced', t: 'OnPropertyChanged(CubeSpeed, RevolutionsPerMinute)' }, { id: 'nt', t: 'ResetCommand.NotifyCanExecuteChanged()' }
], [['eq', 'ing', 'اگر مقدار برابر باشد هیچ‌چیز اجرا نمی‌شود؛ پس مقایسه اول است.'], ['ing', 'pcing', 'اول قلاب خودمان، بعد رویداد «در حال تغییر».'], ['pcing', 'fl', 'همه‌ی «Changing»ها قبل از تغییر فیلد.'], ['fl', 'ed', 'فیلد که عوض شد، قلاب «Changed».'], ['ed', 'pced', 'بعد رویدادهای «Changed».'], ['pced', 'nt', 'در کد تولیدشده‌ی ما اعلام فرمان آخر آمد.']]);
W.guess10a = () => guessWidget('خروجی را حدس بزن', 'public partial double CubeSpeed { get; set; } = 20;\npartial void OnCubeSpeedChanged(double value) => Calls++;\n\nvar vm = new VM();             // 1\nConsole.WriteLine(vm.Calls);', 'چه چاپ می‌شود؟', ['0: مقدار اولیه مستقیم در فیلد پشتیبان می‌نشیند و از setter نمی‌گذرد', '1: ساخت شیء هم یک «تغییر» است', 'خطای کامپایل'], 0, 'این را در یک پروژه‌ی آزمایشی اجرا کردم: بعد از ساخت <code>Calls</code> برابر ۰ بود و بعد از <code>vm.CubeSpeed = 50</code> برابر ۱. (⚠ قاعده‌ی زبان را در صفحه‌ی مرجع نخواندم؛ فقط مشاهده‌ی خودم.) نتیجه‌ی طراحی: برای مقدار اولیه نباید منتظر اعلام بود.');
W.guess10b = () => guessWidget('خروجی را حدس بزن', '[RelayCommand]\nprivate void TogglePause() => IsPaused = !IsPaused;', 'نام ویژگی فرمان تولیدشده که در XAML به آن Binding می‌دهی چیست؟', ['<code>TogglePauseCommand</code>', '<code>TogglePause</code> (همان نام متد)', '<code>RelayTogglePause</code>'], 0, 'مستندات: نام متد + <code>Command</code> (پیشوند <code>On</code> و پسوند <code>Async</code> حذف می‌شوند). در فایل تولیدشده‌ی ما هم دقیقاً <code>TogglePauseCommand</code> دیدیم؛ برای همین XAML بدون تغییر ماند.');

/* L11 hook: pull vs push, and the missing initial value */
W.obsSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: Pull در برابر Push، و مقدار اولیه‌ی فراموش‌شده'),
    h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'ارتفاع مکعب با <b>Push</b> (فقط هنگام تغییر) و گرید با <b>Pull</b> (هر فریم) به صحنه می‌رسند. شمارنده‌ها را ببین. بعد «پیش‌فرض ViewModel» را ۲ کن، تیک «اعمال اولیه» را بردار و «شروع دوباره» بزن.' }));
  const st = { vm: 1, applied: 1, grid: true, frames: 0, push: 1, initial: true, def: 1 };
  const cube = h('div', { style: 'position:absolute;bottom:0;left:50%;width:54px;height:54px;margin-left:-27px;background:#3f9f5f;transform-origin:bottom;border-radius:4px' });
  const scene = h('div', { style: 'position:relative;height:190px;border:2px solid var(--line);border-radius:12px;overflow:hidden;background:var(--panel)' }, cube);
  const fCnt = h('b'), pCnt = h('b'), fb = h('div', { class: 'fb', 'aria-live': 'polite' });
  const slider = h('input', { type: 'range', min: 0.5, max: 3, step: 0.5, value: 1, 'aria-label': 'ارتفاع مکعب', style: 'flex:1;min-width:160px', oninput: e => { st.vm = +e.target.value; st.applied = st.vm; st.push++; paint(); } });
  const gridChk = h('input', { type: 'checkbox', checked: true, onchange: e => { st.grid = e.target.checked; paint(); } });
  const initChk = h('input', { type: 'checkbox', checked: true, onchange: e => { st.initial = e.target.checked; } });
  const defSel = h('select', { style: selStyle, 'aria-label': 'پیش‌فرض CubeHeight', onchange: e => { st.def = +e.target.value; } }, ['1', '2'].map(o => h('option', { value: o }, o)));
  function paint() {
    cube.style.transform = `scaleY(${st.applied})`;
    scene.style.backgroundImage = st.grid ? 'repeating-linear-gradient(0deg, transparent 0 17px, rgba(128,128,128,.35) 17px 18px), repeating-linear-gradient(90deg, transparent 0 17px, rgba(128,128,128,.35) 17px 18px)' : 'none';
    fCnt.textContent = st.frames; pCnt.textContent = st.push; slider.value = st.vm;
    fb.innerHTML = st.applied === st.vm ? '✅ صحنه با ViewModel هماهنگ است (ارتفاع ' + st.vm + ').' : '⚠ ViewModel می‌گوید <b>' + st.vm + '</b> ولی صحنه هنوز <b>' + st.applied + '</b> است: مقدار اولیه هرگز «تغییر» نکرد، پس Observer خبری نگرفت. اسلایدر را تکان بدهی درست می‌شود.';
  }
  function restart() { st.vm = st.def; st.applied = st.initial ? st.vm : 1; st.frames = 0; st.push = st.initial ? 1 : 0; paint(); }
  const id = setInterval(() => { st.frames++; fCnt.textContent = st.frames; }, 100); cleanups.push(() => clearInterval(id));
  box.append(scene, h('div', { class: 'row', style: 'flex-wrap:wrap;margin-top:8px' }, h('span', { class: 'muted' }, 'ارتفاع (Push):'), slider, h('label', { class: 'row', style: 'margin:0;cursor:pointer' }, gridChk, h('span', null, 'Show grid (Pull)'))),
    h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin:8px 0' }, miniCell('خواندن‌های Pull (فریم‌ها)', fCnt), miniCell('اجرای ApplyCubeHeight (Push)', pCnt)),
    h('div', { class: 'row', style: 'flex-wrap:wrap' }, h('span', { class: 'muted' }, 'پیش‌فرض ViewModel:'), defSel, h('label', { class: 'row', style: 'margin:0;cursor:pointer' }, initChk, h('span', null, 'ApplyCubeHeight() اولیه')), h('button', { class: 'btn', type: 'button', onclick: restart }, 'شروع دوباره')), fb);
  paint(); return box;
};
W.diag11 = () => diagramWidget('نمودار پروژه‌ها (جهت فلش = «به آن وابسته است»)', [
  { name: 'TreeMaker.Core', kind: 'کتابخانه (net11.0، جدید)', file: 'app/TreeMaker.Core/', role: '<code>OrbitCamera</code>، <code>Transform</code>، <code>MeshData</code>، <code>Primitives</code>، <code>SceneViewModel</code>، گراف نود، <code>UndoStack</code>، ذخیره‌ی JSON، فیزیک (<code>Spring</code>، <code>Wind</code>) و خواندن OBJ: ریاضی، ViewModel و منطق فایل.', not: 'نه WPF را می‌شناسد و نه OpenGL و نه برنامه را.', uses: [] },
  { name: 'TreeMaker', kind: 'برنامه (net11.0-windows)', file: 'app/TreeMaker/', role: '<code>MainWindow</code>، <code>ShaderProgram</code>، مش‌های GL، <code>Converters</code>.', not: 'منطق ریاضی و ViewModel در آن نیست؛ از Core می‌گیرد.', uses: ['TreeMaker.Core'] },
  { name: 'TreeMaker.Tests', kind: 'تست (net11.0)', file: 'app/TreeMaker.Tests/', role: '۲۹۴ تست xUnit روی Core.', not: 'نمی‌تواند <code>MainWindow</code> یا Converter را تست کند (WPF).', uses: ['TreeMaker.Core'] }
]);
W.order11 = () => orderWidget('مرتب کن: کشیدن اسلایدر ارتفاع ← مکعب بلندتر', 'اسلایدر از ۱ به ۲ می‌رود. هفت اتفاق را به ترتیب بچین.', [
  { id: 'dr', t: 'user drags the height Slider → Slider.Value = 2' }, { id: 'bd', t: 'Binding sets vm.CubeHeight = 2' }, { id: 'st', t: 'generated setter: field = 2' },
  { id: 'pc', t: 'PropertyChanged("CubeHeight")' }, { id: 'ob', t: 'MainWindow.OnViewModelChanged(...) runs' }, { id: 'ap', t: 'ApplyCubeHeight(): _cube.Scale and Position updated' }, { id: 'rd', t: 'next OnRender frame draws the cube with the new matrix' }
], [['dr', 'bd', 'اول کاربر، بعد Binding.'], ['bd', 'st', 'Binding setter را صدا می‌زند.'], ['st', 'pc', 'رویداد بعد از تغییر فیلد.'], ['pc', 'ob', 'مشترک‌ها (از جمله پنجره) رویداد را می‌گیرند.'], ['ob', 'ap', 'اگر نام ویژگی <code>CubeHeight</code> باشد.'], ['ap', 'rd', 'رندر فقط می‌خواند؛ فریم بعد با مقدار تازه می‌کشد.']]);
W.guess11a = () => guessWidget('خروجی را حدس بزن', '// SceneViewModel: CubeHeight = 2 by default\n// MainWindow constructor: DataContext = _vm;\n//   _vm.PropertyChanged += OnViewModelChanged;\n//   (no ApplyCubeHeight() call)\n// The app starts; the user has not touched the slider.', 'مکعب چه ارتفاعی دارد و اسلایدر روی چند است؟', ['مکعب ارتفاع ۱ (پیش‌فرض <code>Transform.Scale</code>) و اسلایدر روی ۲', 'هر دو ۲', 'برنامه خطا می‌دهد'], 0, 'اسلایدر مقدار را با Binding می‌خواند و ۲ نشان می‌دهد، ولی <code>PropertyChanged</code> قبل از اشتراک پنجره (یا اصلاً بدون تغییر) آمده؛ <code>_cube.Scale</code> همان <code>Vector3.One</code> مانده. راه‌حل: یک بار <code>ApplyCubeHeight()</code> در سازنده.');

function decideWidget(title, intro, choices, scenarios) {
  const box = h('div', { class: 'widget' }, h('h4', null, '🧭 ' + title), h('p', { class: 'muted', style: 'margin:0 0 6px', html: intro }));
  const score = h('b', null, '۰'); let ok = 0;
  scenarios.forEach(sc => {
    const fb = h('div', { class: 'fb', 'aria-live': 'polite' }); let done = false;
    const btns = choices.map((c, i) => h('button', { class: 'opt', type: 'button', onclick: () => {
      if (done && btns[i].classList.contains('right')) return;
      btns.forEach(b => b.classList.remove('right', 'wrong'));
      btns[i].classList.add(i === sc.a ? 'right' : 'wrong');
      if (i === sc.a && !done) { ok++; score.textContent = String(ok); }
      if (i === sc.a) done = true;
      fb.innerHTML = (i === sc.a ? '✅ ' : '🙂 نه کاملاً. ') + sc.e;
    } }, c));
    box.append(h('div', { style: 'margin:10px 0 4px', html: '<b>' + sc.t + '</b>' }), h('div', { class: 'row', style: 'flex-wrap:wrap' }, ...btns), fb);
  });
  box.append(h('div', { class: 'muted', style: 'margin-top:8px' }, 'درست‌ها: ', score, ' از ' + scenarios.length)); return box;
}
W.precSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: کدام مقدار برنده می‌شود؟'),
    h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'یک دکمه‌ی فرضی، چند منبع برای <code>Foreground</code>. گزینه‌ها را روشن و خاموش کن؛ منبعِ قوی‌ترِ فعال برنده است. (ترتیب از جدول مستندات؛ ردیف قالب دکمه ⚠ از حافظه است.)' }));
  const st = { local: false, trig: true, hover: false, enabled: true, multi: true, setter: true };
  const mk = (k, label) => h('label', { class: 'row', style: 'margin:0;cursor:pointer' }, h('input', { type: 'checkbox', checked: st[k], onchange: e => { st[k] = e.target.checked; paint(); } }), h('span', null, label));
  const btn = h('div', { style: 'display:inline-block;padding:6px 18px;border:2px solid var(--line);border-radius:8px;background:var(--panel);font-weight:700;font-family:var(--mono, monospace)' }, 'Pause cube');
  const list = h('div', { style: 'margin-top:8px' });
  const modeSel = h('select', { style: selStyle, 'aria-label': 'نوع Trigger', onchange: e => { st.multi = e.target.value === 'multi'; paint(); } }, h('option', { value: 'multi' }, 'MultiTrigger (hover + فعال)'), h('option', { value: 'single' }, 'Trigger ساده (فقط hover)'));
  const fb = h('div', { class: 'fb', 'aria-live': 'polite' });
  function paint() {
    const rows = [
      { n: '۱. مقدار محلی روی دکمه', v: 'Red', on: st.local, c: '#d33' },
      { n: '۲. Trigger در Style (hover)', v: 'DodgerBlue', on: st.trig && st.hover && (!st.multi || st.enabled), c: '#1e90ff' },
      { n: '۳. Trigger قالب پیش‌فرض (غیرفعال) ⚠', v: 'Gray', on: !st.enabled, c: '#888' },
      { n: '۴. Setter در Style', v: 'Black', on: st.setter, c: '#111' },
      { n: '۵. پیش‌فرض سیستم', v: 'ControlText', on: true, c: '#444' }
    ];
    const win = rows.find(r => r.on);
    btn.style.color = win.c; btn.style.opacity = st.enabled ? 1 : .7;
    list.replaceChildren(...rows.map(r => h('div', { style: `padding:3px 8px;border-radius:6px;margin:2px 0;${r === win ? 'background:rgba(60,160,90,.2);font-weight:700' : ''}${r.on ? '' : ';opacity:.45'}` }, `${r === win ? '🏆 ' : r.on ? '↓ ' : '— '}${r.n}: ${r.v}${r.on ? (r === win ? ' (برنده)' : ' (فعال ولی شکست خورد)') : ' (غیرفعال)'}`)));
    fb.innerHTML = st.local && st.trig && st.hover ? '⚠ مقدار محلی روشن است، پس hover هیچ اثری ندارد؛ این همان خطای رایج است.' : (st.hover && !st.enabled && !st.multi ? '⚠ با Trigger ساده، دکمه‌ی غیرفعال هم آبی می‌شود (اگر IsMouseOver روی آن درست شود؛ ⚠ تأییدنشده). MultiTrigger جلویش را می‌گیرد.' : 'ترکیب بساز و ببین برنده کیست.');
  }
  box.append(h('div', { class: 'row', style: 'flex-wrap:wrap;gap:14px' }, mk('local', 'Foreground محلی (Red)'), mk('setter', 'Setter در Style'), mk('trig', 'Trigger در Style'), mk('hover', 'ماوس روی دکمه'), mk('enabled', 'دکمه فعال')), h('div', { class: 'row', style: 'margin:6px 0' }, h('span', { class: 'muted' }, 'نوع Trigger:'), modeSel), btn, list, fb);
  paint(); return box;
};
W.guess12a = () => guessWidget('خروجی را حدس بزن', '<Style x:Key="PanelRow" TargetType="StackPanel">\n    <Setter Property="Orientation" Value="Horizontal" />\n</Style>\n\n<StackPanel>               <!-- no Style="..." here -->\n    <Button Content="A" /><Button Content="B" />\n</StackPanel>', 'دکمه‌ها کنار هم‌اند یا زیر هم؟', ['زیر هم (<code>Orientation</code> پیش‌فرض <code>Vertical</code> است)', 'کنار هم، چون TargetType درست است', 'خطای کامپایل'], 0, 'Style دارای <code>x:Key</code> فقط برای عنصری است که آن را صدا بزند. بدون <code>Style="{StaticResource PanelRow}"</code> نه اثری دارد و نه خطایی؛ همین دلیل می‌شود که این اشتباه دیر دیده می‌شود.');
W.order12 = () => orderWidget('مرتب کن: ماوس روی دکمه‌ی فعال', 'هفت اتفاق را به ترتیب بچین. به قسمت آخر دقت کن: چه کسی رنگ را برمی‌گرداند؟', [
  { id: 'en', t: 'mouse pointer enters the button' }, { id: 'io', t: 'IsMouseOver becomes true' }, { id: 'co', t: 'MultiTrigger: both Conditions are true' },
  { id: 'fg', t: 'Foreground = DodgerBlue is applied' }, { id: 'lv', t: 'mouse pointer leaves the button' }, { id: 'io2', t: 'IsMouseOver becomes false' }, { id: 'rv', t: 'WPF drops the Setter: Foreground is the old value again' }
], [['en', 'io', 'اول ماوس، بعد ویژگی.'], ['io', 'co', 'شرط‌ها از ویژگی‌ها خوانده می‌شوند.'], ['co', 'fg', 'Setter وقتی همه‌ی شرط‌ها درست‌اند اعمال می‌شود.'], ['fg', 'lv', 'رنگ تا وقتی ماوس هست می‌ماند.'], ['lv', 'io2', 'اول ماوس، بعد ویژگی.'], ['io2', 'rv', 'برگرداندن خودکار است؛ در XAML ننوشته‌ایم.']]);
W.guess12b = () => guessWidget('خروجی را حدس بزن', '<!-- implicit: TextBlock -> VerticalAlignment = Center -->\n<Style x:Key="Badge" TargetType="TextBlock">     <!-- no BasedOn -->\n    <Setter Property="Foreground" Value="Gray" />\n</Style>\n<TextBlock Text="Paused" Style="{StaticResource Badge}" />', 'وسط‌چینی عمودی این TextBlock چه می‌شود؟', ['از دست می‌رود: Style صریح جای Style ضمنی را می‌گیرد', 'حفظ می‌شود: ضمنی همیشه زیر Style صریح هم اعمال می‌شود', 'خطای کامپایل می‌دهد'], 0, 'مستندات: با <code>BasedOn="{StaticResource {x:Type TextBlock}}"</code> یک Style «ادامه‌ی» Style ضمنی می‌شود. بدون آن فقط Setterهای خودش را دارد. (جدول اولویت: Style ضمنی فقط برای ویژگی <code>Style</code> است؛ وقتی ویژگی <code>Style</code> صریح تنظیم شده، ضمنی کنار می‌رود.)');
W.decide12 = () => decideWidget('کدام ابزار؟ Style، Trigger، Converter یا ViewModel', 'برای هر سناریو یک ابزار انتخاب کن. هیچ جواب «مطلقاً درستی» نیست؛ این‌ها پیشنهاد همین درس‌اند.', ['Setter در Style', 'Trigger / DataTrigger', 'Converter', 'ویژگی در ViewModel'], [
  { t: 'همه‌ی TextBlockها وسط‌چین عمودی باشند.', a: 0, e: 'یک مقدار ثابت برای همه: Setter در Style ضمنی.' },
  { t: 'وقتی <code>IsPaused</code> درست است برچسب «Paused» دیده شود.', a: 1, e: 'دو حالت ثابت و فقط ظاهر: <code>DataTrigger</code>.' },
  { t: 'رنگ متن از سبز تا قرمز بر اساس <code>CubeSpeed</code> (عدد پیوسته).', a: 2, e: 'مقدار محاسبه‌شده از یک عدد: <code>SpeedToBrushConverter</code> (درس ۹) همین‌جا درست است.' },
  { t: 'متن دکمه: «Pause cube» یا «Resume cube».', a: 3, e: 'خود متن «داده» است و ممکن است تست شود: <code>PauseLabel</code> در ViewModel (درس ۶).' },
  { t: 'وقتی ماوس روی دکمه است متنش آبی شود.', a: 1, e: 'فقط وضعیت خود کنترل است و ViewModel لازم ندارد: <code>Trigger</code>.' }
]);

W.lookupSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: <code>Brush.Accent</code> از کجا پیدا می‌شود؟'.replace(/<\/?code>/g, '')),
    h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'هر جا که کلید را «تعریف‌شده» کنی، یک رنگ می‌گیرد. جست‌وجو از بالا به پایین است؛ اولین جای پیدا شده برنده است. (ترتیب از مستندات: عنصر، والدها، دیکشنری اصلی برنامه، سپس دیکشنری‌های ادغام‌شده از آخر به اول.)' }));
  const places = [
    { k: 'el', n: '۱. Resources خود دکمه', c: '#e0a030', on: false }, { k: 'win', n: '۲. Window.Resources', c: '#c0507a', on: false },
    { k: 'app', n: '۳. App.Resources (خود دیکشنری اصلی)', c: '#8a5ad0', on: false },
    { k: 'm2', n: '۴. دیکشنری ادغام‌شده‌ی دوم (Controls.xaml)', c: '#dc143c', on: false }, { k: 'm1', n: '۵. دیکشنری ادغام‌شده‌ی اول (Palette.xaml)', c: '#1e90ff', on: true }
  ];
  const out = h('div', { class: 'fb', 'aria-live': 'polite' }), chip = h('span', { style: 'display:inline-block;width:46px;height:22px;border-radius:6px;border:2px solid var(--line);vertical-align:middle' });
  const rows = h('div'); 
  function paint() {
    const win = places.find(p => p.on);
    rows.replaceChildren(...places.map(p => h('label', { class: 'row', style: `margin:2px 0;cursor:pointer;${p === win ? 'font-weight:700' : ''}` }, h('input', { type: 'checkbox', checked: p.on, onchange: e => { p.on = e.target.checked; paint(); } }), h('span', { style: `display:inline-block;width:14px;height:14px;border-radius:3px;background:${p.c}` }), h('span', null, ' ' + p.n + (p === win ? '  ← برنده' : '')))));
    chip.style.background = win ? win.c : 'transparent';
    out.innerHTML = win ? 'نتیجه: <b>' + win.n.slice(3) + '</b> پیدا شد. اگر «ادغام‌شده‌ی دوم» و «اول» هر دو تعریف داشته باشند، دومی برنده است (آخرین دیکشنری).' : '⚠ هیچ‌جا تعریف نشده: <code>StaticResource</code> هنگام اجرا (یا بارگذاری) خطا می‌دهد؛ build این را نمی‌گیرد. (رفتار دقیق DynamicResource برای کلید گم‌شده ⚠ تأییدنشده.)';
  }
  box.append(rows, h('div', { style: 'margin:8px 0' }, 'رنگ نهایی: ', chip), out); paint(); return box;
};
W.guess13a = () => guessWidget('خروجی را حدس بزن', '<!-- App.xaml -->\n<ResourceDictionary Source="Styles/Palette.xaml" />   <!-- Brush.Accent = DodgerBlue -->\n<ResourceDictionary Source="Styles/Controls.xaml" />  <!-- Brush.Accent = Crimson    -->', 'رنگ hover دکمه‌ها (که <code>Brush.Accent</code> را می‌خوانند) چیست؟', ['Crimson (آخرین دیکشنری برنده است)', 'DodgerBlue (اولین پیدا شده)', 'برنامه با خطای «کلید تکراری» بالا نمی‌آید'], 0, 'مستندات Merged dictionaries: «the resource that is returned will come from the last dictionary found sequentially in the MergedDictionaries collection». پس برای بازنویسی یک مقدار، دیکشنری‌ای که می‌خواهی برنده شود را <b>بعد</b> بنویس.');
W.diag13 = () => diagramWidget('نمودار فایل‌های منبع (فلش = «از آن استفاده می‌کند یا آن را می‌خواند»)', [
  { name: 'App.xaml', kind: 'برنامه (WPF)', file: 'app/TreeMaker/App.xaml', role: 'فقط فهرست ادغام: <code>Palette.xaml</code> سپس <code>Controls.xaml</code>.', not: 'خودش هیچ Style یا رنگی ندارد.', uses: ['Palette.xaml', 'Controls.xaml'] },
  { name: 'Palette.xaml', kind: 'مقدارها', file: 'app/TreeMaker/Styles/', role: 'نام‌های معنایی رنگ: <code>Brush.Accent</code>، <code>Brush.Muted</code>.', not: 'نمی‌داند چه Styleای از آن‌ها استفاده می‌کند.', uses: [] },
  { name: 'Controls.xaml', kind: 'Styleها و Converter', file: 'app/TreeMaker/Styles/', role: 'Style ضمنی TextBlock/Button، <code>PanelRow</code>، <code>PausedBadge</code>، <code>RevText</code> و <code>SpeedToBrush</code>.', not: 'رنگ را مستقیم نمی‌نویسد؛ فقط نام را می‌داند (<code>DynamicResource</code>).', uses: ['Palette.xaml'] },
  { name: 'MainWindow.xaml', kind: 'View', file: 'app/TreeMaker/', role: 'فقط چیدمان و Binding؛ از Styleها با کلید یا ضمنی استفاده می‌کند.', not: 'هیچ <code>Window.Resources</code> ندارد.', uses: ['Controls.xaml'] },
  { name: 'XamlResourceTests', kind: 'تست (net11.0)', file: 'app/TreeMaker.Tests/', role: 'همه‌ی <code>.xaml</code>ها را به‌عنوان متن می‌خواند و کلیدهای گم‌شده را گزارش می‌دهد.', not: 'WPF را نمی‌شناسد؛ دامنه‌ی منابع را نمی‌سنجد.', uses: ['App.xaml', 'Palette.xaml', 'Controls.xaml', 'MainWindow.xaml'] }
]);
W.guess13b = () => guessWidget('خروجی را حدس بزن', '// MissingKeys WITHOUT removing <!-- --> comments first\nvar xaml = "<!-- e.g. Style=\\"{StaticResource Nope}\\" --><R/>";\nConsole.WriteLine(MissingKeys(new[] { xaml }).Count);', 'چه چاپ می‌شود؟', ['1 (متن توضیح هم ارجاع حساب می‌شود: «هشدار الکی»)', '0 (توضیح‌ها همیشه نادیده گرفته می‌شوند)', 'استثنا پرتاب می‌شود'], 0, 'Regex فقط متن می‌بیند و XML نمی‌فهمد. به همین دلیل <code>Regex.Replace(t, "&lt;!--.*?--&gt;", "", Singleline)</code> را اول زدیم؛ و یک تست (<code>CommentedOutReferences_AreIgnored</code>) آن را قفل می‌کند.');

W.themeSim = () => {
  const T = { dark: { win: '#1E2127', text: '#E6E6E6', muted: '#9AA0A6', acc: '#5AA9FF' }, light: { win: '#F4F5F7', text: '#1B1B1B', muted: '#6B7075', acc: '#0B63C5' } };
  const st = { cur: 'dark', loaded: 'dark', dyn: true, lacks: false };
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: تم، StaticResource و DynamicResource'),
    h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'یک «پنجره‌ی» کوچک که رنگ‌هایش را از تم می‌گیرد. حالت را عوض کن، تم را بچرخان و ببین چه می‌شود. گزینه‌ی «Light.xaml یک کلید کم دارد» همان اشتباهی است که تست اتحاد کلیدها می‌گیرد.' }));
  const win = h('div', { style: 'padding:12px;border-radius:12px;border:2px solid var(--line);min-height:120px' });
  const fb = h('div', { class: 'fb', 'aria-live': 'polite' });
  const modeSel = h('select', { style: selStyle, 'aria-label': 'نوع ارجاع', onchange: e => { st.dyn = e.target.value === 'dyn'; paint(); } }, h('option', { value: 'dyn' }, 'DynamicResource'), h('option', { value: 'static' }, 'StaticResource'));
  const mkBtn = (t, f) => h('button', { class: 'btn', type: 'button', onclick: f }, t);
  const lacksChk = h('input', { type: 'checkbox', onchange: e => { st.lacks = e.target.checked; paint(); } });
  function paint() {
    const use = st.dyn ? st.cur : st.loaded, c = T[use];
    const missing = st.lacks && use === 'light';
    win.style.background = c.win; win.style.color = c.text;
    win.replaceChildren(h('div', { style: 'font-weight:700' }, 'TreeMaker (تم فعلی ' + st.cur + (st.dyn ? '' : '، رنگ‌های بارگذاری‌شده ' + st.loaded) + ')'),
      h('div', { style: 'margin:6px 0' }, '☑ Show grid   ☑ Dark theme'),
      h('span', { style: 'padding:3px 12px;border-radius:6px;background:#e1e1e1;color:#111;border:1px solid #999' }, 'Pause cube (ظاهر سیستم)'),
      h('span', { style: `margin-inline-start:12px;color:${c.acc};font-weight:700` }, 'hover: Accent'),
      h('span', { style: `margin-inline-start:12px;${missing ? 'outline:2px dashed #d33;padding:0 6px' : 'color:' + c.muted}` }, missing ? 'Paused (؟ کلید نیست)' : 'Paused'));
    fb.innerHTML = !st.dyn && st.cur !== st.loaded ? '⚠ با <code>StaticResource</code> رنگ‌ها هنگام بارگذاری ثابت شدند: تم عوض شد ولی پنجره نه. «پنجره‌ی تازه باز کن» را بزن تا دوباره بارگذاری شود.' : missing ? '⚠ <code>Brush.Muted</code> در Light.xaml نیست؛ build چیزی نمی‌گوید. تست «دو تم کلیدهای یکسان دارند» همین را قبل از اجرا می‌گیرد. (رفتار دقیق WPF برای کلید گم‌شده ⚠ تأییدنشده.)' : '✅ همه‌چیز با تم هماهنگ است. دکمه ظاهر سیستم را نگه می‌دارد (تم‌دارکردنش ControlTemplate می‌خواهد، درس ۲۱).';
  }
  box.append(h('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px;margin:6px 0' }, h('span', { class: 'muted' }, 'ارجاع:'), modeSel, mkBtn('تم را عوض کن', () => { st.cur = st.cur === 'dark' ? 'light' : 'dark'; paint(); }), mkBtn('پنجره‌ی تازه باز کن', () => { st.loaded = st.cur; paint(); }), h('label', { class: 'row', style: 'margin:0;cursor:pointer' }, lacksChk, h('span', null, 'Light.xaml یک کلید کم دارد'))), win, fb);
  paint(); return box;
};
W.guess14a = () => guessWidget('خروجی را حدس بزن', '// Dark.xaml : Brush.Window, Brush.Text, Brush.Accent, Brush.Muted\n// Light.xaml: Brush.Window, Brush.Text, Brush.Accent        (no Brush.Muted)\n// dotnet build ...   then   dotnet test ...', 'کدام یک شکست می‌خورد؟', ['build سبز است؛ فقط تست «کلیدهای یکسان» می‌افتد', 'build خطا می‌دهد', 'هر دو سبزند، چون «هر ارجاع تعریف دارد» برقرار است'], 0, 'امتحان کردیم: حذف <code>Brush.Muted</code> از Light ← build «۰ خطا»؛ تست اتحاد با <code>Actual: "Brush.Muted"</code> شکست خورد. تست «هر ارجاع تعریف دارد» سبز می‌ماند، چون Dark کلید را دارد.');
W.guess14b = () => guessWidget('خروجی را حدس بزن', '<!-- no CheckBox style; Window Foreground = DynamicResource Brush.Text (near white in Dark) -->\n<CheckBox Content="Show grid" IsChecked="{Binding ShowGrid}" />', 'رنگ متن «Show grid» روی پنجره‌ی تیره چه می‌شود؟', ['به رنگ پیش‌فرض سیستم می‌ماند (تیره)، چون Style پیش‌فرض CheckBox Foreground را خودش می‌گذارد (⚠ ظاهر را روی ویندوز ندیدم)', 'سفید می‌شود، چون ارث می‌رسد', 'خطا هنگام اجرا'], 0, 'مستندات یک نسخه‌ی کپی‌شده‌ی Style پیش‌فرض CheckBox را نشان می‌دهد که <code>Foreground</code> را با Setter صریح می‌گذارد؛ مقدار Style (حتی پیش‌فرض) از ارث‌بری قوی‌تر است (جدول اولویت). برای همین یک Style ضمنی با <code>Foreground</code> نوشتیم.');
W.diag14 = () => diagramWidget('دو دنیا، یک تصمیم (فلش = «از آن استفاده می‌کند یا آن را می‌خواند»)', [
  { name: 'SceneViewModel', kind: 'Core (ViewModel)', file: 'app/TreeMaker.Core/ViewModels/', role: '<code>IsDarkTheme</code>: «تیره یا روشن؟» به‌صورت یک bool.', not: 'نه برس XAML را می‌شناسد و نه رنگ OpenGL را.', uses: [] },
  { name: 'ScenePalette', kind: 'Core (تابع خالص)', file: 'app/TreeMaker.Core/Rendering/', role: '<code>Background(bool dark)</code> ← <code>Vector3</code>. تست‌پذیر.', not: 'WPF و GL را نمی‌شناسد؛ فقط عدد برمی‌گرداند.', uses: [] },
  { name: 'ThemeManager', kind: 'برنامه (WPF)', file: 'app/TreeMaker/Themes/', role: 'جایگاه صفر <code>MergedDictionaries</code> را با <code>Dark.xaml</code> یا <code>Light.xaml</code> عوض می‌کند.', not: 'نمی‌داند چه کسی صدایش می‌زند و چه رنگ‌هایی در فایل‌هاست.', uses: [] },
  { name: 'MainWindow', kind: 'برنامه (View)', file: 'app/TreeMaker/', role: '<code>ApplyTheme()</code>: به <code>IsDarkTheme</code> گوش می‌دهد، <code>ThemeManager</code> را صدا می‌زند و <code>_background</code> را از <code>ScenePalette</code> می‌گیرد.', not: 'خودش تصمیمی نمی‌گیرد؛ فقط هماهنگ می‌کند.', uses: ['SceneViewModel', 'ScenePalette', 'ThemeManager'] }
]);
W.order14 = () => orderWidget('مرتب کن: چک‌باکس «Dark theme» را برمی‌داری', 'هفت اتفاق را به ترتیب بچین. مهم: چه کسی دیکشنری را عوض می‌کند و چه کسی رنگ OpenGL را؟', [
  { id: 'cl', t: 'user unchecks the "Dark theme" CheckBox' }, { id: 'bd', t: 'Binding sets vm.IsDarkTheme = false' }, { id: 'pc', t: 'PropertyChanged("IsDarkTheme")' },
  { id: 'ob', t: 'MainWindow.OnViewModelChanged → ApplyTheme()' }, { id: 'tm', t: 'ThemeManager.Apply: MergedDictionaries[0] = Light.xaml' }, { id: 'bg', t: '_background = ScenePalette.Background(false)' }, { id: 'rd', t: 'DynamicResource refs re-resolve; the next OnRender uses the new clear colour' }
], [['cl', 'bd', 'اول کاربر، بعد Binding.'], ['bd', 'pc', 'رویداد بعد از تغییر.'], ['pc', 'ob', 'Observer رویداد را می‌گیرد.'], ['ob', 'tm', 'ApplyTheme اول WPF را صدا می‌زند.'], ['ob', 'bg', 'هر دو کار داخل ApplyTheme‌اند.'], ['tm', 'rd', 'بازحل‌شدن بعد از جایگزینی دیکشنری است.'], ['bg', 'rd', 'فریم بعد رنگ تازه را می‌خواند.']]);

/* ---------- widgets for lessons 15-17 (added in run 7) ---------- */
const cssv = n => (getComputedStyle(document.body).getPropertyValue(n) || '').trim() || '#8a8f98';
function ctx2d(canvas) { fitCanvas(canvas); return canvas.getContext('2d'); }

/* 15 --------------------------------------------------------------- */
W.cylSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: حلقه‌ی استوانه از بالا و شمارش رأس‌ها'));
  let s = 8, wrap = false;
  const canvas = h('canvas', { 'aria-label': 'نمای بالای استوانه و کناره‌ی بازشده' });
  const out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const o = h('output', null, s);
  const r = h('input', { type: 'range', min: 3, max: 32, step: 1, value: s, 'aria-label': 'تعداد ضلع', oninput: () => { s = +r.value; o.textContent = s; draw(); } });
  const cb = h('input', { type: 'checkbox', onchange: e => { wrap = e.target.checked; draw(); } });
  function draw() {
    const ctx = ctx2d(canvas); const w = canvas.width, hh = canvas.height;
    out.innerHTML = `رأس: <b>${4 * s + 2}</b> (کناره ${2 * s} + دو درپوش ${2 * (s + 1)}) · ایندکس: <b>${12 * s}</b> · مثلث: <b>${4 * s}</b>` + (s === 3 ? ' · کوچک‌ترین حالت مجاز: منشور مثلثی' : '');
    if (!ctx) return;
    ctx.clearRect(0, 0, w, hh); ctx.lineWidth = 2;
    const cx = w * .25, cy = hh / 2, R = Math.min(w * .22, hh * .42);
    const P = k => [cx + R * Math.cos(2 * Math.PI * k / s), cy - R * Math.sin(2 * Math.PI * k / s)];
    ctx.strokeStyle = cssv('--line'); for (let k = 0; k < s; k++) { const p = P(k); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(p[0], p[1]); ctx.stroke(); }
    ctx.strokeStyle = cssv('--accent'); ctx.beginPath(); for (let k = 0; k <= s; k++) { const p = P(k % s); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
    ctx.fillStyle = cssv('--accent2'); for (let k = 0; k < s; k++) { const p = P(k); ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fill();
    const x0 = w * .52, x1 = w * .96, y0 = hh * .3, y1 = hh * .7, dx = (x1 - x0) / s;
    for (let k = 0; k < s; k++) {
      const last = wrap && k === s - 1;
      ctx.strokeStyle = last ? cssv('--bad') : cssv('--muted'); ctx.lineWidth = last ? 3 : 1.5;
      ctx.strokeRect(x0 + k * dx, y0, dx, y1 - y0); ctx.beginPath(); ctx.moveTo(x0 + k * dx, y1); ctx.lineTo(x0 + (k + 1) * dx, y0); ctx.stroke();
    }
    ctx.fillStyle = cssv('--text'); ctx.font = `${Math.max(11, hh / 22)}px sans-serif`;
    ctx.fillText('top view: fan', cx - R, cy + R + 18); ctx.fillText('side, unrolled: 2 triangles per segment', x0, y1 + 18);
    if (wrap) { ctx.fillStyle = cssv('--bad'); ctx.fillText('b1 = 2*((k+1) % s) → ring start', x0, y0 - 8); }
  }
  box.append(canvas, h('div', { class: 'row' }, h('label', null, 'تعداد ضلع'), r, o), h('label', { class: 'row', style: 'cursor:pointer' }, cb, h('span', null, 'ضلع آخر را نشان بده (اتصال به حلقه‌ی اول با %)')), out);
  queueMicrotask(draw);
  const onR = () => draw(); window.addEventListener('resize', onR); cleanups.push(() => window.removeEventListener('resize', onR));
  return box;
};
W.windSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: ترتیب سه رأس و جهت مثلث'));
  const A = [.2, .25], B = [.8, .25], C = [.5, .85];
  const pts = { A, B, C };
  let ord = ['A', 'B', 'C'];
  const canvas = h('canvas', { 'aria-label': 'مثلث و ترتیب رأس‌ها' });
  const out = h('div', { class: 'fb', 'aria-live': 'polite' });
  function draw() {
    const [a, b, c] = ord.map(k => pts[k]);
    const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    out.innerHTML = `ضرب خارجی (مؤلفه‌ی z) = <b>${cross.toFixed(2)}</b> ← ` + (cross > 0 ? '✅ پادساعتگرد (CCW)؛ طبق پیش‌فرض OpenGL (<code>GL_CCW</code>) این مثلث «روبه‌رو» است و نرمال هندسی به سمت بیننده می‌آید.' : '🙂 ساعتگرد (CW)؛ نرمال هندسی از بیننده دور می‌شود. با Cull Face روشن این مثلث حذف می‌شد؛ ما آن را روشن نکرده‌ایم، پس فقط تست می‌گیردش.');
    const ctx = ctx2d(canvas); if (!ctx) return;
    const w = canvas.width, hh = canvas.height; ctx.clearRect(0, 0, w, hh);
    const X = p => p[0] * w, Y = p => (1 - p[1]) * hh;
    ctx.lineWidth = 3; ctx.strokeStyle = cross > 0 ? cssv('--accent') : cssv('--bad'); ctx.beginPath();
    [a, b, c, a].forEach((p, i) => i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p))); ctx.stroke();
    ctx.fillStyle = cssv('--text'); ctx.font = `${Math.max(14, hh / 14)}px sans-serif`;
    ord.forEach((k, i) => { const p = pts[k]; ctx.fillText(`${i + 1} (${k})`, X(p) + 8, Y(p) - 8); });
  }
  const mk = (label, o) => h('button', { class: 'btn', type: 'button', onclick: () => { ord = o; draw(); } }, label);
  box.append(canvas, h('div', { class: 'row' }, mk('A ← B ← C', ['A', 'B', 'C']), mk('A ← C ← B', ['A', 'C', 'B']), mk('B ← C ← A (همان دور)', ['B', 'C', 'A'])), out);
  queueMicrotask(draw);
  const onR = () => draw(); window.addEventListener('resize', onR); cleanups.push(() => window.removeEventListener('resize', onR));
  return box;
};
W.guess15a = () => guessWidget('خروجی را حدس بزن', 'var m = Primitives.Cylinder(8);\nConsole.WriteLine(m.Indices.Length);', 'چه چاپ می‌شود؟', ['96', '48', '64'], 0, 'به‌ازای هر ضلع: کناره ۲ مثلث (۶ ایندکس) + یک مثلث در هر درپوش (۳ + ۳) = ۱۲. پس ۱۲ × ۸ = ۹۶. همین فرمول <code>12s</code> در تست قدم ۴ است.');
W.guess15b = () => guessWidget('کدام مشکل را می‌بینی؟', 'private void OnViewModelChanged(object? sender, PropertyChangedEventArgs e)\n{\n    if (e.PropertyName == nameof(SceneViewModel.TrunkSegments))\n        _trunkMesh = new IndexedMesh(Primitives.Cylinder(_vm.TrunkSegments));\n}', 'این کد کوتاه‌تر است. چرا استفاده‌اش نمی‌کنیم؟', ['ساختن <code>IndexedMesh</code> دستور GL است و این متد از رویداد اسلایدر می‌آید؛ فعال‌بودن context تضمین نیست. مش قدیمی هم آزاد نمی‌شود', 'مشکلی ندارد؛ فقط سلیقه‌ای است', '<code>nameof</code> نباید برای ViewModel به کار رود'], 0, 'دستورهای GL فقط داخل <code>Render</code> (با context فعال) امن‌اند. پرچم کثیف ساخت را به همان‌جا می‌برد و <code>Dispose</code> هم یک‌جا انجام می‌شود.');
W.order15 = () => orderWidget('مرتب کن: از حرکت اسلایدر تا مش جدید', 'ده اتفاق را به ترتیب بچین. دقت کن چه کسی فقط پرچم می‌گذارد و چه کسی GL را صدا می‌زند.', [
  { id: 'sl', t: 'user drags the "Trunk sides" slider' }, { id: 'bd', t: 'Binding sets vm.TrunkSegments' }, { id: 'pc', t: 'PropertyChanged("TrunkSegments")' },
  { id: 'fl', t: 'OnViewModelChanged: _trunkDirty = true' }, { id: 'nf', t: 'next frame: OnRender starts (context is current)' }, { id: 'ck', t: 'if (_trunkDirty) RebuildTrunk();' },
  { id: 'ds', t: '_trunkMesh?.Dispose();' }, { id: 'nw', t: '_trunkMesh = new IndexedMesh(Primitives.Cylinder(...));' }, { id: 'cl', t: '_trunkDirty = false;' }, { id: 'dr', t: 'DrawLit(_trunkMesh!, ...)' }
], [['sl', 'bd', 'اول کاربر، بعد Binding.'], ['bd', 'pc', 'رویداد بعد از تغییر ویژگی.'], ['pc', 'fl', 'Observer رویداد را می‌گیرد.'], ['fl', 'ck', 'پرچم باید قبل از بررسی در OnRender روشن شده باشد.'], ['nf', 'ck', 'بررسی پرچم داخل OnRender است.'], ['ck', 'ds', 'اول بررسی، بعد کار.'], ['ds', 'nw', 'قدیمی را قبل از ساختن جدید آزاد کن.'], ['nw', 'cl', 'پرچم بعد از ساخت خاموش شود.'], ['nw', 'dr', 'اول بساز، بعد بکش.']]);

/* 16 --------------------------------------------------------------- */
function grow2D(o, rng, out, x, y, ang, len, d) {
  const ex = x + Math.sin(ang) * len, ey = y + Math.cos(ang) * len;
  out.push([x, y, ex, ey, d]);
  if (d >= o.depth) return;
  for (let k = 0; k < o.kids; k++) {
    const t = o.kids === 1 ? 0 : (k / (o.kids - 1) - .5) * 2;
    const r1 = rng(), r2 = rng(); // two draws per child, always, in this order
    const [rs, rl] = o.swap ? [r2, r1] : [r1, r2];
    const a2 = ang + t * o.spread * (Math.PI / 180) * (1 + o.jit * (rs * 2 - 1));
    grow2D(o, rng, out, ex, ey, a2, len * o.factor * (1 + o.jit * (rl - .5)), d + 1);
  }
}
function draw2DTree(canvas, segs, o, upTo, labels) {
  const ctx = ctx2d(canvas); if (!ctx) return;
  const w = canvas.width, hh = canvas.height; ctx.clearRect(0, 0, w, hh);
  const xs = segs.flatMap(s => [s[0], s[2]]), ys = segs.flatMap(s => [s[1], s[3]]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const sc = .88 * Math.min(w / Math.max(maxX - minX, .01), hh / Math.max(maxY - minY, .01));
  const X = x => w / 2 + (x - (minX + maxX) / 2) * sc, Y = y => hh * .94 - (y - minY) * sc;
  segs.forEach((s, i) => {
    if (upTo != null && i >= upTo) return;
    const t = o.depth ? s[4] / o.depth : 0;
    ctx.strokeStyle = `rgb(${Math.round(140 - 40 * t)},${Math.round(95 + 120 * t)},${Math.round(55 + 20 * t)})`;
    ctx.lineWidth = Math.max(1, (o.depth - s[4] + 1) * 1.6); ctx.beginPath(); ctx.moveTo(X(s[0]), Y(s[1])); ctx.lineTo(X(s[2]), Y(s[3])); ctx.stroke();
    if (labels) { ctx.fillStyle = cssv('--text'); ctx.font = `${Math.max(12, hh / 18)}px sans-serif`; ctx.fillText(i + 1, (X(s[0]) + X(s[2])) / 2 + 6, (Y(s[1]) + Y(s[3])) / 2); }
  });
}
W.recSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: بازگشت و انفجار تعداد شاخه‌ها'), h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'نسخه‌ی دوبعدی و ساده‌شده‌ی همان الگوریتم (در برنامه سه‌بعدی و با کواترنیون است). اعداد را عوض کن.' }));
  const P = { depth: 4, kids: 2, spread: 30, factor: .7 };
  const canvas = h('canvas', { 'aria-label': 'درخت دوبعدی' }), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  function draw() {
    const segs = []; grow2D({ ...P, jit: 0, swap: false }, () => .5, segs, 0, 0, 0, 1.5, 0);
    const formula = P.kids === 1 ? P.depth + 1 : (Math.pow(P.kids, P.depth + 1) - 1) / (P.kids - 1);
    out.innerHTML = `شاخه‌ها: <b>${segs.length}</b> (فرمول: ${formula}) · ` + (segs.length > 2000 ? '⚠ رشد نمایی: هر نسل تعداد را ضرب می‌کند' : 'هر نسل را که اضافه کنی تعداد تقریباً ×' + P.kids + ' می‌شود');
    draw2DTree(canvas, segs, P);
  }
  const defs = [['depth', 'عمق', 0, 7, 1], ['kids', 'فرزند', 1, 4, 1], ['spread', 'زاویه', 5, 60, 1], ['factor', 'ضریب طول', .5, .9, .05]];
  const rows = defs.map(([k, label, mn, mx, st]) => { const o = h('output', null, P[k]); const r = h('input', { type: 'range', min: mn, max: mx, step: st, value: P[k], 'aria-label': label, oninput: () => { P[k] = +r.value; o.textContent = P[k]; draw(); } }); return h('div', { class: 'row' }, h('label', null, label), r, o); });
  box.append(canvas, ...rows, out); queueMicrotask(draw);
  const onR = () => draw(); window.addEventListener('resize', onR); cleanups.push(() => window.removeEventListener('resize', onR));
  return box;
};
W.dfsSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: بازگشت قدم‌به‌قدم، و بدون حالت پایه'));
  const o = { depth: 2, kids: 2, spread: 35, factor: .7, jit: 0, swap: false };
  const segs = []; grow2D(o, () => .5, segs, 0, 0, 0, 1.5, 0);
  const canvas = h('canvas', { 'aria-label': 'ترتیب ثبت شاخه‌ها' }), log = logger(18);
  let step = 0, noBase = false, lines = [];
  const build = () => {
    lines = noBase ? [...Array(13).keys()].map(d => `${'  '.repeat(Math.min(d, 10))}Grow(depth=${d}) → ثبت شاخه…`).concat(['💥 StackOverflowException: با try/catch گرفته نمی‌شود، فرایند تمام می‌شود']) : segs.map((s, i) => `${'  '.repeat(s[4])}Grow(depth=${s[4]}) → ثبت شاخه #${i + 1}` + (s[4] >= o.depth ? '  ← حالت پایه: return' : ''));
  };
  const paint = () => { log.clear(); lines.slice(0, step).forEach(l => log.add(l)); draw2DTree(canvas, segs, o, noBase ? 0 : step, true); };
  const next = h('button', { class: 'btn pri', type: 'button', onclick: () => { if (step < lines.length) step++; paint(); } }, 'قدم بعدی');
  const reset = h('button', { class: 'btn', type: 'button', onclick: () => { step = 0; paint(); } }, 'از نو');
  const cb = h('input', { type: 'checkbox', onchange: e => { noBase = e.target.checked; step = 0; build(); paint(); } });
  box.append(canvas, h('div', { class: 'row' }, next, reset, h('label', { class: 'row', style: 'margin:0;cursor:pointer' }, cb, h('span', null, 'حالت پایه را حذف کن'))), log.el,
    h('div', { class: 'fb' }, 'دقت کن: بازگشت «اول عمق» است. شاخه‌ی ۲ و ۳ (فرزندان تنه) با هم ثبت نمی‌شوند؛ اول تمام زیردرخت شاخه‌ی ۲ تمام می‌شود.'));
  build(); queueMicrotask(paint);
  const onR = () => paint(); window.addEventListener('resize', onR); cleanups.push(() => window.removeEventListener('resize', onR));
  return box;
};
W.guess16a = () => guessWidget('خروجی را حدس بزن', 'var s = new GrowthSettings(MaxDepth: 4, Children: 3);\nConsole.WriteLine(TreeGrower.Grow(s).Count);', 'چه چاپ می‌شود؟', ['121', '81', '243'], 0, '۱ + ۳ + ۹ + ۲۷ + ۸۱ = ۱۲۱ = (۳⁵ − ۱) / ۲. عمق ۴ یعنی پنج نسل (۰ تا ۴). ۸۱ فقط نسل آخر است.');
W.guess16b = () => guessWidget('چه می‌شود؟', 'private static void Grow(List<Branch> list, GrowthSettings s, Vector3 start, Vector3 dir, float length, int depth)\n{\n    var end = start + dir * length;\n    list.Add(new Branch(start, end, depth));\n    // (the line  if (depth >= s.MaxDepth) return;  was deleted)\n    for (int k = 0; k < s.Children; k++) Grow(list, s, end, dir, length * s.LengthFactor, depth + 1);\n}', 'اجرا می‌کنی. نتیجه؟', ['<code>StackOverflowException</code>؛ با try/catch گرفته نمی‌شود و فرایند تمام می‌شود', 'یک استثنای معمولی که می‌شود گرفت', 'فهرست بی‌نهایت می‌شود و برنامه می‌ایستد ولی نمی‌میرد'], 0, 'مستندات Microsoft: StackOverflowException را نمی‌شود با try/catch گرفت و فرایند پایان می‌یابد؛ راهش شمارنده یا شرط توقف است (همان MaxDepth).');

/* 17 --------------------------------------------------------------- */
function splitmixJS(seed) {
  const M = (1n << 64n) - 1n; let st = BigInt.asUintN(64, BigInt(seed));
  return () => { st = (st + 0x9E3779B97F4A7C15n) & M; let z = st; z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & M; z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & M; z ^= z >> 31n; return Number(z >> 40n) / 16777216; };
}
W.seedSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: همان seed، همان درخت (و ترتیب draw ها)'), h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'درخت دوبعدی ساده با همان ایده‌ی درس (مولد SplitMix64 با BigInt؛ اعداد با C# یکی نیستند). «اثر انگشت» از مختصات شاخه‌ها ساخته می‌شود.' }));
  const P = { depth: 5, kids: 2, spread: 30, factor: .75, jit: .5, swap: false }; let seed = 5; const hist = [];
  const canvas = h('canvas', { 'aria-label': 'درخت با seed' }), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const finger = segs => { let a = 0; segs.forEach(s => { a = (a * 31 + Math.round(s[2] * 1000) + 7 * Math.round(s[3] * 1000)) % 1000003; }); return a; };
  function draw(record, rnd) {
    const segs = []; grow2D(P, rnd ? Math.random : splitmixJS(seed), segs, 0, 0, 0, 1.5, 0);
    const f = finger(segs); if (record) { hist.push(`${rnd ? 'Math.random' : 'seed ' + seed}${P.swap ? ' (ترتیب عوض)' : ''}: ${f}`); if (hist.length > 6) hist.shift(); }
    out.innerHTML = '<b>اثر انگشت:</b> ' + f + '<br><span class="muted">' + hist.join(' · ') + '</span>';
    draw2DTree(canvas, segs, P);
  }
  const seedIn = h('input', { type: 'number', min: 1, max: 99999, value: seed, style: selStyle + ';width:90px', 'aria-label': 'seed', onchange: () => { seed = Math.max(1, Math.floor(+seedIn.value || 1)); draw(true); } });
  const jo = h('output', null, P.jit), jr = h('input', { type: 'range', min: 0, max: 1, step: .05, value: P.jit, 'aria-label': 'Jitter', oninput: () => { P.jit = +jr.value; jo.textContent = P.jit; draw(false); } });
  const cb = h('input', { type: 'checkbox', onchange: e => { P.swap = e.target.checked; draw(true); } });
  box.append(canvas, h('div', { class: 'row' }, h('label', null, 'seed'), seedIn, h('button', { class: 'btn', type: 'button', onclick: () => draw(true) }, 'دوباره بساز (همان seed)'), h('button', { class: 'btn', type: 'button', onclick: () => draw(true, true) }, 'بدون seed (Math.random)')),
    h('div', { class: 'row' }, h('label', null, 'Jitter'), jr, jo), h('label', { class: 'row', style: 'cursor:pointer' }, cb, h('span', null, 'ترتیب دو draw (زاویه/طول) را عوض کن')), out);
  queueMicrotask(() => draw(true));
  const onR = () => draw(false); window.addEventListener('resize', onR); cleanups.push(() => window.removeEventListener('resize', onR));
  return box;
};
W.guess17a = () => guessWidget('حدس بزن', 'var a = new Random(42).Next();   // computed on .NET 10\n// the same line, compiled and run on some future major .NET version', 'آیا مطمئنیم <code>a</code> همان عدد است؟', ['نه؛ مستندات می‌گوید پیاده‌سازی بین نسخه‌های اصلی .NET ثابت نمی‌ماند و نباید فرض کرد', 'بله؛ seed یکسان یعنی همیشه عدد یکسان', 'فقط روی ویندوز فرق می‌کند'], 0, 'در همان نسخه دنباله‌ی یکسان می‌دهد، ولی Microsoft صریح می‌نویسد بین نسخه‌ها فرض نکن. برای فایل‌هایی که باید سال‌ها معتبر بمانند، مولد خودت را داشته باش.');
W.guess17b = () => guessWidget('آزمون جهش در ذهن', 'float spread = s.SpreadDegrees * (1f + s.Jitter * rng.Range(-1f, 1f));\nfloat len    = length * s.LengthFactor * (1f + s.Jitter * rng.Range(-0.5f, 0.5f));\n// a teammate swaps these two lines (draw order changes)', 'تست <code>SameSeed_GrowsTheSameTree</code> چه می‌شود، و چه کسی می‌فهمد؟', ['سبز می‌ماند (هر ترتیب ثابتی با خودش برابر است)؛ فقط تست طلایی می‌افتد', 'می‌افتد، چون درخت عوض شده', 'برنامه خطا می‌دهد'], 0, 'تست «همان seed» دو اجرای <i>همین کد</i> را مقایسه می‌کند. دو درخت قدیمی و جدید را فقط مقدار ثابت‌شده (golden) مقایسه می‌کند. این را در آزمون جهش واقعاً دیدم.');

/* 18 --------------------------------------------------------------- */
W.cardSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: دو رویِ یک کارت و gl_FrontFacing'), h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'همان ریاضی <code>Facing</code> و <code>AddCard</code> به جاوااسکریپت. نور ثابت است. «جلو/پشت» را از <b>علامت مساحت مثلث روی صفحه</b> می‌خوانیم، دقیقاً مثل GPU. دوربین را پایین ببر (زیر برگ) تا پشت کارت را ببینی.' }));
  const P = { yaw: 40, tilt: 35, el: 30, fix: false };
  const canvas = h('canvas', { 'aria-label': 'کارت سه‌بعدی' }), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
  const LIGHT = unit([.4, 1, .6]);
  function draw() {
    const yaw = P.yaw * Math.PI / 180, tilt = P.tilt * Math.PI / 180, el = P.el * Math.PI / 180;
    const n = [Math.sin(tilt) * Math.cos(yaw), Math.cos(tilt), Math.sin(tilt) * Math.sin(yaw)];
    let u = cross([0, 1, 0], n); u = Math.hypot(...u) < 1e-3 ? [1, 0, 0] : unit(u); // same edge case as AddCard
    const w = cross(n, u);
    const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
      const p = [0, 1, 2].map(i => (a * u[i] + b * w[i]) * .4);
      return [p[0], p[1] * Math.cos(el) - p[2] * Math.sin(el)]; // camera elevation, then drop depth (orthographic)
    });
    let area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % 4]; area += (p[0] * q[1] - q[0] * p[1]) / 2; });
    const front = area > 0, flip = !front && P.fix;
    const nl = flip ? n.map(x => -x) : n, diffuse = Math.max(dot(nl, LIGHT), 0), br = .25 + .75 * diffuse;
    const ctx = ctx2d(canvas); if (!ctx) return;
    const cw = canvas.width, ch = canvas.height, sc = Math.min(cw, ch) * .45;
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = `rgb(${Math.round(70 * br)},${Math.round(210 * br)},${Math.round(80 * br)})`; ctx.strokeStyle = '#e8eefc'; ctx.lineWidth = 2;
    ctx.beginPath(); pts.forEach((p, i) => { const X = cw / 2 + p[0] * sc, Y = ch / 2 - p[1] * sc; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); ctx.fill(); ctx.stroke();
    const ny = n[1] * Math.cos(el) - n[2] * Math.sin(el); // the stored normal, projected
    ctx.strokeStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(cw / 2, ch / 2); ctx.lineTo(cw / 2 + n[0] * sc * .5, ch / 2 - ny * sc * .5); ctx.stroke();
    out.innerHTML = `ما <b>${front ? 'جلو (CCW)' : 'پشت (CW)'}</b> را می‌بینیم · مساحت علامت‌دار ${area.toFixed(3)} · روشنایی <b>${Math.round(br * 100)}٪</b>` +
      (!front && !P.fix ? '<br>⚠ پشت کارت: شیدر نرمال ذخیره‌شده (پیکان زرد) را می‌خواند، یعنی سمتی که از ما دور است؛ پس روشنایی همان رو را نشان می‌دهد، انگار نور از کارت رد شده.' : '') +
      (flip ? '<br>✅ <code>gl_FrontFacing = false</code> ← نرمال برعکس شد؛ روشنایی حالا مال همان سمتی است که می‌بینیم.' : '');
  }
  const defs = [['yaw', 'جهت خم‌شدن (yaw)', 0, 360, 1], ['tilt', 'شیب از قائم (tilt)', 0, 60, 1], ['el', 'ارتفاع دوربین', -60, 70, 1]];
  const rows = defs.map(([k, label, mn, mx, st]) => { const o = h('output', null, P[k]); const r = h('input', { type: 'range', min: mn, max: mx, step: st, value: P[k], 'aria-label': label, oninput: () => { P[k] = +r.value; o.textContent = P[k]; draw(); } }); return h('div', { class: 'row' }, h('label', null, label), r, o); });
  const cb = h('input', { type: 'checkbox', onchange: e => { P.fix = e.target.checked; draw(); } });
  box.append(canvas, ...rows, h('label', { class: 'row', style: 'cursor:pointer' }, cb, h('span', null, 'خط شیدر: <code>if (!gl_FrontFacing) n = -n;</code>'.replace(/<[^>]+>/g, ''))), out);
  queueMicrotask(draw);
  const onR = () => draw(); window.addEventListener('resize', onR); cleanups.push(() => window.removeEventListener('resize', onR));
  return box;
};
W.guess18a = () => guessWidget('خروجی را حدس بزن', 'var s = new GrowthSettings(MaxDepth: 3, Children: 2, LeavesPerTip: 3);\nvar m = Leaves.Cards(TreeGrower.Grow(s), s);\nConsole.WriteLine(m.Indices.Length);', 'چه چاپ می‌شود؟', ['144', '96', '576'], 0, 'نوک‌ها 2³ = 8 تا، هر نوک ۳ کارت = ۲۴ کارت؛ هر کارت ۶ ایندکس ← ۱۴۴. عدد ۹۶ تعداد <i>رأس‌ها</i> است (۲۴×۴) و ۵۷۶ تعداد <i>floatها</i> (۹۶×۶): سه عدد از یک مش، با سه معنی.');
W.guess18b = () => guessWidget('کدام اتفاق می‌افتد؟', '// LitFragment, now for EVERY mesh (cube, trunk, leaves):\nvec3 n = normalize(vNormal);\nif (!gl_FrontFacing) n = -n;\nfloat diffuse = max(dot(n, uToLight), 0.0);', 'مکعب سبز (بسته، با ترتیب CCW از بیرون) بعد از این خط چه می‌شود؟', ['ظاهرش عوض نمی‌شود: وجه‌های پشتی آن همیشه پشت یک وجه جلویی پنهان‌اند', 'نیمی از وجه‌هایش تیره می‌شود', 'ناپدید می‌شود'], 0, 'تست عمق قطعه‌های پشتی را که پشت وجه جلویی‌اند حذف می‌کند. فقط شکل‌های <i>باز</i> (برگ) پشتشان دیده می‌شود. (⚠ روی GPU آزموده نشد؛ استدلال از مرجع Khronos.)');

/* 19 --------------------------------------------------------------- */
W.strategySim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: شکل تازه اضافه کن و تغییرها را بشمار'), h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'نمای کناری و دوبعدی از دو شکل (کاج: ساقه + حلقه‌ی شاخه). «چوب» را اضافه کن و دو طراحی را مقایسه کن.' }));
  const shapes = ['Forking', 'Pine']; let sel = 'Forking'; const P = { depth: 4, spread: 30 };
  const canvas = h('canvas', { 'aria-label': 'شکل درخت' }), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const segsFor = name => {
    if (name === 'Forking') { const s = []; grow2D({ depth: P.depth, kids: 2, spread: P.spread, factor: .7, jit: 0, swap: false }, () => .5, s, 0, 0, 0, 1.5, 0); return s; }
    if (name === 'Pine') {
      const s = [[0, 0, 0, 3, 0]], tiers = 3 * P.depth, a = (60 + P.spread) * Math.PI / 180;
      for (let t = 0; t < tiers; t++) { const al = .25 + .75 * t / tiers, y = 3 * al, len = 1.5 * (1.1 - al); [-1, 1].forEach(sd => s.push([0, y, sd * Math.sin(a) * len, y + Math.cos(a) * len, 1])); }
      return s;
    }
    return [[0, 0, 0, 1.5, 0]]; // Stick
  };
  function draw() {
    const segs = segsFor(sel); draw2DTree(canvas, segs, { depth: sel === 'Forking' ? P.depth : 1 });
    const k = shapes.length - 1; // shapes added after the first one
    out.innerHTML = `شکل: <b>${sel}</b> · شاخه‌ها: ${segs.length}<br>فهرست ثبت‌نام: <code>${shapes.join(', ')}</code><br>` +
      `<b>طراحی if/switch:</b> ویرایش فایل‌های موجود ≈ <b>${3 * k}</b> (enum، switch در RebuildTree، آیتم ComboBox)<br><b>Strategy:</b> ویرایش فایل‌های موجود = <b>${k}</b> (یک خط فهرست) + ${k} فایل تازه · ویرایش پنجره/ViewModel/XAML = <b>۰</b>`;
  }
  const picker = h('select', { style: selStyle, 'aria-label': 'شکل', onchange: () => { sel = picker.value; draw(); } });
  const refill = () => { picker.replaceChildren(...shapes.map(n => h('option', { value: n, selected: n === sel }, n))); };
  const add = h('button', { class: 'btn', type: 'button', onclick: () => { if (!shapes.includes('Stick')) { shapes.push('Stick'); sel = 'Stick'; add.disabled = true; refill(); draw(); } } }, '➕ شکل «چوب» (Stick) را اضافه کن');
  const defs = [['depth', 'عمق', 0, 7, 1], ['spread', 'زاویه', 10, 60, 1]];
  const rows = defs.map(([k, label, mn, mx, st]) => { const o = h('output', null, P[k]); const r = h('input', { type: 'range', min: mn, max: mx, step: st, value: P[k], 'aria-label': label, oninput: () => { P[k] = +r.value; o.textContent = P[k]; draw(); } }); return h('div', { class: 'row' }, h('label', null, label), r, o); });
  refill(); box.append(canvas, h('div', { class: 'row' }, h('label', null, 'شکل'), picker, add), ...rows, out); queueMicrotask(draw);
  const onR = () => draw(); window.addEventListener('resize', onR); cleanups.push(() => window.removeEventListener('resize', onR));
  return box;
};
W.guess19a = () => guessWidget('کدام فایل‌ها؟', '// new file: StickGrowth.cs  (class StickGrowth : IGrowthStrategy)\n// goal: "Stick" appears in the ComboBox and grows a tree', 'جز فایل تازه، کدام فایل‌های <i>موجود</i> را باید ویرایش کنی؟', ['فقط GrowthStrategies.cs (یک عضو در آرایه)', 'GrowthStrategies.cs و MainWindow.xaml.cs', 'MainWindow.xaml، SceneViewModel.cs و GrowthStrategies.cs'], 0, 'پنجره و ViewModel فقط رابط و فهرست را می‌شناسند؛ ComboBox به <code>Strategies</code> بایند است. (در درس ۲۲ می‌بینیم DI این یک خط را حذف نمی‌کند؛ فقط آن را به «ریشه‌ی ترکیب» می‌برد.)');
W.guess19b = () => guessWidget('خروجی را حدس بزن', 'var n = new PineGrowth()\n    .Grow(new GrowthSettings(MaxDepth: 4, Children: 3)).Count;\nConsole.WriteLine(n);', 'n چند است؟', ['37', '13', '49'], 0, 'طبقه‌ها: ۳×۴ = ۱۲؛ هر طبقه ۳ شاخه ← ۳۶؛ به‌اضافه‌ی ساقه = ۳۷. عدد ۱۳ مربوط به <code>MaxDepth: 2, Children: 2</code> است؛ ۴۹ اگر طبقه‌ها را ۴×۴ می‌گرفتی.');
W.diag19 = () => diagramWidget('نمودار Strategy (فلش = «استفاده می‌کند از»)', [
  { name: 'IGrowthStrategy', kind: 'رابط', file: 'Core/Growth', role: 'قرارداد: <code>Name</code> و <code>Grow(settings)</code>.', not: 'هیچ الگوریتمی را؛ فقط شکل قرارداد را.', uses: ['GrowthSettings'] },
  { name: 'ForkingGrowth', kind: 'کلاس', file: 'Core/Growth', role: 'آداپتور نازک دور <code>TreeGrower</code>.', not: 'پنجره، ViewModel یا GL را.', uses: ['IGrowthStrategy'] },
  { name: 'PineGrowth', kind: 'کلاس', file: 'Core/Growth', role: 'ساقه و حلقه‌های شاخه؛ از <code>Cone.Direction</code> و <code>SeededRandom</code> استفاده می‌کند.', not: 'پنجره، ViewModel یا GL را.', uses: ['IGrowthStrategy', 'GrowthSettings'] },
  { name: 'GrowthStrategies', kind: 'فهرست', file: 'Core/Growth', role: 'تنها جایی که شکل‌ها ثبت می‌شوند.', not: 'اینکه کدام انتخاب شده.', uses: ['ForkingGrowth', 'PineGrowth'] },
  { name: 'SceneViewModel', kind: 'ViewModel', file: 'Core/ViewModels', role: 'فهرست و انتخاب فعلی را نگه می‌دارد.', not: 'هیچ شکل مشخصی را؛ فقط رابط را.', uses: ['GrowthStrategies', 'IGrowthStrategy'] },
  { name: 'MainWindow', kind: 'View', file: 'TreeMaker', role: 'هنگام ساخت درخت <code>SelectedStrategy.Grow</code> را صدا می‌زند.', not: 'اینکه چند شکل هست یا چطور رشد می‌کنند.', uses: ['SceneViewModel', 'IGrowthStrategy'] },
  { name: 'GrowthSettings', kind: 'رکورد', file: 'Core/Growth', role: 'داده‌ی ورودی همه‌ی شکل‌ها.', not: 'هیچ رفتاری را.', uses: [] }
]);

/* 20 --------------------------------------------------------------- */
W.ctxSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: DataContext از کجا می‌رسد؟'), h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'هر سطر یک عنصر در درخت بصری است. تیک را بزن (همان خطی که در سازنده‌ی <code>TreePanel</code> نباید باشد) و اسلایدر عمق را بکش.' }));
  const vm1 = { name: 'ViewModel #1 (همان که پنجره و صحنه می‌خوانند)', depth: 4 }, vm2 = { name: 'ViewModel #2 (ساخته‌شده در سازنده‌ی TreePanel)', depth: 4 };
  let bad = false;
  const nodes = ['Window', 'DockPanel', 'TreePanel', 'StackPanel', 'Slider «Tree depth»'];
  const local = i => (i === 0 ? vm1 : (i === 2 && bad ? vm2 : null));
  const eff = i => { for (let k = i; k >= 0; k--) if (local(k)) return { vm: local(k), from: k }; };
  const list = h('div', { class: 'log', style: 'font-size:.85rem;direction:ltr;text-align:left' }), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const range = h('input', { type: 'range', min: 0, max: 7, step: 1, value: 4, 'aria-label': 'Tree depth', oninput: () => { eff(4).vm.depth = +range.value; paint(); } });
  function paint() {
    list.replaceChildren(...nodes.map((n, i) => { const e = eff(i); return h('div', null, '  '.repeat(i) + n + '  →  ' + (local(i) ? 'DataContext محلی: ' : 'ارث از ' + nodes[e.from] + ': ') + (e.vm === vm1 ? 'VM#1' : 'VM#2')); }));
    const e = eff(4);
    range.value = e.vm.depth;
    out.innerHTML = `اسلایدر روی <b>${e.vm === vm1 ? 'VM#1' : 'VM#2'}</b> می‌نویسد (عمق ${e.vm.depth}). صحنه از <b>VM#1</b> می‌خواند: ${'🌲'.repeat(Math.min(vm1.depth, 7)) || '▫'} عمق ${vm1.depth}.<br>` +
      (e.vm === vm1 ? '✅ همان ViewModel است؛ با کشیدن اسلایدر درخت عوض می‌شود.' : '⚠ دو ViewModel! اسلایدر عدد VM#2 را عوض می‌کند، صحنه هیچ‌وقت خبردار نمی‌شود.');
  }
  const cb = h('input', { type: 'checkbox', onchange: e => { bad = e.target.checked; paint(); } });
  box.append(list, h('div', { class: 'row' }, h('label', null, 'عمق'), range), h('label', { class: 'row', style: 'cursor:pointer' }, cb, h('span', null, 'در سازنده‌ی TreePanel: DataContext = new SceneViewModel();')), out);
  paint(); return box;
};
W.guess20a = () => guessWidget('چه می‌شود؟', 'public TreePanel()\n{\n    InitializeComponent();\n    DataContext = new SceneViewModel();\n}', 'اسلایدر «Tree depth» را می‌کشی. روی ویندوز چه می‌بینی؟', ['اسلایدر و عدد کنارش حرکت می‌کنند، ولی درخت در صحنه عوض نمی‌شود', 'درخت عوض می‌شود ولی اسلایدر ثابت می‌ماند', 'خطای کامپایل'], 0, 'کنترل ViewModel دوم را می‌خواند و می‌نویسد؛ پنجره و صحنه ViewModel اول را. (🧪 این را روی ویندوز اجرا نکردم؛ از قانون ارث‌بری مستندات استنباط شد و در دمو شبیه‌سازی شد.)');
W.guess20b = () => guessWidget('چه می‌شود؟', '<TextBlock Text="{Binding TreeJiter}" />\n<!-- typo: TreeJiter instead of TreeJitter -->', 'برنامه با این غلط املایی چه می‌کند؟', ['می‌سازد و اجرا می‌شود؛ فقط آن TextBlock خالی می‌ماند', 'خطای کامپایل XAML', 'برنامه هنگام باز شدن پنجره می‌افتد'], 0, 'کامپایلر مسیر Binding را نمی‌سنجد. ما از تست <code>BindingPathTests</code> کمک می‌گیریم که نام را با ویژگی‌های <code>SceneViewModel</code> مقایسه می‌کند. (⚠ متن پیام Output در این اجرا بررسی نشد.)');

/* 21 --------------------------------------------------------------- */
W.templateSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: یک کنترل، دو قالب، و تله‌ی TemplateBinding'), h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'منطق (<code>Value</code>) یکی است؛ فقط قالب عوض می‌شود. بعد تیک «TemplateBinding» را بزن و اسلایدر را بکش. (رفتار دقیق اسلایدر پس از کشیدن، شبیه‌سازی است ⚠.)' }));
  const st = { value: 4, local: 4, tpl: 'row', oneWay: false };
  const stage = h('div', { class: 'log', style: 'padding:10px;direction:ltr;text-align:left' }), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const range = h('input', { type: 'range', min: 0, max: 7, step: 1, value: 4, 'aria-label': 'Slider داخل قالب', oninput: () => { st.local = +range.value; if (!st.oneWay) st.value = st.local; paint(); } });
  const label = h('span', null, 'Tree depth'), num = h('output', null, '4');
  function paint() {
    range.value = st.local; num.textContent = st.value;
    stage.replaceChildren(st.tpl === 'row'
      ? h('div', { class: 'row', style: 'gap:8px' }, label, range, num)
      : h('div', { style: 'display:grid;gap:4px;justify-items:start' }, h('b', null, 'Tree depth'), range, h('span', { style: 'border:1px solid var(--line);border-radius:12px;padding:0 10px' }, 'value = ' + st.value)));
    const out2 = st.local === st.value
      ? '✅ اسلایدر و <code>LabeledSlider.Value</code> هم‌مقدارند: <b>' + st.value + '</b> (درخت عمق ' + st.value + ' را می‌سازد).'
      : '⚠ اسلایدر روی <b>' + st.local + '</b> است ولی <code>LabeledSlider.Value</code> هنوز <b>' + st.value + '</b>. درخت عوض نمی‌شود: <code>TemplateBinding</code> فقط از کنترل به اسلایدر می‌خواند، به کنترل نمی‌نویسد.';
    out.innerHTML = out2 + '<br>خطوط C# عوض‌شده برای تعویض قالب: <b>۰</b> · قالب فعلی: <b>' + (st.tpl === 'row' ? 'ردیفی' : 'ستونی') + '</b>';
  }
  const mk = (t, text) => h('button', { class: 'btn', type: 'button', onclick: () => { st.tpl = t; paint(); } }, text);
  const cb = h('input', { type: 'checkbox', onchange: e => { st.oneWay = e.target.checked; st.local = st.value; paint(); } });
  const set6 = h('button', { class: 'btn', type: 'button', onclick: () => { st.value = 6; st.local = 6; paint(); } }, 'ViewModel می‌گوید: Value = 6');
  box.append(stage, h('div', { class: 'row' }, mk('row', 'قالب ردیفی'), mk('col', 'قالب ستونی'), set6),
    h('label', { class: 'row', style: 'cursor:pointer' }, cb, h('span', null, 'Slider.Value = {TemplateBinding Value} (یک‌طرفه) به‌جای Binding دوطرفه')), out);
  paint(); return box;
};
W.dpSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: چه کسی مقدار مؤثر را تعیین می‌کند؟'), h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'هر منبع یک عدد می‌گذارد. ترتیب اولویت از مستندات Microsoft Learn است (بالاتر برنده است) و در پایان <b>Coercion</b> مقدار را در بازه نگه می‌دارد. حد پایین/بالا را جابه‌جا کن و ببین «مقدار پایه» می‌ماند.' }));
  const src = [['anim', 'انیمیشن فعال', 9, false], ['local', 'مقدار محلی (ویژگی در XAML یا Binding)', 6, true], ['style', 'Setter در Style برنامه', 4, false], ['theme', 'Setter در قالب پیش‌فرض (Generic.xaml)', 2, false], ['def', 'مقدار پیش‌فرض متادیتا', 0, true]];
  const on = Object.fromEntries(src.map(([k, , , d]) => [k, d])); let min = 0, max = 10;
  const out = h('div', { class: 'fb', 'aria-live': 'polite' }), list = h('div', { class: 'log', style: 'direction:ltr;text-align:left' });
  function paint() {
    const win = src.find(([k]) => on[k] || k === 'def'), baseSrc = src.find(([k]) => k !== 'anim' && (on[k] || k === 'def'));
    const eff = Math.min(Math.max(win[2], min), Math.max(min, max)), base = baseSrc[2];
    list.replaceChildren(...src.map(([k, t, v]) => { const live = on[k] || k === 'def', w = k === win[0]; return h('div', { style: (w ? 'font-weight:700;' : '') + (live ? '' : 'opacity:.45') }, (w ? '▶ ' : '  ') + t + ' = ' + v + (live ? '' : '   (خاموش)')); }));
    out.innerHTML = 'برنده‌ی اولویت: <b>' + win[1] + '</b> (' + win[2] + ')' + (win[0] === 'anim' ? ' · مقدار پایه (بدون انیمیشن): <b>' + base + '</b>' : '') + '<br>بازه‌ی Coerce: [' + min + ', ' + Math.max(min, max) + '] ← <b>مقدار مؤثر = ' + eff + '</b>' + (eff !== win[2] ? ' <br>⚠ Coercion مقدار را عوض کرد ولی مقدار پایه (' + win[2] + ') یادش مانده؛ اگر بازه باز شود، مقدار برمی‌گردد.' : '');
  }
  const cbs = src.filter(([k]) => k !== 'def').map(([k, t]) => h('label', { class: 'row', style: 'cursor:pointer' }, h('input', { type: 'checkbox', checked: on[k], onchange: e => { on[k] = e.target.checked; paint(); } }), h('span', null, t)));
  const sl = (label, init, f) => { const o = h('output', null, init); const r = h('input', { type: 'range', min: 0, max: 10, step: 1, value: init, 'aria-label': label, oninput: () => { o.textContent = r.value; f(+r.value); paint(); } }); return h('div', { class: 'row' }, h('label', null, label), r, o); };
  box.append(...cbs, sl('Minimum', 0, v => { min = v; }), sl('Maximum', 10, v => { max = v; }), list, out);
  paint(); return box;
};
W.guess21a = () => guessWidget('ترتیب XAML', '<c:LabeledSlider Value="4" Maximum="7" />\n<!-- default Maximum is 1; Value is set FIRST -->', 'پس از ساخته‌شدن کنترل، <code>Value</code> مؤثر چند است؟ (کنترل ما <code>OnRangeChanged</code> دارد.)', ['۴', '۱ (چون در لحظه‌ی گذاشتن Value، Maximum هنوز ۱ بود)', 'برنامه استثنا می‌دهد'], 0, 'مستندات: Coercion مقدار پایه را نگه می‌دارد و وقتی قید برداشته شد «نزدیک‌ترین مقدار ممکن به مقدار پایه» برمی‌گردد. چون <code>Maximum</code> که عوض شد دوباره Coerce را صدا زدیم، مقدار ۴ می‌شود. (🧪 روی ویندوز اجرا نشد؛ از مستندات.)');
W.guess21b = () => guessWidget('خروجی را حدس بزن', 'Console.WriteLine(ValueRange.Coerce(100, 3, -50));', 'چه چاپ می‌شود؟', ['3', '-50', 'ArgumentException (مثل Math.Clamp با min > max)'], 0, 'بازه‌ی وارونه یعنی «حداقل برنده است»: <code>Math.Max(3, -50)</code> می‌شود ۳ و <code>Clamp(100, 3, 3)</code> می‌شود ۳. (این را در تست <code>Coerce_NeverThrows_EvenForAnUpsideDownRange</code> اجرا کردم.) همان <code>Math.Clamp</code> خام با <code>min &gt; max</code> استثنا می‌دهد.');

/* 22 --------------------------------------------------------------- */
W.diSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: طول عمر سرویس‌ها'), h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'یک سرویس با طول عمر دلخواه ثبت کن، از ریشه یا از یک scope درخواستش کن، و شماره‌ی نمونه‌ی برگشتی را ببین. (شبیه‌سازی رفتار مستند؛ «Scoped از ریشه» را در دمو با و بدون <code>ValidateScopes</code> امتحان کن.)' }));
  let life = 'Singleton', validate = true, n = 0, singleton = null, rootScoped = null, scopes = [];
  const log = h('div', { class: 'log', style: 'direction:ltr;text-align:left;min-height:5.5em', 'aria-live': 'polite' }), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const say = t => { log.append(h('div', null, t)); log.scrollTop = log.scrollHeight; };
  function ask(scope) {
    const where = scope ? 'scope ' + scope.name : 'root';
    let id;
    if (life === 'Transient') id = ++n;
    else if (life === 'Singleton') id = singleton = singleton || ++n;
    else if (scope) id = scope.id = scope.id || ++n;
    else if (validate) { say('GetRequiredService<Foo>() from root → InvalidOperationException: Cannot resolve scoped service from root provider.'); return; }
    else id = rootScoped = rootScoped || ++n;
    say('GetRequiredService<Foo>() from ' + where + ' → Foo#' + id + (life === 'Scoped' && !scope ? '   ⚠ behaves like a singleton' : ''));
  }
  function reset() { n = 0; singleton = null; rootScoped = null; scopes = []; log.replaceChildren(); refresh(); }
  const sel = h('select', { style: selStyle, 'aria-label': 'طول عمر', onchange: () => { life = sel.value; reset(); } }, ...['Singleton', 'Transient', 'Scoped'].map(x => h('option', { value: x }, 'Add' + x + '<Foo>()')));
  const cb = h('input', { type: 'checkbox', checked: true, onchange: e => { validate = e.target.checked; } });
  const btnRoot = h('button', { class: 'btn', type: 'button', onclick: () => ask(null) }, 'درخواست از ریشه');
  const btnScope = h('button', { class: 'btn', type: 'button', onclick: () => { scopes.push({ name: 'ABCDEFGH'[scopes.length % 8], id: 0 }); refresh(); } }, '➕ CreateScope()');
  const scopeRow = h('div', { class: 'row' });
  function refresh() {
    scopeRow.replaceChildren(...scopes.map(sc => h('button', { class: 'btn', type: 'button', onclick: () => ask(sc) }, 'درخواست در scope ' + sc.name)));
    out.innerHTML = life === 'Singleton' ? 'Singleton: <b>همیشه همان یک نمونه</b>؛ مناسب سرویس حالت‌دار (<code>SceneViewModel</code>).'
      : life === 'Transient' ? 'Transient: <b>هر درخواست یک نمونه‌ی تازه</b>؛ مناسب سرویس بی‌حالت و ارزان (شکل‌های رشد). ⚠ اگر <code>IDisposable</code> باشد و از ریشه بگیری، container آن را تا پایان برنامه نگه می‌دارد.'
      : 'Scoped: <b>در هر scope یک نمونه</b>. اپ دسکتاپ scope خودکار ندارد؛ اگر از ریشه بگیری یا scope می‌سازی یا (بدون <code>ValidateScopes</code>) سرویس بی‌صدا «singleton» می‌شود.';
  }
  box.append(h('div', { class: 'row' }, h('label', null, 'ثبت'), sel), h('label', { class: 'row', style: 'cursor:pointer' }, cb, h('span', null, 'ValidateScopes = true')), h('div', { class: 'row' }, btnRoot, btnScope), scopeRow, log, out);
  refresh(); return box;
};
W.guess22a = () => guessWidget('کِی خطا می‌دهد؟', 's.AddScoped<Bar>();\ns.AddSingleton<Foo>();   // Foo(Bar bar)\n// ValidateScopes = true, ValidateOnBuild = true', 'این مشکل wiring چه زمانی دیده می‌شود؟', ['هنگام <code>BuildServiceProvider</code>، یعنی شروع برنامه', 'اولین باری که کاربر یک دکمه را می‌زند', 'هیچ‌وقت؛ Foo فقط Bar را «قرض» می‌گیرد'], 0, 'با هر دو گزینه‌ی اعتبارسنجی، <code>Build</code> می‌افتد (تستش: <code>ScopeValidation_ReportsACaptiveDependency</code>). بدون آن، Foo یک‌بار ساخته می‌شود و Bar را تا آخر برنامه نگه می‌دارد، یعنی Scoped در عمل Singleton شده («captive dependency»).');
W.guess22b = () => guessWidget('خروجی را حدس بزن', 'services.AddTransient<IGrowthStrategy, ForkingGrowth>();\nservices.AddTransient<IGrowthStrategy, PineGrowth>();\n// ...\nConsole.WriteLine(provider.GetRequiredService<IGrowthStrategy>().Name);', 'چه چاپ می‌شود؟', ['Pine', 'Forking', 'خطای «چند ثبت مبهم»'], 0, 'وقتی چند ثبت برای یک نوع هست، <code>GetRequiredService</code> آخرین را می‌دهد و <code>GetServices</code> همه را. (اجرا شد: Pine؛ تعداد ۲.) برای همین ViewModel <code>IEnumerable&lt;IGrowthStrategy&gt;</code> می‌گیرد.');
W.diag22 = () => diagramWidget('نمودار گراف اشیاء (فلش = «لازم دارد / می‌شناسد»)', [
  { name: 'App', kind: 'WPF', file: 'TreeMaker', role: '<code>OnStartup</code> container را می‌سازد و پنجره را نشان می‌دهد؛ <code>OnExit</code> آن را Dispose می‌کند.', not: 'اینکه شکل‌ها چه‌اند یا ViewModel چگونه ساخته می‌شود.', uses: ['CompositionRoot', 'MainWindow'] },
  { name: 'CompositionRoot', kind: 'ریشه‌ی ترکیب', file: 'Core', role: 'گراف بدون-WPF را می‌نویسد و container را با اعتبارسنجی می‌سازد.', not: 'هیچ چیز از UI.', uses: ['GrowthStrategies', 'SceneViewModel'] },
  { name: 'MainWindow', kind: 'View', file: 'TreeMaker', role: 'در سازنده <code>SceneViewModel</code> می‌خواهد.', not: 'container را. هیچ‌وقت <code>GetService</code> نمی‌زند.', uses: ['SceneViewModel'] },
  { name: 'SceneViewModel', kind: 'ViewModel', file: 'Core', role: 'در سازنده <code>IEnumerable&lt;IGrowthStrategy&gt;</code> می‌خواهد؛ Singleton.', not: 'اینکه چند شکل هست یا کدام کلاس‌اند.', uses: ['IGrowthStrategy'] },
  { name: 'GrowthStrategies', kind: 'ثبت‌نام', file: 'Core/Growth', role: '<code>AddGrowthStrategies</code>: تنها جایی که شکل‌ها فهرست می‌شوند.', not: 'اینکه کدام انتخاب شده.', uses: ['ForkingGrowth', 'PineGrowth'] },
  { name: 'IGrowthStrategy', kind: 'رابط', file: 'Core/Growth', role: 'قرارداد شکل رشد.', not: 'هیچ الگوریتمی.', uses: [] },
  { name: 'ForkingGrowth', kind: 'کلاس', file: 'Core/Growth', role: 'Transient؛ بی‌حالت.', not: 'پنجره یا container.', uses: ['IGrowthStrategy'] },
  { name: 'PineGrowth', kind: 'کلاس', file: 'Core/Growth', role: 'Transient؛ بی‌حالت.', not: 'پنجره یا container.', uses: ['IGrowthStrategy'] }
]);

/* 23 --------------------------------------------------------------- */
W.logSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: یک جلسه‌ی کار و حداقل سطح لاگ'), h('p', { class: 'muted', style: 'margin:0 0 6px', html: 'هفت رویداد در یک جلسه. «حداقل سطح» را عوض کن تا ببینی چه چیزی به provider می‌رسد. سطح‌ها از مستندات Microsoft Learn (Trace=0 … None=6).' }));
  const LV = ['Trace', 'Debug', 'Information', 'Warning', 'Error', 'Critical', 'None'];
  const ev = [[0, 'Rolling SplitMix64 draw #17 → 0.4821'], [1, 'Rebuild requested: TreeDepth changed 4 → 5'], [2, 'Grew a Forking tree: seed 1, depth 5, 63 branches, 189 leaf cards in 1.8 ms'], [2, 'Theme changed: dark → light'], [3, 'Strategy Empty returned no branches for seed 7; drawing nothing'], [4, 'Could not compile LitFragment: 0:12: undeclared identifier'], [5, 'OpenGL context lost; the scene cannot be drawn']];
  let min = 2, structured = false;
  const log = h('div', { class: 'log', style: 'direction:ltr;text-align:left' }), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  function paint() {
    const shown = ev.filter(e => e[0] >= min);
    log.replaceChildren(...ev.map(e => h('div', { style: e[0] >= min ? '' : 'opacity:.35;text-decoration:line-through' }, '[' + LV[e[0]].slice(0, 4).toUpperCase() + '] ' + e[1])));
    const fields = structured ? '<br><code>{ Strategy: "Forking", Seed: 1, Depth: 5, Branches: 63, Cards: 189, Ms: 1.8 }</code> ← با <b>قالب</b> این فیلدها جدا می‌مانند؛ با درونیابی فقط یک متن است.' : '';
    out.innerHTML = 'حداقل سطح: <b>' + LV[min] + '</b> ← به provider رسید: <b>' + shown.length + '</b> از ' + ev.length + '؛ حذف‌شده: ' + (ev.length - shown.length) + (min <= 1 ? '<br>⚠ Trace/Debug در تولید حجم زیاد و گاهی داده‌ی حساس دارند.' : '') + (min === 6 ? '<br>None = همه‌چیز خاموش.' : '') + fields;
  }
  const sel = h('select', { style: selStyle, 'aria-label': 'حداقل سطح', onchange: () => { min = +sel.value; paint(); } }, ...LV.map((n, i) => h('option', { value: i, selected: i === min }, i + ' · ' + n)));
  const cb = h('input', { type: 'checkbox', onchange: e => { structured = e.target.checked; paint(); } });
  box.append(h('div', { class: 'row' }, h('label', null, 'SetMinimumLevel'), sel), log, h('label', { class: 'row', style: 'cursor:pointer' }, cb, h('span', null, 'فیلدهای ساختارمند خط سوم را نشان بده')), out);
  paint(); return box;
};
W.guess23a = () => guessWidget('خروجی را حدس بزن', 'logger.LogInformation("{Second} then {First}", "a", "b");', 'پیام نهایی چیست؟', ['a then b', 'b then a', 'خطا: نام‌ها با آرگومان‌ها نمی‌خوانند'], 0, 'مستندات: «ترتیب جای‌نگهدارها تعیین می‌کند کدام آرگومان به کدام برسد، نه نام آن‌ها». نام فقط برچسب فیلد است. (تست <code>PlaceholdersAreFilledByPosition_NotByName</code> همین را اجرا کرد.)');

/* ---------- widgets for lessons 24-28 (2D canvas only: no WebGL needed) ---------- */
const hint = t => h('p', { class: 'muted', style: 'margin:0 0 6px', html: t });
function pixelCanvas(w, hh) { return h('canvas', { width: w, height: hh, style: `aspect-ratio:${w}/${hh};max-width:${Math.max(w, 320)}px;margin:0 auto;image-rendering:pixelated` }); }
function pixels(canvas, fn) {
  let ctx = null; try { ctx = canvas.getContext('2d'); } catch (e) { /* jsdom has no canvas */ }
  if (!ctx) return null;
  let img = ctx.createImageData(canvas.width, canvas.height);
  if (!img || !img.data) img = { data: new Uint8ClampedArray(canvas.width * canvas.height * 4) }; // only in test environments
  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
    const c = fn(x, y), o = (y * canvas.width + x) * 4;
    img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = c.length > 3 ? c[3] : 255;
  }
  ctx.putImageData(img, 0, 0); return ctx;
}
const sliderRow = (label, min, max, step, val, on) => {
  const o = h('output', null, String(val));
  const r = h('input', { type: 'range', min, max, step, value: val, 'aria-label': label, oninput: () => { o.textContent = r.value; on(+r.value); } });
  return h('label', { class: 'row' }, h('span', null, label), r, o);
};
const selectRow = (label, names, on, start = 0) => {
  const s = h('select', { style: selStyle, 'aria-label': label, onchange: () => on(+s.value) }, ...names.map((n, i) => h('option', { value: i, selected: i === start }, n)));
  return h('label', { class: 'row' }, h('span', null, label), s);
};

/* L24: what is a UV? */
W.uvProbe = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: UV یعنی نشانی روی عکس، نه پیکسل'),
    hint('ماوس را روی مربع ببر. رنگ مربع همان خروجی «Show UV» است: <b>قرمز = u</b> (چپ ← راست)، <b>سبز = v</b> (پایین ← بالا). اندازه‌ی عکس را عوض کن: UV همان می‌ماند، فقط «خانه‌ی عکس» عوض می‌شود.'));
  const N = 160, c = pixelCanvas(N, N), out = h('pre', { class: 'log', 'aria-live': 'polite' }, 'ماوس را روی مربع ببر…');
  let size = 8, mark = null;
  const draw = () => {
    const ctx = pixels(c, (x, y) => [Math.round(255 * (x + .5) / N), Math.round(255 * (1 - (y + .5) / N)), 0]); if (!ctx) return;
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1;
    for (let k = 1; k < size; k++) { const p = Math.round(k * N / size) + .5; ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, N); ctx.moveTo(0, p); ctx.lineTo(N, p); ctx.stroke(); }
    if (mark) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(mark.tx * N / size, N - (mark.ty + 1) * N / size, N / size, N / size); }
  };
  const move = e => {
    const r = c.getBoundingClientRect(); if (!r.width) return;
    const u = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), v = Math.min(1, Math.max(0, 1 - (e.clientY - r.top) / r.height));
    const tx = Math.min(size - 1, Math.floor(u * size)), ty = Math.min(size - 1, Math.floor(v * size));
    mark = { tx, ty }; draw();
    out.textContent = `u = ${u.toFixed(2)}   v = ${v.toFixed(2)}\nعکس ${size}×${size}: خانه = (floor(u·${size}), floor(v·${size})) = (${tx}, ${ty})`;
  };
  c.addEventListener('pointermove', move); c.addEventListener('pointerdown', move);
  box.append(c, sliderRow('اندازه‌ی عکس (پیکسل)', 2, 32, 1, size, v => { size = v; mark = null; draw(); }), out);
  queueMicrotask(draw); return box;
};
W.guess24a = () => guessWidget('خروجی را حدس بزن', 'GL.VertexAttribPointer(2, 2, VertexAttribPointerType.Float, false, Stride, 6 * sizeof(float));\n// GL.EnableVertexAttribArray(2);   <- forgotten\n// the shader reads: layout(location = 2) in vec2 aUv;', 'با «Show UV» روشن، چه می‌بینی؟', ['همه‌چیز سیاه (UV همیشه (۰،۰) است)', 'UV درست دیده می‌شود، چون اشاره‌گر تنظیم شده', 'برنامه با استثنای OpenGL می‌افتد'], 0, 'تا <code>EnableVertexAttribArray</code> نزنی، آن attribute خاموش است و شیدر مقدار ثابت پیش‌فرض را می‌خواند (طبق مشخصات: صفر). پس u=v=۰ ← سیاه. هیچ استثنایی پرتاب نمی‌شود؛ برای همین «همه‌چیز سیاه» یعنی اول attributeها را چک کن. (⚠ با اجرا روی ویندوز دیده نشد.)');
W.seamSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: چرا استوانه یک حلقه‌ی اضافه (درز) می‌خواهد؟'),
    hint('تنه را «باز» کرده‌ایم: یک نوار. عکس هشت خانه‌ی رنگی است. خط‌های سفید مرز قطعه‌ها هستند. درز را خاموش کن و آخرین قطعه را ببین.'));
  let seg = 6, seam = true; const W_ = 480, H_ = 56, c = pixelCanvas(W_, H_), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const draw = () => {
    const hsl = i => { const a = (i % 8) * 45; const f = n => { const k = (n + a / 30) % 12; return Math.round(255 * (.55 - .3 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; };
    pixels(c, (x, y) => {
      const t = x / W_ * seg, k = Math.min(seg - 1, Math.floor(t)), f = t - k;
      const u0 = k / seg, u1 = (k === seg - 1 && !seam) ? 0 : (k + 1) / seg, u = u0 + (u1 - u0) * f;
      if (y < 6) return Math.abs(f) < .02 ? [255, 255, 255] : [30, 36, 48];
      const cell = Math.floor(u * 8) % 8, within = u * 8 - Math.floor(u * 8);
      return within < .08 ? [20, 20, 20] : hsl(cell);
    });
    const last = seam ? 8 / seg : (seg - 1) / seg * 8;
    out.innerHTML = seam ? `هر قطعه <b>${(8 / seg).toFixed(2)}</b> خانه‌ی عکس را نشان می‌دهد؛ همه‌ی قطعه‌ها هم‌اندازه‌اند و عکس سر جایش می‌بندد.`
      : `⚠ آخرین قطعه از u=${((seg - 1) / seg).toFixed(2)} به ۰ می‌رود: <b>${last.toFixed(1)}</b> خانه‌ی عکس را <b>وارونه</b> در ${(100 / seg).toFixed(0)}٪ از عرض فشرده می‌کند. این همان نوار وارونه روی تنه است.`;
  };
  box.append(c, sliderRow('تعداد ضلع (segments)', 3, 16, 1, seg, v => { seg = v; draw(); }),
    h('label', { class: 'row', style: 'cursor:pointer' }, h('input', { type: 'checkbox', checked: true, onchange: e => { seam = e.target.checked; draw(); } }), h('span', null, 'حلقه‌ی درز (u = 1) داشته باشد')), out);
  queueMicrotask(draw); return box;
};

/* L25: wrap, filter, mipmap */
W.texSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: wrap و filter روی یک عکس ۴×۴'),
    hint('عکس فقط ۱۶ خانه دارد (قرمز = خانه‌ی (۰،۰) پایین‌چپ، آبی = بالا‌راست). UV را ضرب در «تکرار» کن تا از ۱ بگذرد و ببین wrap چه می‌کند؛ با Nearest و Linear بزرگ‌نمایی را مقایسه کن.'));
  const N = 4, S = 176, c = pixelCanvas(S, S), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const tex = (i, j) => (i === 0 && j === 0) ? [220, 60, 60] : (i === 3 && j === 3) ? [60, 110, 235] : ((i + j) % 2 ? [95, 105, 120] : [205, 210, 220]);
  const WRAPS = ['Repeat', 'MirroredRepeat', 'ClampToEdge'], FILT = ['Nearest', 'Linear'];
  let wrap = 0, filt = 0, scale = 2;
  const wi = i => wrap === 0 ? ((i % N) + N) % N : wrap === 1 ? (() => { const j = ((i % (2 * N)) + 2 * N) % (2 * N); return j < N ? j : 2 * N - 1 - j; })() : Math.min(N - 1, Math.max(0, i));
  const sample = (u, v) => {
    if (filt === 0) return tex(wi(Math.floor(u * N)), wi(Math.floor(v * N)));
    const fu = u * N - .5, fv = v * N - .5, i0 = Math.floor(fu), j0 = Math.floor(fv), tu = fu - i0, tv = fv - j0;
    const a = tex(wi(i0), wi(j0)), b = tex(wi(i0 + 1), wi(j0)), cc = tex(wi(i0), wi(j0 + 1)), d = tex(wi(i0 + 1), wi(j0 + 1));
    return [0, 1, 2].map(k => (a[k] * (1 - tu) + b[k] * tu) * (1 - tv) + (cc[k] * (1 - tu) + d[k] * tu) * tv);
  };
  const draw = () => {
    pixels(c, (x, y) => sample((x + .5) / S * scale, (1 - (y + .5) / S) * scale));
    out.innerHTML = `<b>${WRAPS[wrap]}</b>: ` + ['فقط بخش اعشاری UV می‌ماند؛ عکس کنار خودش تکرار می‌شود (پوست تنه).', 'هر تکرار دوم آینه‌ای است؛ درز دیده نمی‌شود، ولی تقارن مصنوعی می‌سازد.', 'UV بیرون از ۰..۱ به خانه‌ی لبه گیر می‌کند؛ لبه کشیده می‌شود (برای پس‌زمینه یا لایه‌ی تکی).'][wrap]
      + ` · <b>${FILT[filt]}</b>: ` + ['نزدیک‌ترین خانه؛ تیز و پله‌پله.', 'میانگین چهار خانه‌ی نزدیک؛ نرم.'][filt];
  };
  box.append(c, selectRow('wrap (S و T)', WRAPS, v => { wrap = v; draw(); }), selectRow('filter', FILT, v => { filt = v; draw(); }),
    sliderRow('تکرار UV (ضرب)', 0.5, 3, 0.25, scale, v => { scale = v; draw(); }), out);
  queueMicrotask(draw); return box;
};
W.mipSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: چرا mipmap؟ سوسوی کوچک‌نمایی'),
    hint('عکس: ۶۴ خط ریز سیاه/سفید. وقتی تنه دور می‌شود، فقط چند پیکسل برای نشان‌دادنش داری. ردیف اول: «نزدیک‌ترین خانه»؛ ردیف دوم: میانگین خانه‌هایی که زیر پیکسل می‌افتند (تقریبِ mipmap). اسلایدر دوم دوربین را کمی می‌لرزاند.'));
  const T = 64; let width = 24, shift = 0; const c = pixelCanvas(256, 64), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const texel = i => (((i % T) + T) % T) % 2 ? 255 : 0;
  const draw = () => {
    const foot = T / width;
    const row = x => { const lo = (x / width) * T + shift, hi = lo + foot; return { near: texel(Math.floor(lo + foot / 2)), avg: (() => { let s = 0, n = 0; for (let t = Math.floor(lo); t < Math.ceil(hi); t++) { const w = Math.min(hi, t + 1) - Math.max(lo, t); s += texel(t) * w; n += w; } return s / n; })() }; };
    pixels(c, (x, y) => {
      if (y < 4) return [30, 36, 48];
      if (x >= width * 4) return [30, 36, 48];
      const r = row(Math.floor(x / 4)), v = y < 34 ? r.near : r.avg; return [v, v, v];
    });
    out.innerHTML = `هر پیکسلِ صفحه ≈ <b>${foot.toFixed(2)}</b> خانه‌ی عکس را می‌پوشاند. ` + (foot > 1.5 ? 'ردیف بالا فقط یک خانه را می‌خواند؛ با لرزش دوربین الگو می‌پرد (سوسو). ردیف پایین همیشه خاکستری میانه است (پایدار).' : 'تقریباً یک‌به‌یک است؛ هر دو ردیف شبیه‌اند.');
  };
  box.append(c, sliderRow('عرض روی صفحه (پیکسل)', 8, 64, 1, width, v => { width = v; draw(); }), sliderRow('لرزش دوربین (خانه)', 0, 1, 0.1, shift, v => { shift = v; draw(); }), out);
  queueMicrotask(draw); return box;
};
W.guess25a = () => guessWidget('خروجی را حدس بزن', 'GL.TexImage2D(...);\n// GL.GenerateMipmap(GenerateMipmapTarget.Texture2D);   <- forgotten\nGL.TexParameter(..., TextureMinFilter.LinearMipmapLinear);', 'تنه چه رنگی دیده می‌شود؟', ['سیاه؛ بافت ناقص است و خطایی داده نمی‌شود', 'پوست درست، فقط کمی سوسو', 'برنامه با استثنای C# می‌افتد'], 0, 'min filter از نوع mipmap سطح‌های کوچک‌تر را می‌خواهد؛ اگر ساخته نشده باشند، بافت «ناقص» است (docs.gl) و نمونه‌برداری از آن معمولاً سیاه می‌دهد (⚠ مقدار دقیقش را از مرجع رسمی نخواندم، و روی ویندوز هم ندیدم). OpenGL خطا نمی‌دهد؛ فقط سیاه می‌بینی.');

/* L26: cutout */
const leafAlpha = (u, v, soft) => { const d = .45 * Math.sin(Math.PI * v) - Math.abs(u - .5); return soft ? Math.min(1, Math.max(0, d * 22 + .5)) : (d > 0 ? 1 : 0); };
W.cutSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: آستانه‌ی آلفا در <code>discard</code>'),
    hint('یک کارت برگ با لبه‌ی نرم (آلفا بین ۰ و ۱). پیکسلی که آلفایش از آستانه کمتر باشد دور انداخته می‌شود و پس‌زمینه دیده می‌شود. آستانه را روی ۰ ببر!'));
  const S = 144, c = pixelCanvas(S, S), out = h('div', { class: 'fb', 'aria-live': 'polite' }); let cut = .5;
  const draw = () => {
    let kept = 0;
    pixels(c, (x, y) => {
      const u = (x + .5) / S, v = 1 - (y + .5) / S, a = leafAlpha(u, v, true), bg = (((x >> 4) + (y >> 4)) & 1) ? [60, 70, 95] : [40, 48, 68];
      if (a < cut) return bg; kept++;
      const vein = Math.abs(u - .5) < .02 ? 50 : 0; return [51 + vein, 166 + vein, 51 + vein];
    });
    out.innerHTML = `آستانه <b>${cut.toFixed(2)}</b> ← پیکسل‌های نگه‌داشته‌شده: <b>${Math.round(100 * kept / (S * S))}٪</b> از کارت. ` + (cut === 0 ? '⚠ آستانه ۰: شرط <code>a &lt; 0</code> هرگز درست نیست، پس هیچ‌چیز دور انداخته نمی‌شود و مربع سبز برمی‌گردد (رنگ پیکسل‌های شفاف سبز است!).' : cut > .9 ? 'آستانه‌ی بالا: فقط مرکز کدر می‌ماند؛ برگ لاغر می‌شود.' : 'بین ۰٫۳ و ۰٫۷ تقریباً همان شکل را می‌دهد؛ لبه‌ی نرم فقط چند پیکسل جابه‌جا می‌شود.');
  };
  box.append(c, sliderRow('آستانه‌ی uCutoff', 0, 1, 0.05, cut, v => { cut = v; draw(); }), out);
  queueMicrotask(draw); return box;
};
W.guess26a = () => guessWidget('خروجی را حدس بزن', 'if (tex.a < uCutoff) discard;\n// C#: _lit.SetFloat("uCutoff", 0f);   // the leaf card', 'کارت‌های برگ چه شکلی دیده می‌شوند؟', ['مربع سبز کامل (هیچ پیکسلی دور انداخته نمی‌شود)', 'برگ درست بریده‌شده', 'کارت‌ها ناپدید می‌شوند'], 0, 'آلفا هیچ‌وقت منفی نیست؛ پس <code>a &lt; 0</code> همیشه نادرست است و <code>discard</code> هیچ‌وقت اجرا نمی‌شود. چون رنگ پیکسل‌های شفاف را عمداً سبز نگه داشتیم، کل مربع سبز می‌شود. آستانه‌ی صفر یعنی «بدون cutout».');
W.mipCut = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: برگ دور از دوربین چقدر لاغر می‌شود؟'),
    hint('سطح mip را بالا ببر (برگ دورتر). هر بلوک ۲^L×۲^L پیکسل به میانگین آلفایش تبدیل می‌شود و بعد آستانه اعمال می‌شود. به نوک‌های برگ نگاه کن و عددها را بخوان.'));
  const T = 64, S = 128, c = pixelCanvas(S, S), out = h('div', { class: 'fb', 'aria-live': 'polite' }); let lvl = 0, cut = .5;
  const mask = Array.from({ length: T * T }, (_, i) => leafAlpha(((i % T) + .5) / T, 1 - (Math.floor(i / T) + .5) / T, false));
  const avg = (bx, by, B) => { let s = 0; for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) s += mask[(by * B + j) * T + bx * B + i]; return s / (B * B); };
  const draw = () => {
    const B = 2 ** lvl; let kept = 0, base = 0, rows = new Set(), rows0 = new Set();
    for (let i = 0; i < T * T; i++) if (mask[i]) { base++; rows0.add(Math.floor(i / T)); }
    const keep = (x, y) => avg(Math.floor(x / B), Math.floor(y / B), B) >= cut;
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if (keep(x, y)) { kept++; rows.add(y); }
    pixels(c, (x, y) => keep(Math.floor(x / 2), Math.floor(y / 2)) ? [51, 166, 51] : [40, 48, 68]);
    out.innerHTML = `سطح mip ${lvl} (بلوک ${B}×${B}): مساحت = <b>${Math.round(100 * kept / base)}٪</b> از سطح ۰؛ ارتفاع دیده‌شده = <b>${rows.size}</b> از ${rows0.size} ردیف. ` + (lvl >= 3 ? 'نوک‌ها و رگبرگ باریک‌اند و زیر آستانه می‌روند؛ این همان «لاغرشدن» است.' : 'تفاوت کم است.');
  };
  box.append(c, sliderRow('سطح mip (دورتر ←)', 0, 5, 1, lvl, v => { lvl = v; draw(); }), sliderRow('آستانه', .1, .9, .05, cut, v => { cut = v; draw(); }), out);
  queueMicrotask(draw); return box;
};

/* L27: render modes */
W.modeSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: هر حالت رندر چه چیزی را آشکار می‌کند؟'),
    hint('یک کره. «Normals» جهت سطح را به رنگ می‌نویسد (x قرمز، y سبز، z آبی)، «UV» مختصات را. «معکوس‌کردن نرمال‌ها» یک باگ رایج را شبیه‌سازی می‌کند: نور از طرف غلط می‌آید، و Normals فوراً لو می‌دهد.'));
  const S = 144, c = pixelCanvas(S, S), out = h('div', { class: 'fb', 'aria-live': 'polite' }); let mode = 0, flip = false;
  const MODES = ['Lit', 'Unlit', 'Normals', 'Uv', 'Wireframe (تقریبی: خطوط طول و عرض جغرافیایی)'], L = (() => { const l = Math.hypot(.4, 1, .6); return [.4 / l, 1 / l, .6 / l]; })(), base = [90, 190, 110];
  const draw = () => {
    pixels(c, (x, y) => {
      const px = (x + .5) / S * 2 - 1, py = 1 - (y + .5) / S * 2, r2 = px * px + py * py; if (r2 > 1) return [25, 30, 42];
      let n = [px, py, Math.sqrt(1 - r2)]; if (flip) n = n.map(t => -t);
      const dif = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
      if (mode === 0) return base.map(t => t * (.25 + .75 * dif));
      if (mode === 1) return base;
      if (mode === 2) return n.map(t => 255 * (t * .5 + .5));
      const u = Math.atan2(px, Math.sqrt(1 - r2)) / (2 * Math.PI) + .5, v = Math.acos(Math.max(-1, Math.min(1, py))) / Math.PI;
      if (mode === 3) return [255 * u, 255 * (1 - v), 0];
      const fu = (u * 12) % 1, fv = (v * 8) % 1; return (fu < .06 || fv < .08) ? [200, 220, 255] : [25, 30, 42];
    });
    out.innerHTML = ['<b>Lit:</b> نور و نرمال و رنگ با هم. اگر چیزی غلط است، نمی‌دانی کدام یکی.', '<b>Unlit:</b> فقط رنگ/عکس. اگر اینجا درست است، مشکل از نور یا نرمال است.', '<b>Normals:</b> بالای کره باید <b>سبز روشن</b> (۰٫۵،۱،۰٫۵) باشد. اگر صورتی/بنفش است، نرمال‌ها وارونه‌اند.', '<b>Uv:</b> اگر هر وجه «از سیاه تا زرد» نمی‌رود، UV اشتباه است (درس ۲۴).', '<b>Wireframe:</b> رأس و مثلث‌ها؛ برای دیدن هندسه، تراکم و درز.'][mode] + (flip ? '<br>⚠ نرمال‌ها وارونه‌اند: نور از طرف مخالف می‌افتد.' : '');
  };
  box.append(c, selectRow('حالت (RenderMode)', MODES, v => { mode = v; draw(); }), h('label', { class: 'row', style: 'cursor:pointer' }, h('input', { type: 'checkbox', onchange: e => { flip = e.target.checked; draw(); } }), h('span', null, 'نرمال‌ها را معکوس کن (باگ)')), out);
  queueMicrotask(draw); return box;
};
W.guess27a = () => guessWidget('خروجی را حدس بزن', 'FragColor = vec4(n * 0.5 + 0.5, 1.0);\n// a wall facing +X:  n = (1, 0, 0)', 'رنگ پیکسل در حالت Normals چیست؟', ['(۱، ۰٫۵، ۰٫۵) قرمز روشن', '(۱، ۰، ۰) قرمز خالص', '(۰٫۵، ۱، ۰٫۵) سبز روشن'], 0, '<code>n * 0.5 + 0.5</code> برای (۱،۰،۰) می‌شود (۱، ۰٫۵، ۰٫۵). صفرِ نرمال نیمه‌ی رنگ می‌شود؛ برای همین جهت «بی‌طرف» خاکستری میانه است. روی دموی بالا بالای کره (سبز روشن) را با این مقایسه کن.');
W.guess27b = () => guessWidget('خروجی را حدس بزن', 'if (tex.a < uCutoff) discard;      // cutoff = 0.5, as for the leaf\nGL.PolygonMode(TriangleFace.FrontAndBack, PolygonMode.Line);', 'کارت‌های برگ در Wireframe (اگر آستانه را صفر نکنیم) چه می‌شوند؟', ['بیشتر خط‌ها ناپدید می‌شوند: لبه‌ی کارت روی پیکسل‌های با آلفای ۰ می‌افتد و discard می‌شود', 'همه‌ی لبه‌ها دیده می‌شوند، چون PolygonMode شیدر را دور می‌زند', 'خطای OpenGL'], 0, 'PolygonMode فقط رسترایز را عوض می‌کند؛ شیدر فراگمنت همچنان برای هر پیکسلِ خط اجرا می‌شود. لبه‌ی کارت در گوشه‌های شفاف است و <code>discard</code> آن را می‌خورد؛ فقط قطر کارت (که از میان برگ می‌گذرد) تکه‌تکه می‌ماند. (از منطق شیدر؛ روی ویندوز دیده نشد ⚠.)');

/* L28: material as data */
W.matSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: سه متریال، یک شیدر'),
    hint('متریال فقط داده است. ببین از آن چه uniformهایی به <i>همان</i> برنامه‌ی شیدر می‌روند، و Wireframe چطور «یک کپی با آستانه‌ی ۰» می‌سازد.'));
  const MATS = [['Cube', '(0.35, 0.75, 0.45)', 'None', '(1, 1)', 0], ['Bark', '(0.55, 0.38, 0.22)', 'Bark', '(3, 1)', 0], ['Leaf', '(0.3, 0.8, 0.3)', 'Leaf', '(1, 1)', .5]];
  const MODES = ['Lit', 'Unlit', 'Normals', 'Uv', 'Wireframe'], CODE = [0, 1, 2, 3, 0];
  let m = 2, mode = 0; const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const draw = () => {
    const [name, col, tex, uv, cut] = MATS[m], wire = mode === 4, cutNow = wire ? 0 : cut;
    out.textContent = `material = Materials.${name};   // Name, Color, Texture, UvScale, AlphaCutoff\nvar m = material.ForMode(RenderMode.${MODES[mode]});` + (wire && cut ? '   // this with { AlphaCutoff = 0f }  -> a COPY' : '   // returns this (no copy)')
      + `\n\nuniforms sent to the SAME shader program:\n  uColor    = ${col}\n  uUseTex   = ${tex === 'None' ? 0 : 1}   (${tex})\n  uUvScale  = ${uv}\n  uCutoff   = ${cutNow}${wire && cut ? '   <- was ' + cut : ''}\n  uMode     = ${CODE[mode]}\n  glPolygonMode = ${wire ? 'Line' : 'Fill'}   (per frame, not per material)`;
  };
  box.append(selectRow('متریال', MATS.map(x => x[0]), v => { m = v; draw(); }, m), selectRow('حالت رندر', MODES, v => { mode = v; draw(); }), out);
  draw(); return box;
};
W.guess28a = () => guessWidget('خروجی را حدس بزن', 'var wire = Materials.Leaf.ForMode(RenderMode.Wireframe);\nConsole.WriteLine(Materials.All[2].AlphaCutoff);   // All[2] is Materials.Leaf', 'چه چاپ می‌شود؟', ['۰٫۵ (<code>ForMode</code> یک کپی ساخت)', '۰ (همان نمونه عوض شد)', 'خطا: رکورد تغییرناپذیر است'], 0, '<code>with</code> یک رکورد تازه می‌سازد و اصل دست‌نخورده می‌ماند؛ برای همین می‌توانیم با خیال راحت متریال مشترک را به همه بدهیم. (تست <code>Wireframe_DropsTheCutoff…</code> همین را می‌سنجد.)');

W.guess23b = () => guessWidget('کدام سطح؟', '// strategy.Grow(settings) returned an empty list.\n// The app can go on and draws nothing.', 'این رویداد را با کدام سطح لاگ کنیم؟', ['Warning', 'Critical', 'Trace'], 0, 'غیرعادی ولی غیرکشنده: Warning. Critical برای شکستی است که فوراً توجه می‌خواهد (از دست رفتن داده)؛ Trace برای جزئیات بسیار ریز است و در تولید خاموش می‌ماند. (یادآوری: <code>LogError</code> + <code>throw</code> هر دو یعنی دو بار گزارش یک خطا؛ یکی را انتخاب کن.)');

/* ===== lessons 29-33 widgets ===== */
const svgEl = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v); return e; };
const WHY = { Ok: 'the wire is stored', UnknownPort: 'no such node or port', SameNode: 'a node cannot feed itself', TypeMismatch: 'Number and Vector3 do not mix', InputTaken: 'one wire per input (an OUTPUT may fan out)', WouldCreateCycle: 'Sort(nodes, edges + candidate) is null: no order exists' };
function graphSim(title, intro, nodes, cycle) {
  const box = h('div', { class: 'widget' }, h('h4', null, title), hint(intro));
  const outs = [], ins = [], edges = [];
  nodes.forEach(n => { n.o.forEach((p, i) => outs.push({ n, i, t: p[1], label: `#${n.id} ${n.name}.${p[0]}` })); n.i.forEach((p, i) => ins.push({ n, i, t: p[1], label: `#${n.id} ${n.name}.${p[0]}` })); });
  let fi = 0, ti = 0; const log = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const reach = (a, b) => a === b || edges.some(e => e.from === a && reach(e.to, b));
  const draw = msg => { log.textContent = (msg ? msg + '\n\n' : '') + 'edges:\n' + (edges.length ? edges.map(e => `  #${e.from} -> #${e.to}.in${e.ti}`).join('\n') : '  (none)'); };
  const go = () => {
    const f = outs[fi], t = ins[ti]; let r = 'Ok';
    if (f.n.id === t.n.id) r = 'SameNode'; else if (f.t !== t.t) r = 'TypeMismatch';
    else if (edges.some(e => e.to === t.n.id && e.ti === t.i)) r = 'InputTaken';
    else if (cycle && reach(t.n.id, f.n.id)) r = 'WouldCreateCycle';
    if (r === 'Ok') edges.push({ from: f.n.id, to: t.n.id, ti: t.i });
    draw(`Connect(${f.label} -> ${t.label})  =  ConnectResult.${r}\n// ${WHY[r]}`);
  };
  box.append(selectRow('از خروجی', outs.map(o => o.label), v => { fi = v; }), selectRow('به ورودی', ins.map(o => o.label), v => { ti = v; }),
    h('div', { class: 'row' }, h('button', { class: 'btn pri', type: 'button', onclick: go }, 'Connect'), h('button', { class: 'btn', type: 'button', onclick: () => { edges.length = 0; draw('از نو.'); } }, 'پاک کن')), log);
  draw(''); return box;
}
const NUM = { id: 1, name: 'Number', i: [], o: [['Value', 'N']] };
W.graphRules = () => graphSim('🔬 دمو: کدام سیم را <code>Connect</code> می‌پذیرد؟', 'چند سیم امتحان کن: یک خروجی به دو ورودی؛ دو خروجی به یک ورودی؛ نود به خودش؛ عدد به بردار.', [
  NUM, { id: 2, name: 'Number', i: [], o: [['Value', 'N']] }, { id: 3, name: 'Add', i: [['A', 'N'], ['B', 'N']], o: [['Sum', 'N']] }, { id: 4, name: 'Vec (test only)', i: [], o: [['V', 'V']] }], false);
W.cycleRules = () => graphSim('🔬 دمو: چرخه را <code>Connect</code> رد می‌کند', 'سه نود Add. اول #1→#2 و #2→#3 را وصل کن، بعد #3→#1 را امتحان کن. ترتیب را عوض کن و ببین چه‌چیز مجاز است.', [
  { id: 1, name: 'Add', i: [['A', 'N'], ['B', 'N']], o: [['Sum', 'N']] }, { id: 2, name: 'Add', i: [['A', 'N'], ['B', 'N']], o: [['Sum', 'N']] }, { id: 3, name: 'Add', i: [['A', 'N'], ['B', 'N']], o: [['Sum', 'N']] }], true);
W.guess29a = () => guessWidget('خروجی را حدس بزن', 'var a = g.AddNode(NodeTypes.Number);\\nvar b = g.AddNode(NodeTypes.Number);\\nvar add = g.AddNode(NodeTypes.Add);\\ng.Connect(a.Id, 0, add.Id, 0);\\nvar r = g.Connect(b.Id, 0, add.Id, 0);'.replace(/\\n/g, '\n'), 'مقدار <code>r</code> چیست؟', ['<code>InputTaken</code>', '<code>Ok</code> (سیم دوم جای اولی را می‌گیرد)', '<code>TypeMismatch</code>'], 0, 'هر ورودی یک سیم دارد. دو سیم از یک <i>خروجی</i> به دو ورودی مجاز است (fan-out)، ولی دو سیم در یک <i>ورودی</i> نه. جایگزین‌کردن سیاست UI است (درس ۳۲)، نه مدل.');
W.kahnSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: Kahn گام‌به‌گام'), hint('نودهای <b>آماده</b> (بدون ورودیِ منتظر) را یکی‌یکی بردار. «سیم برگشتی» را روشن کن تا ببینی چرا چرخه نودها را گیر می‌اندازد.'));
  const names = { 1: 'Number 2', 2: 'Number 3', 3: 'Add', 4: 'Multiply', 5: 'Output' };
  const base = [[1, 3], [2, 3], [3, 4], [2, 4], [4, 5]]; let back = false, edges, waiting, ready, order;
  const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const reset = () => { edges = base.concat(back ? [[4, 3]] : []); waiting = {}; Object.keys(names).forEach(k => { waiting[k] = edges.filter(e => e[1] == k).length; }); ready = Object.keys(names).filter(k => !waiting[k]).map(Number); order = []; show('start'); };
  const show = msg => { out.textContent = `${msg}\nwaiting = ${JSON.stringify(waiting)}\nready   = [${ready.map(i => names[i]).join(', ')}]\norder   = [${order.map(i => names[i]).join(' , ')}]` + (!ready.length ? (order.length === 5 ? '\n\n✅ همه آمدند: ترتیب معتبر است.' : '\n\n❌ آماده‌ای نمانده ولی نودها مانده‌اند: چرخه! (Sort برمی‌گرداند null)') : ''); };
  const step = () => { if (!ready.length) return; const n = ready.shift(); order.push(n); edges.filter(e => e[0] === n).forEach(e => { if (--waiting[e[1]] === 0) ready.push(e[1]); }); show('took ' + names[n]); };
  const cb = h('input', { type: 'checkbox', onchange: () => { back = cb.checked; reset(); } });
  box.append(h('label', { class: 'row' }, cb, h('span', null, 'سیم برگشتی: Multiply → Add')), h('div', { class: 'row' }, h('button', { class: 'btn pri', type: 'button', onclick: step }, 'گام بعد'), h('button', { class: 'btn', type: 'button', onclick: reset }, 'از نو')), out);
  reset(); return box;
};
W.guess30a = () => guessWidget('خروجی را حدس بزن', 'var five = g.AddNode(NodeTypes.Number, 5);\\nvar mul = g.AddNode(NodeTypes.Multiply);\\ng.Connect(five.Id, 0, mul.Id, 0);   // input B is unplugged\\nGraphEvaluator.Evaluate(g)[(mul.Id, 0)]'.replace(/\\n/g, '\n'), 'خروجی <code>Multiply</code> چیست؟', ['۵ (ورودی B پیش‌فرض ۱ دارد)', '۰ (ورودیِ خالی صفر می‌خواند)', 'استثنا: ورودی B سیم ندارد'], 0, 'پیش‌فرض باید «بی‌اثر» باشد: ۱ برای ضرب، ۰ برای جمع. (تست <code>AnUnpluggedInput_ReadsItsDefault…</code> همین را می‌سنجد؛ با پیش‌فرض ۰ می‌افتد.)');
W.guess31a = () => guessWidget('کدام ستون؟', 'a (Number) -> b (Add) -> c (Add)\\na -> c            // a second, direct wire into c'.replace(/\\n/g, '\n'), 'نود <code>c</code> در کدام ستون می‌نشیند؟', ['ستون ۲ (طولانی‌ترین مسیر: a→b→c)', 'ستون ۱ (کوتاه‌ترین مسیر: a→c)', 'ستون ۰'], 0, 'اگر ستون ۱ بود، سیم b→c از ستون ۱ به ستون ۱ می‌رفت (بدون گام به راست). طولانی‌ترین مسیر تضمین می‌کند هر سیم از چپ به راست برود.');
W.anchorSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: لنگر پورت و رشته‌ی مسیر'), hint('نود Number را جابه‌جا کن و ورودی Add را عوض کن. رشته‌ی زیر همان است که <code>Path.Data</code> می‌خورد. «فرهنگ ممیزدار» را روشن کن!'));
  const NW = 150, HH = 28, RH = 24; const S = { ax: 20, ay: 30, bx: 280, by: 40, port: 0, comma: false };
  const svg = svgEl('svg', { viewBox: '0 0 460 200', style: 'width:100%;max-width:520px;background:rgba(127,127,127,.08);border-radius:8px;direction:ltr' });
  const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left;white-space:pre-wrap;word-break:break-all', 'aria-live': 'polite' });
  const fmt = v => S.comma ? String(v).replace('.', ',') : String(v);
  const draw = () => {
    const a = { x: S.ax + NW, y: S.ay + HH + RH * .5 }, b = { x: S.bx, y: S.by + HH + RH * (S.port + .5) }, pull = Math.max(40, Math.abs(b.x - a.x) / 2);
    svg.replaceChildren(svgEl('rect', { x: S.ax, y: S.ay, width: NW, height: HH + RH, rx: 4, fill: '#3a404b' }), svgEl('rect', { x: S.bx, y: S.by, width: NW, height: HH + RH * 2, rx: 4, fill: '#3a404b' }),
      svgEl('path', { d: `M ${a.x},${a.y} C ${a.x + pull},${a.y} ${b.x - pull},${b.y} ${b.x},${b.y}`, stroke: '#7fb6ff', 'stroke-width': 2, fill: 'none' }),
      svgEl('circle', { cx: a.x, cy: a.y, r: 5, fill: '#e0a458' }), svgEl('circle', { cx: b.x, cy: b.y, r: 5, fill: '#e0a458' }));
    const d = `M ${fmt(a.x)},${fmt(a.y)} C ${fmt(a.x + pull)},${fmt(a.y)} ${fmt(b.x - pull)},${fmt(b.y)} ${fmt(b.x)},${fmt(b.y)}`;
    out.textContent = `anchor(out) = (x + NodeWidth, y + Header + Row*(0+0.5)) = (${a.x}, ${a.y})\nanchor(in ${S.port}) = (x, y + Header + Row*(${S.port}+0.5)) = (${b.x}, ${b.y})\npull = max(40, |dx|/2) = ${pull}\n\n${d}` + (S.comma ? '\n\n❌ ممیز «,» با جداکننده‌ی اعداد قاطی شد؛ WPF این مسیر را نمی‌خواند. راه‌حل: InvariantCulture.' : '');
  };
  box.append(svg, sliderRow('Number: x', 0, 100, 0.5, S.ax, v => { S.ax = v; draw(); }), sliderRow('Number: y', 0, 120, 1, S.ay, v => { S.ay = v; draw(); }), sliderRow('Add: x', 200, 300, 0.5, S.bx, v => { S.bx = v; draw(); }),
    selectRow('ورودی Add', ['0 (A)', '1 (B)'], v => { S.port = v; draw(); }), h('label', { class: 'row' }, h('input', { type: 'checkbox', onchange: e => { S.comma = e.target.checked; draw(); } }), h('span', null, 'فرهنگ ممیزدار (مثل de-DE)')), out);
  draw(); return box;
};
W.dragSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: <code>DragDelta</code> و <code>MoveBy</code>'), hint('سرایند نود آبی را بکش (یا با اسلایدرها). «قفل گوشه» را خاموش کن و نود را به چپ ببر: مختصات منفی می‌شود.'));
  const S = { x: 160, y: 50, clamp: true, dx: 0, dy: 0 };
  const svg = svgEl('svg', { viewBox: '0 0 420 180', style: 'width:100%;max-width:480px;background:rgba(127,127,127,.08);border-radius:8px;touch-action:none;direction:ltr' });
  const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const move = (dx, dy) => { S.dx = dx; S.dy = dy; S.x = S.clamp ? Math.max(0, S.x + dx) : S.x + dx; S.y = S.clamp ? Math.max(0, S.y + dy) : S.y + dy; draw(); };
  const draw = () => {
    const a = { x: 100, y: 40 }, b = { x: S.x, y: S.y + 28 + 12 }, pull = Math.max(40, Math.abs(b.x - a.x) / 2);
    const head = svgEl('rect', { x: S.x, y: S.y, width: 100, height: 28, rx: 4, fill: '#5aa9ff', style: 'cursor:move' });
    let last = null;
    head.addEventListener('pointerdown', e => { last = [e.clientX, e.clientY]; try { head.setPointerCapture(e.pointerId); } catch (x) { /* jsdom */ } });
    head.addEventListener('pointermove', e => { if (!last) return; const r = svg.getBoundingClientRect(), k = r.width ? 420 / r.width : 1; move((e.clientX - last[0]) * k, (e.clientY - last[1]) * k); last = [e.clientX, e.clientY]; });
    head.addEventListener('pointerup', () => { last = null; });
    svg.replaceChildren(svgEl('rect', { x: 10, y: 20, width: 90, height: 48, rx: 4, fill: '#3a404b' }), svgEl('path', { d: `M ${a.x},${a.y} C ${a.x + pull},${a.y} ${b.x - pull},${b.y} ${b.x},${b.y}`, stroke: '#7fb6ff', 'stroke-width': 2, fill: 'none' }),
      svgEl('rect', { x: S.x, y: S.y, width: 100, height: 52, rx: 4, fill: '#3a404b' }), head);
    out.textContent = `DragDelta: HorizontalChange = ${S.dx.toFixed(1)}, VerticalChange = ${S.dy.toFixed(1)}\nMoveBy:   X = ${S.clamp ? 'Math.Max(0, X + dx)' : 'X + dx'} = ${S.x.toFixed(1)},   Y = ${S.y.toFixed(1)}\n` + (S.x < 0 || S.y < 0 ? '❌ نود از بوم بیرون رفت (دیگر با اسکرول پیدا نمی‌شود).' : '✅ سیم هم دنبال می‌آید: PropertyChanged ← Refresh.');
  };
  box.append(svg, h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => move(-40, 0) }, '◀ ۴۰'), h('button', { class: 'btn', type: 'button', onclick: () => move(40, 0) }, '۴۰ ▶')),
    h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: true, onchange: e => { S.clamp = e.target.checked; } }), h('span', null, 'قفل گوشه (MoveBy)')), out);
  draw(); return box;
};
W.order32 = () => orderWidget('مرتب کن: رها کردن سیم روی پورت', 'کاربر روی یک پورت می‌فشارد، می‌کشد و رها می‌کند. شش کار را به ترتیب بچین (چند ترتیب معتبر است).', [
  { id: 'bw', t: 'Vm.BeginWire(port);' }, { id: 'cap', t: 'CaptureMouse();' }, { id: 'mv', t: 'Vm.MoveWire(ToPoint2(e.GetPosition(Surface)));' },
  { id: 'ht', t: 'var hit = VisualTreeHelper.HitTest(Surface, pos)?.VisualHit;' }, { id: 'rel', t: 'ReleaseMouseCapture();' }, { id: 'ew', t: 'Vm.EndWire(hit?.DataContext as PortViewModel);' }],
  [['bw', 'mv', 'سیم باید شروع شده باشد تا حرکت دهد.'], ['cap', 'mv', 'اول موس را بگیر تا حرکت‌ها به تو برسند.'], ['mv', 'ht', 'اول کشیده می‌شود، بعد رها.'], ['mv', 'rel', 'رها کردن بعد از حرکت.'], ['ht', 'ew', 'مقصد را پیدا کن، بعد به ViewModel بگو.'], ['rel', 'ew', 'موس را پیش از پایان ژست رها کن.']]);
W.guess32a = () => guessWidget('خروجی را حدس بزن', '<!-- the wire in the air, moved ABOVE the nodes layer, WITHOUT IsHitTestVisible=\"False\" -->\\n<Path Data=\"{Binding PendingPath}\" Stroke=\"Blue\" />\\n// the user drops the wire exactly on an input port.'.replace(/\\n/g, '\n'), 'پیام وضعیت چه می‌شود؟', ['«dropped on nothing»: HitTest خودِ سیم را برمی‌گرداند، نه پورت', '«Connected.»', 'برنامه استثنا می‌دهد'], 0, 'انتهای سیم در هوا زیر نشانگر است و اگر بالای نودها باشد، <b>بالاترین</b> عنصر در آن نقطه می‌شود. <code>DataContext</code>اش <code>GraphViewModel</code> است، نه <code>PortViewModel</code>؛ پس مقصد <code>null</code> است. (در برنامه‌ی ما سیم زیر نودهاست و <code>IsHitTestVisible="False"</code> دارد؛ این از منطق HitTest است، روی ویندوز دیده نشد ⚠.)');
W.caseSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: نوع سومی از راه می‌رسد (<code>string</code>)'), hint('سه طراحی برای «عدد یا بردار». دکمه را بزن و ببین هر طراحی در <code>switch</code>های قدیمی چه می‌گوید. (دو هشدار اول را خودم با کامپایلر دیدم.)'));
  const D = [
    ['کلاس پایه‌ی باز', 'switch (b) { NumberValue => …, VectorValue => …, _ => throw … }', 'همه‌ی switchها یک <code>_</code> دارند (وگرنه CS8509 درباره‌ی «_»)؛ <code>StringValue</code> تازه بی‌صدا به <code>_</code> می‌رود: خطا در اجرا.'],
    ['union', 'v switch { double => …, Vector3 => … }', 'هشدار <b>CS8509</b> در هر switch: «الگوی <code>string</code> پوشش داده نشده». فهرست جاهای لازم در زمان کامپایل.'],
    ['object', 'o switch { double => …, Vector3 => …, _ => … }', 'کامپایلر هیچ نمی‌داند. هر نوع دیگری می‌تواند وارد شود؛ خطا در اجرا (یا هرگز).']];
  const out = h('div', { class: 'fb', 'aria-live': 'polite' }, 'یک طراحی را انتخاب کن و دکمه را بزن.'); let k = 0;
  box.append(selectRow('طراحی', D.map(d => d[0]), v => { k = v; out.innerHTML = ''; }), h('button', { class: 'btn pri', type: 'button', onclick: () => { out.innerHTML = `<pre class="log" style="direction:ltr;text-align:left">${D[k][1]}</pre><p>${D[k][2]}</p>`; } }, 'نوع <string> را اضافه کن'), out);
  return box;
};
W.guess33a = () => guessWidget('خروجی را حدس بزن', 'PortValue p = new Vector3(1, 2, 3);\\nConsole.WriteLine(p.Number);'.replace(/\\n/g, '\n'), 'چه می‌شود؟', ['<code>InvalidOperationException</code> («Expected a Number…»)', 'چاپ می‌شود ۰', 'خطای کامپایل: <code>p</code> نوع <code>double</code> نیست'], 0, '<code>Number</code> در همه‌ی حالت‌ها کامپایل می‌شود (ویژگی روی union است) و در اجرا حالت را می‌سنجد. چون <code>Connect</code> قبلاً نوع‌ها را سنجیده، رسیدن بردار به ورودی عددی باگ است و باید بلند بگوید.');
W.guess33b = () => guessWidget('خروجی را حدس بزن', 'PortValue none = default;\\nstring s = none switch { double d => \"n\", Vector3 v => \"v\" };   // no null arm'.replace(/\\n/g, '\n'), 'چه می‌شود؟', ['<code>SwitchExpressionException</code> در اجرا، بدون هشدار کامپایل (آزموده‌ام)', 'هشدار CS8509 هنگام کامپایل', '<code>s</code> برابر «n» می‌شود'], 0, 'union یک struct است: <code>default</code> هیچ حالتی ندارد. برای حالت‌های غیرتهی کامپایلر شاخه‌ی <code>null</code> نمی‌خواهد، ولی اجرا می‌افتد. برای همین <code>ToString</code> ما <code>null =&gt; "(empty)"</code> دارد.');
/* ---- lessons 34-38 ---- */
W.undoSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: دو پشته‌ی Undo و Redo'), hint('چند کار انجام بده، چند بار Undo بزن، و بعد <b>یک کار تازه</b> بکن: ببین پشته‌ی Redo چه می‌شود. «دنیا» همان کارهای پشته‌ی <code>_done</code> به ترتیب است.'));
  let done = [], undone = [], n = 0;
  const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const show = msg => { out.textContent = `${msg}\n\nworld   = [${done.join(', ')}]\n_done   = [${done.join(', ')}]   (top = right)\n_undone = [${undone.join(', ')}]   (top = right)`; };
  const act = name => () => { const lost = undone.slice(); done.push(name + (++n)); undone = []; show(`Execute(${name}${n})` + (lost.length ? `\n⚠ _undone.Clear(): [${lost.join(', ')}] can never come back` : '')); };
  const undo = () => { if (!done.length) return show('Undo(): nothing to undo -> false'); const c = done.pop(); undone.push(c); show(`Undo(): ${c} reversed`); };
  const redo = () => { if (!undone.length) return show('Redo(): nothing to redo -> false'); const c = undone.pop(); done.push(c); show(`Redo(): ${c} done again`); };
  const b = (t, f, cls = 'btn') => h('button', { class: cls, type: 'button', onclick: f }, t);
  box.append(h('div', { class: 'row' }, b('Connect', act('Connect')), b('Move', act('Move')), b('SetValue', act('SetValue'))), h('div', { class: 'row' }, b('Undo', undo, 'btn pri'), b('Redo', redo, 'btn pri')), out);
  show('start'); return box;
};
W.order34 = () => orderWidget('مرتب کن: داخل Undo()', 'این پنج خط بدنه‌ی <code>UndoStack.Undo</code> هستند. به ترتیب اجرا بچین.', [
  { id: 'ret', t: 'return true;' }, { id: 'chg', t: 'Changed?.Invoke(this, EventArgs.Empty);' }, { id: 'pop', t: 'if (!_done.TryPop(out var command)) return false;' },
  { id: 'push', t: '_undone.Push(command);' }, { id: 'und', t: 'command.Undo();' }],
  [['pop', 'und', 'اول از پشته بردار تا Command را داشته باشی.'], ['und', 'push', 'فقط بعد از اینکه Undo واقعاً انجام شد، به پشته‌ی Redo برو.'], ['push', 'chg', 'رویداد وقتی بیاید که پشته‌ها نهایی شده باشند.'], ['chg', 'ret', 'return آخرین خط است.']]);
W.guess34a = () => guessWidget('کدام کارها باقی می‌مانند؟', 'stack.Execute(A); stack.Execute(B);\nstack.Undo();          // B reversed\nstack.Execute(C);\nstack.Undo(); stack.Undo();', 'در پایان چه چیزی در «دنیا» اجرا شده و چه چیزی با Redo برمی‌گردد؟', ['هیچ؛ و Redo فقط C و A را دارد (B برای همیشه رفت)', 'فقط A؛ و B هنوز با Redo برمی‌گردد', 'A و B؛ با دو Redo همه برمی‌گردند'], 0, 'بعد از Undo، B در پشته‌ی Redo است؛ ولی <code>Execute(C)</code> آن را پاک می‌کند. بعد C و A هر دو Undo می‌شوند: پشته‌ی Redo = [C, A].');
W.mergeSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: یک کشیدن چند Command می‌سازد؟'), hint('اسلایدر را <b>بکش</b> (چند ده رویداد <code>input</code>)، رها کن، دوباره بکش. گزینه‌ها را عوض کن و تاریخچه را ببین.'));
  let hist = [], value = 0, sealed = false, merge = true, seal = true;
  const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const r = h('input', { type: 'range', min: 0, max: 100, step: 1, value: 0, 'aria-label': 'Slider' });
  const render = () => { out.textContent = `value = ${value}\nhistory (${hist.length}):\n` + (hist.length ? hist.map(e => `  Change value ${e.from} -> ${e.to}`).join('\n') : '  (empty)'); };
  const exec = v => { if (v === value) return; const top = hist[hist.length - 1]; const e = { from: value, to: v }; value = v; if (merge && !sealed && top) top.to = v; else hist.push(e); sealed = false; render(); };
  r.addEventListener('input', () => exec(+r.value));
  r.addEventListener('change', () => { if (seal) sealed = true; });
  const cm = h('input', { type: 'checkbox', checked: true, onchange: () => { merge = cm.checked; } }), cs = h('input', { type: 'checkbox', checked: true, onchange: () => { seal = cs.checked; } });
  const undo = h('button', { class: 'btn pri', type: 'button', onclick: () => { const t = hist.pop(); if (t) { value = t.from; r.value = value; sealed = true; } render(); } }, 'Undo');
  box.append(h('label', { class: 'row' }, cm, h('span', null, 'ادغام (<code>TryMerge</code>) روشن')), h('label', { class: 'row' }, cs, h('span', null, 'بستن ژست (<code>Seal</code>) هنگام رها کردن موس')), h('div', { class: 'row' }, r, undo), out);
  render(); return box;
};
W.clampSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: تفاضل یا وضعیت؟'), hint('نود در x = ۱۰ است و دیوار در ۰. نود را به چپ بکش؛ بعد Undo بزن. Undo با تفاضل و Undo با وضعیت چه می‌کنند؟'));
  const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const upd = d => { const after = Math.max(0, 10 - d); out.textContent = `drag left by ${d}:  x = max(0, 10 - ${d}) = ${after}\n\nUndo storing the DELTA  : x = ${after} + ${d} = ${after + d}  ${after + d === 10 ? '✅' : '❌ (not 10: the wall ate part of the move)'}\nUndo storing the PLACES : x = 10  ✅`; };
  box.append(sliderRow('کشیدن به چپ', 0, 40, 1, 25, upd), out); upd(25); return box;
};
W.guess35a = () => guessWidget('خروجی را حدس بزن', '// slider drag 1: 0 -> 40.  Mouse released, but EndGesture() is never called\n// slider drag 2: 40 -> 70\nvm.UndoCommand.Execute(null);', 'مقدار اسلایدر پس از یک Undo چیست؟', ['۰ (هر دو کشیدن یک Command شدند)', '۴۰', '۷۰'], 0, 'بدون <code>Seal</code>، ژست دوم هم در Commandِ باز ادغام می‌شود: شروعِ اولی (۰)، پایانِ آخری (۷۰). برای همین <code>LostKeyboardFocus</code> و <code>Thumb.DragCompleted</code> مهم‌اند.');
/* ===== runs 13: lessons 39-43 widgets (spring, wind, normal matrix, OBJ) ===== */
const svgBox = (vb, extra = '') => svgEl('svg', { viewBox: vb, style: 'width:100%;max-width:520px;background:rgba(127,127,127,.08);border-radius:8px;direction:ltr;' + extra });
/* L39 */
W.springSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: فنر، گام و انفجار'), hint('فنر از ۱ شروع می‌کند و باید به ۰ برسد. گام (dt) را بزرگ کن، اصطکاک را صفر بگذار و روش را عوض کن.'));
  let k = 100, c = 0, dtms = 8, semi = 1;
  const svg = svgBox('0 0 400 140'), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const draw = () => {
    const dt = dtms / 1000, T = 4, n = Math.min(Math.round(T / dt), 4000); let x = 1, v = 0, maxAbs = 1; const pts = [];
    for (let i = 0; i <= n; i++) { pts.push([i * dt, x]); const a = -k * x - c * v; if (semi) { v += a * dt; x += v * dt; } else { x += v * dt; v += a * dt; } maxAbs = Math.max(maxAbs, Math.abs(x)); if (!isFinite(x)) break; }
    const P = pts.map(([t, y]) => `${(t / T * 390 + 5).toFixed(1)},${(70 - Math.max(-3, Math.min(3, y)) * 20).toFixed(1)}`).join(' ');
    const boom = maxAbs > 3;
    svg.replaceChildren(svgEl('line', { x1: 5, y1: 70, x2: 395, y2: 70, stroke: '#888', 'stroke-dasharray': '3 3' }), svgEl('polyline', { points: P, fill: 'none', stroke: boom ? '#e06c75' : '#7fb6ff', 'stroke-width': 2 }));
    const wdt = Math.sqrt(k) * dt;
    out.innerHTML = `<code>ω·dt = √k·dt = ${wdt.toFixed(2)}</code> — ` + (boom ? '💥 منفجر شد (بیشینه‌ی |x| بیرون از نمودار).' : semi ? (wdt < 2 ? '✅ کراندار (حد پایداری نیمه‌ضمنی: ۲).' : '⚠ از حد ۲ گذشته ولی در این ۴ ثانیه هنوز بزرگ نشده؛ ادامه بده.') : (c === 0 ? '⚠ اویلر ساده: بدون اصطکاک دامنه کم‌کم بالا می‌رود (انرژی اضافه می‌شود).' : 'با اصطکاک ممکن است آرام شود، ولی حاشیه‌ی پایداری کم‌تر است.'));
  };
  box.append(sliderRow('سختی k', 5, 400, 5, k, v => { k = v; draw(); }), sliderRow('اصطکاک c', 0, 20, 0.5, c, v => { c = v; draw(); }), sliderRow('گام dt (میلی‌ثانیه)', 1, 600, 1, dtms, v => { dtms = v; draw(); }),
    selectRow('روش', ['اویلر ساده (اول جا)', 'نیمه‌ضمنی (اول سرعت)'], v => { semi = v; draw(); }, 1), svg, out);
  draw(); return box;
};
W.stepSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: dt = زمان فریم یا گام ثابت؟'), hint('فنری با k = 200 و c = 0٫۵ دو ثانیه شبیه‌سازی می‌شود. فریم‌ریت را کم کن: «ساده» می‌پرد و می‌ترکد؛ «گام ثابت» تقریباً همان می‌ماند.'));
  const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const K = 200, C = 0.5, step = (s, dt) => { const a = -K * s.x - C * s.v; s.v += a * dt; s.x += s.v * dt; };
  const upd = fps => {
    const frame = 1 / fps, n = Math.round(2 * fps), A = { x: 1, v: 0 }, B = { x: 1, v: 0 }; let left = 0, steps = 0;
    for (let i = 0; i < n; i++) { step(A, frame); left += Math.min(frame, 8 / 120); while (left >= 1 / 120 - 1e-9) { step(B, 1 / 120); left -= 1 / 120; steps++; } }
    const wd = Math.sqrt(K - C * C / 4), t = n * frame, exact = Math.exp(-C * t / 2) * (Math.cos(wd * t) + C / (2 * wd) * Math.sin(wd * t));
    const f = x => Number.isFinite(x) && Math.abs(x) < 1e6 ? x.toFixed(4) : '💥 ' + (Number.isFinite(x) ? x.toExponential(1) : 'NaN');
    out.textContent = `fps = ${fps}   (dt = ${(frame * 1000).toFixed(1)} ms,  √k·dt = ${(Math.sqrt(K) * frame).toFixed(2)})\n\nexact answer at t = ${t.toFixed(2)} s : ${exact.toFixed(4)}\ndt = frame time       : ${f(A.x)}\nFixedStepper (1/120)  : ${f(B.x)}   (${steps} steps)`;
  };
  box.append(sliderRow('فریم بر ثانیه', 5, 240, 5, 20, upd), out); upd(20); return box;
};
W.guess39a = () => guessWidget('خروجی را حدس بزن', 'var s = new Spring(100f, 0f) { Position = 1f };\nfor (int i = 0; i < 20; i++) s.Step(0f, 0.5f);   // dt = half a second\nConsole.WriteLine(Math.Abs(s.Position) > 1e6f);', 'چه چاپ می‌شود؟', ['<code>True</code>: بی‌صدا منفجر شد، استثنایی نیست', '<code>False</code>: اصطکاک صفر است ولی فنر کراندار می‌ماند', 'استثنا: <code>OverflowException</code>'], 0, '<code>ω = √100 = 10</code> و <code>ω·dt = 5</code> از حد ۲ گذشته؛ هر گام دامنه حدود ۲۳ برابر می‌شود (۲۰ گام ≈ <code>10²⁷</code>). <code>float</code> سرریز نمی‌کند و استثنا نمی‌دهد؛ بالاخره <code>Infinity</code>/<code>NaN</code> می‌شود. تست <code>ATooBigStep_BlowsUp</code> همین را مستند می‌کند.');
/* L40 */
W.waveSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: موج باد و تأخیر فاز'), hint('شش درخت با فاصله‌ی ۴ متر در راستای باد. ارتفاع میله = نیرو. زمان را بکش: یک قله از چپ به راست می‌رود. سرعت را زیاد کن: تأخیر کم می‌شود.'));
  let t = 0, speed = 5, g = 0.5; const F = 0.4;
  const svg = svgBox('0 0 400 150'), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const draw = () => {
    const kids = [svgEl('line', { x1: 5, y1: 100, x2: 395, y2: 100, stroke: '#888', 'stroke-dasharray': '3 3' })];
    for (let i = 0; i < 6; i++) {
      const x = i * 4, f = 1 + g * Math.sin(2 * Math.PI * F * (t - x / speed)), hh = f * 45;
      kids.push(svgEl('rect', { x: 25 + i * 62, y: 140 - hh, width: 30, height: hh, rx: 3, fill: '#7fb6ff' }), svgEl('text', { x: 40 + i * 62, y: 148, 'text-anchor': 'middle', 'font-size': 9, fill: '#999' }, 0));
      kids[kids.length - 1].textContent = x + ' m';
    }
    svg.replaceChildren(...kids);
    out.innerHTML = `<code>delay = فاصله ÷ سرعت = 4 ÷ ${speed} = ${(4 / speed).toFixed(2)} s</code> بین دو درخت همسایه. خط‌چین = نیروی میانگین (۱).`;
  };
  box.append(sliderRow('زمان t (ثانیه)', 0, 10, 0.05, t, v => { t = v; draw(); }), sliderRow('سرعت موج (m/s)', 1, 20, 1, speed, v => { speed = v; draw(); }), sliderRow('تندبادی g', 0, 1, 0.05, g, v => { g = v; draw(); }), svg, out);
  draw(); return box;
};
W.guess40a = () => guessWidget('خروجی را حدس بزن', 'var wind = new Wind(Vector3.UnitX, Strength: 1f, Frequency: 0.5f, Speed: 4f);\n// at the origin the gust peaks at t = 0.5 s\nConsole.WriteLine(wind.Gust(new Vector3(8f, 0f, 0f), 2.5f));', 'مقدار <code>Gust</code> چقدر است؟', ['۱ (همان قله، ۲ ثانیه دیرتر)', '۰', '−۱'], 0, '<code>sin(2π · 0.5 · (2.5 − 8/4)) = sin(π/2) = 1</code>. هشت متر ÷ ۴ متر بر ثانیه = ۲ ثانیه تأخیر؛ قله‌ی ثانیه‌ی ۰٫۵ در آنجا در ثانیه‌ی ۲٫۵ می‌رسد.');
W.swaySim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: درخت (فنر) و تندباد'), hint('خاکستری = نیرو، آبی = خمیدگی درخت. فرکانس تندباد را به فرکانس طبیعی فنر (<code>√k ÷ 2π</code>) نزدیک کن: دامنه <b>بزرگ‌تر</b> می‌شود (تشدید)، نه کوچک‌تر.'));
  let k = 20, c = 3, f = 0.4;
  const svg = svgBox('0 0 400 150'), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const draw = () => {
    const dt = 1 / 120, T = 12; let x = 0, v = 0, lo = 9, hi = -9; const A = [], B = [];
    for (let i = 0; i <= T / dt; i++) {
      const t = i * dt, target = 1 + 0.5 * Math.sin(2 * Math.PI * f * t); v += (k * (target - x) - c * v) * dt; x += v * dt;
      if (i % 4 === 0) { A.push(`${(t / T * 390 + 5).toFixed(1)},${(120 - target * 40).toFixed(1)}`); B.push(`${(t / T * 390 + 5).toFixed(1)},${(120 - Math.max(-0.5, Math.min(3, x)) * 40).toFixed(1)}`); }
      if (t > 8) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
    }
    svg.replaceChildren(svgEl('polyline', { points: A.join(' '), fill: 'none', stroke: '#999', 'stroke-width': 1.5 }), svgEl('polyline', { points: B.join(' '), fill: 'none', stroke: '#7fb6ff', 'stroke-width': 2 }));
    const gain = (hi - lo) / 1.0, nat = Math.sqrt(k) / (2 * Math.PI);
    out.innerHTML = `فرکانس طبیعی ≈ <code>${nat.toFixed(2)} Hz</code>؛ نسبت دامنه (درخت ÷ باد) ≈ <b>${gain.toFixed(2)}</b> — ` + (gain > 1.05 ? 'تندباد تقویت می‌شود (تشدید).' : 'تندباد نرم می‌شود.');
  };
  box.append(sliderRow('سختی k', 2, 80, 1, k, v => { k = v; draw(); }), sliderRow('اصطکاک c', 0, 10, 0.5, c, v => { c = v; draw(); }), sliderRow('فرکانس تندباد (Hz)', 0.1, 2, 0.05, f, v => { f = v; draw(); }), svg, out);
  draw(); return box;
};
/* L41 */
W.normalSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: نرمال با مقیاس ناهمسان'), hint('سطح (مشکی) در جهت (۱،۱) است و نرمالش (۱،−۱). مقیاس Y را بزرگ کن: نرمالِ «× مدل» (قرمز) از سطح جدا می‌شود؛ نرمالِ ماتریس نرمال (سبز) عمود می‌ماند.'));
  let sy = 3, rot = 30;
  const svg = svgBox('-120 -120 240 240', 'height:260px'), out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const mulV = (v, M) => [v[0] * M[0][0] + v[1] * M[1][0], v[0] * M[0][1] + v[1] * M[1][1]], mulM = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const arrow = (v, col) => { const s = 38; return svgEl('line', { x1: 0, y1: 0, x2: v[0] * s, y2: -v[1] * s, stroke: col, 'stroke-width': 3 }); };
  const draw = () => {
    const a = rot * Math.PI / 180, S = [[1, 0], [0, sy]], R = [[Math.cos(a), Math.sin(a)], [-Math.sin(a), Math.cos(a)]], M = mulM(S, R); // row vectors: v * S * R
    const det = M[0][0] * M[1][1] - M[0][1] * M[1][0], inv = [[M[1][1] / det, -M[0][1] / det], [-M[1][0] / det, M[0][0] / det]], NM = [[inv[0][0], inv[1][0]], [inv[0][1], inv[1][1]]]; // transpose(inverse)
    const t = mulV([1, 1], M), naive = mulV([1, -1], M), good = mulV([1, -1], NM);
    const nl = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
    svg.replaceChildren(svgEl('line', { x1: -t[0] * 30, y1: t[1] * 30, x2: t[0] * 30, y2: -t[1] * 30, stroke: '#888', 'stroke-dasharray': '3 3' }), arrow(nl(t), '#222'), arrow(nl(naive), '#e06c75'), arrow(nl(good), '#4caf50'));
    out.textContent = `tangent·(n × model)        = ${dot(t, naive).toFixed(2)}   ${Math.abs(dot(t, naive)) < 1e-6 ? '✅' : '❌ not perpendicular'}\ntangent·(n × normalMatrix) = ${dot(t, good).toFixed(2)}   ${Math.abs(dot(t, good)) < 1e-6 ? '✅' : '❌'}`;
  };
  box.append(sliderRow('مقیاس Y', 1, 4, 0.25, sy, v => { sy = v; draw(); }), sliderRow('چرخش (درجه)', 0, 90, 5, rot, v => { rot = v; draw(); }), svg, out);
  draw(); return box;
};
W.bendSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: وزن خمش'), hint('تنه از زمین ثابت است و نوک بیشتر جابه‌جا می‌شود. توان ۱ (خطی) را با ۲ (مربعی) مقایسه کن.'));
  let bend = 0.6, p = 2;
  const svg = svgBox('-100 0 200 160', 'height:220px'), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const draw = () => {
    const H = 2, pts = []; for (let i = 0; i <= 16; i++) { const y = H * i / 16, w = Math.pow(y / H, p); pts.push(`${(bend * w * 60).toFixed(1)},${(150 - y * 65).toFixed(1)}`); }
    svg.replaceChildren(svgEl('line', { x1: -95, y1: 150, x2: 95, y2: 150, stroke: '#888' }), svgEl('polyline', { points: pts.join(' '), fill: 'none', stroke: '#8d6e63', 'stroke-width': 6, 'stroke-linecap': 'round' }));
    out.innerHTML = `وسط درخت (y = ۱) فقط <code>${(Math.pow(0.5, p) * 100).toFixed(0)}٪</code> از خمیدگی نوک را می‌گیرد. شیدر: <code>p + uBend * (t * t)</code> برای توان ۲.`;
  };
  box.append(sliderRow('خمیدگی نوک (m)', 0, 1, 0.05, bend, v => { bend = v; draw(); }), selectRow('توان وزن', ['۱ (خطی)', '۲ (مربعی)', '۳'], v => { p = v + 1; draw(); }, 1), svg, out);
  draw(); return box;
};
W.order41 = () => orderWidget('مرتب کن: داخل DrawTree', 'این شش خط <code>DrawTree</code> هستند. چند ترتیب معتبر است؛ قاعده‌ها را رعایت کن.', [
  { id: 'use', t: '_shader.Use();' }, { id: 'mvp', t: '_shader.SetMatrix("uMvp", _tree.ToMatrix() * viewProj);' }, { id: 'bend', t: '_shader.SetVector3("uBend", _vm.BendVector);' },
  { id: 'hgt', t: '_shader.SetFloat("uHeight", _treeHeight);' }, { id: 'draw', t: '_treeMesh!.Draw();' }, { id: 'rst', t: '_shader.SetFloat("uHeight", 0f);   // the next object must not inherit it' }
], [['use', 'mvp', '<code>Use</code> اول: uniform روی برنامه‌ی فعلی اثر می‌گذارد.'], ['use', 'bend', '<code>Use</code> پیش از <code>SetVector3</code>.'], ['use', 'hgt', '<code>Use</code> پیش از <code>SetFloat</code>.'], ['mvp', 'draw', 'ماتریس پیش از رسم.'], ['bend', 'draw', 'خمش پیش از رسم.'], ['hgt', 'draw', 'قد پیش از رسم.'], ['draw', 'rst', 'بازنشانی <b>بعد</b> از رسم؛ وگرنه خودِ درخت صاف رسم می‌شود.']]);
/* L42 */
function objParseJs(text) {
  const P = [], U = [], N = [], F = [], FL = []; const err = (l, m) => ({ error: `Line ${l}: ${m}` }); const raw = text.split('\n'), lines = []; let buf = '', first = 0;
  raw.forEach((r, i) => { if (!buf) first = i + 1; const hh = r.indexOf('#'); const line = (hh >= 0 ? r.slice(0, hh) : r).replace(/[\r \t]+$/, ''); if (line.endsWith('\\')) { buf += line.slice(0, -1) + ' '; return; } lines.push([first, buf + line]); buf = ''; });
  if (buf) lines.push([first, buf]);
  const nums = (t, min) => { const v = t.slice(1).map(s => (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s) ? parseFloat(s) : NaN)); return v.some(x => !Number.isFinite(x)) || v.length < min ? null : v; };
  const idx = (s, n) => { if (!/^[+-]?\d+$/.test(s) || +s === 0) return null; const i = +s; const r = i > 0 ? i - 1 : n + i; return r >= 0 ? r : null; };
  for (const [no, line] of lines) {
    const t = line.split(/\s+/).filter(Boolean); if (!t.length) continue;
    if (t[0] === 'v') { const v = nums(t, 3); if (!v) return err(no, 'v needs 3 numbers.'); P.push(v.slice(0, 3)); }
    else if (t[0] === 'vt') { const v = nums(t, 1); if (!v) return err(no, 'vt needs a number.'); U.push([v[0], v[1] || 0]); }
    else if (t[0] === 'vn') { const v = nums(t, 3); if (!v) return err(no, 'vn needs 3 numbers.'); N.push(v.slice(0, 3)); }
    else if (t[0] === 'f') {
      if (t.length < 4) return err(no, 'a face needs at least 3 corners.');
      const cs = []; for (const tok of t.slice(1)) {
        const p = tok.split('/'); if (p.length > 3) return err(no, `bad face corner '${tok}'.`);
        const a = idx(p[0], P.length); if (a === null) return err(no, `bad face corner '${tok}'.`);
        let b = -1, c = -1; if (p.length > 1 && p[1] !== '') { b = idx(p[1], U.length); if (b === null) return err(no, `bad face corner '${tok}'.`); } if (p.length > 2 && p[2] !== '') { c = idx(p[2], N.length); if (c === null) return err(no, `bad face corner '${tok}'.`); }
        cs.push([a, b, c]);
      } F.push(cs); FL.push(no);
    }
  }
  for (let f = 0; f < F.length; f++) for (const [a, b, c] of F[f]) if (a >= P.length || b >= U.length || c >= N.length) return err(FL[f], 'a face points past the end of a list.');
  return { P, U, N, F };
}
W.objSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: Parser OBJ (همان قاعده‌های ObjParser)'), hint('متن را ویرایش کن یا یک نمونه بزن: ممیز «,»، صفر، شماره‌ی منفی، خط ادامه‌دار. خروجی همان چیزی است که <code>Parse</code> برمی‌گرداند.'));
  const ta = h('textarea', { rows: 9, style: 'width:100%;direction:ltr;font-family:var(--mono,monospace);box-sizing:border-box', 'aria-label': 'OBJ text' });
  const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left;white-space:pre-wrap', 'aria-live': 'polite' });
  const run = () => { const r = objParseJs(ta.value); out.textContent = r.error ? '❌ ' + r.error : `✅ ${r.P.length} positions, ${r.U.length} uvs, ${r.N.length} normals, ${r.F.length} faces\n` + r.F.map((f, i) => `face ${i + 1}: ` + f.map(c => `(${c.join(',')})`).join(' ')).join('\n') + '\n\n(0-based; -1 = the file did not say)'; };
  ta.addEventListener('input', run);
  const ex = (name, text) => h('button', { class: 'btn', type: 'button', onclick: () => { ta.value = text; run(); } }, name);
  const sq = 'v 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\n';
  box.append(ta, h('div', { class: 'row', style: 'flex-wrap:wrap' }, ex('مربع', '# a square\n' + sq + 'f 1 2 3 4\nf -4 -3 -2'), ex('ممیز «,»', 'v 1,5 0 0'), ex('شماره‌ی صفر', sq + 'f 0 1 2'), ex('بیرون از فهرست', sq + 'f 1 2 9'), ex('خط ادامه‌دار', sq + 'f 1 \\\n 2 \\\n 3'), ex('فرم‌های f', sq + 'vt 0 0\nvn 0 0 1\nf 1/1 2/1 3/1\nf 1//1 2//1 3//1\nf 1/1/1 2/1/1 3/1/1')), out);
  ta.value = '# a square\n' + sq + 'f 1 2 3 4\nf -4 -3 -2'; run(); return box;
};
W.guess42a = () => guessWidget('خروجی را حدس بزن', 'var ok = float.TryParse("1,5", NumberStyles.Float, CultureInfo.InvariantCulture, out var x);\nConsole.WriteLine(ok);   // the line is:  v 1,5 0 0', 'چه چاپ می‌شود؟ و parser چه می‌گوید؟', ['<code>False</code> ← «Line 1: v needs 3 numbers.»', '<code>True</code> و <code>x = 1.5</code> (کاما ممیز حساب می‌شود)', '<code>True</code> و <code>x = 15</code> (کاما جداکننده‌ی هزارگان است)'], 0, '<code>NumberStyles.Float</code> جداکننده‌ی هزارگان را مجاز نمی‌کند و فرهنگ ثابت کاما را ممیز نمی‌داند؛ پس <code>false</code>. (تست «ممیز» همین را می‌سنجد. با <code>float.Parse</code> ساده و <code>AllowThousands</code> پیش‌فرض، در فرهنگ‌هایی که «.» هزارگان است «1.5» ممکن است ۱۵ شود: برای همین فرهنگ ثابت.)');
W.order42 = () => orderWidget('مرتب کن: داخل Lines()', 'این هفت خط بدنه‌ی حلقه‌ی <code>Lines</code> هستند. چند ترتیب معتبر است؛ قاعده‌ها را رعایت کن.', [
  { id: 'num', t: 'number++;' }, { id: 'first', t: 'if (buffer.Length == 0) first = number;' }, { id: 'hash', t: "int hash = raw.IndexOf('#');" }, { id: 'line', t: "var line = (hash >= 0 ? raw[..hash] : raw).TrimEnd('\\r', ' ', '\\t');" },
  { id: 'cont', t: "if (line.EndsWith('\\\\')) { buffer.Append(...); continue; }" }, { id: 'yield', t: 'yield return (first, buffer.Append(line).ToString());' }, { id: 'clear', t: 'buffer.Clear();' }
], [['num', 'first', '<code>first</code> از <code>number</code> می‌آید؛ اول شماره را زیاد کن.'], ['hash', 'line', 'اول جای <code>#</code> را بیاب، بعد توضیح را ببُر.'], ['line', 'cont', 'ادامه‌دار بودن را روی خطِ تمیزشده بسنج.'], ['cont', 'yield', 'فقط خط تمام‌شده بیرون می‌رود.'], ['yield', 'clear', '<code>Clear</code> بعد از آنکه متن بیرون رفت.'], ['first', 'yield', 'شماره‌ی خط اول پیش از بیرون‌دادن مشخص باشد.']]);
/* L43 */
W.fanSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: بادبزن (fan) از گوشه‌ی ۰'), hint('چندضلعی محدب را با تعداد گوشه‌ها بساز؛ بعد شکل <b>L</b> (مقعر) را امتحان کن و مجموع مساحت مثلث‌ها را با مساحت شکل بسنج.'));
  let n = 5, shape = 0; const svg = svgBox('-10 -10 200 200', 'height:260px'), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const area = (a, b, c) => ((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
  const draw = () => {
    const pts = shape ? [[160, 40], [40, 40], [40, 160], [0, 160], [0, 0], [160, 0]].map(p => [p[0] + 10, p[1] + 10]) : Array.from({ length: n }, (_, i) => { const a = 2 * Math.PI * i / n - Math.PI / 2; return [90 + 80 * Math.cos(a), 90 + 80 * Math.sin(a)]; });
    const kids = []; let sum = 0, poly = 0; const cols = ['#7fb6ff', '#e0a458', '#4caf50', '#c678dd', '#e06c75', '#56b6c2'];
    for (let i = 1; i < pts.length - 1; i++) { const A = area(pts[0], pts[i], pts[i + 1]); sum += Math.abs(A); kids.push(svgEl('polygon', { points: [pts[0], pts[i], pts[i + 1]].map(p => p.join(',')).join(' '), fill: cols[(i - 1) % cols.length], 'fill-opacity': 0.45, stroke: '#333' })); }
    for (let i = 0; i < pts.length; i++) poly += pts[i][0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * pts[i][1]; poly = Math.abs(poly) / 2;
    kids.push(svgEl('polygon', { points: pts.map(p => p.join(',')).join(' '), fill: 'none', stroke: '#fff', 'stroke-width': 2 }), svgEl('circle', { cx: pts[0][0], cy: pts[0][1], r: 4, fill: '#e06c75' }));
    svg.replaceChildren(...kids);
    out.innerHTML = `${pts.length - 2} مثلث. مجموع مساحت مثلث‌ها = <b>${Math.round(sum)}</b>، مساحت شکل = <b>${Math.round(poly)}</b> — ` + (Math.abs(sum - poly) < 1 ? '✅ برابر؛ بادبزن درست است.' : '❌ مثلث‌ها از شکل بیرون زده‌اند (نقطه‌ی قرمز = گوشه‌ی ۰).');
  };
  box.append(selectRow('شکل', ['چندضلعی منتظم (محدب)', 'شکل L (مقعر)'], v => { shape = v; draw(); }), sliderRow('تعداد گوشه‌ها', 3, 8, 1, n, v => { n = v; draw(); }), svg, out);
  draw(); return box;
};
W.weldSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: چند رأس GPU؟'), hint('مدل و نوع نرمال را عوض کن. هر رأس = مکان + نرمال + بافت؛ یک نقطه‌ی فایل می‌تواند چند رأس بشود.'));
  let model = 0, mode = 0; const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const M = [{ n: 'cube', pos: 8, faces: 6 }, { n: 'grid 4x4 quads (terrain)', pos: 25, faces: 16 }];
  const draw = () => { const m = M[model], corners = m.faces * 4, verts = mode === 2 ? m.pos : corners;
    out.textContent = `${m.n}: ${m.pos} positions, ${m.faces} quads -> ${m.faces * 2} triangles, ${corners} corners in the file\nnormals: ${['none in the file (face normal, one per face)', 'one vn per face', 'one vn per position (smooth)'][mode]}\n=> ${verts} GPU vertices` + (verts < corners ? `  (${corners - verts} corners welded)` : '  (no welding: each face needs its own normal)'); };
  box.append(selectRow('مدل', ['مکعب', 'شبکه‌ی ۴×۴'], v => { model = v; draw(); }), selectRow('نرمال', ['بدون vn', 'یک vn برای هر سطح', 'یک vn برای هر نقطه (نرم)'], v => { mode = v; draw(); }), out);
  draw(); return box;
};
W.guess43a = () => guessWidget('کدام عدد؟', '// a model whose points are at x 4..6, y 10..12, z 4..6\nvar fitted = ObjMesh.FitToHeight(mesh, 2f);\n// what is the LOWEST Y among the vertices of fitted?', 'پایین‌ترین Y چقدر است؟', ['۰ (کف روی شبکه)', '۱۰ (همان جای فایل)', '−۱ (مرکز روی مبدأ)'], 0, '<code>FitToHeight</code> کف مدل را روی <code>y = 0</code> می‌گذارد و فقط X و Z را وسط می‌آورد؛ مدل روی شبکه «می‌ایستد» نه اینکه مرکزش روی مبدأ باشد (تست «StandsTheModelOnTheGrid»).');


/* L44 */
W.glbSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: بایت‌های یک GLB'), hint('تعداد مثلث و طول متن JSON را عوض کن. طول هر تکه باید مضرب ۴ باشد؛ پس پر می‌شود (JSON با فاصله، BIN با صفر).'));
  let tri = 1, extra = 0; const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left;white-space:pre-wrap', 'aria-live': 'polite' });
  const pad4 = n => (4 - n % 4) % 4;
  const draw = () => {
    const bin = tri * 42, json = 150 + extra, jp = pad4(json), bp = pad4(bin); // per triangle: 3 positions (36 bytes) + 3 ushort indices (6 bytes)
    const total = 12 + 8 + json + jp + 8 + bin + bp;
    out.textContent = `file header  12 bytes : magic 0x46546C67 ("glTF") | version 2 | length ${total}\n` +
      `chunk 0       8 bytes : length ${json + jp} | type 0x4E4F534A ("JSON")\n` +
      `  JSON text  ${String(json).padStart(3)} bytes + ${jp} padding (spaces)  -> ${json + jp} (multiple of 4)\n` +
      `chunk 1       8 bytes : length ${bin + bp} | type 0x004E4942 ("BIN\\0")\n` +
      `  binary     ${String(bin).padStart(3)} bytes + ${bp} padding (zeros)   -> ${bin + bp} (multiple of 4)\n` +
      `total = 12 + 8 + ${json + jp} + 8 + ${bin + bp} = ${total}`;
  };
  box.append(sliderRow('تعداد مثلث', 1, 6, 1, tri, v => { tri = v; draw(); }), sliderRow('طول متن JSON (بایت اضافه)', 0, 40, 1, extra, v => { extra = v; draw(); }), out);
  draw(); return box;
};
W.accessorSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: رأس شماره‌ی i کجای بایت‌هاست؟'), hint('چیدمان بافر و ویژگی را عوض کن. فرمول درست <code>byteOffset + i × stride</code> است؛ فرمول ساده‌لوحانه <code>i × اندازه‌ی عنصر</code>.'));
  const L = [
    { n: 'هر ویژگی bufferView جدا (tight)', stride: [12, 12, 8], off: [0, 0, 0], base: [0, 120, 240] },
    { n: 'مکان + نرمال درهم (stride 24)', stride: [24, 24, 8], off: [0, 12, 0], base: [0, 0, 240] },
    { n: 'مکان + نرمال + uv درهم (stride 32)', stride: [32, 32, 32], off: [0, 12, 24], base: [0, 0, 0] }
  ];
  const A = ['POSITION', 'NORMAL', 'TEXCOORD_0'], size = [12, 12, 8]; let li = 0, ai = 0, i = 3; const out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const draw = () => {
    const l = L[li], real = l.base[ai] + l.off[ai] + i * l.stride[ai], naive = l.base[ai] + i * size[ai];
    out.innerHTML = `<b>${A[ai]}</b>، رأس ${i}: bufferView از ${l.base[ai]}، accessor.byteOffset ${l.off[ai]}، stride ${l.stride[ai]}<br>فرمول درست: <b>${real}</b> &nbsp; | &nbsp; ساده‌لوحانه (<code>${i} × ${size[ai]}</code>): <b>${naive}</b> ` + (real === naive ? '✅ این‌جا اتفاقاً برابرند' : '❌ فرق دارند؛ بافر درهم را غلط می‌خواند');
  };
  box.append(selectRow('چیدمان', L.map(x => x.n), v => { li = v; draw(); }), selectRow('ویژگی', A, v => { ai = v; draw(); }), sliderRow('شماره‌ی رأس', 0, 9, 1, i, v => { i = v; draw(); }), out);
  draw(); return box;
};
W.guess44a = () => guessWidget('خروجی را حدس بزن', '// the file says this vertex has TEXCOORD_0 = (0.25, 0.1)\nv.AddRange([..., t.X, 1f - t.Y]);\n// what is stored as the vertex\'s v?', 'v چند ذخیره می‌شود؟', ['۰٫۹', '۰٫۱', '−۰٫۱'], 0, 'مبدأ بافت در glTF بالا-چپ است؛ ما <code>1 − 0.1 = 0.9</code> می‌گذاریم تا با بافت‌های پایین‌شروع OpenGL جور شود (تست «UvOrigin_IsFlipped...»).');
W.guess44b = () => guessWidget('چند رأس؟', '// a quad: 4 positions, 2 triangles (0,1,2) and (2,1,3)\n// the file has POSITION but no NORMAL\n// how many GPU vertices does FromGlb produce?', 'تعداد رأس خروجی؟', ['۶ (هر مثلث نرمال تخت خودش را می‌خواهد)', '۴ (همان چهار نقطه)', '۸'], 0, 'بدون نرمال مشخصات «نرمال تخت» می‌خواهد: هر مثلث ۳ رأس مستقل دارد (۲ × ۳ = ۶). با نرمال در فایل ۴ رأس مشترک می‌ماند.');
/* L45 */
W.nodeTreeSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: ماتریس جهانی = والد × فرزند'), hint('مقیاس والد جابه‌جایی فرزند را هم می‌کشد؛ ترتیب ضرب مهم است. نقطه‌ی قرمز مبدأ فرزند در جهان است.'));
  let pt = 2, ps = 1, ct = 1; const svg = svgBox('0 0 220 200', 'height:240px'), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const draw = () => {
    const world = pt + ps * ct, Y = v => 190 - v * 30;
    svg.replaceChildren(svgEl('line', { x1: 40, y1: 190, x2: 40, y2: 10, stroke: '#888' }), svgEl('circle', { cx: 40, cy: Y(0), r: 4, fill: '#888' }),
      svgEl('circle', { cx: 100, cy: Y(pt), r: 6, fill: '#7fb6ff' }),       svgEl('circle', { cx: 160, cy: Y(world), r: 6, fill: '#e06c75' }), svgEl('line', { x1: 100, y1: Y(pt), x2: 160, y2: Y(world), stroke: '#e0a458', 'stroke-dasharray': '3 3' }));
    out.innerHTML = `والد: جابه‌جایی <b>${pt}</b>، مقیاس <b>${ps}</b> &nbsp; فرزند: جابه‌جایی <b>${ct}</b><br>مکان فرزند در جهان = ${pt} + ${ps} × ${ct} = <b>${world.toFixed(2)}</b>` + (ps !== 1 ? ' &nbsp; (مقیاس والد، جابه‌جایی فرزند را هم کشید)' : '');
  };
  box.append(sliderRow('جابه‌جایی والد (Y)', 0, 5, 0.5, pt, v => { pt = v; draw(); }), sliderRow('مقیاس والد', 0.5, 3, 0.5, ps, v => { ps = v; draw(); }), sliderRow('جابه‌جایی فرزند (Y)', 0, 2, 0.5, ct, v => { ct = v; draw(); }), svg, out);
  draw(); return box;
};
W.normalSim45 = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: نرمال روی نود کشیده‌شده'), hint('سطح (خط) روی X کشیده می‌شود. سبز = ماتریس نرمال (وارون، ترانهاده)، قرمز = ضرب ساده با مقیاس. فقط یکی بر سطح عمود می‌ماند.'));
  let sx = 2; const svg = svgBox('0 0 200 200', 'height:240px'), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const norm = v => { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; };
  const draw = () => {
    const A = [-60, -60], B = [60, 60]; // the surface, before stretching (normal = (1,-1)/sqrt2 in this drawing's y-down space)
    const S = p => [p[0] * sx / Math.max(sx, 1), p[1] / Math.max(sx, 1)]; const a = S(A), b = S(B);
    const tangent = [(B[0] - A[0]) * sx, B[1] - A[1]], n0 = [1, -1];
    const bad = norm([n0[0] * sx, n0[1]]), good = norm([n0[0] / sx, n0[1]]);
    const dot = (u, v) => Math.abs(u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v));
    const arrow = (n, col) => svgEl('line', { x1: 100, y1: 100, x2: 100 + n[0] * 45, y2: 100 + n[1] * 45, stroke: col, 'stroke-width': 3 });
    svg.replaceChildren(svgEl('line', { x1: 100 + a[0], y1: 100 + a[1], x2: 100 + b[0], y2: 100 + b[1], stroke: '#fff', 'stroke-width': 3 }), arrow(bad, '#e06c75'), arrow(good, '#4caf50'));
    out.innerHTML = `مقیاس X = <b>${sx}</b><br>🟢 ماتریس نرمال: cos زاویه با سطح = <b>${dot(good, tangent).toFixed(3)}</b> ${dot(good, tangent) < 1e-6 ? '✅ عمود' : ''}<br>🔴 ضرب ساده: cos زاویه با سطح = <b>${dot(bad, tangent).toFixed(3)}</b> ${dot(bad, tangent) < 1e-6 ? '✅ عمود' : '❌ کج'}`;
  };
  box.append(sliderRow('مقیاس X', 0.5, 3, 0.5, sx, v => { sx = v; draw(); }), svg, out);
  draw(); return box;
};
W.mirrorSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: آینه کردن و جهت مثلث'), hint('مقیاس X را منفی کن و ببین جهت گوشه‌ها (پادساعتگرد = روی بیرونی) چه می‌شود؛ بعد دو گوشه را جابه‌جا کن.'));
  let sc = 0, swap = 0; const svg = svgBox('0 0 200 140', 'height:200px'), out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const draw = () => {
    const s = sc ? -1 : 1, P = [[0, 0], [60, 0], [0, 60]].map(p => [p[0] * s, p[1]]); if (swap) [P[1], P[2]] = [P[2], P[1]];
    const area = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1]); // y-up maths: > 0 = counter-clockwise
    const T = p => [100 + p[0], 110 - p[1]];
    svg.replaceChildren(svgEl('polygon', { points: P.map(T).map(p => p.join(',')).join(' '), fill: area > 0 ? 'rgba(76,175,80,.4)' : 'rgba(224,108,117,.4)', stroke: '#fff' }),
      ...P.map((p, i) => { const e = svgEl('text', { x: T(p)[0] + 4, y: T(p)[1] - 4, fill: '#fff', 'font-size': 12 }); e.textContent = ['a', 'b', 'c'][i]; return e; }));
    out.innerHTML = `دترمینان مقیاس = <b>${s}</b> &nbsp; ترتیب گوشه‌ها: <b>${swap ? 'a, c, b' : 'a, b, c'}</b><br>` + (area > 0 ? '✅ پادساعتگرد: روی بیرونی دیده می‌شود.' : '❌ ساعتگرد: مثلث «پشت‌رو» است (culling آن را می‌اندازد و نور وارونه می‌شود).');
  };
  box.append(selectRow('مقیاس X', ['+۱ (عادی)', '−۱ (آینه)'], v => { sc = v; draw(); }), selectRow('ترتیب گوشه‌ها', ['a, b, c', 'a, c, b (جابه‌جا)'], v => { swap = v; draw(); }), svg, out);
  draw(); return box;
};
W.guess45a = () => guessWidget('خروجی را حدس بزن', 'var bytes = await File.ReadAllBytesAsync(path, ct);\nvar r = GltfMesh.FromGlb(new MemoryStream(bytes), 2f); // runs on the UI thread\n// the file is 200 MB', 'پنجره چه می‌شود؟', ['خواندن دیسک نخ را آزاد گذاشت، ولی تجزیه آن را قفل می‌کند', 'چون await داریم همه‌چیز آزاد است', 'استثنا می‌افتد'], 0, '<code>await</code> فقط انتظار I/O را غیرمسدود می‌کند. تجزیه کار پردازنده است و روی همان نخ UI اجرا می‌شود؛ <code>Task.Run</code> آن را به نخ دیگر می‌برد.');
/* L46 */
W.dockRules = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: سند یا پانل؟ چه می‌شود کرد؟'), hint('بر پایه‌ی جدول ویکی AvalonDock. نوع و کار را انتخاب کن.'));
  let t = 0, a = 0; const out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const acts = ['شناور شود (پنجره‌ی جدا)', 'به لبه‌ی DockingManager بچسبد', 'خودکار پنهان شود (auto hide)', 'داخل LayoutAnchorablePane بنشیند'];
  const T = [[true, false, false, false], [true, true, true, true]];
  const why = [['سند را می‌شود شناور کرد (<code>LayoutDocumentFloatingWindow</code>).', 'سند را نمی‌شود به لبه چسباند.', 'سند auto hide ندارد.', 'سند فقط در <code>LayoutDocumentPane</code> می‌نشیند.'], ['anchorable شناور می‌شود (<code>LayoutAnchorableFloatingWindow</code>).', 'anchorable را می‌شود به هر چهار لبه چسباند.', 'فقط anchorable auto hide دارد.', 'anchorable در هر دو نوع pane می‌نشیند.']];
  const draw = () => { out.innerHTML = (T[t][a] ? '✅ می‌شود. ' : '❌ نمی‌شود. ') + why[t][a]; };
  box.append(selectRow('نوع', ['LayoutDocument', 'LayoutAnchorable'], v => { t = v; draw(); }), selectRow('کار', acts, v => { a = v; draw(); }), out);
  draw(); return box;
};
W.guess46a = () => guessWidget('کدام بسته؟', '// AvalonDock 5.1.0\nusing AvalonDock.Serializer.Xml;\nvar s = new XmlLayoutSerializer(Dock);', 'برای کامپایل شدن کدام <code>PackageReference</code> لازم است؟', ['<code>Dirkster.AvalonDock.Serializer.Xml</code>', 'فقط <code>Dirkster.AvalonDock</code>', '<code>Dirkster.AvalonDock.Themes.VS2013</code>'], 0, 'از نسخه‌ی ۵ سریال‌سازی بسته‌ی جداست (برای من هم بدون آن کامپایل شکست خورد: <code>AvalonDock.Layout.Serialization</code> دیگر نبود).');
W.order46 = () => orderWidget('مرتب کن: RestoreLayout', 'چهار خط بدنه‌ی <code>RestoreLayout</code> را به ترتیب درست بگذار.', [
  { id: 'def', t: '_defaultLayout = SerializeLayout();' }, { id: 'exists', t: 'if (!File.Exists(_layoutFile)) return;' },
  { id: 'try', t: 'try { new XmlLayoutSerializer(Dock).Deserialize(_layoutFile); }' }, { id: 'catch', t: 'catch (...) { ResetLayout(); }' }
], [['def', 'try', 'چیدمان اولیه را <b>پیش از</b> بارگذاری بگیر؛ بعد از آن دیگر نیست.'], ['exists', 'try', 'اگر فایل نیست، بارگذاری معنا ندارد.'], ['try', 'catch', '<code>catch</code> بعد از <code>try</code>.'], ['def', 'exists', 'اگر فایل نبود، <code>return</code> می‌شود و چیدمان اولیه هنوز گرفته نشده بود؛ «Reset» بعداً کار نمی‌کند.']]);
/* L47, L48: a small JS copy of the C# layout model (same rules as DockLayout / DockGeometry / DockFile) */
const DK = {
  panels: n => !n ? [] : n.k === 't' ? [...n.ids] : [...DK.panels(n.a), ...DK.panels(n.b)],
  remove(n, id) {
    if (!n) return null;
    if (n.k === 't') return !n.ids.includes(id) ? n : n.ids.length === 1 ? null : { k: 't', ids: n.ids.filter(x => x !== id), act: 0 };
    const a = DK.remove(n.a, id), b = DK.remove(n.b, id); return !a || !b ? (a || b) : { ...n, a, b };
  },
  dock(root, id, target, side) {
    if (id === target) return root; const rest = DK.remove(root, id);
    const rep = n => n.k === 't' ? (n.ids.includes(target) ? (side === 'C' ? { k: 't', ids: [...n.ids, id], act: n.ids.length } : DK.beside(n, { k: 't', ids: [id], act: 0 }, side)) : n) : { ...n, a: rep(n.a), b: rep(n.b) };
    return rep(rest);
  },
  beside: (g, x, s) => s === 'L' ? { k: 's', ax: 'H', r: .5, a: x, b: g } : s === 'R' ? { k: 's', ax: 'H', r: .5, a: g, b: x } : s === 'T' ? { k: 's', ax: 'V', r: .5, a: x, b: g } : { k: 's', ax: 'V', r: .5, a: g, b: x },
  desc: n => !n ? '(empty)' : n.k === 't' ? '[' + n.ids.map((id, i) => n.ids.length > 1 && i === n.act ? '*' + id : id).join(',') + ']' : `${n.ax}${n.r === .5 ? '' : +n.r.toFixed(2)}(${DK.desc(n.a)} | ${DK.desc(n.b)})`,
  start: () => ({ k: 's', ax: 'H', r: .5, a: { k: 't', ids: ['viewport'], act: 0 }, b: { k: 's', ax: 'V', r: .5, a: { k: 't', ids: ['scene'], act: 0 }, b: { k: 't', ids: ['tree'], act: 0 } } }),
  html(n) {
    if (n.k === 't') return h('div', { style: 'border:1px solid #888;border-radius:6px;padding:4px 6px;margin:2px;flex:1;min-width:70px;font-size:.85rem;direction:ltr;text-align:left' }, n.ids.map((id, i) => h('span', { style: `display:inline-block;padding:1px 6px;margin-right:3px;border-radius:4px;background:${n.ids.length > 1 && i === n.act ? 'rgba(127,182,255,.45)' : 'rgba(127,127,127,.2)'}` }, id)));
    return h('div', { style: `display:flex;flex-direction:${n.ax === 'H' ? 'row' : 'column'};flex:1;gap:2px;direction:ltr` }, DK.html(n.a), DK.html(n.b));
  }
};
W.dockTree47 = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: Dock و Remove روی درخت'), hint('یک پانل، یک هدف و یک سمت انتخاب کن؛ «Dock». بعد پانلی را «ببند» و ببین گروه خالی و Split تک‌فرزندی هرگز نمی‌ماند.'));
  let tree = DK.start(), p = 'scene', tg = 'viewport', sd = 'C'; const view = h('div', { style: 'display:flex;min-height:90px;margin:6px 0' }), out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const names = ['viewport', 'scene', 'tree'], sides = ['C', 'L', 'R', 'T', 'B'], draw = () => { view.replaceChildren(tree ? DK.html(tree) : h('em', null, 'هیچ پانلی نیست')); out.textContent = DK.desc(tree) + '\n(* = active tab)'; };
  box.append(selectRow('پانل', names, v => p = names[v], 1), selectRow('هدف', names, v => tg = names[v]), selectRow('سمت', ['تب (Center)', 'چپ', 'راست', 'بالا', 'پایین'], v => sd = sides[v]),
    h('div', { class: 'row', style: 'flex-wrap:wrap' },
      h('button', { class: 'btn', type: 'button', onclick: () => { if (!tree || !DK.panels(tree).includes(tg)) { out.textContent = 'هدف در درخت نیست (در C#: ArgumentException)'; return; } tree = DK.dock(tree, p, tg, sd); draw(); } }, 'Dock'),
      h('button', { class: 'btn', type: 'button', onclick: () => { tree = DK.remove(tree, p); draw(); } }, 'Remove پانل'),
      h('button', { class: 'btn', type: 'button', onclick: () => { tree = DK.start(); draw(); } }, 'بازنشانی')), view, out);
  draw(); return box;
};
W.guess47a = () => guessWidget('خروجی را حدس بزن', 'var t = DockLayout.Remove(tree, "scene");\n// tree = H([viewport] | V([scene] | [tree]))\nConsole.WriteLine(DockLayout.Describe(t));', 'چه چاپ می‌شود؟', ['<code>H([viewport] | [tree])</code>', '<code>H([viewport] | V((empty) | [tree]))</code>', '<code>(empty)</code>'], 0, 'نیمه‌ی تهی ← <code>Remove</code> <code>null</code> می‌دهد ← <code>first ?? second</code>: Split تک‌فرزندی سقوط می‌کند و <code>tree</code> جای آن را می‌گیرد.');
W.guess47b = () => guessWidget('خروجی را حدس بزن', 'var before = Three(); // H([viewport] | V([scene] | [tree]))\nvar after = DockLayout.Dock(before, "scene", "viewport", DockSide.Top);\nConsole.WriteLine(DockLayout.Describe(before));', 'چه چاپ می‌شود؟', ['همان <code>H([viewport] | V([scene] | [tree]))</code> (دست‌نخورده)', '<code>H(V([scene] | [viewport]) | [tree])</code>', '<code>(empty)</code>'], 0, '<code>Dock</code> درخت تازه برمی‌گرداند؛ رکوردها تغییرناپذیرند و <code>before</code> همان می‌ماند (تست «Dock_DoesNotChangeTheTreeItWasGiven»).');
/* L48 */
W.dropZone48 = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: کجا رها می‌شود؟'), hint('ماوس را روی مستطیل ببر. وسط = تب؛ بیرون از وسط نزدیک‌ترین لبه. شکل گروه را عوض کن.'));
  const shapes = [[240, 240], [360, 90], [90, 240]]; let si = 0; const area = h('div', { style: 'position:relative;border:2px solid #888;margin:6px auto;direction:ltr;touch-action:none' }), prev = h('div', { style: 'position:absolute;background:rgba(127,182,255,.45);pointer-events:none' }), out = h('div', { class: 'fb', 'aria-live': 'polite' }, 'ماوس را روی مستطیل ببر.');
  area.append(prev);
  const sideAt = (w, hh, x, y) => { const nx = x / w, ny = y / hh; if (nx >= .25 && nx <= .75 && ny >= .25 && ny <= .75) return 'Center'; const d = [[nx, 'Left'], [1 - nx, 'Right'], [ny, 'Top'], [1 - ny, 'Bottom']]; return d.reduce((m, c) => c[0] < m[0] ? c : m)[1]; };
  const box_ = (w, hh, s) => ({ Left: [0, 0, w / 2, hh], Right: [w / 2, 0, w / 2, hh], Top: [0, 0, w, hh / 2], Bottom: [0, hh / 2, w, hh / 2], Center: [0, 0, w, hh] })[s];
  const fit = () => { const [w, hh] = shapes[si]; area.style.width = w + 'px'; area.style.height = hh + 'px'; prev.style.display = 'none'; };
  area.addEventListener('pointermove', e => { const r = area.getBoundingClientRect(), [w, hh] = shapes[si], x = e.clientX - r.left, y = e.clientY - r.top; const s = sideAt(w, hh, x, y), [px, py, pw, ph] = box_(w, hh, s);
    Object.assign(prev.style, { display: 'block', left: px + 'px', top: py + 'px', width: pw + 'px', height: ph + 'px' }); out.innerHTML = `نقطه (${Math.round(x)}, ${Math.round(y)}) از ${w}×${hh} ← نسبی (${(x / w).toFixed(2)}, ${(y / hh).toFixed(2)}) ← <b>${s}</b>`; });
  area.addEventListener('pointerleave', () => { prev.style.display = 'none'; });
  box.append(selectRow('شکل گروه', ['مربع', 'پهن ۴:۱', 'بلند ۱:۳'], v => { si = v; fit(); }), area, out); fit(); return box;
};
W.guess48a = () => guessWidget('خروجی را حدس بزن', 'var side = DockGeometry.SideAt(100, 100, 5, 5);\n// a point in the top-left corner: equally far from the left and the top edge', 'چه برمی‌گردد؟', ['<code>Left</code> (در تساوی ترتیب چپ، راست، بالا، پایین)', '<code>Top</code>', '<code>Center</code>'], 0, 'فاصله‌ی ۰٫۰۵ تا چپ و تا بالا برابر است؛ <code>MinBy</code> اولی را نگه می‌دارد: <code>Left</code>. نقطه (۵،۵) هرگز <code>Center</code> نیست چون در ربع میانی نیست.');
W.layoutFile48 = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: DockFile.Read روی فایل‌های مختلف'), hint('JSON را ویرایش کن یا نمونه بزن. «پانل‌های برنامه» همان <code>known</code> است. ببین چه حذف، چه اضافه و چه خطا می‌شود.'));
  const ta = h('textarea', { rows: 7, style: 'width:100%;direction:ltr;font-family:var(--mono,monospace);box-sizing:border-box', 'aria-label': 'layout JSON' });
  const kn = h('input', { type: 'text', value: 'viewport,scene,tree', style: 'direction:ltr;width:100%;box-sizing:border-box', 'aria-label': 'known panels' });
  const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left;white-space:pre-wrap', 'aria-live': 'polite' });
  const conv = d => { if (!d) return null; if (d.Kind === 'tabs') { if (!Array.isArray(d.Ids) || !d.Ids.length) throw new Error(`Unknown or incomplete node "tabs".`); return { k: 't', ids: d.Ids, act: d.Active >= 0 && d.Active < d.Ids.length ? d.Active : 0 }; }
    if (d.Kind === 'split' && d.First && d.Second && d.Ratio > 0 && d.Ratio < 1 && ['Horizontal', 'Vertical'].includes(d.Axis)) return { k: 's', ax: d.Axis[0], r: d.Ratio, a: conv(d.First), b: conv(d.Second) };
    throw new Error(`Unknown or incomplete node "${d.Kind}".`); };
  const run = () => { const known = kn.value.split(',').map(s => s.trim()).filter(Boolean);
    try { let doc; try { doc = JSON.parse(ta.value); } catch (e) { throw new Error('not JSON'); }
      if (!doc || typeof doc !== 'object') throw new Error('The file is empty.'); if (Object.keys(doc).some(k => !['Version', 'Root'].includes(k))) throw new Error('unknown property');
      if (doc.Version !== 1) throw new Error(`Layout version ${doc.Version} is not supported (this app reads version 1).`);
      let root = conv(doc.Root); const all = DK.panels(root); if (new Set(all).size !== all.length) throw new Error('A panel appears twice.');
      const dropped = all.filter(x => !known.includes(x)); dropped.forEach(x => { root = DK.remove(root, x); });
      const added = known.filter(x => !DK.panels(root).includes(x)); added.forEach(x => { root = root ? DK.dock(root, x, DK.panels(root)[0], 'C') : { k: 't', ids: [x], act: 0 }; });
      out.textContent = '✅ ' + DK.desc(root) + `\ndropped (unknown to the app): ${dropped.join(', ') || '-'}\nadded (missing in the file): ${added.join(', ') || '-'}`;
    } catch (e) { out.textContent = '❌ Could not read the layout: ' + e.message; } };
  const T = (ids, act = 0) => ({ Kind: 'tabs', Ids: ids, Active: act });
  const ex = (n, o) => h('button', { class: 'btn', type: 'button', onclick: () => { ta.value = typeof o === 'string' ? o : JSON.stringify(o, null, 1); run(); } }, n);
  ta.addEventListener('input', run); kn.addEventListener('input', run);
  box.append(ta, h('label', { style: 'display:block;margin-top:6px' }, 'پانل‌های برنامه (با ویرگول):'), kn, h('div', { class: 'row', style: 'flex-wrap:wrap' },
    ex('سالم', { Version: 1, Root: { Kind: 'split', Axis: 'Horizontal', Ratio: 0.3, First: T(['viewport']), Second: T(['scene', 'tree'], 1) } }), ex('پانل قدیمی', { Version: 1, Root: T(['viewport', 'old', 'scene', 'tree']) }), ex('پانل تازه', { Version: 1, Root: T(['viewport', 'scene']) }),
    ex('نسخه‌ی ۲', { Version: 2, Root: null }), ex('نسبت ۱٫۵', { Version: 1, Root: { Kind: 'split', Axis: 'Vertical', Ratio: 1.5, First: T(['a']), Second: T(['b']) } }), ex('تب فعال خراب', { Version: 1, Root: T(['viewport', 'scene', 'tree'], 9) }), ex('غیر JSON', 'not json')), out);
  ta.value = JSON.stringify({ Version: 1, Root: T(['viewport', 'old', 'scene']) }, null, 1); run(); return box;
};

/* L49: average vs tail; one measurement vs many (real numbers from the author's sandbox) */
W.tail49 = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: میانگین دروغ می‌گوید'), hint('۱۲۰ فریم می‌کشیم؛ فریم عادی ۸ میلی‌ثانیه است. هر چند فریم یک بار یک «پرش» داریم (کار سنگین، GC، بارگذاری). ببین «میانگین» چه می‌گوید و «بدترین» چه.'));
  let every = 30, spike = 80;
  const bars = h('div', { style: 'display:flex;align-items:flex-end;gap:1px;height:110px;direction:ltr;margin:6px 0' }), out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const draw = () => {
    const f = Array.from({ length: 120 }, (_, i) => (i + 1) % every === 0 ? spike : 8), avg = f.reduce((a, b) => a + b, 0) / f.length, s = [...f].sort((a, b) => a - b);
    bars.replaceChildren(...f.map(v => h('div', { style: `flex:1;height:${Math.max(4, Math.min(100, v / 1.2))}%;background:${v > 33 ? '#e5534b' : 'var(--accent)'}` })));
    out.textContent = `average: ${avg.toFixed(1)} ms  = ${(1000 / avg).toFixed(0)} fps   <- "looks fine"\np99:     ${s[Math.ceil(.99 * f.length) - 1]} ms\nworst:   ${s.at(-1)} ms   <- the stutter you feel (red = over 33 ms)`;
  };
  box.append(sliderRow('هر چند فریم یک پرش', 5, 120, 5, every, v => { every = v; draw(); }), sliderRow('اندازه‌ی پرش (ms)', 8, 200, 4, spike, v => { spike = v; draw(); }), bars, out);
  draw(); return box;
};
W.bench49 = () => {
  const data = { Release: [465.3, 299.3, 344.0, 241.4, 257.3, 268.9], Debug: [463.3, 369.2, 495.1, 363.3, 359.6, 309.0] };
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: یک اندازه‌گیری یا چند تا؟'), hint('زمان <code>ObjMesh.FromText</code> روی یک OBJ دست‌ساز (۳٫۲ مگابایت، ۹۰٬۰۰۰ چهارضلعی) روی <b>ماشین من</b> (محیط لینوکس این اجرا). ماشین تو فرق دارد؛ نکته الگوست نه عدد. چند اجرا را حساب کنی، چه می‌گوید؟'));
  let cfg = 'Release', k = 1; const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const med = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const draw = () => { const a = data[cfg].slice(0, k); out.textContent = `runs used: ${a.map(v => v.toFixed(0)).join(', ')}\nfirst only: ${a[0].toFixed(0)} ms\nmean:   ${(a.reduce((x, y) => x + y, 0) / a.length).toFixed(0)} ms\nmedian: ${med(a).toFixed(0)} ms\nmin:    ${Math.min(...a).toFixed(0)} ms   max: ${Math.max(...a).toFixed(0)} ms`; };
  box.append(selectRow('ساخت', ['Release', 'Debug'], v => { cfg = ['Release', 'Debug'][v]; draw(); }), sliderRow('تعداد اجراها', 1, 6, 1, k, v => { k = v; draw(); }), out,
    h('p', { class: 'muted', style: 'margin:6px 0 0', html: 'اجرای اول شامل کامپایل JIT است؛ بین اجراهای بعدی هم ۲۰٪ پراکندگی هست. پس: چند بار اندازه بگیر، میانه و کمینه را ببین، و فقط ساخت <b>Release</b> را مقایسه کن.' })); draw(); return box;
};
W.guess49a = () => guessWidget('کدام ابزار؟', '// "how long did loading the model take?"\n// each load gives ONE number; we want p50 / p95 / p99', 'برای زمان بارگذاری مدل کدام نوع ابزار <code>Meter</code> درست است؟', ['<code>Histogram&lt;double&gt;</code>', '<code>Counter&lt;long&gt;</code>', '<code>ObservableUpDownCounter&lt;int&gt;</code>'], 0, 'مستند Microsoft: برای زمان‌سنجی معمولاً Histogram، چون دُم توزیع (p95، p99) مهم‌تر از میانگین است. Counter فقط بالا می‌رود (تعداد)، و ObservableUpDownCounter مقداری است که بالا و پایین می‌رود (مثل شمار شیء زنده).');
W.guess49b = () => guessWidget('خروجی را حدس بزن', '// You measure "open a 3 MB model" in a Debug build,\n// fix the slowest part, and ship a Release build.', 'اندازه‌ی ساخت Debug چقدر به کار تو می‌آید؟', ['برای مقایسه‌ی «قبل و بعد» روی همان ساخت مفید است؛ برای گفتن «کاربر چقدر صبر می‌کند» نه', 'کاملاً معتبر است: کد یکی است', 'بی‌فایده است: هرگز نباید Debug را اندازه گرفت'], 0, 'در اندازه‌گیری من Debug حدود ۱۰ تا ۴۰٪ کندتر بود (۳۱۰–۴۹۵ ms در برابر ۲۴۰–۳۴۴ ms). هر دو ساخت JIT و بهینه‌سازی متفاوت دارند؛ عدد مطلق را از Release بگیر.');

/* L50: GPU handles, finalizers, slots, event leaks */
W.gpuLedger50 = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: Dispose دوباره، فراموش‌شده و دفتر'), hint('یک شبیه‌ساز کوچک از نام‌های GL (بدترین حالت: درایور نام آزادشده را فوراً دوباره می‌دهد؛ ⚠ درایور واقعی را ندیدم). چند مش بساز، Dispose کن، دوباره Dispose کن، یا فراموش‌شان کن.'));
  let objs = [], once = false, leaked = 0, used = new Set(); const view = h('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px;direction:ltr' }), out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const gen = () => { let n = 1; while (used.has(n)) n++; used.add(n); return n; };
  const draw = () => {
    view.replaceChildren(...objs.map(o => h('div', { style: 'border:1px solid #888;border-radius:6px;padding:4px 8px' }, h('b', null, o.id), ` buffer #${o.name} `, o.forgot ? '👻 forgotten' : o.broken ? '💥 deleted behind its back' : o.disposed ? '🗑 disposed' : '✅ alive', h('br'),
      h('button', { class: 'btn', type: 'button', disabled: o.forgot, onclick: () => { if (o.disposed && once) { out.textContent = `${o.id}.Dispose() again: ignored (already disposed)`; return; } if (o.disposed) { const v = objs.find(x => x !== o && x.name === o.name && !x.disposed && !x.forgot); if (v) { v.broken = true; out.textContent = `${o.id}.Dispose() again: glDeleteBuffers(${o.name}) removed ${v.id}'s buffer!`; draw(); return; } out.textContent = `${o.id}.Dispose() again: deleted nothing (the name was free) — harmless, this time`; return; } o.disposed = true; used.delete(o.name); out.textContent = `${o.id}.Dispose(): glDeleteBuffers(${o.name})`; draw(); } }, 'Dispose'),
      h('button', { class: 'btn', type: 'button', disabled: o.forgot || o.disposed, onclick: () => { o.forgot = true; leaked++; out.textContent = `${o.id} was garbage collected without Dispose: the finalizer only reports; buffer #${o.name} stays on the GPU`; draw(); } }, 'forget'))));
    stats.textContent = `ledger.Live = ${used.size}   ledger.Leaked = ${leaked}`;
  }; const stats = h('pre', { class: 'log', style: 'direction:ltr;text-align:left' });
  const chk = h('input', { type: 'checkbox', onchange: e => { once = e.target.checked; } });
  box.append(h('div', { class: 'row' }, h('button', { class: 'btn pri', type: 'button', onclick: () => { const id = String.fromCharCode(65 + objs.length % 26); objs.push({ id, name: gen() }); draw(); } }, 'new IndexedMesh()'), h('button', { class: 'btn', type: 'button', onclick: () => { objs = []; used = new Set(); leaked = 0; out.textContent = ''; draw(); } }, 'reset'), h('label', null, chk, ' Dispose فقط یک‌بار اثر دارد (GpuResource)')), view, stats, out);
  draw(); return box;
};
W.guess50a = () => guessWidget('خروجی را حدس بزن', 'MakeAndForget(ledger);   // new Fake(ledger); never Disposed\nGC.Collect(); GC.WaitForPendingFinalizers();\nConsole.WriteLine($"{ledger.Leaked} {ledger.Live}");', 'چه چاپ می‌شود؟', ['<code>1 1</code>: گزارش شد، ولی شیء GPU هنوز زنده است', '<code>1 0</code>: finalizer شیء را پاک کرد', '<code>0 0</code>: GC همه‌چیز را پاک می‌کند'], 0, 'Finalizer روی نخ دیگری اجرا می‌شود که زمینه‌ی GL ندارد؛ پس فقط می‌تواند «گزارش» بدهد (<code>Leaked</code>). <code>Live</code> پایین نمی‌آید چون هیچ‌کس <code>glDelete…</code> را صدا نزد. همین را تست می‌کند.');
W.slot50 = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: اول بساز، بعد آزاد کن'), hint('«Rebuild tree» را بزن. گزینه‌ی «ساخت جدید شکست می‌خورد» یعنی مثلاً <code>Build</code> استثنا می‌دهد. ترتیب را عوض کن و ببین روی صفحه چه می‌ماند.'));
  let order = 'new-first', fail = false, cur = 'tree #1', n = 1; const screen = h('div', { style: 'border:2px solid #888;border-radius:8px;padding:12px;text-align:center;font-size:1.1rem;margin:6px 0' }), log = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const paint = (t = '') => { screen.textContent = cur ? '🌳 ' + cur + ' is drawn' : '⬛ nothing to draw'; log.textContent = t; };
  const go = () => { const lines = []; const make = () => { if (fail) throw new Error('boom'); n++; lines.push(`created tree #${n}`); return `tree #${n}`; };
    try { if (order === 'old-first') { lines.push(`disposed ${cur}`); cur = null; cur = make(); } else { const f = make(); lines.push(`disposed ${cur}`); cur = f; } }
    catch (e) { lines.push('create() threw: ' + e.message + (cur ? `  -> ${cur} still alive` : '  -> the old one is already gone')); }
    paint(lines.join('\n')); };
  box.append(selectRow('ترتیب', ['اول بساز، بعد آزاد کن (GpuSlot)', 'اول آزاد کن، بعد بساز'], v => { order = ['new-first', 'old-first'][v]; }), h('label', { class: 'row' }, h('input', { type: 'checkbox', onchange: e => { fail = e.target.checked; } }), ' ساخت جدید شکست می‌خورد'), h('div', { class: 'row' }, h('button', { class: 'btn pri', type: 'button', onclick: go }, 'Rebuild tree')), screen, log); paint(); return box;
};
W.weak50 = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: چه کسی پنجره را زنده نگه می‌دارد؟'), hint('ViewModel تا آخر برنامه زنده است. پنجره به رویداد <code>PropertyChanged</code> آن گوش می‌دهد. چند بار پنجره را باز و بسته کن؛ بعد GC را بزن.'));
  let unsub = false, windows = []; const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const paint = (t = '') => { out.textContent = `windows still in memory: ${windows.length}\n` + windows.map(w => `  window #${w.id} ${w.closed ? '(closed, but the ViewModel event still points at it)' : '(open)'}`).join('\n') + (t ? '\n' + t : ''); };
  let n = 0;
  box.append(h('label', { class: 'row' }, h('input', { type: 'checkbox', onchange: e => { unsub = e.target.checked; } }), ' در Closed بنویس: ', h('code', null, '_vm.PropertyChanged -= OnViewModelChanged')),
    h('div', { class: 'row' }, h('button', { class: 'btn pri', type: 'button', onclick: () => { windows.push({ id: ++n, closed: false, subscribed: true }); const w = windows.at(-1); w.closed = true; if (unsub) w.subscribed = false; paint('window opened and closed'); } }, 'باز و بسته کردن پنجره'),
      h('button', { class: 'btn', type: 'button', onclick: () => { const before = windows.length; windows = windows.filter(w => w.subscribed); paint(`GC: ${before - windows.length} window(s) collected`); } }, 'GC.Collect()')), out); paint(); return box;
};

/* L51: instancing */
W.instancing51 = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: شمردن فراخوانی‌ها در هر فریم'), hint('هر درخت = یک مش شاخه + یک مش برگ. این‌ها <b>شمارش از روی کد</b> هستند (نه میلی‌ثانیه): ' + '<code>DrawSkeleton</code> چهار <code>Set…</code> دارد، <code>DrawLit</code> سیزده تا (بدون ماتریس نرمال: دوازده).'));
  let N = 1000; const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const draw = () => { const per = { draws: 2 * N, sets: 17 * N }, inst = { draws: N ? 2 : 0, sets: N ? 16 : 0 };
    out.textContent = `trees: ${N}\n                  draw calls/frame   Set* calls/frame   draw calls/second @60 fps\none per tree      ${String(per.draws).padEnd(17)}${String(per.sets).padEnd(19)}${per.draws * 60}\ninstanced         ${String(inst.draws).padEnd(17)}${String(inst.sets).padEnd(19)}${inst.draws * 60}`; };
  box.append(sliderRow('تعداد درخت', 0, 5000, 50, N, v => { N = v; draw(); }), out, h('p', { class: 'muted', style: 'margin:6px 0 0', html: 'تعداد فراخوانی همان زمان نیست؛ ولی هر فراخوانی هزینه‌ی راه‌اندازی دارد. برای زمان واقعی بعداً <code>treemaker.draw.calls</code> و <code>treemaker.frame.duration</code> را کنار هم ببین (روی GPU واقعی اجرا نشد ⚠).' })); draw(); return box;
};
W.forest51 = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: چیدمان آفتاب‌گردانی'), hint('همان فرمول <code>Forest.Scatter</code> (نمای از بالا؛ اعداد تصادفی با <code>SeededRandom</code> فرق دارند). درخت شماره‌ی <i>i</i> در فاصله‌ی <code>spacing·√(first+i)</code> و زاویه‌ی <code>i·۱۳۷٫۵°</code> می‌نشیند.'));
  let n = 200, spacing = 3, clear = 9, jit = .3; const c = h('canvas', { width: 320, height: 320, style: 'width:100%;max-width:320px;display:block;margin:6px auto;border:1px solid #888;border-radius:8px' }), out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const rnd = (() => { let s = 12345; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
  const draw = () => {
    let st = 12345; const r = () => { st = (st * 1664525 + 1013904223) >>> 0; return st / 4294967296; };
    const pts = [], first = (clear / spacing) ** 2;
    for (let i = 0; i < n; i++) { const rad = spacing * Math.sqrt(first + i), a = i * 2.3999632; pts.push([Math.cos(a) * rad + (r() * 2 - 1) * jit * spacing, Math.sin(a) * rad + (r() * 2 - 1) * jit * spacing]); }
    let min = Infinity; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) min = Math.min(min, Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]));
    const ctx = c.getContext && c.getContext('2d'); if (ctx) { const R = Math.max(clear, ...pts.map(p => Math.hypot(p[0], p[1]))) * 1.05, k = 160 / R; ctx.clearRect(0, 0, 320, 320); ctx.strokeStyle = '#888'; ctx.beginPath(); ctx.arc(160, 160, clear * k, 0, 7); ctx.stroke(); ctx.fillStyle = cssv('--accent'); pts.forEach(p => { ctx.beginPath(); ctx.arc(160 + p[0] * k, 160 + p[1] * k, 2.5, 0, 7); ctx.fill(); }); }
    out.textContent = `trees: ${n}   closest pair: ${pts.length > 1 ? min.toFixed(2) : '-'} m   (spacing ${spacing} m)`; };
  box.append(sliderRow('تعداد', 10, 600, 10, n, v => { n = v; draw(); }), sliderRow('spacing (m)', 1, 6, .5, spacing, v => { spacing = v; draw(); }), sliderRow('شعاع محوطه‌ی خالی (m)', 0, 15, 1, clear, v => { clear = v; draw(); }), sliderRow('jitter (× spacing)', 0, .5, .05, jit, v => { jit = v; draw(); }), c, out, h('p', { class: 'muted', style: 'margin:6px 0 0', html: 'نکته: درخت <i>i</i> فقط به <i>i</i> بستگی دارد؛ پس با کشیدن اسلایدر «تعداد»، درخت‌های قبلی جابه‌جا نمی‌شوند (تمرین درس).' })); draw(); return box;
};
W.matrix51 = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: سطر یا ستون؟'), hint('<code>Matrix4.CreateTranslation(tx, 0, tz)</code> در حافظه ۱۶ عدد <b>سطر به سطر</b> است. GPU همان ۱۶ عدد را <b>ستون به ستون</b> می‌خواند. نقطه‌ی <code>(0,1,0)</code> (بالای درخت) را با دو ترتیب ضرب کن.'));
  let tx = 5, tz = 2, how = 0; const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const draw = () => {
    const f = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, tx, 0, tz, 1], A = (c, r) => f[c * 4 + r]; // GLSL: column c = floats 4c..4c+3
    const v = [0, 1, 0, 1]; const colMul = [0, 1, 2, 3].map(r => v.reduce((s, x, c) => s + A(c, r) * x, 0)), rowMul = [0, 1, 2, 3].map(c => v.reduce((s, x, r) => s + x * A(c, r), 0));
    const res = how === 0 ? colMul : rowMul;
    out.textContent = `floats in memory: [${f.join(', ')}]\nlast four (12..15) = [${f.slice(12).join(', ')}]  -> GLSL column 3\n\n${how === 0 ? 'aInstance * vec4(p, 1.0)' : 'vec4(p, 1.0) * aInstance'}  =  (${res.slice(0, 3).join(', ')})\n${res[0] === tx && res[2] === tz ? '✅ the tree stands at its place' : '❌ the translation is lost: every tree stays at the origin'}`; };
  box.append(sliderRow('tx', -10, 10, 1, tx, v => { tx = v; draw(); }), sliderRow('tz', -10, 10, 1, tz, v => { tz = v; draw(); }), selectRow('ترتیب ضرب در شیدر', ['aInstance * v (ستون‌بردار)', 'v * aInstance (سطربردار)'], v => { how = v; draw(); }), out); draw(); return box;
};
W.guess51 = () => guessWidget('خروجی را حدس بزن', 'GL.VertexAttribDivisor(3 + column, 0); // we wrote 0 instead of 1\n// ...\nGL.DrawElementsInstanced(PrimitiveType.Triangles, n, DrawElementsType.UnsignedInt, IntPtr.Zero, 500);', 'چه می‌بینی؟', ['هر <b>رأس</b> ماتریس خودش را می‌گیرد (رأس k ← ماتریس k)، و هر ۵۰۰ نمونه یک‌جور می‌افتند: یک درخت پاره‌پاره', 'پانصد درخت درست، فقط کندتر', 'خطای کامپایل شیدر'], 0, 'مستند Khronos: مقسوم‌علیه صفر یعنی ویژگی «به‌ازای هر رأس» جلو می‌رود؛ غیر صفر یعنی «هر divisor نمونه یک‌بار». بدون ۱، شمارنده‌ی نمونه روی ماتریس اثری ندارد.');

/* L52: integration and debugging */
W.doctor52 = () => {
  const table = [
    ['صفحه سیاه است و هیچ خطایی نیست', [['رنگ پاک‌کردن را موقتاً صورتی کن: سیاه از «رسم نشد» می‌آید یا از «سیاه رسم شد»؟', 'GL'], ['<code>MeshValidator.Check(mesh)</code>: ایندکس بیرون از دامنه، NaN', 'تست'], ['<code>GlCheck.Errors</code> در Debug: خطایی ثبت شد؟', 'Debug'], ['ترتیب ماتریس‌ها <code>Model * View * Projection</code> (درس ۲) و نزدیک/دور', 'کد'], ['RenderDoc: آیا اصلاً draw call هست؟ ورودی رأس چیست؟ ⚠', 'RenderDoc']]],
    ['شکل هست ولی تخت یا تیره است', [['حالت «Normals» (درس ۲۷): رنگ‌ها منطقی‌اند؟', 'برنامه'], ['<code>MeshValidator</code>: «normals are not unit length»', 'تست'], ['خروجی Debug: «uniform … was not found»', 'Debug']]],
    ['اسلایدر را می‌کشم و هیچ اتفاقی نمی‌افتد', [['Debug: نام uniform را اشتباه نوشته‌ای؟ (مقدار <code>-1</code> بی‌صدا نادیده گرفته می‌شود)', 'Debug'], ['<code>PropertyChanged</code> با نام درست و پرچم <code>Dirty</code> (درس ۱۱)', 'کد'], ['آیا مش تازه ساخته شد؟ (<code>GpuSlot.Replace</code>)', 'کد']]],
    ['همه‌ی درخت‌های جنگل یک‌جا روی هم افتاده‌اند', [['<code>VertexAttribDivisor</code> برابر ۱ است؟', 'کد'], ['ضرب <code>aInstance * v</code>، نه <code>v * aInstance</code> (ماتریس ترانهاده شده)', 'کد'], ['<code>Pack</code>: تعداد اعداد = ۱۶ × تعداد درخت (تست)', 'تست']]],
    ['با هر بار کشیدن اسلایدر حافظه بالاتر می‌رود', [['<code>dotnet-counters monitor --counters TreeMaker</code>: <code>treemaker.gpu.live</code> بالا می‌رود؟', 'ابزار'], ['کدام مش با <code>GpuSlot</code> نیست و دستی <code>Dispose</code> می‌شود؟', 'کد'], ['<code>-=</code> برای هر رویدادی که <code>+=</code> شده؟', 'کد']]]
  ];
  const box = h('div', { class: 'widget' }, h('h4', null, '🩺 دمو: نشانه ← فهرست بررسی'), hint('نشانه را انتخاب کن. بررسی‌ها را از <b>ارزان‌ترین</b> به گران‌ترین مرتب کرده‌ام؛ هر کدام را که انجام دادی تیک بزن.'));
  const list = h('div'); let cur = 0;
  const draw = () => list.replaceChildren(h('ol', { style: 'margin:6px 0;padding-inline-start:22px' }, table[cur][1].map(([t, tag]) => h('li', { style: 'margin:4px 0' }, h('label', null, h('input', { type: 'checkbox' }), ' ', h('span', { html: t }), ' ', h('span', { class: 'muted', style: 'font-size:.8rem' }, `[${tag}]`))))));
  box.append(selectRow('نشانه', table.map(t => t[0]), v => { cur = v; draw(); }), list); draw(); return box;
};
W.validator52 = () => {
  const good = [0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1];
  const cases = [['سالم', good.slice(), [0, 1, 2], 'drawn'], ['ایندکس ۳ (فقط ۳ رأس داریم)', good.slice(), [0, 1, 3], 'undefined: nothing, garbage or a crash, depending on the driver ⚠'], ['۴ ایندکس', good.slice(), [0, 1, 2, 0], 'the last index is ignored (an incomplete triangle is not drawn)'],
    ['NaN در موقعیت', good.map((v, i) => i === 0 ? NaN : v), [0, 1, 2], 'a vertex at NaN: the triangle usually vanishes ⚠'], ['نرمال به طول ۲', good.map((v, i) => i === 5 ? 2 : v), [0, 1, 2], 'drawn, but lit too bright or too dark: no error at all'], ['۱۹ عدد در آرایه', good.slice(0, 19), [0, 1, 2], 'the last vertex is incomplete: undefined']];
  let cur = 1; const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left', 'aria-live': 'polite' });
  const check = (v, ix) => { const p = [], vc = Math.floor(v.length / 8); if (v.length % 8) p.push(`${v.length} vertex floats: not a multiple of 8.`); if (ix.length % 3) p.push(`${ix.length} indices: triangles need a multiple of 3.`);
    const past = ix.filter(i => i >= vc).length; if (past) p.push(`${past} indices point past the last vertex (${vc} vertices).`); const bad = v.filter(x => !Number.isFinite(x)).length; if (bad) p.push(`${bad} vertex values are NaN or infinite.`);
    let sk = 0; for (let i = 0; i < vc; i++) { const n = v.slice(i * 8 + 3, i * 8 + 6), s = n[0] + n[1] + n[2]; if (!Number.isNaN(s) && Math.abs(Math.hypot(...n) - 1) > .01) sk++; } if (sk) p.push(`${sk} normals are not unit length.`); return p; };
  const draw = () => { const [, v, ix, gl] = cases[cur], p = check(v, ix); out.textContent = `vertices: ${Math.floor(v.length / 8)}   indices: [${ix.join(', ')}]\n\nMeshValidator.Check:\n${p.length ? p.map(s => '  ✗ ' + s).join('\n') : '  ✓ no problems'}\n\nwhat OpenGL does: ${gl}\n(GL.GetError: ${cur === 4 ? 'NO_ERROR' : cur === 0 ? 'NO_ERROR' : 'usually NO_ERROR too ⚠'})`; };
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: آزمایشگاه MeshValidator'), hint('یک مش یک‌مثلثی را خراب کن و ببین اعتبارسنج چه می‌گوید، و OpenGL (که ساکت می‌ماند) چه می‌کند.'));
  box.append(selectRow('خرابی', cases.map(c => c[0]), v => { cur = v; draw(); }, cur), out); draw(); return box;
};
W.guess52a = () => guessWidget('خروجی را حدس بزن', 'shader.SetFloat("uHieght", 2f); // typo: the shader declares uHeight\nvar error = GL.GetError();', 'چه می‌شود؟', ['<code>NoError</code>؛ مقدار بی‌صدا نادیده گرفته می‌شود (مکان <code>-1</code>)', '<code>InvalidValue</code>', 'استثنای C# با نام uniform'], 0, 'مستند Khronos (<code>glUniform</code>): «If location is equal to -1, the data passed in will be silently ignored». پس <code>GetError</code> هم کمک نمی‌کند؛ برای همین <code>ShaderProgram.Location</code> در Debug هشدار می‌نویسد.');
W.guess52b = () => guessWidget('خروجی را حدس بزن', '[Conditional("DEBUG")]\npublic static void Errors(string where) { ... }\n\nGlCheck.Errors(ExpensiveDescription()); // in a Release build', 'در ساخت Release چه می‌شود؟', ['فراخوانی، با ارزیابی آرگومان‌هایش، حذف می‌شود (خود متد در IL می‌ماند)', 'فراخوانی می‌شود ولی متد بی‌کار برمی‌گردد', 'خطای کامپایل'], 0, 'مشخصات C#: اگر نماد تعریف نشده باشد، «فراخوانی (شامل ارزیابی گیرنده و پارامترها) حذف می‌شود». مهم: نماد <code>DEBUG</code> در پروژه‌ی <b>فراخواننده</b> (<code>MainWindow</code>) سنجیده می‌شود، نه جایی که متد تعریف شده.');

/* L36: a tiny model of GraphFile.Read (version 1) */
const NT36 = { Number: { i: [], o: 'N' }, Add: { i: 'NN', o: 'N' }, Multiply: { i: 'NN', o: 'N' }, Output: { i: 'NN', o: '' }, Vector: { i: 'NNN', o: 'V' }, Length: { i: 'V', o: 'N' } };
function readSim36(text) {
  let d; try { d = JSON.parse(text); } catch (e) { return 'JsonException -> LoadResult.Fail("Not a graph file: ' + e.message.slice(0, 60) + '")'; }
  if (!d || typeof d !== 'object' || Array.isArray(d) || typeof d.version !== 'number') return 'Fail: "Not a graph file" (no version / not an object)';
  if (d.version !== 1) return `Fail: "Unknown file version ${d.version}."`;
  if (!Array.isArray(d.nodes) || !Array.isArray(d.edges)) return 'JsonException (RespectRequiredConstructorParameters/RespectNullableAnnotations): "nodes" and "edges" are required -> Fail';
  const ids = new Set(), type = {};
  for (const n of d.nodes) {
    if (!NT36[n.type]) return `Fail: "Unknown node type '${n.type}'."`;
    if (!(n.id >= 1) || ids.has(n.id)) return `Fail: "Node id ${n.id} is invalid or repeated." (Restore returned false)`;
    ids.add(n.id); type[n.id] = n.type;
  }
  const taken = new Set(), E = [], reach = (a, b) => a === b || E.some(e => e[0] === a && reach(e[1], b));
  for (const e of d.edges) {
    const a = NT36[type[e.from]], b = NT36[type[e.to]], tag = `Wire ${e.from} -> ${e.to}: `;
    if (!a || !b || e.fromPort >= a.o.length || e.toPort >= b.i.length || e.fromPort < 0 || e.toPort < 0) return tag + 'UnknownPort (no such node or port)';
    if (e.from === e.to) return tag + 'SameNode';
    if (a.o[e.fromPort] !== b.i[e.toPort]) return tag + 'TypeMismatch';
    if (taken.has(e.to + ':' + e.toPort)) return tag + 'InputTaken';
    if (reach(e.to, e.from)) return tag + 'WouldCreateCycle';
    taken.add(e.to + ':' + e.toPort); E.push([e.from, e.to]);
  }
  return `✅ LoadResult(Graph: ${d.nodes.length} nodes, ${E.length} wires, Error: null)`;
}
W.jsonSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: خواندنِ یک فایل خراب'), hint('یک نمونه‌ی خراب را انتخاب کن (یا متن را خودت عوض کن) و «بخوان» را بزن. هر خطا در یک لایه‌ی مشخص گرفته می‌شود، و هیچ‌کدام استثنای بیرون‌افتاده نیست.'));
  const N = (id, t) => `{"id":${id},"type":"${t}","value":0,"x":0,"y":0}`, W_ = (a, b, c = 0, d = 0) => `{"from":${a},"fromPort":${c},"to":${b},"toPort":${d}}`;
  const mk = (nodes, edges, v = 1) => `{"version":${v},"nodes":[${nodes.join(',')}],"edges":[${edges.join(',')}]}`;
  const P = [['سالم', mk([N(1, 'Number'), N(2, 'Add')], [W_(1, 2)])], ['نسخه‌ی ۷', mk([], [], 7)], ['JSON شکسته', '{"version":1,"nodes":['], ['بدون nodes', '{"version":1}'], ['نوع ناشناخته', mk([N(1, 'Banana')], [])],
    ['شناسه‌ی تکراری', mk([N(1, 'Add'), N(1, 'Add')], [])], ['چرخه', mk([N(1, 'Add'), N(2, 'Add')], [W_(1, 2), W_(2, 1)])], ['عدد به بردار', mk([N(1, 'Number'), N(2, 'Length')], [W_(1, 2)])], ['پورت ۹', mk([N(1, 'Number'), N(2, 'Add')], [W_(1, 2, 0, 9)])]];
  const ta = h('textarea', { rows: 6, style: 'width:100%;direction:ltr;text-align:left;font-family:var(--mono,monospace);font-size:.8rem', 'aria-label': 'JSON' });
  ta.value = P[0][1];
  const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left;white-space:pre-wrap', 'aria-live': 'polite' }, '');
  box.append(selectRow('نمونه', P.map(p => p[0]), i => { ta.value = P[i][1]; out.textContent = ''; }), ta, h('button', { class: 'btn pri', type: 'button', onclick: () => { out.textContent = readSim36(ta.value); } }, 'بخوان'), out);
  return box;
};
W.guess36a = () => guessWidget('بدون گزینه‌های سخت‌گیر', 'var o = new JsonSerializerOptions(JsonSerializerDefaults.Web);  // no Respect... flags\nvar doc = JsonSerializer.Deserialize<GraphDocument>("{\\"version\\":1}", o);\nConsole.WriteLine(doc.Nodes.Count);', 'چه می‌شود؟', ['<code>NullReferenceException</code> در خط آخر؛ deserializer بی‌صدا <code>Nodes = null</code> گذاشت', '<code>JsonException</code>: پارامتر سازنده‌ی اجباری نیست', 'چاپ می‌شود ۰'], 0, 'پیش از .NET 9 پارامترهای سازنده همه اختیاری بودند و <code>RespectRequiredConstructorParameters</code> آن را اجباری می‌کند؛ <code>RespectNullableAnnotations</code> هم <code>null</code> را برای نوع غیرتهی ردّ می‌کند. بدون آن‌ها خطا دیر و در جای دیگری می‌رسد.');
W.order36 = () => orderWidget('مرتب کن: خواندن یک فایل', 'پنج مرحله‌ی <code>Read</code> و <code>Build</code>. به ترتیب بچین.', [
  { id: 'edges', t: 'foreach (var e in doc.Edges) graph.Connect(...);' }, { id: 'ver', t: 'if (doc.Version != CurrentVersion) return LoadResult.Fail(...);' }, { id: 'parse', t: 'doc = JsonSerializer.Deserialize<GraphDocument>(json, Options);' },
  { id: 'nodes', t: 'foreach (var n in doc.Nodes) graph.Restore(...);' }, { id: 'graph', t: 'var graph = new NodeGraph();' }],
  [['parse', 'ver', 'نسخه را از سند خوانده‌شده می‌خوانی.'], ['ver', 'nodes', 'نسخه‌ی ناشناخته را پیش از ساختن چیزی رد کن.'], ['graph', 'nodes', 'گراف باید پیش از <code>Restore</code> ساخته شود.'], ['nodes', 'edges', 'سیم به نودهایش نیاز دارد؛ اول نودها.']]);
/* L37 */
W.verSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: پورت با شماره یا با نام؟'), hint('فایلی دارم که روزی نوشته شد که <code>Output</code> پورت‌هایش <code>[Depth, Spread]</code> بود و سیم Add را به «پورت اول» می‌برد. فردا ترتیب را عوض می‌کنیم. این سیم کجا می‌رود؟'));
  let fmt = 0, swapped = true, src = 0;
  const out = h('div', { class: 'fb', 'aria-live': 'polite' });
  const run = () => {
    const now = swapped ? ['Spread', 'Depth'] : ['Depth', 'Spread'];
    let landed, how;
    if (fmt === 1) { landed = 'Depth'; how = 'نسخه‌ی ۲ نام را نوشته: <code>"toPort":"Depth"</code> ← با نام پیدا می‌شود'; }
    else if (src === 0) { landed = 'Depth'; how = 'نسخه‌ی ۱ با <b>جدول منجمد</b>: «پورت ۰ = Depth» ← با نام امروز پیدا می‌شود'; }
    else { landed = now[0]; how = 'نسخه‌ی ۱ با <b>NodeTypes امروز</b>: <code>Inputs[0]</code>'; }
    out.innerHTML = `ترتیب امروز Output: <code>[${now.join(', ')}]</code><br>${how}<br>سیم به <b><code>${landed}</code></b> می‌رود. ` + (landed === 'Depth' ? '✅ درست (همان که کاربر کشیده بود).' : '❌ <b>بی‌صدا</b> به پورت دیگری رفت؛ هیچ خطایی نیامد.');
  };
  const cb = h('input', { type: 'checkbox', checked: true, onchange: () => { swapped = cb.checked; run(); } });
  box.append(selectRow('قالب فایل', ['نسخه‌ی ۱: پورت با شماره', 'نسخه‌ی ۲: پورت با نام'], v => { fmt = v; run(); }), selectRow('خواننده‌ی نسخه‌ی ۱ شماره را از…', ['جدول منجمد داخل V1', 'NodeTypes امروز'], v => { src = v; run(); }), h('label', { class: 'row' }, cb, h('span', null, 'ترتیب پورت‌های Output عوض شد (<code>Spread</code> پیش از <code>Depth</code>)')), out);
  run(); return box;
};
W.guess37a = () => guessWidget('کجا می‌رود؟', '// version 1 file, written when Output = [Depth, Spread]\n{"from":3,"fromPort":0,"to":4,"toPort":0}\n// today NodeTypes.Output = [Spread, Depth];  GraphDocumentV1 uses its frozen table', 'بعد از <code>Read</code>، سیم به کدام پورتِ <code>Output</code> وصل می‌شود؟', ['<code>Depth</code> (جدول منجمد می‌گوید «پورت ۰ = Depth» و <code>Build</code> آن را با نام می‌یابد)', '<code>Spread</code> (پورت ۰ امروز)', 'خطای <code>UnknownPort</code>'], 0, 'مهاجرت شماره را با <i>گذشته</i> ترجمه می‌کند، نه با امروز. بعد از آن، نام همیشه با نام‌های امروز جور می‌شود.');
W.guess37b = () => guessWidget('خروجی را حدس بزن', '// file: {"version":3, ...}; this program: CurrentVersion = 2\nvar result = GraphFile.Read(json);', 'چه می‌شود؟', ['<code>result.Graph</code> برابر <code>null</code> و پیام «newer than this program»', 'به‌عنوان نسخه‌ی ۲ خوانده می‌شود', '<code>JsonException</code> از <code>Read</code> بیرون می‌افتد'], 0, 'نسخه‌ی ناشناخته‌ی <b>بالاتر</b> یعنی فایل از برنامه‌ی تازه‌تری آمده؛ حدس‌زدن می‌تواند داده را خراب کند. <code>Read</code> هیچ‌وقت استثنا نمی‌دهد.');
/* L38 */
W.asyncSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: ذخیره‌ی همگام یا ناهمگام؟'), hint('شمارنده نشان می‌دهد نخ UI زنده است. «همگام» نخ UI را ۱٫۵ ثانیه می‌بندد (دکمه‌ها هم جواب نمی‌دهند)؛ «ناهمگام» نه، و می‌شود لغو کرد.'));
  let n = 0, frozen = false, job = null;
  const tick = h('output', { class: 'mono' }, '0'), msg = h('div', { class: 'fb', 'aria-live': 'polite' }, 'یکی را بزن.'), bar = h('progress', { max: 100, value: 0, style: 'width:100%' });
  const timer = setInterval(() => { if (!box.isConnected) { clearInterval(timer); clearInterval(job); return; } if (!frozen) tick.textContent = String(++n); }, 100);
  const btns = [];
  const mk = (t, f, cls = 'btn') => { const b = h('button', { class: cls, type: 'button', onclick: f }, t); btns.push(b); return b; };
  const sync = mk('Save (همگام)', () => { frozen = true; btns.forEach(b => { b.disabled = true; }); msg.textContent = '❄ نخ UI مشغول است: شمارنده ایستاده و Cancel را نمی‌شود زد…'; setTimeout(() => { frozen = false; btns.forEach(b => { b.disabled = false; }); cancel.disabled = true; msg.textContent = 'ذخیره شد؛ ولی پنجره ۱٫۵ ثانیه یخ زده بود.'; }, 1500); });
  const run = mk('SaveAsync (ناهمگام)', () => { run.disabled = sync.disabled = true; cancel.disabled = false; bar.value = 0; msg.textContent = 'Saving… (شمارنده می‌چرخد)'; job = setInterval(() => { bar.value += 5; if (bar.value >= 100) { clearInterval(job); run.disabled = sync.disabled = false; cancel.disabled = true; msg.textContent = 'Saved.'; } }, 100); }, 'btn pri');
  const cancel = mk('Cancel', () => { clearInterval(job); bar.value = 0; run.disabled = sync.disabled = false; cancel.disabled = true; msg.textContent = 'Save cancelled. The old file is untouched.'; });
  cancel.disabled = true;
  box.append(h('div', { class: 'row' }, h('span', null, 'نخ UI زنده است: '), tick), h('div', { class: 'row' }, ...btns), bar, msg);
  return box;
};
W.crashSim = () => {
  const box = h('div', { class: 'widget' }, h('h4', null, '🔬 دمو: وسط نوشتن قطع شود'), hint('یک روش ذخیره و یک لحظه‌ی خرابی انتخاب کن. فایل قدیمی <code>old</code> است و متن تازه <code>new</code>.'));
  const S = [['مستقیم روی graph.json', ['truncate graph.json', 'write first half', 'write second half']], ['فایل کناری + Move', ['create graph.json.tmp', 'write first half to .tmp', 'write second half to .tmp', 'File.Move(.tmp -> graph.json)']]];
  let m = 0, c = 1, kind = 0;
  const out = h('pre', { class: 'log', style: 'direction:ltr;text-align:left;white-space:pre-wrap', 'aria-live': 'polite' });
  const host = h('div'), render = () => {
    const steps = S[m][1]; c = Math.min(c, steps.length);
    let json, tmp = false;
    if (m === 0) json = ['old', '(empty)', 'half-written', 'new'][c]; else { json = c === 4 ? 'new' : 'old'; tmp = c >= 1 && c < 4; if (tmp && kind === 0) tmp = false; } // an exception runs finally{ Delete }; a power cut runs nothing
    const crashed = c < steps.length;
    out.textContent = steps.map((s, i) => `${i < c ? '✔' : (i === c && crashed ? '💥' : ' ')} ${i + 1}. ${s}`).join('\n') + `\n\ngraph.json     = ${json}\ngraph.json.tmp = ${tmp ? 'left behind' : '(none)'}\n\n` + (json === 'old' || json === 'new' ? '✅ the file is whole' : '❌ the old data is GONE and the new data is incomplete');
  };
  const sel = () => { host.replaceChildren(selectRow('خرابی بعد از چند گام؟', S[m][1].map((_, i) => `${i} گام (پیش از «${S[m][1][i]}»)`).concat('همه‌ی گام‌ها (بدون خرابی)'), v => { c = v; render(); }, Math.min(c, S[m][1].length))); };
  box.append(selectRow('روش', S.map(s => s[0]), v => { m = v; c = Math.min(c, S[m][1].length); sel(); render(); }), selectRow('نوع خرابی', ['استثنا (finally اجرا می‌شود)', 'قطع برق (هیچ کدی اجرا نمی‌شود)'], v => { kind = v; render(); }), host, out);
  sel(); render(); return box;
};
W.guess38a = () => guessWidget('روی کدام نخ؟', '// GraphViewModel: no ConfigureAwait(false) here\nawait _storage.SaveAsync(ToJson(), ct);\nStatus = "Saved.";   // which thread runs this line?\n// inside GraphStorage.SaveAsync every await uses .ConfigureAwait(false)', 'این خط روی چه نخی اجرا می‌شود؟', ['نخ UI؛ <code>ConfigureAwait(false)</code> فقط ادامه‌ی همان <code>await</code> (داخل <code>SaveAsync</code>) را آزاد می‌کند', 'یک نخ thread-pool؛ چون <code>ConfigureAwait(false)</code> به بالا سرایت می‌کند', 'بسته به سرعت دیسک'], 0, 'تنظیم فقط روی همان <code>await</code> اثر دارد. <code>await</code> در ViewModel هنوز context (نخ UI در WPF) را می‌گیرد، پس <code>Status</code> بی‌خطر عوض می‌شود. (در تست xUnit context نیست؛ برای همین آن‌جا مشکلی دیده نمی‌شود.)');

/* quiz */
function quizView(L) {
  const sec = h('section', { class: 'sec', id: `L${L.id}-quiz` }, h('h2', null, '✅ کوییز ۳ سؤالی'));
  const st = S.quiz[L.id] = S.quiz[L.id] || {};
  L.quiz.forEach((q, qi) => {
    const fb = h('div', { class: 'fb', 'aria-live': 'polite' });
    const btns = q.o.map((t, i) => h('button', { class: 'opt', type: 'button', html: t, onclick: () => {
      st[qi] = i; save(); paint(); if (L.quiz.every((_, k) => st[k] != null)) setDone(`L${L.id}.quiz`, true);
    } }));
    function paint() { btns.forEach((b, i) => { b.classList.remove('right', 'wrong'); if (st[qi] != null) { if (i === q.a) b.classList.add('right'); else if (i === st[qi]) b.classList.add('wrong'); } }); fb.innerHTML = st[qi] == null ? '' : (st[qi] === q.a ? '✅ ' : '🙂 مهم نیست! ') + q.e; }
    paint(); sec.append(h('div', { class: 'block' }, h('h3', null, `سؤال ${qi + 1}`), h('div', { html: q.q }), ...btns, fb));
  });
  sec.append(h('button', { class: 'btn', type: 'button', onclick: () => { S.quiz[L.id] = {}; save(); setDone(`L${L.id}.quiz`, false); pendingSec = secEls.indexOf(sec); route(); } }, 'از نو'));
  return sec;
}

/* ---------- lesson view ---------- */
let pendingSec = null, secEls = [], curSec = 0, observer = null;
function lessonView(L) {
  const root = h('div');
  secEls = [];
  const addSec = el => { el.classList.add('sec'); secEls.push(el); root.append(el); return el; };
  root.append(h('div', { class: 'hero' },
    h('span', { class: 'tag' }, `درس ${L.id} از ۵۱ — ⏱ ${L.minutes} دقیقه`),
    h('h1', null, L.title),
    h('div', { class: 'lessonbar' }, h('div', { class: 'pbar', 'data-lprog': L.id }, h('i')), h('span', { class: 'ltxt muted' })),
    h('div', { class: 'verify' }, (L.verify || DEFAULT_VERIFY).map(([c, t]) => h('span', { class: 'tag ' + c }, t)))));
  if (L.id < 11) root.append(h('div', { class: 'fb', style: 'margin:8px 0', html: 'ℹ از درس ۱۱ فایل‌های بدون WPF (<code>OrbitCamera</code>، <code>Transform</code>، <code>MeshData</code>، <code>Primitives</code>، <code>SceneViewModel</code>) در <code>app/TreeMaker.Core/</code> هستند. مسیرهای این درس مسیر قدیمی‌اند؛ محتوا همان است.' }));
  addSec(h('section', { id: `L${L.id}-hook` }, h('h2', null, '⚡ ۳۰ ثانیه: امروز چه می‌سازیم؟'), h('p', { html: L.hook }), W[L.hookWidget] ? W[L.hookWidget]() : null));
  addSec(h('section', { id: `L${L.id}-recap` }, h('h2', null, '🔁 مرور دو دقیقه‌ای'), h('p', { html: L.recap })));
  L.steps.forEach((s, i) => {
    const id = `L${L.id}.s${i + 1}`;
    const chk = h('input', { type: 'checkbox', checked: !!S.done[id], onchange: e => setDone(id, e.target.checked) });
    const sec = h('section', { id: id.replace('.', '-') },
      h('div', { class: 'stephead' }, h('span', { class: 'badge' }, `قدم ${i + 1} از ${L.steps.length}`), h('span', { class: 'min' }, `~${s.minutes} دقیقه`)),
      h('h2', null, s.title),
      block('۱) مسئله', s.problem), block('۲) گزینه‌های طراحی', ul(s.options)), block('۳) دلیل انتخاب', s.choice),
      h('div', { class: 'block' }, h('h3', null, '۴) کد'), ...s.code.map(codeBlock)),
      h('div', { class: 'run' }, h('h4', null, '▶ اجرا کن و باید ببینی'), h('div', { html: s.see })),
      h('div', { class: 'errs' }, h('h4', null, '⚠ خطاهای رایج'), h('div', { html: ul(s.errors) })),
      (s.widgets || []).map(k => W[k]()),
      h('label', { class: 'chk' }, chk, h('span', null, 'این قدم را انجام دادم ✓')));
    if (s.safe) sec.append(h('div', { class: 'safestop' }, '☕ ', h('b', null, 'نقطه‌ی توقف امن. '), 'پروژه الان build می‌شود. اگر خسته‌ای همین‌جا بایست؛ پیشرفتت ذخیره است و «از اینجا ادامه بده» تو را برمی‌گرداند.'));
    addSec(sec);
  });
  // exercise
  const ex = L.exercise, exId = `L${L.id}.ex`;
  addSec(h('section', { id: `L${L.id}-ex` }, h('h2', null, '🛠 ' + ex.title), h('p', { html: ex.task }),
    ...ex.hints.map((t, i) => h('details', null, h('summary', null, `راهنما ${i + 1}`), h('div', { html: t }))),
    h('details', null, h('summary', null, 'پاسخ (اول خودت تلاش کن 🙂)'), codeBlock({ file: ex.answerFile, place: 'پاسخ پیشنهادی', src: ex.answer, why: ex.answerNote })),
    h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: !!S.done[exId], onchange: e => setDone(exId, e.target.checked) }), h('span', null, 'تمرین را امتحان کردم ✓'))));
  addSec(quizView(L));
  addSec(h('section', { id: `L${L.id}-sum` }, h('h2', null, '📝 خلاصه و قدم بعدی'), h('ul', { html: L.summary.map(x => `<li>${x}</li>`).join('') }),
    h('div', { class: 'block' }, h('h3', null, 'قدم بعدی'), h('div', { html: L.next })),
    h('div', { class: 'block' }, h('h3', null, 'Commit پیشنهادی'), codeBlock({ file: 'ترمینال', place: 'ریشه‌ی مخزن', src: `git add -A\ngit diff --cached | grep -i "ghp_\\|token"\ngit commit -m "${L.commit}"\ngit tag -a ${L.tag} -m "${L.commit}"`, why: 'خط دوم باید ساکت باشد (درس ۵): اگر چیزی چاپ کرد، قبل از commit ببینش. tag هم توضیح‌دار است.' })),
    h('div', { class: 'block' }, h('h3', null, 'منابع این درس'), h('ul', { class: 'sources' }, L.sources.map(([t, u, st]) => h('li', null, h('span', { class: 'tag ' + st }, st === 'ok' ? '✅ بررسی شد' : '⚠ تأییدنشده'), ' ', h('a', { href: u, target: '_blank', rel: 'noopener' }, t)))))));
  return root;
}

/* ---------- other pages ---------- */
function homeView() {
  const cards = LESSONS.map(L => { const p = progOf(L); return h('a', { class: 'card', href: `#/lesson/${L.id}`, style: 'text-decoration:none;color:inherit;display:block' },
    h('span', { class: 'tag' }, `درس ${L.id} — ⏱ ${L.minutes} دقیقه`), h('h3', { style: 'margin-top:6px' }, L.title), h('p', { class: 'muted', style: 'margin:0 0 8px', html: L.hook }),
    h('div', { class: 'pbar', 'data-lprog': L.id }, h('i')), h('small', { class: 'ltxt muted' })); });
  return h('div', null,
    h('div', { class: 'hero' }, h('h1', null, '🌳 درخت‌ساز'), h('p', { class: 'muted', style: 'font-size:1.1rem' }, 'با ساختن یک نرم‌افزار درخت‌ساز ساده، یاد بگیر نرم‌افزار را «اصولی» بنویسی؛ نه فقط کد بزنی که کار کند. پروژه وسیله است؛ هدف فهمیدن و فکرکردن به طراحی است.')),
    h('div', { class: 'card' }, h('h3', null, 'این دوره برای توست اگر…'), h('ul', { html: '<li>کمی C# و WPF می‌دانی.</li><li>تمرکزت زود می‌پرد (ADHD یا هر دلیل دیگر). پس هر قدم کوچک است و جای توقف امن دارد.</li><li>می‌خواهی بفهمی «چرا این‌طور طراحی کنم»، نه فقط «چه بنویسم».</li>' })),
    h('h2', { style: 'margin-top:24px' }, 'درس‌های موجود'), h('div', { class: 'grid2' }, cards),
    h('div', { class: 'card', style: 'margin-top:18px' }, h('h3', null, '🧭 ابزارهای کمکی (نوار بالا، فهرست درس‌ها در سمت راست)'),
      h('ul', { html: '<li><b>⚙ تنظیمات نمایش:</b> عرض سایت (تمام‌عرض یا وسط‌چین)، جایگاه و عرض ستون متن درس (راست / وسط / چپ)، اندازه‌ی نوشته و تم.</li><li><b>▶ از اینجا ادامه بده:</b> آخرین جایی که بودی را باز می‌کند.</li><li><b>🎯 تمرکز:</b> فقط یک بخش را نشان می‌دهد و دکمه‌ی «بعدی» می‌دهد.</li><li><b>🅿 پارکینگ:</b> فکر مزاحم را بنویس، پارک کن، برگرد.</li><li><b>⬇ دانلود:</b> کل مخزن را zip می‌کند.</li>' })),
    h('div', { class: 'card', style: 'margin-top:18px' }, h('h3', null, '⚠ صادقانه'),
      h('p', { style: 'margin:0', html: 'کد برنامه با <code>dotnet build</code> و تست‌های xUnit روی <b>لینوکس</b> (SDK 11.0.101) واقعاً اجرا شده است. ولی <b>اجرای WPF و OpenGL روی ویندوز</b> هنوز تست نشده. هر خطایی دیدی، متنش را نگه دار؛ وضعیت دقیق در <code>HANDOFF.md</code> و <code>SOURCES.md</code> است.' })));
}
function roadView() {
  return h('div', null, h('div', { class: 'hero' }, h('h1', null, '🗺 نقشه‌ی راه'), h('p', { class: 'muted' }, '۵۲ درس کوچک، هرکدام ۱۵ تا ۲۵ دقیقه. نسخه‌ی کامل با مفهوم‌های جانبی در ROADMAP.md است.')),
    ROAD.map(([t, items]) => h('div', { class: 'card', style: 'margin:10px 0' }, h('h3', null, t), h('ul', { style: 'margin:0' }, items.map(s => { const [txt, link] = s.split('|'); return h('li', null, link ? h('a', { href: `#/lesson/${link}` }, txt) : txt, link ? ' ✅' : ''); })))));
}

/* ---------- router ---------- */
function route() {
  cleanups.forEach(f => f()); cleanups = [];
  if (observer) { observer.disconnect(); observer = null; }
  const parts = (location.hash.replace(/^#\/?/, '') || 'home').split('/');
  const app = $('app'); let view, onLesson = false, L = null;
  if (parts[0] === 'lesson' && LESSONS.find(x => x.id == parts[1])) { L = LESSONS.find(x => x.id == parts[1]); view = lessonView(L); onLesson = true; document.title = `درس ${L.id}: ${L.title} — درخت‌ساز`; }
  else if (parts[0] === 'roadmap') { view = roadView(); document.title = 'نقشه‌ی راه — درخت‌ساز'; }
  else { view = homeView(); document.title = 'درخت‌ساز — دوره‌ی تعاملی'; }
  app.replaceChildren(view);
  document.body.classList.toggle('onlesson', onLesson);
  refreshProgress();
  if (onLesson) setupLesson(L); else window.scrollTo(0, 0);
}
function showSec(i) {
  curSec = Math.max(0, Math.min(secEls.length - 1, i));
  secEls.forEach((e, k) => e.classList.toggle('cur', k === curSec));
  setTimeout(() => window.dispatchEvent(new Event('resize')), 0); // let WebGL demos redraw after being un-hidden
  emit();
}
function setupLesson(L) {
  let start = 0;
  if (pendingSec != null) { start = pendingSec; pendingSec = null; } else window.scrollTo(0, 0);
  showSec(start);
  if (!S.focus && start > 0) setTimeout(() => secEls[start].scrollIntoView({ block: 'start' }), 30);
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(es => { if (S.focus) return; es.forEach(en => { if (en.isIntersecting) { const k = secEls.indexOf(en.target); if (k >= 0) { curSec = k; S.last = { lesson: L.id, sec: k }; save(); } } }); }, { rootMargin: '-35% 0px -55% 0px' });
    secEls.forEach(e => observer.observe(e));
  }
}
function goContinue() {
  const l = S.last && LESSONS.find(x => x.id === S.last.lesson);
  if (!l) { location.hash = '#/lesson/1'; return; }
  pendingSec = S.last.sec;
  if (location.hash === `#/lesson/${l.id}`) route(); else location.hash = `#/lesson/${l.id}`;
}

/* ---------- public API for the React shell (replaces the old topbar/parking wiring) ---------- */
function applyTheme() {
  const t = S.theme || (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  document.documentElement.dataset.theme = t;
  document.documentElement.classList.toggle('dark', t === 'dark');
}
function applyFocus() { document.body.classList.toggle('focus', !!S.focus); }
function currentLessonId() { const m = location.hash.match(/lesson\/(\d+)/); return m ? +m[1] : 1; }
export const Course = {
  S, LESSONS, ROAD, progOf, progAll,
  goContinue,
  setTheme(t) { S.theme = t; save(); applyTheme(); },
  setFocus(v) { S.focus = !!v; save(); applyFocus(); if (v) showSec(curSec); },
  setUi(patch) { S.ui = Object.assign({}, S.ui, patch); save(); },
  focusStep(d) { showSec(curSec + d); S.last = { lesson: currentLessonId(), sec: curSec }; save(); window.scrollTo(0, 0); },
  pos() { return { cur: curSec, total: secEls.length }; },
  addPark(t) { t = (t || '').trim(); if (!t) return; S.parking.unshift(t); save(); },
  removePark(i) { S.parking.splice(i, 1); save(); },
};
let started = false, onHash = null;
export function startCourse() {
  onHash = () => route();
  window.addEventListener('hashchange', onHash);
  applyTheme(); applyFocus(); route(); started = true;
  return () => { window.removeEventListener('hashchange', onHash); cleanups.forEach(f => f()); cleanups = []; if (observer) { observer.disconnect(); observer = null; } };
}
export { applyTheme };
