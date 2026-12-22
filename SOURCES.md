# SOURCES.md — منابع و وضعیت تأیید

برچسب‌ها: ✅ در همین اجرا باز و خوانده شد · ⚠ از حافظه یا منبع دست‌دوم، تأیید نشده · 🧪 فقط با ساخت/اجرای واقعی قابل تأیید است.

## نسخه‌ی پکیج‌ها (pin‌شده در `app/TreeMaker/TreeMaker.csproj`، `app/TreeMaker.Core/TreeMaker.Core.csproj` و `app/TreeMaker.Tests/TreeMaker.Tests.csproj`)
| پکیج | نسخه | وضعیت | منبع |
|---|---|---|---|
| OpenTK.GLWpfControl | 4.3.6 | ✅ آخرین نسخه‌ی پایدار در صفحه‌ی NuGet (۲۰۲۶/۰۲/۲۸). نسخه‌های 4.3.5 و 4.3.0 با برچسب «critical bugs» deprecated هستند؛ 5.0.0-pre.1 پیش‌انتشار است و استفاده نشد. | https://www.nuget.org/packages/OpenTK.GLWpfControl |
| OpenTK | 4.9.4 | ✅ وابستگی GLWpfControl 4.3.6 بازه‌ی `>= 4.9.4 && < 5.0.0` است. | همان صفحه |
| CommunityToolkit.Mvvm | 8.4.2 | ✅ آخرین نسخه‌ی پایدار در NuGet (۲۰۲۶/۰۳/۲۵). ✅ restore و build روی `net11.0-windows` با SDK 11.0.101 بدون خطا و هشدار انجام شد. (اجرای ۴) از درس ۶ در کد استفاده می‌شود و به‌عنوان `PackageReference` با همان نسخه‌ی pin‌شده به `TreeMaker.Tests` هم اضافه شد؛ ۲۴ تست روی لینوکس سبز است. اجرای WPF انجام نشد. | https://www.nuget.org/packages/CommunityToolkit.Mvvm |
| OpenTK.Mathematics (از درس ۱۱ در `TreeMaker.Core`؛ قبلش در پروژه‌ی تست) | 4.9.4 | ✅ در API رسمی NuGet هست؛ همان نسخه‌ی OpenTK. restore و تست روی لینوکس کار کرد. | https://www.nuget.org/packages/OpenTK.Mathematics |
| xunit.v3.mtp-v2 | 4.0.4 | ✅ آخرین نسخه‌ی پایدار xunit.v3 در API رسمی NuGet (`v3-flatcontainer/xunit.v3/index.json`)؛ قالب رسمی `xunit.v3.templates@4.0.4` همین پکیج را در csproj گذاشت. | https://www.nuget.org/packages/xunit.v3 |

## .NET 11 و C# 15
- ✅ C# 15 پیش‌فرض پروژه‌هایی است که `net11.0` را هدف می‌گیرند؛ ویژگی‌ها: extension indexers، labeled break/continue، closed hierarchies، collection expression arguments، union types؛ «memory safety» نیاز به `LangVersion=preview` دارد. https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/csharp-15 (فقط خلاصه‌ی نتیجه‌ی جست‌وجو خوانده شد، نه کل صفحه.)
- ✅ (اجرای ۲) `releases-index.json` رسمی مایکروسافت کانال 11.0 را «active / sts» با آخرین SDK برابر **11.0.101** نشان می‌دهد؛ SDK با `dotnet-install.sh --version 11.0.101` نصب و `dotnet build` واقعی اجرا شد.
- ⚠ تاریخ انتشار .NET 11 (۱۰ نوامبر ۲۰۲۶) و پشتیبانی STS از **منابع دست‌دوم** (devopen.io، techtimes.com) آمده؛ قبل از اتکا به آن https://dotnet.microsoft.com/download/dotnet/11.0 را ببین.
- ✅ (اجرای ۲) با SDK 11.0.101 روی لینوکس: `dotnet build app/TreeMaker/TreeMaker.csproj -p:EnableWindowsTargeting=true` ← ۰ خطا، ۰ هشدار.

## درس ۱
- ✅ GLWpfControl: `Start(GLWpfControlSettings)`، رویداد `Render` از نوع `Action<TimeSpan>`، «Bind to Render only after Start»، و ویژگی‌های `FrameBufferWidth/Height` (پیکسل واقعی فریم‌بافر؛ برای `glViewport`)، همچنین `RenderContinuously`. https://github.com/opentk/GLWpfControl (README، `GLWpfControl.cs`، RELEASE_NOTES.md)
- ✅ فضای نام XAML `clr-namespace:OpenTK.Wpf;assembly=GLWpfControl`: از مثال رسمی/ایشو در مخزن GLWpfControl.
- ✅ OpenTK: `GL.ClearColor`، `GL.Clear`، ساخت، کامپایل و لینک شیدر، `GL.GetShader/GetProgram`، `GetShaderInfoLog/GetProgramInfoLog`، VBO/VAO، `GL.VertexAttribPointer`، `GL.DrawArrays`، `GL.Viewport`. https://opentk.net/learn/chapter1/2-hello-triangle.html
- ⚠ «ساخت شیدر در OpenGL به context فعال نیاز دارد» و «در core profile بدون VAO چیزی رسم نمی‌شود» (مورد دوم در صفحه‌ی بالا هم آمده ✅). مرجع تکمیلی پیشنهادی: https://www.khronos.org/opengl/wiki/Shader_Compilation و https://www.khronos.org/opengl/wiki/Vertex_Specification — این دو صفحه در این اجرا باز نشدند.
- 🧪 اینکه `MajorVersion=3, MinorVersion=3` در GLWpfControlSettings یک context با GLSL 330 می‌سازد روی GPU شما: اجرا نشد.

## درس ۲
- ✅ OpenTK ماتریس‌ها را **سطری (row-major)** نگه می‌دارد؛ ضرب ترکیبی از چپ به راست `model * view * projection`؛ `GL.UniformMatrix4(location, true, ref m)` و `gl_Position = vec4(aPos,1.0) * uMatrix`; `MathHelper.DegreesToRadians`. https://opentk.net/learn/chapter1/7-transformations.html
- ✅ (اجرای ۲) `Matrix4.CreatePerspectiveFieldOfView(fovy, aspect, near, far)` در صفحه‌ی coordinate-systems آموزش OpenTK آمده است؛ `Matrix4.LookAt(Vector3, Vector3, Vector3)` با build واقعی کامپایل شد و تست `View_PutsTargetStraightAheadAtDistance` ثابت کرد هدف در فضای View در `(0,0,-Distance)` است. (صفحه‌ی camera آموزش، که LookAt را توضیح می‌دهد، باز نشد.)
- ✅/⚠ (اجرای ۲) «LookAt وقتی جهت نگاه با up موازی است»: با `Pitch = MathF.PI/2` اجرا شد و ماتریس **NaN نشد** (مقدار float دقیقاً موازی نیست؛ ماتریس متناهی ولی از نظر عددی ناپایدار است و جهت «راست» دوربین به خطای گرد‌کردن بستگی دارد). پس عبارت درس ۲ و کوییزش («خراب می‌شود») درست ولی سخت‌گیرانه است؛ دلیل محدودکردن Pitch همچنان معتبر است. در درس‌ها بازنویسی نشد.
- دموی WebGL در سایت ماتریس‌های **ستونی** (قرارداد gl-matrix/WebGL) دارد، نه سطری مثل OpenTK. سایت همین تفاوت را صریح می‌گوید.

## ابزارهای سایت
- WebGL 1: https://registry.khronos.org/webgl/specs/latest/1.0/ ⚠ (از حافظه؛ API استفاده‌شده ساده و پایدار است: `createShader`، `shaderSource`، `compileShader`، `getShaderParameter`، `createProgram`، `linkProgram`، `drawArrays`).

## درس ۳
- ✅ OpenTK Transformations (بازخوانی کامل): `Matrix4.CreateTranslation/CreateScale/CreateRotationZ`، `vec *= trans`، ماتریس سطری، `w=1` نقطه و `w=0` جهت، `MathHelper.DegreesToRadians`، گیمبال‌لاک. https://opentk.net/learn/chapter1/7-transformations.html
- ⚠→✅ **ناهماهنگی خود آموزش OpenTK:** متن می‌گوید ماتریس‌ها را «از راست به چپ» بخوان، ولی کد آن (`vec *= trans`، `rotation * scale`) بردار **سطری** است. در درس با تست اجراشده حل شد: `p * s * t` ← ۳ و `p * t * s` ← ۴؛ یعنی ماتریس چپ‌تر اول اعمال می‌شود.
- ✅ `Matrix4.CreateRotationY` با زاویه‌ی ۹۰° نقطه‌ی (1,0,0) را به (0,0,-1) می‌برد (تست `Yaw90_TurnsPlusXIntoMinusZ`، اجراشده).
- ✅ OpenTK Coordinate Systems: model/view/projection، دستگاه راست‌دست، دوربین به سمت -Z، `CreatePerspectiveFieldOfView`، `vec4 * model * view * projection`. https://opentk.net/learn/chapter1/8-coordinate-systems.html
- ✅ xUnit.net v3 Getting Started: پروژه‌ی `OutputType=Exe`، `dotnet run`، `[Fact]/[Theory]`، `dotnet test` با Microsoft Testing Platform. https://xunit.net/docs/getting-started/v3/getting-started
- ✅ اجرای واقعی: `dotnet test --project app/TreeMaker.Tests` و `dotnet run --project app/TreeMaker.Tests`، هر دو روی لینوکس سبز.
- ⚠ مستند Microsoft Learn درباره‌ی `global.json` (`"test": {"runner": "Microsoft.Testing.Platform"}`) باز نشد؛ فایل را قالب رسمی `xunit3` ساخت و کار کرد.
- ⚠ «ProjectReference از پروژه‌ی net11.0 به net11.0-windows روی لینوکس نمی‌شود»: استدلال بر پایه‌ی اینکه WPF روی لینوکس نیست؛ پیام خطای دقیق آزموده نشد.
- ⚠ نام `Transform` ممکن است با `System.Windows.Media.Transform` در فایل‌های دارای آن using ابهام بسازد؛ در پروژه رخ نداد (از حافظه).

