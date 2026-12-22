# HANDOFF.md — تحویل اجرای چهارم (درس‌های ۰۶ تا ۰۸: شروع فاز B، MVVM)

## ⚠ اول این را بخوان
1. **توکن گیت‌هاب این‌بار هم در متن چت آمد** (چهارمین بار). **همین حالا در GitHub → Settings → Developer settings → Tokens آن را Revoke کن** و برای اجرای بعدی توکن تازه بساز؛ یا بهتر: در چت ننویس و فقط بگو «از credential helper استفاده کن».
2. **اشتباه من (بار چهارم):** اولین دستور `git clone` را با توکن داخل URL زدم (RULES §۲ ممنوع می‌کند). بلافاصله در دستور بعدی `git remote set-url origin https://github.com/adam1442/work-with-ai.git` زدم و `.git/config` را چک کردم (آدرس بدون توکن). در هیچ فایل، commit یا HANDOFF توکنی نیست (`grep -rnE "ghp_[A-Za-z0-9]{20,}" .` هیچ نتیجه‌ای نمی‌دهد؛ قبل از commit و بعد از آن چک شد). push با `GIT_ASKPASS` (فایل بیرون از مخزن) و متغیر محیطی موقت انجام شد. ولی خودِ متن دستور اولیه در لاگ این اجرا مانده، پس توکن باید باطل شود.
3. در اجرای بعد clone را **بدون توکن** بزن (دستور در درس ۵، قدم ۲).

## چه شد
| مورد | وضعیت |
|---|---|
| وضعیت اولیه | build بدون خطا و هشدار، ۱۵ تست سبز، `tools/check-site.mjs` سبز. کار نیمه‌تمام نبود |
| درس ۰۶ — چرا MVVM؟ | ۴ قدم، ۴ تعامل، تمرین (`TriangleSpeed`)، کوییز، ۵ منبع. `SceneViewModel : ObservableObject`، `DataContext = _vm`، اسلایدر، ۳ تست |
| درس ۰۷ — Binding | ۴ قدم، ۵ تعامل، تمرین (`SpeedLabel`)، کوییز، ۵ منبع. `TextBox` با `UpdateSourceTrigger=PropertyChanged`، `RevolutionsPerMinute` (محاسبه‌شده + `OnPropertyChanged`)، `StringFormat`؛ تست قدیمی عمداً از `Single` به `Contains` رفت |
| درس ۰۸ — Command | ۴ قدم، ۵ تعامل، تمرین (`StopCommand`)، کوییز، ۵ منبع. `TogglePauseCommand`، `ResetCommand` با `CanExecute` و `NotifyCanExecuteChanged`، تست «Execute شرط CanExecute را چک نمی‌کند» |
| `/app` | فایل جدید `ViewModels/SceneViewModel.cs` و `TreeMaker.Tests/SceneViewModelTests.cs`؛ `MainWindow.xaml` (DockPanel: نوار کنترل پایین + Viewport)، `MainWindow.xaml.cs` (۳ تغییر کوچک)، `TreeMaker.Tests.csproj` (یک Compile + یک پکیج) |
| snapshotها | `app/snapshots/lesson-4/` (پایان ۴ و ۵)، `lesson-6/`، `lesson-7/` برای «قبل»ِ هر درس؛ ابزار check از آن‌ها استفاده می‌کند |
| سایت | ناوبری و نقشه‌ی راه ۶ تا ۸؛ ۱۴ ویجت جدید (`pcSim`، `bindSim`، `cmdSim`، دو نمودار، حدس‌ها و مرتب‌کردن) بدون بازنویسی درس‌های ۱ تا ۵ |
| تعداد درس این اجرا | ۳ (بازه‌ی مجاز ۳ تا ۸)؛ عمداً کم‌تر، چون هر درس باید با کد، تست و بررسی منبع کامل باشد |

