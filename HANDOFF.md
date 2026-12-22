# HANDOFF.md — تحویل اجرای دوازدهم (درس‌های ۳۴ تا ۳۸: فاز H، Undo/ذخیره/بارگذاری)

## ⚠ اول این را بخوان
1. **توکن گیت‌هاب این‌بار هم در متن چت آمد** (دوازدهمین بار). **همین حالا در GitHub → Settings → Developer settings → Tokens آن را Revoke کن** و توکن تازه را در چت ننویس؛ بگو «از credential helper / متغیر محیطی استفاده کن».
2. **اشتباه من (بار دوازدهم):** اول `git clone` را با توکن داخل URL زدم (RULES §۲ ممنوع می‌کند). بلافاصله `git remote set-url origin https://github.com/adam1442/work-with-ai.git` زدم و `.git/config` را دیدم (بدون توکن). push با `GIT_ASKPASS` و متغیر محیطی موقت انجام شد؛ ولی متن دستور clone و push در لاگ این اجرا مانده، پس توکن باید باطل شود.
3. اجرای بعد clone را **بدون توکن** بزن: `git clone https://github.com/adam1442/work-with-ai.git`، و برای push از `GIT_ASKPASS` استفاده کن.

## چه شد
| مورد | وضعیت |
|---|---|
| وضعیت اولیه | clone شد؛ ۱۷۲ تست سبز؛ کار نیمه‌تمام نبود. SDK `11.0.101` با `dotnet-install.sh --channel 11.0` (بدون `--quality`) در `/tmp/dotnet` |
| درس ۳۴ — Command | `IUndoable`، `UndoableCommand`، `UndoStack` (دو پشته)، `NodeGraph.Check` (پرسش جدا از دستور)، `AddWire/RemoveWire`، `UndoCommand/RedoCommand`، Ctrl+Z/Y و دکمه‌ها. ۳ تعامل (`undoSim`، `order34`، `guess34a`)، ۱۸۲ تست، ۳ جهش |
| درس ۳۵ — ادغام | `TryMerge` (متد پیش‌فرض اینترفیس)، `Seal`، `PropertyEdit<T>` (وضعیت قبل/بعد)، `MoveNode`، `SetValue`، `EndGesture`، اسلایدر روی `Number`. ۳ تعامل (`mergeSim`، `clampSim`، `guess35a`)، ۱۹۱ تست، ۴ جهش |
| درس ۳۶ — JSON | DTOها، گزینه‌های سخت‌گیر (`RespectNullableAnnotations`، `RespectRequiredConstructorParameters`)، `GraphFile.Write/Read`، `NodeGraph.Restore`، `TryLoad` همه-یا-هیچ، `UndoStack.Clear`. ۳ تعامل (`jsonSim`، `guess36a`، `order36`)، ۲۰۸ تست، ۴ جهش |
| درس ۳۷ — نسخه | نسخه‌ی ۲ (پورت با نام)، `GraphDocumentV1` منجمد با جدول خودش، `Readers` به‌ازای نسخه، فایل طلایی، تست قرارداد. ۳ تعامل (`verSim`، `guess37a`، `guess37b`)، ۲۱۹ تست، ۳ جهش |
| درس ۳۸ — async | `GraphStorage` (فایل کناری + `Move`، رمزگذار سخت‌گیر، `ConfigureAwait(false)`)، `SaveCommand/OpenCommand/CancelCommand`، گرفتن فقط خطاهای انتظاری، DI و دکمه‌ها. ۳ تعامل (`asyncSim`، `crashSim`، `guess38a`)، ۲۲۸ تست، ۲ جهش |
| تمرین‌ها | هر پنج پاسخ (۳۴ تا ۳۸) با اسکریپت از `index.html` درآمد، در یک فایل موقت اجرا شد (۲۳۳ تست سبز) و فایل حذف شد |
| سایت | منو تا درس ۳۸، `ROAD` (بخش H با لینک)، «۲۲۸ تست»؛ `node tools/check-site.mjs` سبز؛ jsdom (`smoke-site.cjs` و `FAKE2D=1`) بدون خطای JS؛ منطق `readSim36` جدا آزموده شد |
| snapshotها | `app/snapshots/lesson-33` (فایل‌هایی که ۳۴ تا ۳۸ عوض کردند: NodeGraph، CompositionRoot، GraphView، GraphViewModels)، `lesson-34`، `lesson-35`، `lesson-36`، `lesson-37` با README |
| تعداد درس | **۵** (کیفیت را به تعداد ترجیح دادم؛ هر درس کد واقعی، تست، جهش و تمرین اجراشده دارد) |