## درس ۴
- ✅ OpenTK Element Buffer Objects: `GL.DrawElements(PrimitiveType.Triangles, indices.Length, DrawElementsType.UnsignedInt, 0)`؛ «اتصال element array buffer فقط وقتی VAO فعال است؛ VAO مالک آن شکاف است». https://opentk.net/learn/chapter1/3-element-buffer-objects.html
- ✅ OpenTK Basic Lighting: ambient + diffuse، `max(dot(norm, lightDir), 0.0)`، ماتریس نرمال = ترانهاده‌ی وارون بخش بالا-چپ ماتریس مدل (برای مقیاس غیریکنواخت). https://opentk.net/learn/chapter2/2-basic-lighting.html
- ✅ اجرای واقعی: ۱۵ تست روی `Primitives.Cube` و دوربین و Transform سبز؛ شامل «۲۴ رأس و ۳۶ ایندکس»، «نرمال‌ها واحد»، «جهت مثلث با نرمال ذخیره‌شده یکی است».
- ✅ `GL.Uniform3(int, Vector3)` در OpenTK 4.9.4 کامپایل شد (فراخوانی اجرا نشد).
- ⚠ Khronos Vertex Specification: خطای HTTP 403؛ ادعای «VAO وضعیت element array buffer را نگه می‌دارد» از آموزش OpenTK آمده نه Khronos.
- ⚠ «وجه جلو در OpenGL به‌صورت پیش‌فرض پادساعت‌گرد است»: از حافظه. culling روشن نشد؛ تست فقط هم‌جهتی با نرمال ذخیره‌شده را می‌سنجد.
- 🧪 شیدرهای `LitVertex/LitFragment` روی GPU کامپایل/اجرا نشدند (لینوکس بدون WPF/GL)؛ GLSL از روی آموزش OpenTK نوشته و هماهنگ با ضرب سطری ماتریس شد.

## درس ۵ (Git؛ کد `/app` عوض نشد)
- ✅ Pro Git — Tagging: tag سبک و توضیح‌دار (`-a -m`)، «توصیه می‌شود annotated باشد»، tag بعداً با hash، `git push` به‌طور پیش‌فرض tag نمی‌فرستد (`git push origin <tag>`)، `git tag -d`، detached HEAD و «commit جدید به هیچ شاخه‌ای تعلق ندارد». https://git-scm.com/book/en/v2/Git-Basics-Tagging
- ✅ Pro Git — Branches in a Nutshell: «شاخه یک اشاره‌گر سبک و متحرک به یک commit است»، `git log --oneline --decorate --graph --all`، از Git 2.23 `git switch` / `git switch -c` / `git switch -`. https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell
- ✅ git-switch: `-c`، `--detach`، `-` ، پیام `error: You have local changes to '…'; not switching branches.`، «برای نگه‌داشتن کار در detached: `git switch -c`». https://git-scm.com/docs/git-switch
- ✅ gitcredentials: ترتیب درخواست رمز (`GIT_ASKPASS` ← `core.askPass` ← `SSH_ASKPASS` ← ترمینال)، «برنامه با پرسش صدا زده می‌شود و پاسخ از stdout خوانده می‌شود»، helperهای امن (libsecret، osxkeychain، wincred، Git Credential Manager). https://git-scm.com/docs/gitcredentials
- ✅ Git Credential Manager — configuration: `git config --global credential.helper manager`. https://github.com/git-ecosystem/git-credential-manager/blob/main/docs/configuration.md
- ✅ اجرای واقعی روی مخزن موقت و یک clone از همین مخزن، با Git 2.39.5 (لینوکس): `status` پس از edit→add→edit (هر دو بخش Changes to be committed و not staged)، `diff` / `diff --staged` (هر کدام فقط نسخه‌ی خودش)، commit فقط نسخه‌ی staged را می‌گیرد، `restore --staged` ویرایش را نگه می‌دارد، `add -p`، `git init -b main`، `.gitignore` روی فایل از قبل track‌شده اثر ندارد و `git rm --cached` لازم است، `git tag -a` / «tag already exists»، `switch --detach` و `switch -`، `branch -d` روی شاخه‌ی merge‌نشده امتناع می‌کند و `-D` پاک می‌کند، merge با `Fast-forward` وقتی main جلو نرفته و `Merge made by the 'ort' strategy` وقتی هر دو جلو رفته‌اند، `git config --get remote.origin.url` توکن (ساختگی) داخل آدرس را عیناً برمی‌گرداند، `grep` بدون تطابق با کد خروج ۱.
- ✅ اسکریپت `askpass.sh` درس: خروجی‌اش برای پرسش `Username…` مقدار `GH_USER` و برای پرسش دیگر `GH_TOKEN` است (آزموده شد). ✅ استفاده‌ی واقعی: push همین اجرا به GitHub با `GIT_ASKPASS` + متغیر محیطی از لینوکس موفق شد (آدرس remote بدون توکن ماند).
- ⚠ Pro Git — Recording Changes و صفحه‌ی git-restore: باز نشد. رفتار `add`/`diff`/`restore`/`add -p` فقط با اجرای واقعی تأیید شد.
- ⚠ «حذف فایل در commit بعدی، توکن را از تاریخچه‌ی push‌شده پاک نمی‌کند»: منطق عمومی Git؛ صفحه‌ی GitHub Docs «Removing sensitive data from a repository» باز نشد (در درس با ⚠ آمده).
- 🧪 Git Credential Manager روی ویندوز و `GIT_ASKPASS` روی PowerShell اجرا نشد.
- ✅ SDK: `dotnet build` و ۱۵ تست با SDK 11.0.101 (لینوکس) روی `/app` بدون تغییر سبز ماند (۰ هشدار، ۰ خطا).

## درس ۶ (ObservableObject، DataContext، اولین ViewModel)
- ✅ ObservableObject — Microsoft Learn: `INotifyPropertyChanged`، `SetProperty`، `[CallerMemberName]`. https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/observableobject
- ✅ XML مستندات داخل پکیج `CommunityToolkit.Mvvm` 8.4.2 (فایل `lib/net8.0-windows10.0.17763/CommunityToolkit.Mvvm.xml` در کش NuGet): `SetProperty<T>(ref T, T, string)` فقط در صورت تغییر مقدار `PropertyChanging`/`PropertyChanged` را می‌فرستد و `true` برمی‌گرداند.
- ✅ FrameworkElement.DataContext: ارث‌بری مقدار از نزدیک‌ترین والد؛ جایگزین‌ها `ElementName`/`Source`/`RelativeSource`. https://learn.microsoft.com/en-us/dotnet/api/system.windows.frameworkelement.datacontext?view=windowsdesktop-9.0
- ✅ اجرای واقعی (لینوکس، SDK 11.0.101): `dotnet build app/TreeMaker/TreeMaker.csproj -p:EnableWindowsTargeting=true --no-incremental` ← ۰ خطا و ۰ هشدار؛ `MainWindow.baml` (کامپایل XAML) ساخته شد. ۳ تست جدید `SceneViewModelTests` سبز (مجموع ۱۸).
- ⚠ «اسلایدر داخل Grid والد، با کشیدن دوربین را هم می‌چرخاند» (رویداد ماوس bubbling): استدلال از دانش عمومی WPF؛ صفحه‌ی Routed Events باز نشد و اجرا نشد. طراحی (اسلایدر بیرون از `Viewport`) هر دو حالت را امن می‌کند.
- ⚠ «`MessageBox` در پروژه‌ی تست `net11.0` کامپایل نمی‌شود» (ویجت حدس‌زدن): از `TargetFramework`؛ عمداً امتحان نشد.
- 🧪 اجرای WPF: اسلایدر، Binding و چرخش مکعب روی ویندوز دیده نشد. تبدیل `double` ← `float` عمداً در رندر (`(float)_vm.CubeSpeed`) انجام می‌شود تا Binding روی `double` بماند.

## درس ۷ (Binding: Mode، UpdateSourceTrigger، ویژگی محاسبه‌شده)
- ✅ BindingMode: TwoWay/OneWay/OneTime/OneWayToSource/Default؛ ویژگی‌های قابل‌ویرایش معمولاً پیش‌فرض دوطرفه‌اند. https://learn.microsoft.com/en-us/dotnet/api/system.windows.data.bindingmode?view=windowsdesktop-9.0
- ✅ UpdateSourceTrigger: Default/PropertyChanged/LostFocus/Explicit؛ پیش‌فرض بیشتر ویژگی‌ها `PropertyChanged` ولی `TextBox.Text` برابر `LostFocus` است؛ `UpdateSource()` برای Explicit. https://learn.microsoft.com/en-us/dotnet/api/system.windows.data.updatesourcetrigger?view=windowsdesktop-9.0
- ✅ اجرای واقعی: build ۰ خطا/۰ هشدار با XAML شامل `TextBox`، `TextBlock` و `StringFormat`؛ تست جدید `ChangingSpeed_AlsoNotifiesTheDerivedProperty` سبز (مجموع ۱۹)؛ تست قدیمی `Assert.Single` به `Assert.Contains` تغییر کرد چون حالا دو رویداد می‌آید.
- ⚠ گرامر `StringFormat='{}{0:F1} rev/min'` (`{}` اول رشته)، رفتار خطای تبدیل متن به عدد (خطای اعتبارسنجی، منبع دست‌نخورده)، `TwoWay` روی ویژگی بدون setter، و لاگ «BindingExpression path error» برای نام اشتباه: از دانش عمومی WPF؛ صفحه‌ها باز نشد و اجرا نشد. کامپایل XAML فقط نحو را می‌سنجد، نه مسیر Binding را.
- 🧪 فرهنگ (culture) و جداکننده‌ی اعشار فارسی هنگام تایپ در `TextBox` تست نشد.
- ✅ شبیه‌ساز `bindSim` سایت با jsdom برای هر چهار Mode و سه Trigger آزموده شد (مقدارهای واقعی منبع/هدف چک شدند)؛ این شبیه‌ساز «مدل ذهنی» است نه WPF واقعی.

