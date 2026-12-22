import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright-core'); // require() honours NODE_PATH, ESM import does not
import path from 'node:path'; import { fileURLToPath } from 'node:url';
// Smoke test of the BUILT site (index.html in the repo root) in a real browser.
// Setup (outside the repo):  mkdir /tmp/pw && cd /tmp/pw && npm i playwright-core && npx playwright install chromium
// Run:  NODE_PATH=/tmp/pw/node_modules CHROMIUM_PATH=<optional chrome binary> node tools/smoke-site.mjs
// Checks: every lesson renders, every widget is clicked, sidebar, settings (width/alignment persisted), focus mode, mobile menu.
const url='file://' + path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'index.html');
const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] } : {});
const errs=[]; const mk=async(w,h,scheme='dark')=>{const c=await b.newContext({viewport:{width:w,height:h},colorScheme:scheme}); const p=await c.newPage(); p.on('pageerror',e=>errs.push('PAGEERR '+e.message.slice(0,160))); p.on('console',m=>{if(m.type()==='error'&&!/WebGL|GPU|GL /i.test(m.text())) errs.push('CONSOLE '+m.text().slice(0,160))}); return p;};
let p = await mk(1440,900);
await p.goto(url+'#/home'); await p.addStyleTag({content:'html{scroll-behavior:auto!important}'});
const rows=[];
for (let n=1;n<=52;n++){
  await p.goto(url+'#/lesson/'+n); await p.waitForTimeout(120);
  const r = await p.evaluate(async()=>{
    const secs=document.querySelectorAll('#app .sec').length, widgets=document.querySelectorAll('#app .widget').length, pre=document.querySelectorAll('#app pre').length;
    let clicks=0;
    document.querySelectorAll('#app .widget').forEach(w=>{
      w.querySelectorAll('input[type=range]').forEach(r=>{[r.min,r.max].forEach(v=>{r.value=v;r.dispatchEvent(new Event('input',{bubbles:true}));clicks++;});});
      w.querySelectorAll('select').forEach(s=>{for(let i=0;i<s.options.length;i++){s.selectedIndex=i;s.dispatchEvent(new Event('change',{bubbles:true}));clicks++;}});
      w.querySelectorAll('button').forEach(bt=>{try{bt.click();clicks++}catch(e){}});
    });
    return {secs,widgets,pre,clicks,title:document.title.slice(0,40)};
  });
  rows.push(n+':'+r.secs+'s/'+r.widgets+'w/'+r.pre+'p/'+r.clicks+'c'); if (r.secs < 8 || r.widgets < 2) errs.push('lesson '+n+' looks broken: '+JSON.stringify(r));
}
console.log(rows.join('  '));
// sidebar: search finds lessons from every phase
await p.goto(url+'#/home'); await p.waitForTimeout(300);
await p.getByPlaceholder('جست‌وجوی درس…').first().fill('OBJ'); await p.waitForTimeout(400);
const found = await p.locator('aside a[href^="#/lesson/"]').count(); console.log('sidebar search "OBJ" ->', found, 'lessons'); if (found < 2) errs.push('sidebar search broken');
await p.getByPlaceholder('جست‌وجوی درس…').first().fill('');
// checking a step is saved
await p.goto(url+'#/lesson/43'); await p.waitForTimeout(300);
await p.locator('#app label.chk input').first().check(); await p.waitForTimeout(300);
const done = await p.evaluate(()=>JSON.parse(localStorage.getItem('treemaker.v1')).done['L43.s1']); console.log('step saved:', done); if (!done) errs.push('progress not saved');
// settings: full width + left align
await p.getByRole('button',{name:'تنظیمات'}).click(); await p.waitForTimeout(300);
await p.getByRole('button',{name:'تمام‌عرض'}).click(); await p.getByRole('button',{name:'چپ'}).click(); await p.getByRole('button',{name:'باریک'}).click(); await p.waitForTimeout(300);
await p.keyboard.press('Escape'); await p.waitForTimeout(400);
const geo = await p.evaluate(()=>{const a=document.getElementById('app').getBoundingClientRect(); return {l:Math.round(a.left),r:Math.round(a.right),w:Math.round(a.width),vw:innerWidth, site:getComputedStyle(document.documentElement).getPropertyValue('--site-max')}});
console.log('left-align narrow', JSON.stringify(geo));
await p.reload(); await p.waitForTimeout(400);
console.log('persisted', JSON.stringify(await p.evaluate(()=>JSON.parse(localStorage.getItem('treemaker.v1')).ui)));
// focus mode
await p.getByRole('button',{name:/تمرکز/}).first().click(); await p.waitForTimeout(400);
console.log('focus visible secs', await p.locator('#app .sec:visible').count());
await p.getByRole('button',{name:/بعدی/}).click(); await p.waitForTimeout(200);
console.log('after next, visible', await p.locator('#app .sec:visible').count());
// mobile
const m = await mk(390,800,'light'); await m.goto(url+'#/lesson/3'); await m.waitForTimeout(500);
await m.getByRole('button',{name:'فهرست درس‌ها'}).click(); await m.waitForTimeout(500);
console.log(errs.length? [...new Set(errs)].join('\n'):'NO ERRORS');
await b.close();
process.exit(errs.length ? 1 : 0);
