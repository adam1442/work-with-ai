# درخت‌ساز (work-with-ai)

دوره‌ی آموزشی **فارسی**: با ساختن تدریجی یک نرم‌افزار درخت‌ساز (C#، WPF، OpenGL) توسعه‌ی اصولی نرم‌افزار را یاد بگیر.

## 🌐 دوره را آنلاین ادامه بده
**https://adam1442.github.io/work-with-ai/**

(سایت با GitHub Pages از همین مخزن، شاخه‌ی `main`، ریشه ساخته می‌شود. بعد از هر push چند دقیقه طول می‌کشد تا به‌روز شود. پیشرفت و چک‌لیست‌ها در `localStorage` مرورگر خودت می‌مانند.)

## ⬇ دانلود پروژه
https://github.com/adam1442/work-with-ai/archive/refs/heads/main.zip

## آفلاین
فایل `index.html` (ریشه) را مستقیم در مرورگر باز کن؛ بدون اینترنت کار می‌کند (فونت‌ها، استایل و اسکریپت همه داخل همان یک فایل‌اند).

## ظاهر سایت و تنظیمات
- طراحی با سیستم طراحی **coss ui** (کامپوننت‌های Base UI + Tailwind v4، پالت neutral).
- فهرست درس‌ها **نوار کناری سمت راست** است (فاز‌ها، پیشرفت هر درس، جست‌وجو؛ در موبایل کشوی کناری).
- دکمه‌ی ⚙ بالای صفحه: عرض سایت (تمام‌عرض / وسط‌چین + بیشینه‌ی عرض)، جایگاه ستون متن درس (راست / وسط / چپ)، عرض ستون، اندازه‌ی نوشته، تم، نمایش نوار درس‌ها. ذخیره در `localStorage`.

## ساخت سایت (فقط برای ویرایش)
سورس سایت در `site/` است؛ `index.html` ریشه **خروجی build** است و GitHub Pages همان را نشان می‌دهد.
```
cd site && npm ci && npm run build   # خروجی: site/dist/index.html
cp dist/index.html ../index.html     # همان فایل ریشه
node ../tools/check-site.mjs         # بررسی درس‌ها
```
متن درس‌ها: `site/src/legacy/lessons.js` · موتور درس و تعامل‌ها: `site/src/legacy/engine.js` · پوسته‌ی React: `site/src/components/`.

## ساختار
`index.html` سایت (خروجی build) · `site/` سورس سایت · `app/` کد برنامه (`dotnet build app/TreeMaker/TreeMaker.csproj -p:EnableWindowsTargeting=true`، تست: `dotnet test app/TreeMaker.Tests/TreeMaker.Tests.csproj -p:EnableWindowsTargeting=true`) · `RULES.md`، `ROADMAP.md`، `HANDOFF.md`، `SOURCES.md` · `tools/` ابزار بررسی سایت.