## درس ۸ (Command: RelayCommand و CanExecute)
- ✅ RelayCommand — Microsoft Learn (راهنما و صفحه‌ی API): `RelayCommand(Action)`، `RelayCommand(Action, Func<bool>)`، `CanExecute`، `Execute`، `NotifyCanExecuteChanged`، رویداد `CanExecuteChanged`. https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/relaycommand و https://learn.microsoft.com/en-us/dotnet/api/communitytoolkit.mvvm.input.relaycommand?view=win-comm-toolkit-dotnet-8.4
- ✅ ICommand (Execute، CanExecute، CanExecuteChanged). https://learn.microsoft.com/en-us/dotnet/api/system.windows.input.icommand?view=windowsdesktop-9.0
- ✅ XML پکیج 8.4.2: `[NotifyCanExecuteChangedFor]` در `[ObservableProperty]` همان `IRelayCommand.NotifyCanExecuteChanged()` را صدا می‌زند (برای درس ۱۰).
- ✅ تست‌های واقعی (لینوکس): `Execute` در `RelayCommand` شرط `CanExecute` را چک نمی‌کند (`LibraryFact_ExecuteDoesNotCheckCanExecute`)؛ یک بار `Execute` روی Reset دقیقاً یک `CanExecuteChanged` (از setter) می‌دهد؛ تغییر سرعت `ResetCommand` را فعال و دقیقاً یک رویداد می‌دهد. مجموع ۲۴ تست سبز.
- ⚠ «Button فعال/غیرفعال‌شدنش را از CanExecute می‌گیرد و فقط با CanExecuteChanged دوباره می‌پرسد»: از دانش عمومی WPF؛ صفحه‌ی Commanding Overview باز نشد و روی ویندوز اجرا نشد. (در پکیج، `RelayCommand` خودش به `CommandManager.RequerySuggested` وصل نیست؛ این را از مستندات صفحه‌ی RelayCommand که فقط `NotifyCanExecuteChanged` را نام می‌برد نتیجه گرفته‌ایم، نه از سورس.)
- 🧪 اجرای WPF: دکمه‌ی Pause/Reset روی ویندوز دیده نشد.

## درس ۹ (Converter: IValueConverter)
- ✅ IValueConverter — Microsoft Learn: `Convert`/`ConvertBack`، پارامتر `culture` و `parameter`. https://learn.microsoft.com/en-us/dotnet/api/system.windows.data.ivalueconverter?view=windowsdesktop-9.0
- ✅ BooleanToVisibilityConverter — Microsoft Learn: `true`→`Visible`، `false`→`Collapsed`؛ `ConvertBack`: `Visible`→`true`. https://learn.microsoft.com/en-us/dotnet/api/system.windows.controls.booleantovisibilityconverter?view=windowsdesktop-9.0
- ✅ Data binding overview (WPF) — بخش «Data conversion»: سناریوهای مبدل (فرهنگ، تغییر ویژگی دیگر مثل رنگ، MultiBinding). https://learn.microsoft.com/en-us/dotnet/desktop/wpf/data/?view=netdesktop-9.0
- ✅ BindingMode — تعریف `OneWay` (فقط منبع←هدف) و `OneWayToSource`. https://learn.microsoft.com/en-us/dotnet/api/system.windows.data.bindingmode?view=windowsdesktop-9.0 (نتیجه‌ی «پس ConvertBack در OneWay صدا نمی‌خورد» استنتاج است، نه جمله‌ی مستقیم.)
- ✅ StaticResource Markup Extension — ارجاع رو به جلو (منبعی که پایین‌تر تعریف شده) پشتیبانی نمی‌شود. https://learn.microsoft.com/en-us/dotnet/desktop/wpf/advanced/staticresource-markup-extension?view=netdesktop-9.0
- ✅ DependencyProperty.UnsetValue (مقدار نگهبان، نه null) و Binding.DoNothing (دستور به موتور Binding که کاری نکند، حتی FallbackValue را هم استفاده نکند). https://learn.microsoft.com/en-us/dotnet/api/system.windows.dependencyproperty.unsetvalue?view=windowsdesktop-9.0
- ⚠ «`Freeze()` برس را ارزان‌تر و امن برای اشتراک می‌کند»: صفحه‌ی Freezable Objects Overview خوانده نشد (دانش عمومی). «Convert که UnsetValue برگرداند، Binding از FallbackValue/مقدار پیش‌فرض استفاده می‌کند»: از مستندات DoNothing استنباط شد، اجرا نشد.
- ⚠ «پیش‌فرض Binding برای `Foreground` یک‌طرفه است» و «کلاس مبدل برای XAML باید public با سازنده‌ی بدون پارامتر باشد»: دانش عمومی.
- ✅ اجرای واقعی (لینوکس): build ۰ خطا/۰ هشدار با XAML شامل `Window.Resources`، `conv:` و دو Binding با Converter (`MainWindow.baml` تولید شد و نام `SpeedToBrush` در آن هست). ۲۴ تست سبز (ViewModel دست نخورد).
- 🧪 Converter تست واحد ندارد (به WPF وابسته است؛ پروژه‌ی تست `net11.0`). رنگ و Visibility واقعی روی ویندوز دیده نشد. پاسخ تمرین (`InverseBooleanConverter`) در یک نسخه‌ی موقت از برنامه build شد.

