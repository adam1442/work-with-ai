# HANDOFF.md — تحویل اجرای شانزدهم (درس‌های ۴۹ تا ۵۲: پروفایل، حافظه، Instancing، دیباگ) — پایان ROADMAP

## ⚠ اول این را بخوان
1. **توکن گیت‌هاب دوباره در متن چت آمد** (شانزدهمین بار). همین حالا در GitHub → Settings → Developer settings → Tokens آن را **Revoke** کن و توکن تازه را در چت ننویس.
2. clone بدون توکن انجام شد (مخزن عمومی است)؛ push با `GIT_ASKPASS` و متغیر محیطی موقت. توکن در هیچ فایل، commit و `.git/config` نیست (با grep بررسی شد).
3. درخواست «۵ تا ۱۰ درس» بود ولی ROADMAP فقط **چهار** درس داشت؛ همه نوشته شدند. **ROADMAP تمام شد (۵۲ درس).**

## چه شد
| درس | موضوع | کد تازه | تست (جمع) |
|---|---|---|---|
| ۴۹ | پروفایل | `TreeMakerMetrics` (`Meter`، سه `Histogram`، `Timing`)، ثبت در `ModelLoader`/`TreeBuilder`/فریم | ۳۷۰ |
| ۵۰ | حافظه | `GpuResource`، `GpuLedger`، `GpuSlot<T>`؛ مش‌ها، بافت و شیدر از `GpuResource` ارث می‌برند؛ `treemaker.gpu.live/leaked` | ۳۷۸ |
| ۵۱ | Instancing | `Forest` (مارپیچ آفتاب‌گردان، `Pack`)، `InstanceBuffer`، `UseInstances`/`DrawInstanced`، دو شیدر رأس نمونه‌ای، اسلایدر و جعبه‌ی «Instancing»، `treemaker.draw.calls` | ۳۸۵ |
| ۵۲ | دیباگ | `MeshValidator`، `GlError`، `GlCheck` (Debug)، کش مکان uniform + هشدار `-1`، `IntegrationTests` | ۴۰۸ |
- سایت: ۱۲ ویجت تازه (`tail49`، `bench49`، `gpuLedger50`، `slot50`، `weak50`، `instancing51`، `forest51`، `matrix51`، `doctor52`، `validator52` و پنج `guess*`)، فهرست `ROAD` به‌روز، `index.html` دوباره ساخته شد.
- `app/snapshots/lesson-48/ShaderProgram.cs.txt`: درس ۴۱ خطی از `ShaderProgram` نقل می‌کند که درس ۵۲ عوض کرد (`check-site` سبز است).
- ابزار تازه: `tools/smoke-jsdom.mjs`؛ `tools/smoke-site.mjs` اکنون تا درس ۵۲ می‌رود.

## تصمیم‌ها و دلیل‌ها
- متریک‌ها با `System.Diagnostics.Metrics` (نه EventCounters): `dotnet-counters` هر دو را می‌خواند و `Meter` مدرن است. برچسب‌ها کم‌مقدار (`format=obj|glb|other`، `strategy=<نام>`).
- `GpuResource.Dispose` یک‌بار اثر می‌کند و finalizer فقط می‌شمارد (`Leaked`)؛ **آزادسازی در `Closed` عمداً نیست** (زمینه‌ی GL شاید نباشد).
- `GpuSlot.Replace(create)`: اول بساز، بعد آزاد کن (استثنا ← مقدار قدیم می‌ماند). `RebuildTree` تا `Build` تمام نشود به GPU دست نمی‌زند.
- instancing با VAO دوم برای هر مش (`UseInstances`)؛ `DrawInstanced` جدا از `Draw` تا مش اصلی درخت (غیرنمونه‌ای) عوض نشود. خمش باد بعد از ماتریس نمونه (فضای جهان).
- ماتریس نمونه: همان ۱۶ عدد سطریِ OpenTK؛ در شیدر `aInstance * v` (ترانهاده‌ی خودکار).

