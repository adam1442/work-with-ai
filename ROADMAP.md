# ROADMAP.md — مسیر دوره‌ی «درخت‌ساز»

هر درس ۱۵ تا ۲۵ دقیقه است. وضعیت: ✅ انجام شد · 🔜 بعدی · ⬜ برنامه‌ریزی‌شده.
برچسب «جدید» = ویژگی .NET 10/11 یا C# 14/15 که فقط چون کاربرد واقعی دارد آمده.
`⚠` = موضوعی که هنوز با منبع رسمی بررسی نشده و باید قبل از نوشتن درس بررسی شود.

## فاز A — پنجره، OpenGL و ریاضیات سه‌بعدی
| # | درس | مفهوم‌های جانبی | وضعیت |
|---|---|---|---|
| 01 | پنجره و OpenGL: GLWpfControl، پاک‌کردن صفحه، اولین مثلث | شی‌گرایی: کپسوله‌سازی (ShaderProgram)، IDisposable | ✅ |
| 02 | دوربین مداری و ماتریس‌های Model/View/Projection | Refactor، DRY، کلاس بدون وابستگی به GL (قابل‌تست) | ✅ |
| 03 | ماتریس Model: انتقال، چرخش، مقیاس و ترتیب ضرب | تست واحد اول (xUnit) برای OrbitCamera و Transform | ✅ |
| 04 | مش با ایندکس (EBO)، نرمال و نور ساده | SRP: جداکردن Mesh از Renderer (MeshData / IndexedMesh / MainWindow) | ✅ |
| 05 | Git برای این پروژه: commit کوچک، tag، branch | Git (سه جا، `.gitignore`/توکن، tag، branch) | ✅ |