## درس ۱۰ ([ObservableProperty] روی partial property، [RelayCommand]، کلیدواژه‌ی field)
- ✅ ObservableProperty attribute — Microsoft Learn: `[NotifyPropertyChangedFor]`، `[NotifyCanExecuteChangedFor]`، partial methodهای `OnXxxChanging/Changed`؛ هدف نمونه‌ها «فیلد» است (صفحه‌ی مستندات هنوز نسخه‌ی partial property را ندارد). https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/generators/observableproperty
- ✅ Announcing .NET Community Toolkit 8.4 — partial property، استفاده‌ی کد تولیدشده از `field`، خطاهای MVVMTK0041/0042/0043/0044/0052. https://devblogs.microsoft.com/dotnet/announcing-the-dotnet-community-toolkit-840/
- ✅ MVVMTK0041 — `LangVersion=preview` برای partial property (نسخه‌های قبل از 8.4.1/8.4.2). https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/generators/errors/mvvmtk0041
- ✅ RelayCommand attribute — Microsoft Learn: نام فرمان = نام متد + `Command` (پیشوند `On` و پسوند `Async` حذف می‌شود)، `CanExecute = nameof(...)`. https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/generators/relaycommand
- ✅ The `field` contextual keyword (C# 14) — Microsoft Learn. https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/field
- ⚠ «در 8.4.2 `ObservableProperty` روی partial property دیگر `preview` نمی‌خواهد»: فقط از متنِ نقل‌شده‌ی یادداشت انتشار در توضیح یک PR (جستجوی وب) دیدم؛ صفحه‌ی Release در GitHub مستقیم خوانده نشد. شاهد خودمان: build با SDK 11.0.101 و بدون `LangVersion` سبز شد.
- ✅ اجرای واقعی (لینوکس): کد تولیدشده با `EmitCompilerGeneratedFiles` ساخته و خوانده شد (`app/snapshots/lesson-10/SceneViewModel.g.cs.txt`). ترتیب setter: مقایسه ← `OnXxxChanging` ← `OnPropertyChanging` ← `field = value` ← `OnXxxChanged` ← `OnPropertyChanged` (ویژگی و وابسته‌ها) ← `NotifyCanExecuteChanged`. فرمان با `??=` تنبل ساخته می‌شود.
- ✅ ۲۴ تست قدیمی بدون تغییر سبز ماندند + ۲ تست تازه = ۲۶. پروژه‌ی آزمایشی: مقداردهی اولیه‌ی partial property از setter نمی‌گذرد (`OnCubeSpeedChanged` بعد از ساخت ۰ بار صدا خورد)؛ پاسخ تمرین (`field` + `Math.Clamp`) اجرا شد: ۹۹۹←۱۸۰ (۲ اعلام)، دوباره ۱۸۰ (۰ اعلام)، ۵-←۰.
- ⚠ سرتیتر `GeneratedCode` در فایل تولیدشده «8.4.0.0» می‌نویسد، ولی پکیج pin‌شده 8.4.2 است؛ علتش (نسخه‌ی اسمبلی تولیدکننده) بررسی نشد. ⚠ قاعده‌ی «مقدار اولیه‌ی ویژگی از setter نمی‌گذرد» از صفحه‌ی مرجع C# خوانده نشد (فقط مشاهده‌ی خودمان).
- 🧪 Binding XAML به فرمان‌های تولیدشده روی ویندوز دیده نشد (نام‌ها همان قبلی‌اند و build سبز است).

## درس ۱۱ (TreeMaker.Core، پارامترهای صحنه، Observer)
- ✅ INotifyPropertyChanged — Microsoft Learn: اعلان تغییر برای کلاینت‌های Binding. https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.inotifypropertychanged?view=net-9.0
- ✅ Observer design pattern — Microsoft Learn: اعلان مبتنی بر push؛ provider و observer. https://learn.microsoft.com/en-us/dotnet/standard/events/observer-design-pattern
- ✅ MSBuild common items: `ProjectReference`. https://learn.microsoft.com/en-us/visualstudio/msbuild/common-msbuild-project-items?view=vs-2022
- ⚠ «بدون `-=` ناشر به مشترک ارجاع نگه می‌دارد (نشت)»: دانش عمومی .NET؛ صفحه‌ی «subscribe/unsubscribe» فقط ساختارش دیده شد. ⚠ پیش‌فرض Binding برای `Slider.Value` و `CheckBox.IsChecked` دوطرفه است، ترتیب چیدن `DockPanel`، و اینکه رویداد `Render` کنترل روی نخ رابط است: دانش عمومی/بررسی‌نشده.
- ✅ اجرای واقعی (لینوکس): انتقال ۵ فایل به `app/TreeMaker.Core` (`net11.0`)، فضای نام‌ها عوض نشد؛ build برنامه (WPF + Core) ۰ خطا/۰ هشدار، ۲۸ تست سبز (۲۶ + ۲ جدید). خطای واقعی هنگام انتقال: `CS2001` وقتی `Compile Include`های قدیمی در csproj تست ماندند. پاسخ تمرین (`UpdateTitle`) در یک نسخه‌ی موقت build شد.
- 🧪 تغییر ارتفاع مکعب، پنهان‌شدن گرید و جای مکعب روی گرید (`Position.Y = 0.5 × h`) فقط از روی کد؛ اجرای WPF + OpenGL روی ویندوز نشد.

## ابزارهای سایت (اجرای ۵)
- ✅ `node tools/check-site.mjs`: درس‌های ۹ تا ۱۱ هم هر خط کدشان را در `/app` یا snapshot پیدا می‌کنند (شامل `SceneViewModel.g.cs.txt`).
- ✅ jsdom (۵۹ بررسی تعاملی، خارج از مخزن): درس‌های ۱ تا ۱۱ بدون خطای JS باز می‌شوند؛ `convSim`، `genSim`، `obsSim` و همه‌ی حدس‌ها؛ سه ویجت مرتب‌کردن ترتیب درست را می‌پذیرند و ترتیب معکوس را رد می‌کنند. WebGL/canvas و ظاهر واقعی در jsdom نیست.

## درس ۱۲ (Style، Trigger، DataTrigger، MultiTrigger)
- ✅ Styles and templates — Microsoft Learn (متن خام صفحه از مخزن `dotnet/docs-desktop`، `ms.date 03/20/2026`): Style ضمنی و کلیددار، Trigger، `DataTrigger`، `MultiTrigger`. https://learn.microsoft.com/en-us/dotnet/desktop/wpf/controls/styles-templates-overview
- ✅ Create a style for a control — Microsoft Learn: بدون `x:Key` ضمنی است؛ با `x:Key` خودکار اعمال نمی‌شود؛ `BasedOn="{StaticResource {x:Type TextBlock}}"`. https://learn.microsoft.com/en-us/dotnet/desktop/wpf/controls/how-to-create-apply-style
- ✅ Dependency property value precedence — Microsoft Learn: مقدار محلی (حتی از Binding/منبع) > Style Trigger > Style Setter؛ همان صفحه مثال Background قرمز محلی با hover زرد را دارد. https://learn.microsoft.com/en-us/dotnet/desktop/wpf/properties/dependency-property-value-precedence
- ✅ مستندات API در `Microsoft.WindowsDesktop.App.Ref 11.0.1` (فایل‌های `PresentationFramework.xml`): `MultiTrigger.Conditions`، `DataTrigger.Binding`، `Style.BasedOn`، `ResourceDictionary.Source`/`MergedDictionaries`.
- ✅ اجرای واقعی (لینوکس): build WPF با XAML تازه ۰ خطا/۰ هشدار. **آزمایش‌شده:** `Paddingg` ← `MC4005`؛ `Buttonn` ← `MC3066`؛ ولی `Value="DodgerBluee"` و `{StaticResource PanelRoww}` ← ۰ خطا (خطا فقط هنگام اجرا).
- ⚠ از حافظه و تأییدنشده: `IsMouseOver` روی کنترل غیرفعال هم true می‌شود؛ قالب پیش‌فرض Button برای hover پس‌زمینه‌ی خودش را می‌کشد (برای همین `Foreground` را انتخاب کردیم)؛ قالب پیش‌فرض Button غیرفعال را با Trigger خاکستری می‌کند (در شبیه‌ساز درس)؛ Style ضمنی `TextBlock` به متن داخل Button/ComboBox هم می‌رسد؛ Binding با مسیر غلط فقط در خروجی اشکال‌زدا پیام می‌دهد.
- 🧪 hover، MultiTrigger، DataTrigger و کم‌رنگ‌شدن هنگام توقف روی ویندوز دیده نشد.

## درس ۱۳ (ResourceDictionary، MergedDictionaries، تست کلید منبع)
- ✅ Merged resource dictionaries — Microsoft Learn: نحو، «آخرین دیکشنری برنده»، جای آن‌ها در جست‌وجو (درست بعد از دیکشنری اصلی)، مسیر نسبی برای منابع کامپایل‌شده، Embedded Resource ممنوع. https://learn.microsoft.com/en-us/dotnet/desktop/wpf/systems/xaml-resources-merged-dictionaries
- ✅ XAML resources overview — Microsoft Learn: ترتیب جست‌وجو (عنصر ← والدها ← Application)، ایستا در برابر پویا، ارجاع به رو ممنوع. https://learn.microsoft.com/en-us/dotnet/desktop/wpf/systems/xaml-resources-overview
- ✅ StaticResource و DynamicResource markup extension — Microsoft Learn (متن خام).
- ✅ اجرای واقعی (لینوکس): فایل‌های `Palette.xaml` و `Controls.xaml` بدون تغییر csproj کامپایل شدند (`.baml` در `obj`). `XamlResourceTests`: ۳ تست؛ **آزمون جهش:** `Brush.Mutted` در `Controls.xaml` ← build ۰ خطا ولی تست شکست خورد (`Collection: ["Brush.Mutted"]`). تمرین (`Brush.Danger` + `ErrorText`) روی کپی موقت build و تست شد.
- ⚠ `StaticResource` از یک دیکشنری ادغام‌شده به دیکشنری هم‌ردیفش روی ویندوز امتحان نشد؛ برای همین رنگ‌های Palette با `DynamicResource` خوانده می‌شوند. نام دقیق استثنای `Source` اشتباه از حافظه است.
- 🧪 بارگذاری واقعی فایل‌های ادغام‌شده هنگام اجرا روی ویندوز دیده نشد.

## درس ۱۴ (تم روشن/تیره، DynamicResource، ScenePalette)
- ✅ DynamicResource markup extension و XAML resources overview: «تم‌های سطح برنامه که می‌توانند عوض شوند» جای پویا هستند؛ ایستا دوباره ارزیابی نمی‌شود. How to: use an application-scope resource dictionary: «swapping entire resource dictionaries ... application-scope themes». https://learn.microsoft.com/en-us/dotnet/desktop/wpf/app-development/how-to-use-an-application-scope-resource-dictionary
- ✅ WCAG 2.1 (W3C، خوانده شد): نسبت کنتراست `(L1+0.05)/(L2+0.05)`، روشنایی نسبی `0.2126R+0.7152G+0.0722B`، حداقل ۴٫۵:۱ (AA)، ثابت `0.04045` (پیش از مه ۲۰۲۱ `0.03928` بود). https://www.w3.org/TR/WCAG21/
- ✅ اجرای واقعی (لینوکس): build ۰ خطا/۰ هشدار، ۳۵ تست سبز (۲۸ + ۳ + ۴ جدید). آزمون جهش: حذف `Brush.Muted` از `Light.xaml` ← `LightAndDarkThemes_DefineExactlyTheSameKeys` شکست خورد. تمرین کنتراست جداگانه اجرا شد (۳۷ تست)؛ نسبت‌ها در پاسخ تمرین آمده است (کمترین: Muted روشن ۴٫۵۸).
- ⚠ `Application.Current.Resources.MergedDictionaries[0] = ...` همه‌ی `DynamicResource`ها را به‌روز می‌کند؟ مستندات فقط عوض‌کردن دیکشنری‌های سطح برنامه را برای تم می‌گوید؛ عوض‌کردن یک عضو را ندیدم. `Uri` نسبی در کد برای `ResourceDictionary.Source` از دانش عمومی است (جایگزین: آدرس pack). صفحه‌ی Freezable Objects خوانده نشد.
- ⚠ مستندات: Style پیش‌فرض `CheckBox` (در مثال کپی‌شده‌ی Learn) `Foreground` را صریح می‌گذارد؛ نتیجه‌ی بصری «متن تیره روی زمینه‌ی تیره» را ندیدم.
- 🧪 عوض‌شدن واقعی تم، رنگ صحنه‌ی OpenGL، گرید روی زمینه‌ی روشن و ظاهر کنترل‌های سیستمی در تم تیره روی ویندوز دیده نشد.

## ابزارهای سایت (اجرای ۶)
- ✅ `node tools/check-site.mjs`: درس‌های ۱۲ تا ۱۴ سبز (هر خط کد در `/app` یا snapshot هست).
- ✅ `tools/smoke-site.cjs` (jsdom): ۱۴ درس بدون خطای JS رندر می‌شوند (جز `scrollTo` که در jsdom نیست و در اسکریپت بی‌اثر شد)، ویجت‌های ۱۲ تا ۱۴ کلیک شدند؛ سه ویجت مرتب‌کردن ترتیب درست را (و ترتیب معکوس را رد) می‌پذیرند؛ `precSim`، `lookupSim`، `themeSim`، `decide12` منطقشان با ورودی‌های ساختگی بررسی شد. ظاهر واقعی، RTL، تم روشن و موبایل دیده نشد.

## درس ۱۵ (استوانه، winding، بازسازی مش با پرچم کثیف)
- ✅ docs.gl (Khronos man pages): `glDrawElements` (یکی از GL_UNSIGNED_BYTE/SHORT/INT، `indices` آفست در بافر)؛ `glDeleteBuffers` (بافرِ حذف‌شده دیگر محتوا ندارد؛ صفر و نام‌های ناموجود بی‌صدا نادیده گرفته می‌شوند)؛ `glFrontFace` (مقدار اولیه `GL_CCW`؛ حذف پشت مثلث‌ها با `GL_CULL_FACE`). https://docs.gl/gl4/glFrontFace
- ✅ `ArgumentOutOfRangeException.ThrowIfLessThan<T>(T value, T other, string? paramName)` — Microsoft Learn (صفحه‌ی صفحه توضیح پارامتر را مبهم نوشته؛ رفتار در تست `Cylinder_RejectsFewerThanThreeSegments` تأیید شد).
- ✅ اجرای واقعی (لینوکس، SDK 11.0.101): build ۰ هشدار، ۴۴ تست سبز (۳۵ + ۹). آزمون جهش: برعکس‌کردن مثلث درپوش بالا ← `triangle 9 faces inward`. پاسخ تمرین (مساحت سطح) اجرا شد.
- ⚠ GLWpfControl README (خوانده شد): `Start` و `Render` توضیح داده شده‌اند؛ اینکه `Render` روی رشته‌ی UI می‌آید صریح نیست. کد `_trunkDirty` بدون قفل است و به این فرض تکیه دارد.
- ⚠ `Slider.IsSnapToTickEnabled` با `TickFrequency=1` و بایند `double`←`int` از دانش عمومی؛ صفحه‌ی مستندات خوانده نشد (یک آدرس تست‌شده برای صفحه پیدا نشد) و روی ویندوز اجرا نشد.
- 🧪 ظاهر استوانه و اسلایدر روی ویندوز دیده نشد.

## درس ۱۶ (بازگشت، کواترنیون، اسکلت خطی)
- ✅ `StackOverflowException` (Microsoft Learn، خوانده شد): با `try/catch` گرفته نمی‌شود و فرایند پایان می‌یابد؛ توصیه: شمارنده یا شرط توقف در بازگشت.
- ✅ `OpenTK.Mathematics` 4.9.4: امضاهای `Quaternion.FromAxisAngle(Vector3, float)`، `Vector3.Transform(Vector3, Quaternion)`، `Vector3.Cross`، `Vector3.Lerp(Vector3, Vector3, float)`، `Vector3.Normalized()` از فایل XML بسته‌ی NuGet (`~/.nuget/packages/opentk.mathematics/4.9.4/lib/netstandard2.1/OpenTK.Mathematics.xml`) خوانده شد. واحد زاویه (رادیان) با تست زاویه تأیید شد (تست با `DegreesToRadians` سبز).
- ✅ اجرای واقعی: ۵۷ تست سبز. آزمون جهش: `depth >= MaxDepth` ← `depth >` ⇒ تست شمارش شکست خورد (`Expected: 40, Actual: 121` و …). پاسخ تمرین (Spread=0) اجرا شد.
- ⚠ ضخامت خط (`GL.LineWidth` > ۱ در پروفایل Core) بررسی نشد؛ درس به آن تکیه نمی‌کند. L-system فقط نام برده شد.
- 🧪 ظاهر اسکلت و اسلایدرهای عدد صحیح روی ویندوز دیده نشد.

## درس ۱۷ (seed، SplitMix64، تست طلایی)
- ✅ `Random` — Microsoft Learn (خوانده شد): «If the same seed is used for separate Random objects, they will generate the same series»؛ **Notes to Callers:** پیاده‌سازی بین نسخه‌های اصلی .NET تضمین ثابت‌ماندن ندارد؛ `Random.Shared` thread-safe است؛ برای رمزنگاری `RandomNumberGenerator`.
- ✅ `splitmix64.c` (Vigna، خوانده شد): ثابت‌ها `0x9e3779b97f4a7c15`، `0xbf58476d1ce4e5b9`، `0x94d049bb133111eb`، شیفت‌های ۳۰، ۲۷، ۳۱؛ «The state can be seeded with any value». https://prng.di.unimi.it/splitmix64.c
- ✅ بردار مرجع seed 0: `0xE220A8397B1DCDAF`، `0x6E789E6AA1B965F4`، `0x06C45D188009454F` با پیاده‌سازی مستقل پایتون (از روی همان کد C) حساب شد و با خروجی C# یکی بود.
- ✅ اجرای واقعی: ۶۵ تست سبز. آزمون جهش: جابه‌جایی دو خط draw ← فقط `Seed5_GoldenValues_ChangeThemOnlyOnPurpose` افتاد و `SameSeed_GrowsTheSameTree` سبز ماند. پاسخ تمرین (میانگین) اجرا شد.
- ⚠ اعداد طلایی روی لینوکس x64 گرفته شد؛ سازگاری ممیز شناور (`MathF.Sin/Cos`) بین CPU و سیستم‌عامل بررسی نشد (تحمل 1e-4).
- ⚠ رفتار TextBox ← `int` با متن نامعتبر در WPF از دانش عمومی؛ اجرا نشد.

## ابزارهای سایت (اجرای ۷)
- ✅ `node tools/check-site.mjs`: درس‌های ۱ تا ۱۷ سبز. `tools/smoke-site.cjs` تا درس ۱۷ بدون خطای JS. اسکریپت یک‌بارمصرف دوم (canvas با `Proxy`) همه‌ی اسلایدر، چک‌باکس و دکمه‌های ویجت‌های ۱۵ تا ۱۷ را زد: بدون خطا؛ ولی **خروجی تصویری رسم دیده نشد** (jsdom چیزی نمی‌کشد).

## درس ۱۸ (برگ‌ها: کارت، gl_FrontFacing)
- ✅ `glFrontFace` (docs.gl، برگرفته از Khronos، خوانده شد): پیش‌فرض `GL_CCW`؛ جلو/پشت از جهت پیمایش رأس‌ها در مختصات پنجره. `gl_FrontFacing` (docs.gl/sl4): در GLSL 3.30 موجود است؛ `false` وقتی قطعه از پشتِ پریمیتیو آمده؛ از علامت مساحت (با اثر `glFrontFace`) تعیین می‌شود. صفحه‌ی Khronos Wiki «Fragment Shader» همین را برای ورودی‌های داخلی تأیید کرد. (صفحه‌های registry.khronos.org در این اجرا باز نشدند.)
- ✅ اجرای واقعی (لینوکس، SDK 11.0.101): ۷۴ تست سبز. آزمون جهش: `Cross(n,u)`→`Cross(u,n)` فقط تست جهت را شکست داد؛ جابه‌جایی دو draw فقط تست طلایی را؛ پاسخ تمرین (مساحت) اجرا شد. `LeafStream` را برداشتم: فقط تست طلایی افتاد (دنباله‌ی برگ عوض شد).
- ⚠ GLWpfControl: اینکه جهت جلو/پشت در پنجره‌ی WPF تغییر نمی‌کند بررسی نشد (استدلال: جهت در FBO تعیین می‌شود).
- 🧪 خود شیدر روی GPU اجرا نشد؛ ظاهر برگ‌ها دیده نشد. (دمو `cardSim` در سایت همان ریاضی را در JS نشان می‌دهد و با jsdom سنجیده شد.)

## درس ۱۹ (Strategy)
- ✅ Refactoring.Guru «Strategy»: context فقط با رابط حرف می‌زند؛ افزودن الگوریتم بدون تغییر context (OCP).
- ✅ `ItemsControl.DisplayMemberPath` — Microsoft Learn (خوانده شد). ⚠ صفحه‌ی ComboBox (WPF) درباره‌ی `SelectedItem` و TwoWay بودن ساکت است؛ ادعا علامت‌دار ماند.
- ✅ اجرای واقعی: ۸۶ تست سبز. آزمون جهش: `BrokenGrowth` (شاخه‌ی معلق) در فهرست ← دقیقاً یک اجرای Theory افتاد؛ جابه‌جایی draw های کاج ← فقط تست طلایی کاج. تمرین `StickGrowth` اجرا شد (۸۸ تست سبز).
- 🧪 ظاهر کاج و رفتار ComboBox روی ویندوز دیده نشد.

## درس ۲۰ (UserControl، DataContext)
- ✅ `UserControl` — Microsoft Learn (خوانده شد): ساده‌ترین راه ساخت کنترل؛ Template را پشتیبانی نمی‌کند؛ برای Template از `Control` ارث ببر. `FrameworkElement.DataContext` — Microsoft Learn (خوانده شد): dependency property با `Inherits`؛ مقدار نزدیک‌ترین والد.
- ⚠ «Control Authoring Overview» باز نشد. ⚠ متن دقیق پیام خطای Binding در Output بررسی نشد.
- ✅ اجرای واقعی: ۸۸ تست سبز؛ آزمون جهش (`TreeJiter`) فقط `BindingPathTests` را شکست داد. تمرین (تست `DataContext` در سازنده) اجرا شد و با جهش سازنده‌ی بد گرفتار شد.
- 🧪 چینش ردیف‌ها و آزمایش «ViewModel دوم» روی ویندوز دیده نشد.

## ابزارهای سایت (اجرای ۸)
- ✅ `node tools/check-site.mjs`: ۲۰ درس سبز (snapshotهای `lesson-17`، `lesson-18`، `lesson-19` تازه). `tools/smoke-site.cjs` تا درس ۲۰ می‌رود و با `FAKE2D=1` کد رسم canvas را هم اجرا می‌کند (jsdom با context جعلی): بدون خطای JS. منطق `cardSim` جداگانه (جلو/پشت و روشنایی) سنجیده شد؛ در همین سنجش دیدم متن اولیه‌ام («پشت تیره می‌شود») غلط بود و درست کردم.

## درس ۲۱ (CustomControl، DependencyProperty، Template)
- ✅ «Control Authoring Overview» — Microsoft Learn (خوانده شد): سه مدل ساخت کنترل؛ از `Control` ارث ببر اگر قالب‌پذیری و تم می‌خواهی؛ مثال `NumericUpDown` (`DependencyProperty.Register`، `CoerceValueCallback`)؛ «در wrapper منطق نگذار»؛ `Themes/generic.xaml`، `DefaultStyleKey.OverrideMetadata`، `ThemeInfoAttribute`.
- ✅ «Dependency property value precedence» — Microsoft Learn: Coercion بالاترین؛ مقدار محلی (و Binding) بالاتر از Style setter؛ Coercion مقدار پایه را نگه می‌دارد.
- ✅ «TemplateBinding Markup Extension» — Microsoft Learn: همیشه یک‌طرفه؛ برای دوطرفه `{Binding RelativeSource={RelativeSource TemplatedParent}, Mode=TwoWay, Path=...}`.
- ✅ `ThemeInfoAttribute` — Microsoft Learn: `(None, SourceAssembly)` برای `generic.xaml` در همان اسمبلی.
- ⚠ `FrameworkPropertyMetadataOptions.BindsTwoWayByDefault` باز نشد. ⚠ استایل ضمنی `TextBlock` داخل قالب تم‌سطح بررسی نشد (در قالب `VerticalAlignment` صریح گذاشته شد).
- ✅ اجرای واقعی (لینوکس، SDK 11.0.101): ۹۷ تست سبز؛ آزمون جهش (`TemplateBinding Lable`، حذف شرط `RelativeSource` در regex) فقط تست‌های مربوط را شکست؛ تمرین `Snap` اجرا شد.
- 🧪 WPF اجرا نشد: پیدا شدن `Generic.xaml`، ظاهر، snap با `Step=0.01`، رفتار Coerce با Binding.

## درس ۲۲ (Dependency Injection)
- ✅ «Dependency injection guidelines» — Microsoft Learn (خوانده شد): container سرویس‌های ساخته‌ی خودش را Dispose می‌کند؛ captive dependency و پیام «Cannot consume scoped service…»؛ پرهیز از Service Locator و دسترسی ایستا؛ Singleton برای سرویس‌های حالت‌دار یا گران.
- ✅ `ServiceProviderOptions` (`ValidateOnBuild`، `ValidateScopes`) — Microsoft Learn.
- ✅ NuGet `Microsoft.Extensions.DependencyInjection` 11.0.1: nuspec شامل `net11.0` (از `api.nuget.org/v3-flatcontainer`). نسخه‌ی pin‌شده: 11.0.1.
- ✅ اجرای واقعی: ۱۰۲ تست سبز؛ «آخرین ثبت برنده است»، Transient (هر بار نمونه‌ی تازه) و پیام `Cannot resolve scoped service 'X' from root provider.` با اجرا دیده شد؛ ثبت با lambda را `ValidateOnBuild` هنگام Build نگرفت. آزمون جهش و تمرین (`EveryStrategyClass_IsRegistered`) اجرا شد.
- ⚠ صفحه‌ی «Dependency injection in .NET» (overview) باز نشد. 🧪 باز شدن پنجره بدون `StartupUri` روی ویندوز دیده نشد.

## درس ۲۳ (Logging)
- ✅ «Logging in C#» (.NET) — Microsoft Learn (خوانده شد): `ILogger<T>`، سطح‌ها (Trace=0 … None=6)، قالب پیام با جای‌نگهدار ترتیبی، توصیه علیه درونیابی (CA2254)، `[LoggerMessage]` با `static partial` و `ILogger logger`، `AddLogging` با DI، هشدار درباره‌ی داده‌ی حساس در Trace.
- ✅ NuGet: `Microsoft.Extensions.Logging` و `Microsoft.Extensions.Logging.Debug` نسخه‌ی 11.0.1 در فهرست نسخه‌ها هست (pin‌شده).
- ✅ اجرای واقعی: ۱۰۸ تست سبز؛ سه آزمون جهش (سطح، شرط خالی، جابه‌جایی آرگومان) هر کدام فقط تست مربوط را شکست؛ تمرین (قالب در برابر درونیابی، شمارنده‌ی `ToString`) اجرا شد.
- ⚠ «Logging providers» (رفتار Debug provider و Output) و «Compile-time logging source generation» باز نشد. 🧪 خروجی `AddDebug` در ویژوال‌استودیو و `ColoredMesh` با بافر خالی روی GPU دیده نشد.

## ابزارهای سایت (اجرای ۹)
- ✅ `node tools/check-site.mjs`: ۲۳ درس سبز (snapshotهای `lesson-20`، `lesson-21`، `lesson-22` تازه). `tools/smoke-site.cjs` حالا شمار درس‌ها را از `index.html` می‌خواند و همه را با jsdom (`FAKE2D=1`) رندر و کلیک می‌کند: بدون خطای JS.
- 🧪 ظاهر واقعی دموها (RTL، تم روشن، موبایل) در مرورگر واقعی دیده نشد.
- SDK: اول `11.0.100-rc.3` (به‌خاطر `--quality preview`) نصب شد؛ آزمون‌های جهش درس ۲۱ روی همان اجرا شدند. بعد `11.0.101` نصب شد و درس‌های ۲۲ و ۲۳ و اجرای نهایی کل ۱۰۸ تست روی آن بود.

## درس ۲۴ (UV و رأس هشت‌عددی)
- ✅ docs.gl «glTexParameter» و «glTexImage2D» خوانده شد (تعریف بافت ناقص، wrap، filter). ⚠ «glVertexAttribPointer» (stride/offset) باز نشد؛ از درس ۴ و کد قبلی.
- ✅ اجرای واقعی: ۱۱۳ تست سبز؛ آزمون جهش: `u = k % segments` (درز) و `(a+1)/4f` (UV مکعب) هر کدام تست مربوط را شکست. 🧪 «Show UV» روی ویندوز دیده نشد.
- ⚠ «OpenGL Wiki: Texture» در این اجرا با محافظ ربات (Cloudflare «Just a moment») بسته بود؛ هیچ ادعایی فقط به آن تکیه نکرد.

## درس ۲۵ (تکسچر)
- ✅ docs.gl «glGenerateMipmap» (تولید mipmap از سطح ۰ بافت bind‌شده)، «glActiveTexture» (واحدها؛ حداقل ۸۰)، «glTexParameter» (Repeat، MirroredRepeat، ClampToEdge، فیلترهای mipmap؛ بافت بدون سطح‌های لازم = ناقص).
- ⚠ اینکه نمونه‌برداری از بافت ناقص دقیقاً (۰،۰،۰،۱) برمی‌گرداند در این اجرا از منبع رسمی نخوانده شد؛ در درس با ⚠ آمده. ⚠ «۳۳٪ حافظه‌ی بیشتر برای mipmap» حساب ریاضی (۱/۴ + ۱/۱۶ + …) است، نه نقل از منبع.
- ✅ اجرای واقعی: ۱۱۷ تست؛ آزمون جهش: حذف دور زدن ستون‌ها (`Math.Max(x - 1, 0)`) تست را شکست. API‌های `GL.TexImage2D`، `GL.GenerateMipmap`، `GL.ActiveTexture` در OpenTK 4.9.4 کامپایل شدند (وجود نام‌ها تأیید شد، نه رفتار). 🧪 اجرای GL روی ویندوز دیده نشد.

## درس ۲۶ (Cutout)
- ⚠ معنای دقیق `discard` در GLSL و روش‌های جبران آلفا در mipmap (alpha-to-coverage) از منبع رسمی خوانده نشد؛ در درس با ⚠ آمده. آنچه آمده منطق خود شیدر است.
- ✅ اجرای واقعی: ۱۲۱ تست؛ آزمون جهش (آلفای نیمه‌شفاف) دو تست را شکست. 🧪 ظاهر برگ روی ویندوز دیده نشد.

## درس ۲۷ (حالت‌های رندر)
- ✅ docs.gl «glPolygonMode»: `face` فقط `GL_FRONT_AND_BACK`؛ حالت‌ها POINT/LINE/FILL؛ فقط رسترایز نهایی را عوض می‌کند؛ ۳٫۳ پشتیبانی می‌شود.
- ✅ هشدار کامپایلر `CS0618` در build همین اجرا: `GL.PolygonMode(MaterialFace, PolygonMode)` در OpenTK 4.9.4 منسوخ است («Use TriangleFace overload instead»)؛ به `TriangleFace.FrontAndBack` رفتیم و build بی‌هشدار شد.
- ✅ اجرای واقعی: ۱۲۵ تست؛ آزمون جهش (`Unlit => 0`) تست را شکست؛ تمرین (حالت Depth) روی کپی موقت اجرا شد. 🧪 Wireframe+Cutout روی ویندوز دیده نشد.

## درس ۲۸ (متریال به‌عنوان داده)
- ✅ Microsoft Learn «Records» (صفحه‌ی `builtin-types/record`) خوانده شد: مقایسه‌ی مقداری، «نحو مختصر برای تغییر بدون تخریب» (`with`). ⚠ صفحه‌ی جدای «with expression» باز نشد.
- ✅ اجرای واقعی: ۱۳۰ تست؛ آزمون جهش (`ForMode` بدون قاعده) تست را شکست؛ تمرین (برابری مقداری رکورد) اجرا شد.

## ابزارهای سایت (اجرای ۱۰)
- ✅ رنگ‌آمیزی نحو: بدون کتابخانه (`highlight` در `index.html`)، برای C#/GLSL، XAML/XML و ترمینال؛ تست با Node روی نمونه‌ها و با jsdom (`FAKE2D=1`) روی همه‌ی درس‌ها: بدون خطای JS. 🧪 ظاهر واقعی (رنگ‌ها، تم روشن، موبایل) در مرورگر واقعی دیده نشد.
- ✅ GitHub Pages: از شاخه‌ی `main` و پوشه‌ی ریشه با API رسمی GitHub فعال شد (`build_type: legacy`)؛ نشانی: https://adam1442.github.io/work-with-ai/ . 🧪 باز شدن صفحه پس از ساخت باید دستی دیده شود (ساخت چند دقیقه طول می‌کشد).
- SDK: `11.0.101` با `dotnet-install.sh --channel 11.0`.


## درس ۲۹ (مدل گراف)
- ✅ Microsoft Learn «Records» (`builtin-types/record`): رکورد، مقایسه‌ی مقداری، `with` (در درس ۲۸ خوانده شده بود؛ این‌جا فقط به کار رفت).
- ⚠ صفحه‌ی «Collection expressions» جدا باز نشد؛ `[..]` برای `IReadOnlyList<T>` در همین SDK (11.0.101) کامپایل شد.
- ✅ اجرای واقعی: ۱۴۲ تست؛ جهش (حذف `InputTaken`) دو تست را شکست.

## درس ۳۰ (ارزیابی گراف)
- ✅ Wikipedia «Topological sorting» (https://en.wikipedia.org/wiki/Topological_sorting): الگوریتم Kahn، زمان *O(V+E)*، «ترتیب وجود دارد اگر و تنها اگر گراف جهت‌دار بدون چرخه باشد».
- ✅ اجرای واقعی: ۱۵۰ تست؛ چهار جهش (Sort، پیش‌فرض ضرب، چرخه، Clamp) هرکدام تست مربوط را شکست.
- ⚠ هزینه‌ی `Sort` در هر `Connect` برای گراف‌های بزرگ اندازه‌گیری نشد.

## درس ۳۱ (ویرایشگر ۱)
- ✅ Microsoft Learn «Path Markup Syntax» (https://learn.microsoft.com/en-us/dotnet/desktop/wpf/graphics-multimedia/path-markup-syntax): `M` (حرف بزرگ = مطلق) و دستور Bezier مکعبی.
- ⚠ `ItemsControl` با `ItemsPanel=Canvas` و `ItemContainerStyle` روی `ContentPresenter` و تبدیل خودکار متن به `Geometry` در Binding: الگوی رایج WPF؛ صفحه‌ی رسمی جدا بررسی نشد. WPF اجرا نشد.
- ✅ اجرای واقعی (Core): ۱۵۷ تست؛ جهش‌ها (`Max→Min`، `InvariantCulture`) تست مربوط را شکستند. `dotnet build` برنامه‌ی WPF روی لینوکس با `EnableWindowsTargeting` ۰ خطا/۰ هشدار.

## درس ۳۲ (ویرایشگر ۲)
- ✅ Microsoft Learn `Thumb.DragDelta` (https://learn.microsoft.com/en-us/dotnet/api/system.windows.controls.primitives.thumb.dragdelta): Thumb با فشردن دکمه focus و capture می‌گیرد؛ `HorizontalChange`/`VerticalChange`.
- ✅ Microsoft Learn `UIElement.CaptureMouse` (https://learn.microsoft.com/en-us/dotnet/api/system.windows.uielement.capturemouse): عنصر باید فعال باشد.
- ✅ Microsoft Learn `VisualTreeHelper.HitTest` (https://learn.microsoft.com/en-us/dotnet/api/system.windows.media.visualtreehelper.hittest): `HitTest(Visual, Point)`، ویژگی `VisualHit`.
- ✅ اجرای واقعی (Core): ۱۶۴ تست؛ سه جهش (جهت، `Edges.Remove`، Clamp) تست مربوط را شکستند. 🧪 ژست‌های موس روی ویندوز دیده نشد.

## درس ۳۳ (union)
- ✅ Microsoft Learn «Union types» (https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/union) و آموزش «Explore union types in C#» (https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/tutorials/unions): `union`، تبدیل ضمنی، `switch` فراگیر، ذخیره در `object?` (boxing)، C# 15 پیش‌فرض `net11.0`.
- ✅ .NET Blog «Announcing .NET 11»: C# 15 و unionها؛ ⚠ ادعای پشتیبانی `System.Text.Json` از union آزموده نشد.
- ✅ آزمایش خودم (SDK 11.0.101): `switch` دوحالته روی union سه‌حالته ← `CS8509` با «الگوی string پوشش داده نشده»؛ همان روی کلاس پایه‌ی باز ← `CS8509` با «_»؛ `default(PortValue)` ← `Value == null` و `ToString` بدون شاخه‌ی `null` ← `SwitchExpressionException` بدون هشدار کامپایل.
- ✅ اجرای واقعی: ۱۷۲ تست؛ هر پنج پاسخ تمرین‌های ۲۹ تا ۳۳ روی کپی موقت سبز شد.

## درس ۳۴ (Undo/Redo)
- ✅ Community Toolkit `[RelayCommand]` (https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/generators/relaycommand): `CanExecute`، پشتیبانی `async`، `CancellationToken`، `IncludeCancelCommand`.
- ⚠ `Stack<T>.TryPop/TryPeek` و `KeyBinding` از Microsoft Learn باز نشدند؛ رفتار با تست خودم دیده شد. 🧪 سه جهش (`Clear`، ترتیب `Do/Push`، شرط ردشدن) ← تست افتاد.
- ⚠ `KeyBinding` با `DataContext` که در کد گرفته می‌شود و دکمه‌ها روی ویندوز دیده نشد.

## درس ۳۵ (ادغام)
- ⚠ متد پیش‌فرض اینترفیس (C# reference)، `Thumb.DragCompleted`، `RangeBase.ValueChanged` باز نشدند؛ کامپایلر و تست‌ها آزمودند. اسلایدر روی ویندوز دیده نشد.
- 🧪 چهار جهش (`Seal` پس از Undo، `_new = e._new`، شرط گوشه، `Undo` با `_new`) ← تست افتاد.

## درس ۳۶ (JSON)
- ✅ .NET Blog «What's new in System.Text.Json in .NET 9» (https://devblogs.microsoft.com/dotnet/system-text-json-in-dotnet-9/): `RespectNullableAnnotations`، `RespectRequiredConstructorParameters`.
- ✅ dotnet/docs «required-properties» (https://github.com/dotnet/docs/blob/main/docs/standard/serialization/system-text-json/required-properties.md) و Learn `JsonSerializerOptions.RespectNullableAnnotations` (https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonserializeroptions.respectnullableannotations).
- ✅ کامپایلر نام اشتباه `RespectRequiredMembers` را رد کرد (CS0117)؛ نام درست `RespectRequiredConstructorParameters`.
- 🧪 union در JSON: `double` رفت‌وبرگشت، `default` ← `null`، `Vector3` ← JsonException (cycle). ⚠ ادعای .NET Blog درباره‌ی پشتیبانی union کامل نشد.

## درس ۳۷ (نسخه‌ی فایل)
- ⚠ صفحه‌ی `JsonDocument`/`JsonElement.TryGetInt32` باز نشد؛ تست خودم `"version":"two"` را پیدا کرد (`InvalidOperationException`) و اصلاح شد. فایل طلایی و نسخه‌بندی: تصمیم طراحی، منبع رسمی ندارد.
- 🧪 سه جهش (ترتیب جدول V1، حذف خواننده‌ی ۲، شرط «newer») ← تست افتاد.

## درس ۳۸ (async، لغو، خطا)
- ✅ Learn `File.WriteAllTextAsync` / `ReadAllTextAsync` (https://learn.microsoft.com/en-us/dotnet/api/system.io.file.writealltextasync): `OperationCanceledException` در Task ذخیره می‌شود.
- ✅ Learn `File.Move(String, String, Boolean)` (https://learn.microsoft.com/en-us/dotnet/api/system.io.file.move): `overwrite` از .NET Core 3.0؛ Copy+Delete اتمی نیست. ⚠ اتمی‌بودن خود `Move` نوشته نشده و آزموده نشد.
- ✅ .NET Blog «ConfigureAwait FAQ» (https://devblogs.microsoft.com/dotnet/configureawait-faq/): کتابخانه `ConfigureAwait(false)`، کد برنامه با UI بدون آن.
- ✅ اجرای واقعی: ۲۲۸ تست؛ جهش‌ها: نوشتن مستقیم ← ۴ تست افتاد، حذف `finally` ← تست افتاد؛ ⚠ جهش «catch لغو» زنده ماند.

## اجرای ۱۳ — درس‌های ۳۹ تا ۴۳ (فنر، باد، شیدر رأس، OBJ)

### درس ۳۹ (فنر و گام ثابت)
- ✅ Gaffer On Games «Fix Your Timestep!» (https://gafferongames.com/post/fix_your_timestep/): انباره (`accumulator`)، گام ثابت، «spiral of death».
- ✅ Wikipedia «Semi-implicit Euler method» (https://en.wikipedia.org/wiki/Semi-implicit_Euler_method): symplectic، انرژی را تقریباً حفظ می‌کند؛ اویلر ساده انرژی اضافه می‌کند.
- ✅ آزمایش عددی خودم: نیمه‌ضمنی کراندار تا `ω·dt = 1.99` و منفجر در `2.01`. ⚠ منبع رسمی برای حد دقیق ندارم.
- ✅ Learn «RelayCommand attribute» (https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/generators/relaycommand): `[RelayCommand]` روی متد بدون پارامتر.
- ✅ اجرای واقعی: ۲۳۹ تست؛ ۴ جهش گرفته شد.

### درس ۴۰ (باد)
- ⚠ NVIDIA GPU Gems 3 فصل ۶ (https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-6-gpu-generated-procedural-wind-animations-trees): صفحه در دسترس است؛ ایده‌ی کلی تأخیر فاز؛ متن کامل خوانده نشد. فرمول `1 + g·sin(2πf(t − d/v))` تصمیم طراحی خودم است.
- ✅ اجرای واقعی: ۲۵۰ تست؛ جهش‌ها: حذف تأخیر فاز، حذف clamp.

### درس ۴۱ (شیدر رأس و ماتریس نرمال)
- ✅ docs.gl `glUniform` (https://docs.gl/gl4/glUniform): پارامتر `transpose` برای ماتریس‌ها.
- ✅ Khronos `glslang` (https://github.com/KhronosGroup/glslang): `glslangValidator` هر چهار شیدر را بدون خطا پذیرفت؛ شیدر خراب (کنترل منفی) رد شد. ⚠ این GPU نیست.
- ✅ OpenTK API `Matrix3` (https://opentk.net/api/OpenTK.Mathematics.Matrix3.html): `Invert`، `Transpose` (کامپایل شد).
- ✅ ماتریس نرمال با بردار سطری = `Transpose(Invert(M3))`: با تست عمودبودن و دو جهش تأیید شد (اشتباه اولم تست گرفت).
- ⚠ Khronos OpenGL Wiki «Calculating a Surface Normal» (https://www.khronos.org/opengl/wiki/Calculating_a_Surface_Normal): با curl ۴۰۳ داد؛ باز نشد.
- ✅ اجرای واقعی: ۲۶۱ تست.

### درس ۴۲ (ObjParser)
- ✅ Paul Bourke «Object Files (.obj)» (https://paulbourke.net/dataformats/obj/): ۱‌مبنا، شماره‌ی منفی نسبی، `v` با `w` پیش‌فرض ۱، `vt` با `v` پیش‌فرض ۰، توضیح با `#`، فرم‌های `v/vt/vn`. ⚠ ادامه‌ی خط با `\` فقط در مثال‌های `bmat`/`surf` دیده شد؛ برای `f` و «شماره‌ی مثبتِ جلو» صریح نخواندم.
- ✅ Learn `Single.TryParse` (https://learn.microsoft.com/en-us/dotnet/api/system.single.tryparse) و `CultureInfo.InvariantCulture` (https://learn.microsoft.com/en-us/dotnet/api/system.globalization.cultureinfo.invariantculture): صفحه‌ها در دسترس‌اند؛ رفتار `NaN` و ممیز را با تست دیدم.
- ✅ اجرای واقعی: ۲۸۰ تست؛ جهش‌ها: فرهنگ جاری، صفر مجاز، منفی از انتهای فایل، حذف بررسی پایان.

### درس ۴۳ (ObjMesh و Open model)
- ✅ Wikipedia «Polygon triangulation» (https://en.wikipedia.org/wiki/Polygon_triangulation): fan فقط برای محدب؛ ear clipping برای ساده.
- ⚠ روش Newell برای نرمال سطح: صفحه‌ی Khronos باز نشد؛ با تست خودم سنجیده شد.
- ✅ Learn `OpenFileDialog` (https://learn.microsoft.com/en-us/dotnet/api/microsoft.win32.openfiledialog): فقط در دسترس‌بودن صفحه بررسی شد؛ `ShowDialog(Window)` کامپایل شد، اجرا نشد.
- ✅ اجرای واقعی: ۲۹۴ تست؛ ۴ جهش.

## سایت (اجرای ۱۴ — بازطراحی)
| مورد | نسخه | وضعیت | منبع |
|---|---|---|---|
| coss ui (کامپوننت‌ها و توکن‌های neutral) | کپی از رجیستری | ✅ فایل‌ها از `https://coss.com/ui/r/<name>.json` گرفته شد (button, sheet, scroll-area, badge, progress, toggle(-group), slider, switch, tooltip, popover, dialog, card, separator, kbd, textarea, collapsible, accordion, tabs, input, segmented-control). مجوز: ⚠ فایل LICENSE مخزن coss خوانده نشد. | https://coss.com/ui/docs |
| @base-ui/react | pin در `site/package-lock.json` (۱٫۱۰٫۰ هنگام نصب) | ✅ وابستگی اعلام‌شده‌ی خود کامپوننت‌ها | https://base-ui.com |
| lucide-react، class-variance-authority | pin در lock | ✅ وابستگی همان کامپوننت‌ها | |
| @fontsource-variable/vazirmatn، @fontsource-variable/jetbrains-mono | pin در lock | ✅ جایگزین `assets/fonts/` (داخل خروجی inline می‌شود) | https://fontsource.org |
| تست مرورگر | playwright-core + Chromium | ✅ همه‌ی ۴۳ درس، ویجت‌ها، تنظیمات و موبایل روی Chromium اجرا شد؛ Firefox/Safari ⚠ تست نشده | |

## اجرای ۱۵ — درس‌های ۴۴ تا ۴۸
| موضوع | منبع | وضعیت |
|---|---|---|
| ساختار GLB، byteStride (مضرب ۴)، نرمال تخت، مبدأ UV بالا-چپ، جهت روی‌ها با دترمینان، سیستم مختصات | https://github.com/KhronosGroup/glTF/blob/main/specification/2.0/Specification.adoc (متن خام خوانده شد؛ صفحه‌ی registry.khronos.org از این محیط به‌خاطر Cloudflare باز نشد) | ✅ |
| SharpGLTF (MIT، فعال تا ۲۰۲۶، `ModelRoot.ReadGLB`، `ValidationMode`، `Node.WorldMatrix`، `GetTriangleIndices`) | https://github.com/vpenades/SharpGLTF ؛ NuGet `SharpGLTF.Core` 1.0.7 (nuspec، XML-doc بسته). نوع استثناها با اجرای واقعی تست‌ها یافت شد (`SchemaException` ← `ModelException`) | ✅ |
| AvalonDock 5.1.0 (MS-PL؛ nuspec گروه `net11.0-windows7.0`؛ ۲۰۲۶-۱۱-۲۶) | https://github.com/Dirkster99/AvalonDock ؛ https://www.nuget.org/packages/Dirkster.AvalonDock/5.1.0 | ✅ |
| مدل Layout (Document/Anchorable) | https://github.com/Dirkster99/AvalonDock/wiki/Getting-Started | ✅ |
| `XmlLayoutSerializer` در بسته‌ی جدا (`AvalonDock.Serializer.Xml`)، تم‌ها `AvalonDock.Themes.Vs2013DarkTheme` | XML-doc بسته‌ها در `~/.nuget/packages/dirkster.avalondock*` و کامپایل واقعی | ✅ |
| رفتار زنده‌ی AvalonDock (DataContext در پنجره‌ی شناور، `ContentId` بی‌جفت، استثنای فایل XML خراب) | بررسی نشد | ⚠ تأییدنشده |
| `Enumerable.MinBy` برای مقدارهای مساوی (اولین را نگه می‌دارد) | فقط با تست دیده شد، مستند خوانده نشد | ⚠ تأییدنشده |

## اجرای ۱۶ — درس‌های ۴۹ تا ۵۲
| موضوع | منبع | وضعیت |
|---|---|---|
| `Meter`، `Histogram` برای زمان‌سنجی، `ObservableUpDownCounter`، انواع instrument | https://learn.microsoft.com/en-us/dotnet/core/diagnostics/metrics-instrumentation | ✅ |
| `dotnet-counters` (`ps`، `monitor`، `collect`، `--counters <Meter>`، `TMPDIR` در لینوکس، نسخه‌ی ابزار 9.0.652701 به بعد) | https://learn.microsoft.com/en-us/dotnet/core/diagnostics/dotnet-counters ؛ NuGet `dotnet-counters` 11.0.756701 (فهرست نسخه‌ها با API) | ✅ |
| اجرای واقعی `dotnet-counters collect` با runtime 11.0.101 روی لینوکس: Histogram با برچسب و `Percentile=50/95/99`، `ObservableUpDownCounter` | اجرای من (CSV)، برنامه‌ی آزمایشی بیرون از مخزن | ✅ (فقط لینوکس) |
| RenderDoc: فقط OpenGL core 3.2–4.6؛ آخرین نسخه‌ی GitHub v1.47 | https://renderdoc.org/docs/behind_scenes/opengl_support.html ؛ GitHub API | ✅ مستند · ⚠ ثبت `GLWpfControl` (interop) با RenderDoc اجرا/تأیید نشد |
| پروفایل پیش‌فرض `GLWpfControlSettings` (core یا compat) | بررسی نشد | ⚠ تأییدنشده |
| `glDeleteBuffers`: نام‌های نامربوط و `0` بی‌صدا نادیده گرفته می‌شوند | https://github.com/KhronosGroup/OpenGL-Refpages/blob/main/gl4/glDeleteBuffers.xml (registry.khronos.org پشت Cloudflare بود؛ متن خام GitHub خوانده شد) | ✅ |
| بازاستفاده‌ی درایور از نام آزادشده (خطر Dispose دوباره) | مشخصات اجازه می‌دهد؛ درایور واقعی دیده نشد | ⚠ تأییدنشده |
| Finalizer روی نخ دیگر، بدون زمینه‌ی GL | با تست (`Leaked` / `Live`) دیده شد؛ مستند Microsoft نخوانده شد | ⚠ نیمه‌تأییدشده |
| `glVertexAttribDivisor` (صفر = هر رأس؛ غیرصفر = هر divisor نمونه) | https://github.com/KhronosGroup/OpenGL-Refpages/blob/main/gl4/glVertexAttribDivisor.xml | ✅ |
| `glDrawElementsInstanced` (GL ≥ 3.1، `gl_InstanceID`) | https://github.com/KhronosGroup/OpenGL-Refpages/blob/main/gl4/glDrawElementsInstanced.xml | ✅ |
| `Matrix4` در OpenTK: `StructLayout.Sequential`، `Row0` اول | https://github.com/opentk/opentk/blob/master/src/OpenTK.Mathematics/Matrix/Matrix4.cs ؛ تست `Pack` | ✅ |
| یک `mat4` ورودی چهار مکان می‌گیرد | GLSL 4.60 فقط «ورودی غیرماتریسی = یک مکان» را گفت؛ بقیه از حافظه | ⚠ تأییدنشده |
| شیدرهای تازه (`#version 330 core`) کامپایل‌چک | `glslangValidator` (Khronos، بسته‌ی npm `glslang-validator-prebuilt-predownloaded`) | ✅ (روی GPU اجرا نشد) |
| `glGetError`: خواندن در حلقه تا `NO_ERROR`؛ کدهای `0x0500`–`0x0506` | https://github.com/KhronosGroup/OpenGL-Refpages/blob/main/gl4/glGetError.xml | ✅ |
| `glUniform`: مکان `-1` بی‌صدا نادیده گرفته می‌شود | https://github.com/KhronosGroup/OpenGL-Refpages/blob/main/gl4/glUniform.xml | ✅ |
| `[Conditional("DEBUG")]`: فراخوانی با ارزیابی پارامترها حذف می‌شود؛ نماد در پروژه‌ی فراخواننده سنجیده می‌شود | https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/attributes/general ؛ مشخصات C# (بخش ۱۷٫۴٫۲ به نقل از پرسش StackOverflow) | ✅ |
| `KHR_debug` در GL 3.3 | بررسی نشد | ⚠ تأییدنشده |
| `xunit.v3.mtp-v2` 4.0.4 (بدون تغییر)؛ تست‌ها `TestContext.Current.CancellationToken` را می‌گیرند | بسته‌ی موجود؛ هشدار xUnit1051 | ✅ |