## تصمیم‌ها و دلیل‌ها
- **Command با دو lambda برای کارهای ساده، کلاس عمومی `PropertyEdit<T>` برای کارهای قابل‌ادغام.** مدل و نما هر دو در یک جا (`AddWire`/`ApplyValue`) عوض می‌شوند تا ناهماهنگ نشوند.
- **اول `Check`، بعد `Execute`:** سیم ردشده تاریخچه نمی‌سازد. هزینه: `Sort` دو بار (اندازه‌گیری نشد).
- **ادغام با مرز ژست (`Seal`)، نه ساعت.** بعد از Undo/Redo/Clear هم «بسته» می‌شود.
- **وضعیت قبل/بعد، نه تفاضل:** با دیوار (`Math.Max(0, …)`) تفاضل Undo را غلط می‌کرد (تست `ADrag_IsOneUndoStep…`).
- **اسلایدر در سلول چپِ خالیِ نود `Number`** تا ارتفاع نود و لنگر پورت‌ها (که با ریاضی حساب می‌شوند) عوض نشود.
- **فایل = DTO، مدل بدون مختصات.** `PortValue` ذخیره نمی‌شود (قابل محاسبه است؛ و `Vector3` در JSON می‌افتد).
- **`Read` از `Connect` می‌گذرد:** فایل دست‌کاری‌شده نمی‌تواند چرخه یا دو سیم به یک ورودی بسازد. خطا = `LoadResult`، نه استثنا.
- **نسخه‌ی قدیمی منجمد است** (نوع و جدول خودش)؛ هرگز از `NodeTypes` امروز نمی‌خواند.
- **ذخیره‌ی امن:** فایل کناری + `File.Move(overwrite: true)` + `finally { Delete }`.
- **کتابخانه `ConfigureAwait(false)`، ViewModel بدون آن.**

## مشکلات و یافته‌های واقعی
- اول `RespectRequiredMembers` نوشتم (از حافظه)؛ کامپایلر رد کرد (CS0117). نام درست: `RespectRequiredConstructorParameters` (از .NET Blog تأیید شد).
- `"version":"two"`: `TryGetInt32` روی رشته `InvalidOperationException` می‌دهد؛ تست پیدایش کرد و `ValueKind == Number` اضافه شد.
- تست تصادفی Undo اول `IndexOutOfRange` داد (نود `Number` ورودی ندارد)؛ دوباره نوشته شد.
- **جهش «catch لغو» زنده ماند:** لغوِ وسط کار از دکمه تست قطعی ندارد.
- درس ۳۰ تا ۳۲ خط‌هایی داشتند که دیگر در `/app` نبودند؛ snapshot `lesson-33` ساخته شد (همان الگوی اجرای ۱۱).
- `dotnet-install.sh --quality preview` نسخه‌ی rc نصب می‌کند؛ بدون آن 11.0.101.

## تست‌نشده‌ها (مهم‌ترین اول)
1. **اجرای WPF روی ویندوز** (از همه‌ی اجراها): `KeyBinding` Ctrl+Z با `DataContext` که در کد گرفته می‌شود؛ اسلایدر، `Thumb.DragCompleted`/`LostKeyboardFocus` روی `Slider` و محافظ «کاربر است؟» (`IsMouseCaptureWithin`/`IsKeyboardFocusWithin`)؛ کلیک روی ریل اسلایدر؛ خاموش‌شدن دکمه‌ها هنگام ذخیره؛ `%AppData%\TreeMaker\graph.json`؛ و همه‌ی موارد قبلی ⚠.
2. **سایت فقط با jsdom؛** ظاهر `mergeSim`، `asyncSim` (شمارنده و progress)، `crashSim`، و تم روشن/موبایل دیده نشد.
3. لغوِ وسط کار از دکمه؛ اتمی‌بودن `File.Move` (در مستندات نیست)؛ `UnauthorizedAccessException` ویندوز برای «مقصد پوشه است».
4. هزینه‌ی دوبار `Sort` برای گراف بزرگ؛ مهاجرت فایل بزرگ.
5. صفحه‌های Learn برای `Stack<T>.TryPop`، `KeyBinding`، `Thumb.DragCompleted`، `RangeBase.ValueChanged`، `JsonDocument` باز نشدند (در SOURCES و پایان هر درس ⚠).
6. فونت‌ها هنوز در `assets/fonts/` نیستند؛ صفحه‌ی GitHub Pages دیده نشد.

## چک‌لیست RULES §۱۱
توکن در diff نیست (قبل از commit با grep روی پیشوند توکن بررسی شد ← خالی) · کد درس = `/app` (`node tools/check-site.mjs` سبز) · کدها ≤۱۵ خط (حداکثر ۱۴) · ادعاهای تأییدنشده ⚠ دارند · این فایل به‌روز است.

## درس بعدی: ۳۹ — نوسان فنر روی شاخه (فاز I)
- **اول یک قدم کوچک (اختیاری):** وصل‌کردن `GraphEvaluator.ToSettings` به صحنه (دکمه‌ی Apply یا گوش‌دادن به تغییر گراف)؛ هنوز وصل نیست.
- فنر: `Spring` خالص در Core (موقعیت، سرعت، سختی، میرایی)، انتگرال‌گیری نیمه‌ضمنی اویلر یا Verlet، و تست «انرژی/پایداری» (با گام بزرگ منفجر می‌شود). `Material`/تنظیمات رشد را هنوز ذخیره نمی‌کنیم.
- ماتریس نرمال هنوز نیست؛ با مقیاس ناهمسان یا خمش شاخه لازم می‌شود (درس ۴۰: Shader رأس).
- یادآوری: «کد درس = کد `/app`»؛ هر فایل تازه‌ی خالص در Core؛ سرویس بی‌حالت = Transient و دارای حالت = Singleton؛ رأس = `MeshData.FloatsPerVertex`؛ ViewModel با `[ObservableProperty]`؛ نسخه‌ی تازه‌ی فایل = نوع منجمد قبلی + یک خط در `GraphFile.Readers`.