## فاز B — MVVM و WPF
| # | درس | مفهوم‌های جانبی | وضعیت |
|---|---|---|---|
| 06 | چرا MVVM؟ اولین ViewModel با ObservableObject | جداسازی نگرانی‌ها | ✅ |
| 07 | Binding: Mode، UpdateSourceTrigger، DataContext + شبیه‌ساز | — | ✅ |
| 08 | Command: RelayCommand و CanExecute | الگوی Command | ✅ |
| 09 | Converter: IValueConverter | BooleanToVisibility آماده، SpeedToBrush اختصاصی، بدون تست (WPF-only) | ✅ |
| 10 | `[ObservableProperty]` و partial property؛ کلیدواژه‌ی `field` (جدید، C# 14) | تولید کد در زمان کامپایل | ✅ |
| 11 | اتصال ViewModel به صحنه‌ی OpenGL (پارامترها → رندر) + `TreeMaker.Core` | Observer (Pull در برابر Push) | ✅ |

## فاز C — Style، ResourceDictionary و تم
| # | درس | وضعیت |
|---|---|---|
| 12 | Style و Trigger (ضمنی/کلیددار، MultiTrigger، DataTrigger، اولویت مقدار محلی) | ✅ |
| 13 | ResourceDictionary و Merge (+ تست متنی کلید منابع) | ✅ |
| 14 | تم روشن/تیره با DynamicResource (+ `ScenePalette` در Core) | ✅ |

## فاز D — تولید تنه و شاخه
| # | درس | مفهوم‌های جانبی | وضعیت |
|---|---|---|---|
| 15 | تنه: استوانه‌ی پارامتری (حلقه‌ها و ایندکس‌ها) | Push + بازسازی مش فقط داخل `OnRender` (پرچم کثیف)، DRY با `DrawLit` | ✅ |
| 16 | شاخه‌ی بازگشتی | بازگشت، حالت پایه، کواترنیون (`break label` لازم نشد، نیامد) | ✅ |
| 17 | تصادفی قابل‌تکرار با seed | SplitMix64 خودمان، تست بردار مرجع و تست طلایی | ✅ |
| 18 | برگ‌ها به‌صورت کارت‌های صفحه‌ای | کارت دورو با `gl_FrontFacing`، جریان تصادفی جدا برای برگ، پرچم کثیف مشترک | ✅ |
| 19 | الگوی Strategy: الگوریتم‌های مختلف رشد | SOLID: OCP، Refactor زیر چتر تست (`Cone`)، تست قرارداد روی فهرست ثبت‌نام | ✅ |

## فاز E — کنترل‌ها
| # | درس | وضعیت |
|---|---|---|
| 20 | UserControl: پنل پارامتر (+ ارث‌بری `DataContext`، تست مسیر Binding) | ✅ |
| 21 | CustomControl: اسلایدر برچسب‌دار با Template (+ dependency property، Coercion، `ValueRange` در Core) | ✅ |
| 22 | DI با Microsoft.Extensions.DependencyInjection (ریشه‌ی ترکیب، طول عمر، `ValidateOnBuild`/`ValidateScopes`) | ✅ |
| 23 | لاگ با Microsoft.Extensions.Logging (+ `TreeBuilder` بدون GL، `[LoggerMessage]`، لاگر جعلی در تست) | ✅ |

## فاز F — متریال و رندر
| # | درس | وضعیت |
|---|---|---|
| 24 | UV و رأس هشت‌عددی (`MeshData.FloatsPerVertex`، درز استوانه، «Show UV») | ✅ |
| 25 | تکسچر: `TextureData` با کد، `Texture2D`، wrap/filter/mipmap، پوست تنه | ✅ |
| 26 | Cutout (alpha test با `discard`) برای برگ | ✅ |
| 27 | حالت‌های رندر: `RenderMode` (Lit، Unlit، Normals، UV، Wireframe) | ✅ |
| 28 | متریال به‌عنوان داده (`Material`، `with`، `ForMode`) | ✅ |

## فاز G — گراف نود
| # | درس | وضعیت |
|---|---|---|
| 29 | مدل گراف: Node، Port، Edge (بدون UI) — SOLID (`NodeType` داده، `Connect` نگهبان با `ConnectResult`) | ✅ |
| 30 | ارزیابی گراف (Kahn، `WouldCreateCycle`، پیش‌فرض سوکت، `ToSettings`) | ✅ |
| 31 | ویرایشگر: نمایش نودها روی Canvas (چیدمان، `GraphGeometry`، `ItemsControl`) | ✅ |
| 32 | ویرایشگر: درگ و اتصال پورت‌ها (`Thumb`، `TryConnect`، `CaptureMouse`، `HitTest`) | ✅ |
| 33 | مقدار پورت‌ها: `union PortValue(double, Vector3)` (جدید C# 15، بررسی‌شده) | ✅ |

## فاز H — Undo/Redo، ذخیره و بارگذاری
| # | درس | وضعیت |
|---|---|---|
| 34 | Undo/Redo: الگوی Command (`IUndoable`، `UndoStack`، `Check` پیش از `Connect`، Ctrl+Z) | ✅ |
| 35 | Undo/Redo: ادغام تغییرات پیاپی (`TryMerge`، `Seal`، `PropertyEdit<T>`، اسلایدر روی `Number`) | ✅ |
| 36 | ذخیره با System.Text.Json (DTO، گزینه‌های سخت‌گیر، `Read` از `Connect` می‌گذرد، `TryLoad`) | ✅ |
| 37 | نسخه‌ی فایل و مهاجرت (v2: پورت با نام، `GraphDocumentV1` منجمد، فایل طلایی) | ✅ |
| 38 | async I/O، لغو (CancellationToken) و مدیریت خطا (`GraphStorage`: فایل کناری + `Move`) | ✅ |

## فاز I — باد و نیروها
| # | درس | وضعیت |
|---|---|---|
| 39 | `Apply` گراف→صحنه، فنر (`Spring`، اویلر نیمه‌ضمنی)، گام ثابت (`FixedStepper`) | ✅ |
| 40 | باد: موج رونده و تأخیر فاز (`Wind`)، فنرِ درخت (`TreeSway`)، اسلایدر | ✅ |
| 41 | شیدر رأس: خمش (`Bending`، `WindGlsl`)، تاب برگ، ماتریس نرمال | ✅ |

## فاز J — لود مدل
| # | درس | وضعیت |
|---|---|---|
| 42 | OBJ: `ObjParser` (v/vt/vn/f، شماره‌ی منفی، ادامه‌ی خط، خطا با شماره‌ی خط) | ✅ |
| 43 | OBJ: `ObjMesh` (fan، جوش رأس، نرمال Newell، `FitToHeight`) و «Open model...» | ✅ |
| 44 | glTF (۱): GLB، accessor، `GltfMesh` با SharpGLTF.Core 1.0.7 (UV وارونه، نرمال تخت، `ModelException`) | ✅ |
| 45 | glTF (۲): درخت نود، ماتریس نرمال، `ModelLoader` | ✅ |

## فاز K — داکینگ
| # | درس | وضعیت |
|---|---|---|
| 46 | AvalonDock 5.1.0 | ✅ |
| 47 | داکینگ خودمان ۱: مدل `Tabs`/`Split` | ✅ |
| 48 | داکینگ خودمان ۲: رها کردن (هندسه) و ذخیره‌ی JSON | ✅ |

## فاز L — پرفورمنس و حافظه
| # | درس | وضعیت |
|---|---|---|
| 49 | پروفایل: `Meter`/`Histogram`/`Timing`، `dotnet-counters` (RenderDoc ⚠ اجرا نشد) | ✅ |
| 50 | حافظه: `GpuResource`، `GpuLedger`، `GpuSlot`، نشت رویداد | ✅ |
| 51 | Instancing برای جنگل: `Forest`، `InstanceBuffer`، شیدرهای نمونه‌ای | ✅ |
| 52 | تست یکپارچه و دیباگ OpenGL: `MeshValidator`، `GlCheck`، `-1` ساکت | ✅ |

**همه‌ی ۵۲ درس ROADMAP نوشته شده‌اند.**

## موضوع‌های عرضی (در درس‌های بالا پخش شده‌اند)
- شی‌گرایی: ۰۱، ۰۴، ۲۹ · SOLID: ۰۴، ۱۹، ۲۹ · الگوهای طراحی: Command (۰۸، ۳۴)، Strategy (۱۹)، Observer (۱۱)
- DI: ۲۲ · async: ۳۸ · خطا و لاگ: ۲۳، ۳۸ · تست واحد: ۰۳، ۱۷ · Git: ۰۵ · دیباگ و پروفایل: ۴۹–۵۲

## یادداشت‌های مسیر (اضافه‌شده در اجرای ۲)
- پروژه‌ی `TreeMaker.Tests` فعلاً فایل‌های ریاضی خالص را با `<Compile Include ... Link>` لینک می‌کند (درس ۳). **قاعده‌ی بازبینی:** وقتی فایل‌های خالص به حدود ۵ رسیدند یا مدل گراف (درس ۲۸) آمد، آن‌ها را به کتابخانه‌ی `TreeMaker.Core` (`net11.0`) ببر. اکنون ۴ فایل لینک شده‌اند (OrbitCamera، Transform، MeshData، Primitives).
- ماتریس نرمال (ترانهاده‌ی وارون) برای مقیاس غیریکنواخت در درس ۴ فقط نام برده شد؛ جای مناسب برای پیاده‌سازی: درس ۲۶ (حالت‌های رندر/نمایش نرمال‌ها) یا ۲۷ (متریال).
- چرخش فقط حول Y است (`Transform.YawDegrees`). اگر درس‌های باد/شاخه (۱۶، ۳۸) چرخش آزاد خواستند، همان‌جا کواترنیون بیاور.

## یادداشت‌های مسیر (اضافه‌شده در اجرای ۳)
- درس ۵ کد `/app` را عوض نکرد؛ فقط tag پیشنهاد/ساخته شد. `lesson-4-done` روی commit `9816e6d` (کد پایان درس ۴) است. برای درس‌های ۱ تا ۳ tag ساخته نشد، چون تاریخچه‌ی مخزن آن‌ها را جدا نگه نمی‌دارد (snapshotها در `app/snapshots/` هستند).
- قبل از درس ۶: README و NuGet رسمی `CommunityToolkit.Mvvm` (نسخه‌ی pin‌شده 8.4.2 در csproj) و صفحه‌ی Microsoft Learn «ObservableObject» را بخوان؛ `app/TreeMaker/TreeMaker.csproj` از قبل پکیج را دارد ولی هنوز در کد استفاده نشده.
- مدل ادامه‌ی درس ۶: اولین ViewModel باید از `MainWindow.xaml.cs` فقط یک چیز بگیرد (مثلاً سرعت چرخش مکعب `20f` که الان ثابت داخل `DrawCube` است)، نه همه‌چیز.

## یادداشت‌های مسیر (اضافه‌شده در اجرای ۴)
- درس‌های ۶ تا ۸ نوشته شدند. `SceneViewModel` (`app/TreeMaker/ViewModels/`) حالا دارد: `CubeSpeed`، `RevolutionsPerMinute` (محاسبه‌شده)، `IsPaused`/`PauseLabel` و دو فرمان `TogglePauseCommand` و `ResetCommand` (با `CanExecute`). `MainWindow` فقط `DataContext = _vm` می‌گذارد و در `DrawCube` از آن می‌خواند.
- **قاعده‌ی بازبینی `TreeMaker.Core` فعال شد:** حالا ۵ فایل خالص به پروژه‌ی تست لینک شده‌اند (OrbitCamera، Transform، MeshData، Primitives، SceneViewModel). تصمیم: انتقال را همراه درس ۱۱ (اتصال VM به صحنه) انجام بده، چون مرز «Core بدون WPF / برنامه با WPF» همان‌جا معنا پیدا می‌کند؛ **حداکثر** وقتی فایل ششم لینک شد. انتقال یعنی: `app/TreeMaker.Core/TreeMaker.Core.csproj` (`net11.0`، با `OpenTK.Mathematics` و `CommunityToolkit.Mvvm`)، `ProjectReference` از برنامه و تست، و به‌روزشدن مسیرها در متن درس‌های ۱ تا ۸ و snapshotها.
- درس ۹ (Converter): مثال پیشنهادی: `IsPaused` ← رنگ/شفافیت برچسب، یا `double` ← متن «دور در دقیقه» که الان با `StringFormat` ساخته می‌شود؛ مقایسه‌ی `StringFormat` و `IValueConverter` و اینکه Converter را کِی «ویژگی اضافه در ViewModel» نکنیم. قبل از نوشتن: Microsoft Learn «IValueConverter» و «Data binding overview» را بخوان.
- درس ۱۰ (`[ObservableProperty]`/`[RelayCommand]`): XML مستندات پکیج 8.4.2 نشان می‌دهد `[ObservableProperty]` روی `partial` property کار می‌کند و `[NotifyCanExecuteChangedFor]` دقیقاً کار خط `ResetCommand.NotifyCanExecuteChanged()` را می‌کند؛ کد دستی درس‌های ۶ تا ۸ همان چیزی است که تولیدکننده برایمان می‌نویسد. ⚠ نیازمندی نسخه‌ی زبان برای partial property را از README رسمی بخوان.
- هنوز بدون `Click` در `MainWindow`؛ رویدادهای ماوس دوربین عمداً در code-behind ماندند (View-only). تبدیلشان به Behavior/Command یک موضوع جدا است و در درس ۲۰ یا ۲۱ بررسی شود.

## یادداشت‌های مسیر (اضافه‌شده در اجرای ۵)
- درس‌های ۹ تا ۱۱ نوشته شدند. **`TreeMaker.Core` ساخته شد** (`app/TreeMaker.Core`، `net11.0`): `OrbitCamera`، `Transform`، `MeshData`، `Primitives`، `SceneViewModel`. فضای نام‌ها همان ماند (`TreeMaker.Rendering`، `TreeMaker.ViewModels`). برنامه و تست به آن `ProjectReference` دارند؛ لینک‌های `Compile` از تست رفتند. **قاعده‌ی جدید:** هر فایل خالص تازه (ریاضی، مدل، ViewModel بدون WPF) مستقیم در Core بنشیند؛ هر چه `GL.` یا `System.Windows` را صدا می‌زند در `app/TreeMaker`. درس‌های ۱ تا ۱۰ مسیر قدیمی را نشان می‌دهند (یک یادداشت در سایت آمده).
- `SceneViewModel` از درس ۱۰ با `[ObservableProperty]`/`[RelayCommand]` نوشته شده. **از این به بعد ViewModelهای تازه هم همین سبک باشند**؛ فقط اگر می‌خواهی مقدار را «گیر» بدهی، ویژگی دستی با `field` (تمرین درس ۱۰).
- `MainWindow` حالا دو راه را نشان می‌دهد: Pull (`ShowGrid` هر فریم) و Push/Observer (`CubeHeight` با `PropertyChanged`). **وقتی از درس ۱۵ به بعد تغییر پارامتر یعنی ساختن دوباره‌ی مش، از Push استفاده کن** (و شاید تأخیر/debounce، ⚠ هنوز بررسی نشده). `ApplyXxx()` اولیه در سازنده و `-=` در `Closed` عادت‌های همین الگو هستند.
- Converter (درس ۹) تست واحد ندارد، چون به WPF وابسته است. اگر قاعده‌ی تبدیل پیچیده شد: تصمیم را در کلاس خالص در Core بنویس و Converter را چسب نازک نگه دار.
- درس ۱۲ (Style و Trigger): پنل پایین `MainWindow.xaml` الان دو `StackPanel` با `Margin`/`VerticalAlignment` تکراری است (جای طبیعی Style). یک Trigger کوچک برای «ماوس روی دکمه» یا جایگزین کردن `Visibility` درس ۹ با `DataTrigger` را با هم مقایسه کن؛ قبل از نوشتن Microsoft Learn «Styling and Templating» و «Triggers» را بخوان. نکته‌ی ۱۱ (Core) را در ResourceDictionary درس ۱۳ به یاد داشته باش: فایل XAML منابع باید در پروژه‌ی WPF بماند، نه Core.

## یادداشت‌های مسیر (اضافه‌شده در اجرای ۶)
- درس‌های ۱۲ تا ۱۴ نوشته شدند (فاز C تمام شد). `/app` حالا دارد: `Styles/Controls.xaml` (Styleها و `SpeedToBrush`)، `Themes/Dark.xaml` و `Themes/Light.xaml` (چهار کلید یکسان: `Brush.Window/Text/Accent/Muted`)، `Themes/ThemeManager.cs` (فقط WPF)، `TreeMaker.Core/Rendering/ScenePalette.cs`، و `SceneViewModel.IsDarkTheme`. `MainWindow.xaml` هیچ `Window.Resources` ندارد. `Palette.xaml` (درس ۱۳) در درس ۱۴ جایش را به دو تم داد؛ نسخه‌اش در `app/snapshots/lesson-13`.
- **قاعده‌ی تازه برای XAML:** رنگ هرگز مستقیم در Style یا View نوشته نشود؛ نام معنایی در هر دو تم تعریف شود و با `DynamicResource` خوانده شود. دکمه، TextBox و Slider عمداً تم نگرفتند (قالب‌شان رنگ خودش را می‌کشد؛ جایش درس ۲۱ است). **هر کلید تازه‌ی تم باید در هر دو فایل بیاید** (تست `LightAndDarkThemes_DefineExactlyTheSameKeys` می‌گیرد).
- **تست متنی روی XAML** (`XamlResourceTests`): build فقط نام ویژگی و نوع را می‌سنجد (`MC4005`، `MC3066`)؛ کلید منبع و مقدار رنگ غلط را نه. از این به بعد هر فایل XAML تازه خودکار زیر تست می‌رود (همه‌ی `*.xaml`ها جز `obj`). دامنه‌ی منبع را نمی‌سنجد.
- OpenGL از XAML خبر ندارد: هر چیزی که هم WPF و هم GL باید بدانند (مثل تم) به‌صورت «تصمیم در ViewModel + تابع خالص در Core» بیاید. گرید (`MeshFactory.Grid`) هنوز رنگ ثابت دارد؛ روی زمینه‌ی روشن دیده نشد (⚠).
- درس ۱۵: همه‌ی کار هندسه در Core (`Primitives.Cylinder`) و تست روی لینوکس. تغییر پارامتر = ساختن دوباره‌ی `IndexedMesh`؛ این کار **GL** است و فقط وقتی context فعال است (داخل `OnRender`) درست است. پس Observer فقط یک پرچم `_meshDirty` بگذارد و `OnRender` بسازد (درس ۱ و ۱۱). مش قدیمی باید `Dispose` شود (IDisposable، درس ۱).
- `tools/smoke-site.cjs` تازه است: همه‌ی درس‌ها را در jsdom رندر می‌کند و ویجت‌های درس‌های ۱۲ به بعد را کلیک می‌کند (jsdom در مخزن نیست).

## یادداشت‌های مسیر (اضافه‌شده در اجرای ۸)
- درس‌های ۱۸ تا ۲۰ نوشته شدند (فاز D تمام شد؛ فاز E شروع شد). `/app` حالا دارد: `Growth/Leaves.cs` (کارت برگ)، `Growth/Cone.cs` (جهت روی مخروط)، `IGrowthStrategy` + `ForkingGrowth` + `PineGrowth` + `GrowthStrategies`، `GrowthSettings.LeavesPerTip/LeafSize`، `SceneViewModel.LeavesPerTip/Strategies/SelectedStrategy`، `TreeMaker/Controls/TreePanel.xaml(.cs)`، و تست‌های `LeavesTests`، `StrategyTests`، `BindingPathTests` (۸۸ تست).
- **قاعده‌ی تازه برای مولدها:** هر ویژگی تصادفی جریان خودش را دارد (`seed ^ نمک`)، با «دو draw ثابت». برگ‌ها `LeafStream` دارند. شکل‌های رشد از `SeededRandom(seed)` خام استفاده می‌کنند.
- **قاعده‌ی تازه برای شکل رشد:** شکل تازه = کلاسِ `IGrowthStrategy` + یک خط در `GrowthStrategies.All`. هیچ‌جای دیگر نباید عوض شود. تست قرارداد خودکار اجرا می‌شود (ساقه از مبدأ، شاخه‌ی معلق نیست، تکرارپذیر). `Leaves.Cards` نوک‌ها را از «بیشترین `Depth` در لیست» می‌یابد، نه از `MaxDepth`، پس با هر شکل کار می‌کند.
- **قاعده‌ی تازه برای XAML:** هر `{Binding X}` باید ویژگی عمومی `SceneViewModel` باشد (`BindingPathTests`). بایندهای `ElementName`/`Path=` را تست غلط می‌خواند؛ اگر آمدند، regex را عوض کن. کنترل‌های `Controls/*.xaml.cs` نباید `DataContext` را بنویسند (تمرین درس ۲۰؛ هنوز تست نشده در `/app`).
- شیدر `LitFragment` حالا `gl_FrontFacing` را می‌خواند و برای قطعه‌ی پشتی نرمال را برعکس می‌کند. روی GPU آزموده نشد.
- درس ۲۱ (CustomControl): `TreePanel` به «ViewModel خاص» وابسته است (وابستگی پنهان). در ۲۱ یک کنترل **بدون** آن وابستگی بساز: `LabeledSlider` با `DependencyProperty` (`Label`، `Value`، `Minimum`، `Maximum`) و `ControlTemplate` پیش‌فرض در `Themes/Generic.xaml`. ⚠ قبل از نوشتن بخوان: Microsoft Learn «Control Authoring Overview» و «Dependency properties overview»؛ و اینکه `Generic.xaml` در پروژه‌ی WPF با `ThemeInfo` چطور پیدا می‌شود (build روی لینوکس این را نمی‌سنجد).
- پیشنهاد (هنوز در جدول نیست): «شاخه‌ی ضخیم» (Frustum بین دو نقطه با دو شعاع) به‌جای خطوط اسکلت؛ جای طبیعی بین ۲۱ و ۲۴ یا همراه تکسچر. شماره‌ها عوض نشد.

## قاعده‌ی تغییر مسیر
اگر یک درس از ۲۵ دقیقه بیشتر شد، دو درس شود (مثل «داکینگ خودمان ۱/۲») و شماره‌ها در این جدول به‌روز شوند.

## یادداشت‌های مسیر (اضافه‌شده در اجرای ۷)
- درس‌های ۱۵ تا ۱۷ نوشته شدند. `/app` حالا دارد: `Primitives.Cylinder` (Core)، پوشه‌ی `TreeMaker.Core/Growth/` (`Branch`، `GrowthSettings`، `TreeGrower`، `Skeleton`، `SeededRandom`)، و در `MainWindow` سه جفت «مش + پرچم کثیف + Transform» (تنه، درخت). `DrawLit` کد رسم مشترک مکعب و تنه است. ۶۵ تست سبز.
- **الگوی تثبیت‌شده:** پارامتر ViewModel ← `PropertyChanged` ← `_xxxDirty = true` ← `OnRender` مش قدیمی را `Dispose` و جدید را می‌سازد. پارامتر مش تازه همین‌طور اضافه شود، بدون `ApplyXxx` دستی.
- **درس ۱۸ (برگ):** `Leaves` در Core: از نوک شاخه‌های `Depth == MaxDepth` چند کارت (چهارضلعی دوطرفه، دو بار رأس با نرمال‌های مخالف یا دو مثلث با جهت مخالف) بگذار؛ جهت و اندازه با `SeededRandom` و **با ترتیب draw ثابت** (درس ۱۷). `MeshData` + `IndexedMesh` + همان پرچم. اگر `GrowthSettings` پارامتر تازه گرفت، آخر لیست و با پیش‌فرض بی‌اثر بیاید.
- **شاخه‌ی ضخیم:** شاخه‌ها هنوز خط‌اند (درس ۱۶). «استوانه‌ی بین دو نقطه با دو شعاع» (Frustum) درس مجزایی لازم دارد؛ پیشنهاد: قبل از درس ۱۹ یا همراه ۱۸ (برگ روی لوله زیباتر است). اگر درس جدید اضافه شد شماره‌گذاری ۴۸ تایی را به‌هم نزن: آن را «۱۸ب» بنام یا در یادداشت بیاور. ⚠ ضخامت خط (`GL.LineWidth`) در پروفایل Core بررسی نشده.
- **تنه‌ی درس ۱۵ و درخت درس ۱۶ جدا هستند** (تنه در x=3 و درخت خطی در x=−3). وصل‌کردن تنه به اسکلت (طول و شعاع از `TrunkLength`) کار درس لوله است.

## یادداشت‌های مسیر (اضافه‌شده در اجرای ۹)
- درس‌های ۲۱ تا ۲۳ نوشته شدند. `/app` حالا دارد: `Controls/LabeledSlider.cs` + `Themes/Generic.xaml` + `AssemblyInfo.cs` (ThemeInfo)، `TreeMaker.Core/ValueRange.cs`، `TreeMaker.Core/CompositionRoot.cs` (container با `ValidateOnBuild`/`ValidateScopes`)، `Growth/TreeBuilder.cs` (+ `BuiltTree`)، و در `TreePanel.xaml` ردیف‌های اسلایدر با `LabeledSlider`. `App.xaml` دیگر `StartupUri` ندارد؛ `App.OnStartup` پنجره را از container می‌سازد. ۱۰۸ تست سبز. پکیج‌ها (pin‌شده): `Microsoft.Extensions.DependencyInjection` 11.0.1، `Microsoft.Extensions.Logging` 11.0.1، `Microsoft.Extensions.Logging.Debug` 11.0.1 (فقط پروژه‌ی WPF).
- **قاعده‌ی تازه برای سرویس‌ها:** سرویس بی‌حالت = `AddTransient`؛ حالت‌دار (ViewModel) = `AddSingleton`. افزودن شکل رشد تازه = کلاس + یک خط در `GrowthStrategies.AddGrowthStrategies` (خط جابه‌جا شد، حذف نشد؛ در درس ۲۲ صادقانه نوشته شد) + تست `EveryStrategyClass_IsRegistered` اگر خواستی (تمرین ۲۲).
- **قاعده‌ی تازه برای کنترل‌ها:** هر `{TemplateBinding X}` باید `DependencyProperty` با نام `X` در `LabeledSlider.cs` داشته باشد (تست `ControlTemplateTests`). بایند دوطرفه در قالب = `Binding ... RelativeSource={RelativeSource TemplatedParent}, Mode=TwoWay`. تست `BindingPathTests` بایندهای `{RelativeSource` را رد می‌کند (⚠ فقط اگر پیش از هر `{` دیگر بیاید).
- **قاعده‌ی تازه برای لاگ:** هر کاری که GL نمی‌خواهد و لاگ دارد در Core بنشیند (`TreeBuilder`)؛ پیام با قالب نام‌دار و `[LoggerMessage]`، نه درونیابی؛ هرگز رمز/توکن. مقصد (`AddDebug`) و حداقل سطح فقط در `App`. تست‌های لاگ با `CapturingLogger` در `TreeMaker.Tests`.
- **درس ۲۴ (تکسچر) بزرگ‌تر از آن است که یک درس باشد.** هر تکسچر UV می‌خواهد، یعنی چیدمان رأس از ۶ عدد (`x,y,z,nx,ny,nz`) به ۸ عدد (`+u,v`) عوض می‌شود و همه‌ی این‌ها لمس می‌شوند: `Primitives.Cube/Cylinder`، `Leaves.Cards`، `IndexedMesh` (Stride و attribute سوم)، `LitVertex`، و تست‌هایی که `* 6` و `/ 6` دارند (`PrimitivesTests`، `CylinderTests`، `LeavesTests` و عدد طلایی برگ). پیشنهاد: **۲۴ = فقط UV و چیدمان ۸عددی** (همه‌چیز در Core و روی لینوکس قابل‌تست؛ شیدر UV را به‌صورت رنگ نشان دهد)، **۲۵ = بارگذاری تکسچر** (`glTexImage2D`، mipmap، wrap/filter؛ ⚠ Khronos)، و Cutout می‌شود ۲۶ (شماره‌های بعدی یکی جلو می‌روند). snapshotهای درس‌های ۴، ۱۵، ۱۸ برای خط‌هایی که `* 6` دارند لازم می‌شوند (`tools/check-site.mjs` می‌گوید کدام).
- بررسی نشد (⚠): `ColoredMesh` با آرایه‌ی خالی روی GPU (حالت تازه‌ی «درخت خالی»)، `Generic.xaml` در زمان اجرا، و اینکه `ValidateOnBuild` ثبت‌های lambda را تحلیل نمی‌کند (روی لینوکس دیده شد: خطایی نیامد).

## یادداشت‌های مسیر (اضافه‌شده در اجرای ۱۰)
- **شماره‌ی درس‌ها از ۲۹ به بعد یکی جلو رفت** (تکسچر دو درس شد: ۲۴ و ۲۵). یادداشت‌های قدیمی‌تر بالا (مثلاً «درس ۲۸ مدل گراف»، «درس ۳۸ فنر») هنوز شماره‌ی قدیم را دارند؛ جدول‌ها معتبرند. `ROAD` در `index.html` هم به‌روز شد و همه‌جا «۴۹ درس» است.
- درس‌های ۲۴ تا ۲۸ نوشته شدند. `/app` حالا دارد: `MeshData.FloatsPerVertex = 8` (هر رأس `x,y,z,nx,ny,nz,u,v`)، `TextureData`، `ProceduralTextures` (`Bark`، `Leaf`، `For(kind)`)، `Texture2D` (GL)، `RenderMode`/`RenderModes`، `Material`/`Materials`/`TextureKind`، `ShaderProgram.SetInt/SetFloat/SetVector2`. ۱۳۰ تست.
- **قاعده‌ی تازه برای رأس:** هر کد که رأس می‌نویسد یا می‌خواند از `MeshData.FloatsPerVertex` استفاده کند، نه عدد. (۶ی «ایندکس هر کارت» عدد دیگری است.)
- **قاعده‌ی تازه برای حالت‌ها و متریال:** حالت‌های ناسازگار = `enum` با `switch` که برای مقدار ناشناخته می‌افتد؛ هر مقدار تازه = یک شاخه + تست قرارداد. ظاهر سطح = `Material` (داده‌ی بی‌GL)؛ نوع بافت تازه = یک مقدار `TextureKind` + یک شاخه در `ProceduralTextures.For`.
- **ماتریس نرمال هنوز ساخته نشد.** صحنه‌ی فعلی فقط مقیاس یکنواخت در XZ و چرخش حول Y دارد، پس خطای دیدنی نمی‌دهد. جای مناسب: درس فنر/باد (۳۹–۴۰) یا اولین مقیاس ناهمسان؛ تست پیشنهادی: بردار مماس و نرمال پس از تبدیل بر هم عمود می‌مانند، و `n * M` ساده نه.
- **ذخیره‌ی `Material` (درس ۳۶، JSON):** `TextureKind` به‌صورت رشته ذخیره شود، نه عدد، تا افزودن مقدار وسط enum فایل‌های قدیمی را خراب نکند.
- 🔜 بعدی: درس ۲۹ (مدل گراف). ⚠ قبل از نوشتن: برای `Node/Port/Edge` از Core بدون WPF شروع کن؛ `Material` الگوی «داده‌ی خالص + تست قرارداد» را نشان داد.

## یادداشت‌های مسیر (اضافه‌شده در اجرای ۱۱)
- درس‌های ۲۹ تا ۳۳ نوشته شدند (فاز G تمام شد). `/app` حالا دارد: `TreeMaker.Core/Graph/` (`NodeType`/`NodeTypes`، `NodeGraph` با `Node`/`Edge`/`ConnectResult`، `GraphOrder.Sort` (Kahn)، `GraphEvaluator`، `GraphGeometry`، `GraphLayout`، `GraphSamples`، `ConnectMessages`، `PortValue` (union))، `ViewModels/GraphViewModels.cs` (`PortViewModel`، `NodeViewModel`، `EdgeViewModel`، `GraphViewModel`)، و در WPF: `Controls/GraphView.xaml(.cs)` و `GraphWindow`. ۱۷۲ تست.
- **قبل از درس ۳۴ (Undo):** (۱) فعلاً هیچ UI برای افزودن/حذف نود، ویرایش مقدار `Number` یا انتخاب نیست؛ Undo بدون این‌ها کم‌کاربرد است؛ شاید یک درس کوچک «افزودن/حذف نود» قبل از Undo یا داخل آن بیاید. (۲) شناسه‌ها هرگز دوباره استفاده نمی‌شوند؛ Undo حذف نود باید همان نود با همان شناسه را برگرداند (یا `NodeGraph` یک `Restore(node, edges)` بگیرد). (۳) مختصات X/Y فقط در `NodeViewModel` است، نه مدل؛ ذخیره (درس ۳۶) باید تصمیم بگیرد: `Node` مختصات بگیرد یا یک جدول چیدمان جدا. (۴) `GraphViewModel` فقط در سازنده از مدل ساخته می‌شود؛ بعد از Undo یا باید دوباره ساخته شود یا فرمان‌ها VM را هم‌زمان نگه دارند.
- `GraphEvaluator.ToSettings(graph)` ساخته شد ولی **هیچ‌جا به صحنه وصل نیست** (`SceneViewModel`/`MainWindow` آن را نمی‌خوانند). وصل‌کردنش (یک دکمه‌ی Apply یا گوش‌دادن به تغییر گراف) یک قدم کوچک مناسب برای درس ۳۴ یا ۳۵ است.
- هر نود فعلاً **یک خروجی** دارد (شماره‌ی ۰) در `Evaluate`؛ نود چندخروجی یعنی عوض‌شدن امضای `Compute`.
- `PortValue.default` مقدار «خالی» است و `ToString` شاخه‌ی `null` دارد؛ در درس ۳۶ (JSON) این حالت را هم در نظر بگیر. ⚠ ادعای رسمی .NET درباره‌ی پشتیبانی `System.Text.Json` از union در اجرای ۱۱ آزموده نشد؛ قبل از درس ۳۶ بخوان.
- `BindingPathTests` حالا مسیر Binding را با اجتماع ویژگی‌های ۵ ViewModel می‌سنجد (ضعیف‌تر از قبل). اگر VMهای بیشتری آمدند، بهتر است هر فایل XAML به یک نوع نگاشت شود (مثلاً با `d:DataContext`).
- تست‌هایی که فرهنگ جاری را عوض می‌کنند (`GraphLayoutTests`) فرهنگ ساختگی با ممیز «,» می‌سازند تا به ICU وابسته نباشند؛ همین الگو را برای هر قاعده‌ی «متن برای ماشین» نگه دار.
- شماره‌ی درس‌ها از ۳۴ به بعد همان جدول بالا است.

## یادداشت‌های مسیر (اضافه‌شده در اجرای ۱۲)
- درس‌های ۳۴ تا ۳۸ نوشته شدند (فاز H تمام شد). `/app` حالا دارد: `TreeMaker.Core/Undo/` (`IUndoable` با متد پیش‌فرض `TryMerge`، `UndoableCommand`، `UndoStack` با `Execute/Undo/Redo/Seal/Clear/Changed`، `PropertyEdit<T>`)، `TreeMaker.Core/Persistence/` (`GraphFile` — `Write`، `Read`، `Readers` به‌ازای نسخه، `SupportedVersions`؛ `GraphFileV1` منجمد؛ `GraphStorage` ناهمگام)، `NodeGraph.Check` و `NodeGraph.Restore`، و در `GraphViewModel`: `MoveNode`، `SetValue`، `EndGesture`، `ToJson`، `TryLoad`، `UndoCommand`/`RedoCommand`/`SaveCommand`/`OpenCommand`/`CancelCommand`. `GraphWindow` نوار ابزار (Undo، Redo، Save، Open، Cancel) و میان‌بُر Ctrl+Z/Y دارد؛ نود `Number` اسلایدر دارد. ۲۲۸ تست.
- **فرمت فایل:** `version: 2`؛ سیم با نام پورت؛ مختصات کنار هر نود (مدل بدون مختصات ماند). نسخه‌ی تازه = یک نوع منجمد برای نسخه‌ی قبل + یک خط در `GraphFile.Readers` (تست قرارداد `EveryVersionUpToTheCurrentOne_HasAReader` فراموشی را می‌گیرد). فایل طلایی نسخه‌ها را **هرگز ویرایش نکن**.
- **ذخیره‌ی صحنه (Material، تنظیمات رشد) هنوز نیست.** وقتی بیاید: `TextureKind` به‌صورت رشته ذخیره شود (یادداشت اجرای ۱۰) و یک نسخه‌ی تازه‌ی فایل یا فایل جدا.
- **هنوز هیچ UI برای افزودن/حذف نود و انتخاب نیست.** `NodeGraph.RemoveNode` و `AddNode` Undo ندارند. وقتی UI آمد: Command با `Restore(node)` و بازگرداندن سیم‌های آن نود (شناسه‌ها قابل‌استفاده‌ی مجدد نیستند).
- `GraphEvaluator.ToSettings` هنوز به صحنه وصل نیست. قدم کوچک مناسب بعد از درس ۳۸ یا اول درس ۳۹ (یک دکمه‌ی Apply یا گوش‌دادن به تغییر گراف).
- `GraphViewModel` حالا سه کار دارد (ژست‌ها، تاریخچه، فایل). اگر بزرگ‌تر شد، `GraphEditorSession`/`GraphFileService` جدا شود (درس بازآرایی).
- لغوِ وسط کارِ ذخیره از طریق دکمه تست خودکار ندارد (جهش «catch لغو» زنده ماند). اگر `GraphStorage` اینترفیس شد (`IGraphStorage`)، با یک نسخه‌ی کند می‌شود تست کرد.
- یافته‌ی `System.Text.Json` و union: `double` رفت‌وبرگشت می‌کند، `default` می‌شود `null`، حالت `Vector3` به‌خاطر چرخه در ویژگی‌های `Vector3` می‌افتد. تصمیم: `PortValue` ذخیره نمی‌شود.
- SDK: `dotnet-install.sh --channel 11.0` (بدون `--quality`) = 11.0.101. با `--quality preview` نسخه‌ی rc می‌دهد؛ نزن.
- 🔜 بعدی: درس ۳۹ (نوسان فنر).

## یادداشت‌های مسیر (اضافه‌شده در اجرای ۱۳)
- درس‌های ۳۹ تا ۴۳ نوشته شدند؛ فاز I و J-OBJ تمام شد. شماره‌ی درس‌های بعدی یکی اضافه شد (کل: ۵۱ درس): glTF = ۴۴، داکینگ = ۴۵ تا ۴۷، پرفورمنس = ۴۸ تا ۵۱ (درس شیدر رأس مستقل شد چون «باد» و «شیدر + ماتریس نرمال» از ۲۵ دقیقه بیشتر می‌شد).
- `/app` حالا دارد: `TreeMaker.Core/Physics/` (`Spring`، `FixedStepper`، `Wind`، `TreeSway`، `Bending`)، `TreeMaker.Core/Models/` (`ObjParser`، `ObjMesh`، `ObjData`، `ObjResult`، `ModelResult`)، `Transform.NormalMatrixOf`، `SceneViewModel` (`Apply`، `WindStrength`، `Sway`، `CurrentWind`، `BendVector`، `Advance`، `Model`، `ModelStatus`، `LoadModelAsync`)، `GraphViewModel.ApplyToSceneCommand`، و در WPF: `ShaderProgram.SetMatrix3`، شیدرهای رأس با `WindGlsl` مشترک، `MainWindow` (`OnOpenModel`، `RebuildModel`، uniformهای باد). ۲۹۴ تست.
- **`GraphEvaluator.ToSettings` حالا به صحنه وصل است** (دکمه‌ی «Apply to scene»).
- شیدرها با `glslangValidator` (Khronos، بسته‌ی npm `glslang-validator-prebuilt-predownloaded`، باید `chmod +x` شود) کامپایل‌چک می‌شوند؛ اسکریپت اجرای ۱۳ رشته‌ها را از `Shaders.cs` درمی‌آورد و `{{WindGlsl}}` را جایگزین می‌کند. اگر شیدر عوض شد دوباره بزن.
- ماتریس نرمال با بردار سطری = **وارون و سپس ترانهاده** (اشتباه اول من: فقط وارون؛ تست گرفت).
- ایده‌های بعدی: نرمال نرم (میانگین سطوح) و ear clipping برای OBJ؛ `.mtl`؛ `IDialogService` به‌جای دیالوگ در code-behind؛ بازمحاسبه‌ی نرمال بعد از خمش؛ باد با نویز؛ هم‌ارزی خودکار `Bending` (C#) و `sway` (GLSL) (مثلاً آزمون با اجرای GLSL در یک رابط CPU یا مقایسه‌ی عددی در سایت).
- 🔜 بعدی: درس ۴۴ (glTF).

## یادداشت‌های مسیر (اضافه‌شده در اجرای ۱۴ — بازطراحی سایت، بدون درس تازه)
- این اجرا درس تازه ننوشت؛ فقط سایت با coss ui بازطراحی شد: فهرست درس‌ها نوار کناری راست، تنظیمات عرض سایت و جایگاه ستون متن، فونت‌های inline، فهرست خودکار از `LESSONS` (قبلاً نوار بالا فقط تا درس ۳۳ را داشت و ۳۴ تا ۴۳ در آن نبودند).
- سایت اکنون سورس جدا دارد (`site/`)؛ درس‌ها در `site/src/legacy/lessons.js`. کد درس = کد `/app` بدون تغییر ماند.
- ایده‌های بعدی سایت: جست‌وجوی متن کامل، «درس بعدی/قبلی» پایین هر درس، چاپ/PDF، تقسیم bundle (۱٫۹ مگابایت، لود تنبل ویجت‌ها).
- 🔜 بعدی: درس ۴۴ (glTF).

## یادداشت‌های مسیر (اضافه‌شده در اجرای ۱۵)
- درس‌های ۴۴ تا ۴۸ نوشته شدند. glTF دو درس شد (۴۴: GLB/accessor، ۴۵: نود و بارگذار)، پس شماره‌ی درس‌های بعدی یکی بالا رفت: کل **۵۲ درس**؛ پروفایل = ۴۹، حافظه = ۵۰، Instancing = ۵۱، دیباگ = ۵۲.
- `/app` حالا دارد: `TreeMaker.Core/Models/` (`GltfMesh`، `ModelLoader`)، `TreeMaker.Core/Docking/` (`DockNode`، `DockLayout`، `DockGeometry`، `DockFile`)، در WPF: AvalonDock در `MainWindow` (Viewport سند + پانل‌های Scene/Tree) با ذخیره‌ی چیدمان در `%AppData%\TreeMaker\layout.xml`. ۳۶۷ تست.
- بسته‌های تازه (pin): `SharpGLTF.Core` 1.0.7 (Core)، `Dirkster.AvalonDock`، `.Serializer.Xml`، `.Themes.VS2013` هر سه 5.1.0 (WPF). از نسخه‌ی ۵ سریال‌ساز AvalonDock بسته‌ی جداست.
- ایده‌های بعدی: نمای WPF برای مدل داکینگ خودمان؛ کشیدن جداکننده (`Ratio`)؛ خواندن `.gltf` متنی با فایل‌های بیرونی؛ متریال/بافت glTF؛ instancing برای نودهای هم‌مش (درس ۵۱)؛ آزمون با GLB واقعی از Blender.
- 🔜 بعدی: درس ۴۹ (پروفایل؛ ⚠ نسخه/سازگاری `dotnet-counters` و RenderDoc پیش از نوشتن بررسی شود).

## یادداشت‌های مسیر (اضافه‌شده در اجرای ۱۶)
- درس‌های ۴۹ تا ۵۲ نوشته شدند (فقط چهار درس مانده بود، نه پنج). **ROADMAP تمام شد: ۵۲ درس.**
- `/app` حالا دارد: `TreeMaker.Core/Diagnostics/` (`TreeMakerMetrics` با `Timing`، `GpuLedger`، `GpuResource`، `GpuSlot<T>`، `MeshValidator`، `GlError`)، `TreeMaker.Core/Rendering/Forest.cs`؛ در WPF: `InstanceBuffer`، `GlCheck`، `IndexedMesh`/`ColoredMesh`/`Texture2D`/`ShaderProgram` از `GpuResource` ارث می‌برند، `UseInstances`/`DrawInstanced`، دو شیدر رأس نمونه‌ای، کش مکان uniform با هشدار `-1` (Debug)، اسلایدر «Forest trees» و جعبه‌ی «Instancing». **۴۰۸ تست.**
- ابزارها: `tools/smoke-jsdom.mjs` (جایگزین وقتی Chromium اجرا نمی‌شود)؛ `tools/smoke-site.mjs` اکنون تا درس ۵۲.
- ایده‌های بعدی (هیچ‌کدام در این دوره نیست): نمای WPF برای مدل داکینگ خودمان؛ `KHR_debug` (`GL.DebugMessageCallback`) و بررسی در دسترس‌بودنش در GL 3.3؛ بهینه‌سازی تجزیه‌ی OBJ **بعد از** اندازه‌گیری (۹۰٬۰۰۰ چهارضلعی ≈ ۲۴۰–۴۶۵ ms)؛ اندازه‌گیری واقعی `treemaker.frame.duration` با ۵۰۰۰ درخت در دو حالت؛ instancing با چند مش (LOD)؛ `.gltf` متنی؛ آزمون با GLB واقعی؛ آزادسازی منابع در بستن پنجره (بررسی زمینه‌ی GL)؛ نمایش `FrameMs` در رابط.
- 🔜 بعدی: ندارد. اجرای بعدی باید ROADMAP را گسترش دهد (با موافقت صاحب دوره) یا فقط تست و ایرادگیری کند (WPF و GPU هنوز اجرا نشده‌اند).