## تصمیم‌ها و دلیل‌ها
- **ViewModel با `double`، رندر با `float`:** `Slider.Value` از نوع `double` است؛ تبدیل در «مرز» (`(float)_vm.CubeSpeed`) تا Binding بدون Converter کار کند.
- **اسلایدر بیرون از `Viewport`:** تا کشیدن آن رویدادهای ماوس دوربین را فعال نکند (⚠ استدلال؛ اجرا نشد).
- **قدم‌های «میانی» در درس ۸:** کادر کد قدم ۱ سازنده‌ای را نشان می‌دهد که فقط `TogglePauseCommand` را دارد (حالت واقعی میانی؛ هر خطش در `/app` هست). خط `ResetCommand` در قدم ۳ می‌آید.
- **تست یادگیری (`LibraryFact_…`):** به‌جای حدس‌زدن رفتار کتابخانه، تست می‌نویسیم؛ نتیجه: `RelayCommand.Execute` شرط `CanExecute` را چک نمی‌کند.
- **`TreeMaker.Core` عقب افتاد:** ۵ فایل لینک شده‌اند (قاعده‌ی ROADMAP فعال است)، ولی انتقال مسیرها در متن ۸ درس را دست می‌زد. تصمیم: همراه درس ۱۱ (یادداشت اجرای ۴ در ROADMAP). حداکثر وقتی فایل ششم لینک شود.
- **`xunit` و ICommand روی لینوکس:** `net11.0` بدون ویندوز هم `System.Windows.Input.ICommand` را دارد؛ تست‌های Command روی لینوکس اجرا می‌شوند.
- SDK: 11.0.101 (با `dotnet-install.sh --install-dir /tmp/dotnet`). build با `--no-incremental` هم اجرا شد.

## تست‌نشده‌ها (مهم‌ترین اول)
1. **اجرای WPF + OpenGL روی ویندوز** (از اجراهای قبل هم مانده). تازه‌ها: اسلایدر، `TextBox` با `PropertyChanged`، `StringFormat='{}{0:F1} rev/min'`، دکمه‌های Pause/Reset و غیرفعال‌شدن Reset، و اینکه کشیدن اسلایدر دوربین را نمی‌چرخاند.
2. رفتار WPF برای خطای تبدیل متن (`abc`)، فرهنگ و جداکننده‌ی اعشار، `TwoWay` روی ویژگی بدون setter و لاگ خطای Binding: از دانش عمومی، ⚠ در درس و SOURCES.
3. صفحه‌ی «WPF Commanding Overview»، «Routed Events» و «Data binding overview» باز نشدند.
4. سایت فقط با jsdom آزموده شد (۴۷ بررسی تعاملی روی درس‌های ۶ تا ۸ + بازکردن درس‌های ۱ تا ۵ بدون خطای JS). **ظاهر واقعی، RTL، تم روشن و موبایل دیده نشد.** WebGL در jsdom نیست.
5. پاسخ تمرین‌ها (`TriangleSpeed`، `SpeedLabel`، `StopCommand`) جدا کامپایل نشد؛ ساختارشان عیناً کد کامپایل‌شده است (در درس ⚠ آمده).
6. فونت‌ها هنوز در `assets/fonts/` نیستند.

## چک‌لیست RULES §۱۱
توکن در diff نیست (بررسی شد) · کد درس = `/app` (`node tools/check-site.mjs` سبز؛ هر خط هر کادر در `/app` یا snapshot هست) · کدها ≤۱۵ خط (حداکثر ۱۴) · ادعاهای تأییدنشده ⚠ دارند · این فایل به‌روز است.

## درس بعدی: ۰۹ — Converter (`IValueConverter`)
- پیش‌نیاز خواندن: Microsoft Learn «IValueConverter» و «Data binding overview» (باز نشده‌اند).
- طرح پیشنهادی: ViewModel `IsPaused` دارد؛ View می‌خواهد وقتی متوقف است برچسب «Paused» کم‌رنگ شود. گزینه‌ها: (الف) یک ویژگی `LabelOpacity` در ViewModel (UI به VM نشت می‌کند)، (ب) `Trigger` در Style (درس ۱۲)، (ج) `IValueConverter` کوچک `BoolToOpacityConverter`. مقایسه با `StringFormat` درس ۷ (فقط قالب، بدون منطق). تست واحد برای Converter (کلاس خالص؛ لینکش به پروژه‌ی تست = فایل ششم! ← اینجا `TreeMaker.Core` را همین اجرا بساز، یا Converter را در پروژه‌ی WPF نگه دار و تست را رد کن و صریح بگو).
- تعامل‌های پیشنهادی: شبیه‌ساز «مقدار ← Converter ← خروجی» با `Convert` و `ConvertBack`، حدس «ConvertBack وقتی Mode=OneWay است»، مرتب‌کردن خط‌های Converter.
- قبل از شروع snapshot درس ۸ را بگیر: `app/snapshots/lesson-8/` (فقط فایل‌هایی که درس ۹ عوض می‌کند).
- یادآوری: «کد درس = کد `/app`»؛ هر دو در یک commit عوض شوند. درس ۱۰ کد دستی ۶ تا ۸ را با `[ObservableProperty]`/`[RelayCommand]` کوتاه می‌کند (یادداشت ROADMAP).