## مشکلات و یافته‌های واقعی
- `registry.khronos.org` برای curl پشت Cloudflare است (۴۰۳)؛ مستند از `raw.githubusercontent.com/KhronosGroup/OpenGL-Refpages` خوانده شد.
- **Chromium روی این ماشین اجرا نمی‌شود** (کتابخانه‌های سیستمی مثل `libnspr4` نیست، root هم نیست) ← `smoke-site.mjs` اجرا **نشد**؛ به‌جایش `smoke-jsdom.mjs` (درس‌های ۴۷ تا ۵۲، همه‌ی ویجت‌ها، بدون خطا؛ رسم canvas در jsdom اجرا نمی‌شود).
- `dotnet-counters` 11.0.756701 روی لینوکس واقعاً `Meter` ما را خواند (Histogram با `Percentile=50/95/99`).
- اندازه‌گیری من: تجزیه‌ی OBJ ۳٫۲ مگابایتی (۹۰٬۰۰۰ چهارضلعی) ۲۴۱ تا ۴۶۵ ms در Release و ۳۰۹ تا ۴۹۵ ms در Debug؛ اجرای اول گران‌تر (JIT). **بهینه‌سازی‌ای انجام نشد؛ گلوگاه را نمی‌دانم.**
- جهش‌ها (همه گرفته شدند): نگهبان `Dispose`، ثبت صفر در `Timing`، آزادسازی پیش از ساخت در `GpuSlot`، `>=` ← `>` در اعتبارسنج، `SuppressFinalize`، محوطه‌ی خالی و بازه‌ی مقیاس در `Forest`، و ایندکس `+ 1` در `Leaves` (تست یکپارچه گرفت).
- هشدار `xUnit1051` چهار بار در `ObjMeshTests.cs` (قدیمی، دست‌نخورده) هست؛ تست‌های تازه همه `TestContext.Current.CancellationToken` می‌گیرند. build برنامه ۰ هشدار.
- پاسخ تمرین‌های چهار درس روی کپی موقت اجرا شد (۴۱۲ تست سبز) و برگردانده شد.

## تست‌نشده‌ها (مهم‌ترین اول)
1. **هیچ‌چیز از WPF/OpenGL اجرا نشد** (لینوکس): رسم جنگل، ترتیب ماتریس، `VertexAttribDivisor`، VAO دوم، شیدرهای تازه روی GPU (فقط `glslangValidator`)، `GlCheck`، هشدار `-1`، `treemaker.gpu.live` در برنامه‌ی واقعی، ثبات حافظه با کشیدن اسلایدر.
2. **`tools/smoke-site.mjs` (مرورگر واقعی) اجرا نشد**؛ دو بار پشت سر هم (اجرای ۱۵ و ۱۶). جایش jsdom بود. رسم canvas ویجت `forest51` و ظاهر در مرورگر دیده نشد.
3. `dotnet-counters` روی ویندوز و روی خود TreeMaker، و RenderDoc (⚠ سازگاری `GLWpfControl` با ثبت فریم).
4. رفتار درایور واقعی با Dispose دوباره (بازاستفاده‌ی نام)، `KHR_debug` در GL 3.3، پروفایل پیش‌فرض `GLWpfControlSettings`.
5. دو حالت جنگل (instancing / هر درخت جدا) در جهت خمش باد یکی نیستند؛ زمان واقعی آن‌ها اندازه‌گیری نشد.
6. GitHub Pages (بعد از push)، Firefox/Safari، موبایل واقعی، screen reader.

## چک‌لیست RULES §۱۱
توکن در diff و `.git/config` نیست · کد درس = `/app` (`check-site` سبز، ۵۲ درس) · کدها ≤۱۵ خط · ادعاهای تأییدنشده ⚠ دارند · این فایل به‌روز است.

## درس بعدی
ندارد: ROADMAP تمام شد. اجرای بعدی باید (با موافقت صاحب دوره) فاز تازه‌ای به ROADMAP اضافه کند؛ فهرست ایده‌ها در پایان ROADMAP.md («ایده‌های بعدی»). اگر فقط کیفیت می‌خواهی: اول `smoke-site.mjs` را روی ماشینی با Chromium اجرا کن، و برنامه را روی ویندوز واقعی بساز و اجرا کن.
