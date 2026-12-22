// Lesson data. Source of truth for the course content (tools/check-site.mjs reads this file).
const dd = s => s.replace(/^\n/, '').replace(/\s+$/, '');

export const LESSONS = [
{
  id: 1, title: 'پنجره و اولین مثلث', minutes: 25, safeAfter: 2,
  hook: 'امروز یک پنجره‌ی WPF می‌سازیم که کارت گرافیک داخلش یک مثلث رنگی می‌کشد. این «سلام دنیا»ی گرافیک است، ولی با ساختاری که بعداً درخت رویش می‌سازیم.',
  hookWidget: 'triangle',
  recap: 'این درس اول است، پس مرور نداریم. فقط مطمئن شو این‌ها را داری: <code>.NET 11 SDK</code> (با <code>dotnet --list-sdks</code> ببین)، یک ویرایشگر (Visual Studio یا VS Code)، و ویندوز برای <b>اجرا</b> (برای build روی لینوکس هم کافی است).',
  steps: [
    {
      title: 'پروژه و پکیج‌ها', minutes: 4,
      problem: 'یک پروژه‌ی WPF می‌خواهیم که بتواند OpenGL را <b>داخل خود پنجره‌ی WPF</b> نشان بدهد، نه در پنجره‌ی جدا.',
      options: [
        '<b>WindowsFormsHost + GLControl:</b> قدیمی است و مشکل «airspace» دارد (کنترل‌های WPF روی ناحیه‌ی OpenGL دیده نمی‌شوند).',
        '<b>OpenTK.GLWpfControl:</b> یک کنترل بومی WPF؛ README رسمی می‌گوید مشکل airspace را حل می‌کند.',
        '<b>کتابخانه‌ی دیگر (Silk.NET، Helix…):</b> خوب‌اند، ولی دوره روی OpenTK می‌ماند تا حواست پرت نشود.'
      ],
      choice: 'GLWpfControl را انتخاب می‌کنیم: بالاتر از همه به دلیل airspace و اینکه کنترل‌های WPF (مثل پنل پارامتر) را بعداً می‌شود روی صحنه‌ی سه‌بعدی گذاشت. نسخه‌ها را <b>pin</b> می‌کنیم؛ نسخه‌ی 4.3.5 به‌خاطر باگ‌های حیاتی deprecated است، پس 4.3.6.',
      code: [
        { file: 'TreeMaker.csproj', place: 'داخل &lt;PropertyGroup&gt;؛ خط‌های اصلی (بقیه‌ی فایل در app/TreeMaker)', src: dd(`
    <OutputType>WinExe</OutputType>
    <TargetFramework>net11.0-windows</TargetFramework>
    <UseWPF>true</UseWPF>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <EnableWindowsTargeting>true</EnableWindowsTargeting>`),
          why: 'هدف <code>net11.0-windows</code> برای WPF لازم است. <code>EnableWindowsTargeting</code> اجازه می‌دهد روی لینوکس هم فقط build کنی (اجرا نه).' },
        { file: 'TreeMaker.csproj', place: 'داخل &lt;ItemGroup&gt; جدا', src: dd(`
    <PackageReference Include="CommunityToolkit.Mvvm" Version="8.4.2" />
    <PackageReference Include="OpenTK" Version="4.9.4" />
    <PackageReference Include="OpenTK.GLWpfControl" Version="4.3.6" />`),
          why: 'نسخه‌ی دقیق، بدون ستاره. MVVM تا درس ۶ لازم نیست، ولی از همین اول pin می‌شود تا بعداً سازگاری را دوباره بررسی نکنیم.' },
        { file: 'ترمینال', place: 'از ریشه‌ی مخزن', src: dd(`
dotnet new wpf -n TreeMaker -o app/TreeMaker
# edit TreeMaker.csproj as shown above, then:
dotnet build app/TreeMaker/TreeMaker.csproj -p:EnableWindowsTargeting=true`),
          why: 'اولین build؛ اگر اینجا سبز نشد، بقیه‌ی درس بی‌فایده است. (اگر SDK ات قالب wpf را با نسخه‌ی دیگری می‌سازد، فقط TargetFramework را عوض کن.)' }
      ],
      see: 'آخر خروجی: <code>Build succeeded</code> با ۰ خطا.',
      errors: [
        '<code>NETSDK1045</code>: SDK نصب‌شده از .NET 11 پشتیبانی نمی‌کند ← <code>dotnet --list-sdks</code> را ببین.',
        '<code>NETSDK1100</code> روی لینوکس/مک ← <code>EnableWindowsTargeting</code> را true کن.',
        '<code>NU1102</code>: نسخه پیدا نشد ← غلط املایی در عدد نسخه یا منبع NuGet خاموش است.'
      ]
    },
    {
      title: 'کنترل OpenGL در XAML و پاک‌کردن صفحه', minutes: 5,
      problem: 'یک سطح برای کشیدن می‌خواهیم، و جایی که بشود به‌صورت امن دستور OpenGL داد. دستورهای OpenGL فقط وقتی کار می‌کنند که یک «context» روی همین رشته فعال باشد.',
      options: [
        'دستورها را در سازنده‌ی پنجره بزنیم ← context هنوز ساخته نشده.',
        'یک تایمر WPF بگذاریم ← خودمان باید context را فعال کنیم و هماهنگی با WPF دست ماست.',
        'روی رویداد <code>Render</code> کنترل سوار شویم ← کنترل تضمین می‌کند context آماده و فعال است.'
      ],
      choice: 'رویداد <code>Render</code>. مستندات کنترل می‌گوید «context فعال است» و باید <b>بعد از</b> <code>Start</code> به آن گوش بدهیم.',
      code: [
        { file: 'MainWindow.xaml', place: 'جایگزین کل فایل', src: dd(`
<Window x:Class="TreeMaker.MainWindow"
        xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        xmlns:gl="clr-namespace:OpenTK.Wpf;assembly=GLWpfControl"
        Title="TreeMaker" Width="1000" Height="650">

    <Grid>
        <gl:GLWpfControl x:Name="GlView" />
    </Grid>
</Window>`),
          why: 'نام‌فضای <code>gl</code> به اسمبلی GLWpfControl اشاره می‌کند. <code>x:Name</code> باعث می‌شود در C# با نام <code>GlView</code> به آن برسیم.' },
        { file: 'MainWindow.xaml.cs', place: 'بالای فایل', src: dd(`
using System.Windows;
using OpenTK.Graphics.OpenGL4;
using OpenTK.Wpf;
using TreeMaker.Rendering;`),
          why: 'فضای <code>OpenGL4</code> یعنی API مدرن (نه قدیمی). <code>TreeMaker.Rendering</code> را تا چند دقیقه‌ی دیگر می‌سازیم؛ اگر قرمز شد نگران نباش.' },
        { file: 'MainWindow.xaml.cs', place: 'سازنده‌ی MainWindow', src: dd(`
    public MainWindow()
    {
        InitializeComponent();
        GlView.Start(new GLWpfControlSettings { MajorVersion = 3, MinorVersion = 3 });
        GlView.Render += OnRender; // subscribe only AFTER Start
    }`),
          why: 'OpenGL 3.3 برای شیدرهای <code>#version 330</code> کافی است. اگر <code>Start</code> را صدا نزنی، کنترل چیزی نمی‌کشد.' },
        { file: 'MainWindow.xaml.cs', place: 'زیر سازنده', src: dd(`
    private void OnRender(TimeSpan delta)
    {
        GL.Viewport(0, 0, GlView.FrameBufferWidth, GlView.FrameBufferHeight);
        GL.ClearColor(0.12f, 0.13f, 0.16f, 1f);
        GL.Clear(ClearBufferMask.ColorBufferBit | ClearBufferMask.DepthBufferBit);
    }`),
          why: '<code>FrameBufferWidth/Height</code> اندازه‌ی <b>پیکسلی</b> واقعی است (با DPI فرق می‌کند). <code>ClearColor</code> فقط رنگ را ذخیره می‌کند؛ پاک‌کردن کار <code>Clear</code> است.' }
      ],
      see: 'یک پنجره‌ی تک‌رنگ خاکستری-آبی تیره. عدد <code>0.12f</code> را عوض کن و دوباره اجرا کن؛ رنگ باید عوض شود.',
      errors: [
        'پنجره‌ی خالی/سفید ← <code>Render +=</code> قبل از <code>Start</code> نوشته شده، یا <code>Start</code> اصلاً صدا زده نشده.',
        'خطای XAML درباره‌ی <code>GLWpfControl</code> ← نام اسمبلی را دقیقاً <code>GLWpfControl</code> بنویس (بدون OpenTK.).',
        'برنامه روی GPU/درایور بدون OpenGL 3.3 بالا نمی‌آید ← درایور گرافیک را به‌روز کن. (🧪 من اجرا نکرده‌ام)'
      ],
      widgets: ['guess1']
    },
    {
      title: 'کلاس ShaderProgram: اولین برنامه‌ی GPU', minutes: 6,
      problem: 'کارت گرافیک فقط با برنامه‌های کوچکی به نام <b>شیدر</b> رسم می‌کند. این برنامه‌ها هنگام اجرا کامپایل می‌شوند و خطایشان به‌شکل <b>متن لاگ</b> برمی‌گردد، نه استثنای C#.',
      options: [
        'همه‌ی فراخوانی‌های GL را مستقیم در پنجره بنویسیم ← کوتاه است، ولی هر شیدر جدید یعنی کپی ۲۰ خط.',
        'یک کلاس که کامپایل، لینک و بررسی خطا را در خودش پنهان کند (کپسوله‌سازی).',
        'شیدرها را از فایل بخوانیم ← مسیر فایل در پوشه‌ی خروجی WPF سرگرم‌کننده می‌شود؛ فعلاً رشته‌ی C# کافی است.'
      ],
      choice: 'کلاس <code>ShaderProgram</code> + سورس شیدر در رشته‌ی C#. اگر خطا بود، <b>همان لحظه استثنا</b> بدهیم تا به‌جای صفحه‌ی سیاه، متن خطا را ببینیم.',
      code: [
        { file: 'Rendering/ShaderProgram.cs', place: 'فایل جدید، بالای فایل', src: dd(`
using OpenTK.Graphics.OpenGL4;

namespace TreeMaker.Rendering;

public sealed class ShaderProgram : IDisposable
{
    private readonly int _handle;`),
          why: '<code>IDisposable</code> چون یک منبع روی GPU دارد که GC آن را نمی‌بیند. <code>_handle</code> فقط یک عدد (شناسه) است.' },
        { file: 'Rendering/ShaderProgram.cs', place: 'داخل کلاس: سازنده (بخش ۱)', src: dd(`
    public ShaderProgram(string vertexSource, string fragmentSource)
    {
        int vs = Compile(ShaderType.VertexShader, vertexSource);
        int fs = Compile(ShaderType.FragmentShader, fragmentSource);

        _handle = GL.CreateProgram();
        GL.AttachShader(_handle, vs);
        GL.AttachShader(_handle, fs);
        GL.LinkProgram(_handle);
        GL.GetProgram(_handle, GetProgramParameterName.LinkStatus, out int ok);
        if (ok == 0) throw new InvalidOperationException(GL.GetProgramInfoLog(_handle));`),
          why: 'دو شیدر جدا کامپایل می‌شوند و بعد در یک «برنامه» <b>لینک</b> می‌شوند. وضعیت لینک را بررسی می‌کنیم.' },
        { file: 'Rendering/ShaderProgram.cs', place: 'ادامه‌ی سازنده (بخش ۲)', src: dd(`
        GL.DetachShader(_handle, vs);
        GL.DetachShader(_handle, fs);
        GL.DeleteShader(vs);
        GL.DeleteShader(fs);
    }`),
          why: 'بعد از لینک، شیدرهای تکی دیگر لازم نیستند؛ پاکشان می‌کنیم تا نشت نکنند.' },
        { file: 'Rendering/ShaderProgram.cs', place: 'زیر سازنده', src: dd(`
    private static int Compile(ShaderType type, string source)
    {
        int shader = GL.CreateShader(type);
        GL.ShaderSource(shader, source);
        GL.CompileShader(shader);
        GL.GetShader(shader, ShaderParameter.CompileStatus, out int ok);
        if (ok == 0) throw new InvalidOperationException($"{type}: {GL.GetShaderInfoLog(shader)}");
        return shader;
    }`),
          why: 'ترتیب مهم است: بساز ← سورس بده ← کامپایل کن ← <b>وضعیت را بپرس</b>. پیام خطا از <code>GetShaderInfoLog</code> می‌آید.' },
        { file: 'Rendering/ShaderProgram.cs', place: 'آخر کلاس', src: dd(`
    public void Use() => GL.UseProgram(_handle);

    public void Dispose() => GL.DeleteProgram(_handle);
}`),
          why: '<code>Use</code> می‌گوید «از این لحظه با این برنامه بکش». (متد <code>SetMatrix</code> در درس ۲ اضافه می‌شود.)' }
      ],
      see: 'هنوز چیزی روی صفحه عوض نمی‌شود؛ فقط باید build سبز شود.',
      errors: [
        'خطای «ShaderType could not be found» ← <code>using OpenTK.Graphics.OpenGL4;</code> یادت رفته.',
        'اگر بعداً <code>InvalidOperationException</code> با متنی مثل <code>ERROR: 0:3 ...</code> دیدی، خوب است! یعنی بررسی خطا کار می‌کند؛ شماره‌ی خط داخل شیدر را بخوان.'
      ],
      widgets: ['order1']
    },
    {
      title: 'مثلث: VBO، VAO و Draw', minutes: 8,
      problem: 'رأس‌ها باید در حافظه‌ی GPU باشند و باید بگوییم هر ۶ عدد یعنی چه (۳ عدد موقعیت، ۳ عدد رنگ).',
      options: [
        '<b>Immediate mode</b> (<code>GL.Begin</code>…): کوتاه، ولی قدیمی است و در context مدرن (core) وجود ندارد.',
        '<b>VBO + VAO:</b> داده را یک‌بار به GPU می‌فرستیم؛ VAO قالب خواندن آن را به یاد می‌سپارد.',
        '<b>VBO بدون VAO:</b> در core profile چیزی رسم نمی‌شود.'
      ],
      choice: 'VBO + VAO. درخت ما بعداً هزاران رأس دارد و هر فریم نباید دوباره بفرستیم. فعلاً کلاس موقتی <code>TriangleRenderer</code> است؛ درس ۲ آن را تمیز می‌کند.',
      code: [
        { file: 'Rendering/TriangleRenderer.cs', place: 'فایل جدید: شیدرها (رأس)', src: dd(`
    private const string Vert = """
        #version 330 core
        layout(location = 0) in vec3 aPos;
        layout(location = 1) in vec3 aColor;
        out vec3 vColor;
        void main()
        {
            vColor = aColor;
            gl_Position = vec4(aPos, 1.0);
        }
        """;`),
          why: 'شیدر رأس برای هر رأس یک‌بار اجرا می‌شود. رنگ را رد می‌کند و موقعیت را مستقیم می‌دهد (فعلاً در «فضای برش»).' },
        { file: 'Rendering/TriangleRenderer.cs', place: 'زیر Vert', src: dd(`
    private const string Frag = """
        #version 330 core
        in vec3 vColor;
        out vec4 FragColor;
        void main()
        {
            FragColor = vec4(vColor, 1.0);
        }
        """;`),
          why: 'شیدر قطعه برای هر پیکسل اجرا می‌شود. رنگ بین سه رأس خودکار <b>درون‌یابی</b> می‌شود؛ برای همین مثلث رنگین‌کمانی است.' },
        { file: 'Rendering/TriangleRenderer.cs', place: 'زیر Frag', src: dd(`
    // x, y, z,  r, g, b
    private static readonly float[] Vertices =
    {
        -0.5f, -0.5f, 0f,  1f, 0f, 0f,
         0.5f, -0.5f, 0f,  0f, 1f, 0f,
         0.0f,  0.5f, 0f,  0f, 0f, 1f,
    };

    private int _vao, _vbo;
    private ShaderProgram? _shader;`),
          why: 'هر رأس ۶ عدد اعشاری. به این می‌گویند <b>interleaved</b> (موقعیت و رنگ کنار هم).' },
        { file: 'Rendering/TriangleRenderer.cs', place: 'متد Initialize', src: dd(`
    public void Initialize()
    {
        _shader = new ShaderProgram(Vert, Frag);
        _vao = GL.GenVertexArray();
        _vbo = GL.GenBuffer();
        GL.BindVertexArray(_vao);
        GL.BindBuffer(BufferTarget.ArrayBuffer, _vbo);
        GL.BufferData(BufferTarget.ArrayBuffer, Vertices.Length * sizeof(float), Vertices, BufferUsageHint.StaticDraw);
        GL.VertexAttribPointer(0, 3, VertexAttribPointerType.Float, false, 6 * sizeof(float), 0);
        GL.EnableVertexAttribArray(0);
        GL.VertexAttribPointer(1, 3, VertexAttribPointerType.Float, false, 6 * sizeof(float), 3 * sizeof(float));
        GL.EnableVertexAttribArray(1);
    }`),
          why: 'اول VAO را bind می‌کنیم تا همه‌ی تنظیم‌های بعدی داخلش ثبت شوند. «stride» = ۶ عدد، «offset» رنگ = ۳ عدد بعد از شروع.' },
        { file: 'Rendering/TriangleRenderer.cs', place: 'آخر کلاس', src: dd(`
    public void Draw()
    {
        _shader!.Use();
        GL.BindVertexArray(_vao);
        GL.DrawArrays(PrimitiveType.Triangles, 0, 3);
    }

    public void Dispose()
    {
        GL.DeleteBuffer(_vbo);
        GL.DeleteVertexArray(_vao);
        _shader?.Dispose();
    }
}`),
          why: '<code>DrawArrays(…, 0, 3)</code>: از رأس صفر، سه رأس. بالای فایل هم <code>public sealed class TriangleRenderer : IDisposable {</code> بگذار.' },
        { file: 'MainWindow.xaml.cs', place: 'جایگزین OnRender + فیلدها', src: dd(`
    private readonly TriangleRenderer _triangle = new();
    private bool _ready;

    private void OnRender(TimeSpan delta)
    {
        if (!_ready) { _triangle.Initialize(); _ready = true; } // GL needs the context: do it here

        GL.Viewport(0, 0, GlView.FrameBufferWidth, GlView.FrameBufferHeight);
        GL.ClearColor(0.12f, 0.13f, 0.16f, 1f);
        GL.Clear(ClearBufferMask.ColorBufferBit | ClearBufferMask.DepthBufferBit);
        _triangle.Draw();
    }`),
          why: 'ساخت اشیای GL را تنبلانه، <b>اولین‌بار داخل Render</b> انجام می‌دهیم، چون فقط آنجا مطمئنیم context فعال است.' }
      ],
      see: 'یک مثلث با رأس‌های قرمز (پایین‌چپ)، سبز (پایین‌راست) و آبی (بالا) روی زمینه‌ی تیره.',
      errors: [
        'فقط زمینه، بدون مثلث ← <code>BindVertexArray</code> قبل از تنظیم attributeها صدا نخورده، یا <code>EnableVertexAttribArray</code> جا مانده.',
        'مثلث هست ولی رنگ‌ها عجیب ← stride یا offset اشتباه است (۶ و ۳ را با دقت چک کن).',
        '<code>InvalidOperationException</code> هنگام شروع ← متن آن خطای شیدر است؛ بخوانش.',
        'خروج از برنامه هیچ لاگی نمی‌دهد: عمداً Dispose در Closed را نگذاشتیم (context ممکن است دیگر نباشد). این را در درس «حافظه» دوباره بررسی می‌کنیم.'
      ],
      widgets: ['diag1']
    }
  ],
  exercise: {
    title: 'تمرین: مثلث را به مربع تبدیل کن',
    task: 'فقط با تغییر <code>Vertices</code> و یک عدد در <code>DrawArrays</code>، به‌جای مثلث یک مربع بکش. رأس‌ها را اضافه نکن؛ مثلث جدید بنویس.',
    hints: [
      'یک مربع از چند مثلث ساخته می‌شود؟',
      'دو مثلث = ۶ رأس. هر رأس ۶ عدد اعشاری است. گوشه‌های مشترک را باید دو بار بنویسی.',
      'آخرین آرگومان <code>DrawArrays</code> تعداد رأس‌هاست، دیگر ۳ نیست.'
    ],
    answerFile: 'Rendering/TriangleRenderer.cs',
    answer: dd(`
    private static readonly float[] Vertices =
    {
        -0.5f, -0.5f, 0f,  1f, 0f, 0f,
         0.5f, -0.5f, 0f,  0f, 1f, 0f,
         0.5f,  0.5f, 0f,  0f, 0f, 1f,
        -0.5f, -0.5f, 0f,  1f, 0f, 0f,
         0.5f,  0.5f, 0f,  0f, 0f, 1f,
        -0.5f,  0.5f, 0f,  1f, 1f, 0f,
    };
    // ... and in Draw():
    GL.DrawArrays(PrimitiveType.Triangles, 0, 6);`),
    answerNote: 'این فقط تمرین است و در <code>/app</code> نیست. بعد از تمرین، کد را به حالت قبل برگردان (<code>git restore</code>).'
  },
  quiz: [
    { q: 'چرا به <code>Render</code> فقط بعد از <code>Start</code> گوش می‌دهیم؟', o: ['چون سرعت را بیشتر می‌کند', 'چون مستندات کنترل می‌گوید قبل از Start، کنترل آماده نیست', 'چون C# اجازه نمی‌دهد'], a: 1, e: 'README/کد کنترل: «Bind to the Render event only after Start is called».' },
    { q: 'چرا اشیای OpenGL را اولین‌بار داخل <code>OnRender</code> می‌سازیم و نه در سازنده؟', o: ['چون فقط آنجا context فعال تضمین‌شده است', 'چون سازنده‌ها کند هستند', 'چون VAO باید در Render ساخته شود'], a: 0, e: 'دستورهای GL بدون context فعال کار نمی‌کنند؛ GLWpfControl فقط هنگام رویداد Render فعال بودنش را تضمین می‌کند.' },
    { q: 'VAO چه چیزی را نگه می‌دارد؟', o: ['خود داده‌ی رأس‌ها', 'قالب خواندن attributeها و اینکه از کدام VBO بخواند', 'کد شیدر'], a: 1, e: 'طبق آموزش OpenTK: VAO تنظیم attributeها و ارتباط با VBOها را ذخیره می‌کند. داده در VBO است.' }
  ],
  summary: [
    'GLWpfControl یک کنترل WPF است؛ بعد از <code>Start</code> رویداد <code>Render</code> با context فعال می‌آید.',
    'شیدر = برنامه‌ی کوچک GPU؛ خطایش متن لاگ است، پس همیشه وضعیت را بپرس.',
    'VBO داده، VAO قالب خواندن داده. <code>DrawArrays</code> رسم می‌کند.',
    'طراحی: کپسوله‌کردن GL در کلاس‌های کوچک (<code>ShaderProgram</code>) و ساخت تنبل داخل Render.'
  ],
  next: 'درس ۲: دوربین مداری. مثلث را در فضای سه‌بعدی می‌گذاریم و با ماوس دورش می‌چرخیم.',
  commit: 'lesson-01: GLWpfControl window with first colored triangle',
  tag: 'lesson-1-done',
  sources: [
    ['OpenTK.GLWpfControl: README، GLWpfControl.cs و RELEASE_NOTES (Start، Render، FrameBufferWidth)', 'https://github.com/opentk/GLWpfControl', 'ok'],
    ['NuGet: OpenTK.GLWpfControl 4.3.6 (4.3.5 deprecated)', 'https://www.nuget.org/packages/OpenTK.GLWpfControl', 'ok'],
    ['OpenTK: Hello Triangle (شیدر، VBO، VAO، DrawArrays، Viewport)', 'https://opentk.net/learn/chapter1/2-hello-triangle.html', 'ok'],
    ['Khronos: Shader Compilation / Vertex Specification (مرجع تکمیلی؛ در این اجرا باز نشد)', 'https://www.khronos.org/opengl/wiki/Shader_Compilation', 'warn']
  ]
},
{
  id: 2, title: 'دوربین مداری و ماتریس‌های سه‌بعدی', minutes: 25, safeAfter: 2,
  hook: 'امروز مثلث تخت ما سه‌بعدی می‌شود: یک شبکه‌ی زمین، یک مثلث ایستاده، و دوربینی که با ماوس دور آن می‌چرخد. پشت این کار سه ماتریس است: Model، View و Projection.',
  hookWidget: 'autoOrbit',
  recap: 'درس ۱ را سه جمله‌ای مرور کن: ۱) <code>Render</code> بعد از <code>Start</code> و با context فعال می‌آید. ۲) <code>ShaderProgram</code> کامپایل را کپسوله می‌کند. ۳) VBO داده است و VAO قالب خواندن. اگر یکی‌اش یادت نیست، <details><summary>کلیک کن تا کمی یادآوری شوی</summary>VAO = «دفترچه‌ی راهنمای خواندن VBO». بدون آن، در core profile چیزی رسم نمی‌شود.</details>',
  steps: [
    {
      title: 'کلاس OrbitCamera (ریاضی خالص)', minutes: 6,
      problem: 'رأس‌های ما سه‌بعدی‌اند ولی صفحه دوبعدی است. باید بدانیم دوربین کجاست، به کجا نگاه می‌کند و چقدر «باز» می‌بیند.',
      options: [
        '<b>دوربین آزاد (FPS):</b> برای بازی خوب است؛ برای بررسی یک تنه، کار با آن خسته‌کننده است.',
        '<b>دوربین مداری:</b> نقطه‌ی هدف ثابت؛ دوربین روی یک کره دور آن می‌چرخد (مثل Blender و بیشتر ابزارهای ساخت مدل).',
        '<b>حرکت‌دادن خود جهان:</b> ریاضی‌اش همان است، ولی فهمیدنش سخت‌تر.'
      ],
      choice: 'دوربین مداری، چون درخت را از همه‌ی طرف بررسی می‌کنیم. کلاس را <b>بدون هیچ فراخوانی GL</b> می‌نویسیم تا بعداً بدون پنجره و GPU قابل تست باشد (یک مسئولیت = ریاضی دوربین).',
      code: [
        { file: 'Rendering/OrbitCamera.cs', place: 'فایل جدید، بالای فایل', src: dd(`
using OpenTK.Mathematics;

namespace TreeMaker.Rendering;

public sealed class OrbitCamera
{
    public float Yaw { get; set; } = 0.6f;      // radians, around the Y axis
    public float Pitch { get; set; } = 0.4f;    // radians, up/down
    public float Distance { get; set; } = 4f;
    public float FovDegrees { get; set; } = 50f;
    public Vector3 Target { get; set; } = new(0f, 0.5f, 0f);`),
          why: 'چهار عدد کل حالت دوربین را می‌گویند: دو زاویه، فاصله، و میدان دید. زاویه‌ها به <b>رادیان</b>.' },
        { file: 'Rendering/OrbitCamera.cs', place: 'داخل کلاس، زیر ویژگی‌ها', src: dd(`
    public Vector3 Position => Target + Distance * new Vector3(
        MathF.Cos(Pitch) * MathF.Sin(Yaw),
        MathF.Sin(Pitch),
        MathF.Cos(Pitch) * MathF.Cos(Yaw));`),
          why: 'مختصات کروی ← دکارتی. با <code>Yaw=0</code> و <code>Pitch=0</code> دوربین دقیقاً روی محور Z است.' },
        { file: 'Rendering/OrbitCamera.cs', place: 'زیر Position', src: dd(`
    public Matrix4 View => Matrix4.LookAt(Position, Target, Vector3.UnitY);

    public Matrix4 Projection(float aspect) => Matrix4.CreatePerspectiveFieldOfView(
        MathHelper.DegreesToRadians(FovDegrees), aspect, 0.1f, 100f);
}`),
          why: '<b>View</b>: جهان را طوری جابه‌جا می‌کند که دوربین در مبدأ باشد. <b>Projection</b>: عمق را به «کوچک‌شدن با دوری» تبدیل می‌کند. <code>0.1</code> و <code>100</code> نزدیک‌ترین و دورترین فاصله‌ی دیده‌شده‌اند. (Orbit و Zoom در قدم ۴ می‌آیند.)' }
      ],
      see: '<code>dotnet build</code> سبز. هنوز چیزی رسم نمی‌شود؛ این کلاس فقط ماتریس تحویل می‌دهد.',
      errors: [
        '<code>Vector3</code> پیدا نشد ← <code>using OpenTK.Mathematics;</code>.',
        'اگر <code>new(0f, 0.5f, 0f)</code> را قبول نکرد ← نسخه‌ی زبان پایین است؛ باید <code>net11.0</code> باشد (C# 15 پیش‌فرض است).'
      ],
      widgets: ['camera', 'guess2']
    },
    {
      title: 'ماتریس را به شیدر برسان', minutes: 5,
      problem: 'ماتریس در C# است ولی شیدر روی GPU اجرا می‌شود. باید یک «uniform» بفرستیم، یک مقدار ثابت برای کل یک فراخوانی رسم.',
      options: [
        'سه ماتریس جدا بفرستیم و در شیدر ضرب کنیم ← انعطاف زیاد، ولی ضرب برای هر رأس تکرار می‌شود.',
        'روی CPU یک‌بار در هر فریم ضرب کنیم و یک <code>uMvp</code> بفرستیم ← ساده و سریع.'
      ],
      choice: 'یک <code>uMvp</code>. (YAGNI: وقتی نور اضافه کردیم و Model و View جدا لازم شدند، تقسیمش می‌کنیم.) ترتیب ضرب در OpenTK سطری است: <code>model * view * projection</code>؛ شیدر هم <code>vec4 * ماتریس</code> می‌نویسد، طبق آموزش رسمی OpenTK.',
      code: [
        { file: 'Rendering/Shaders.cs', place: 'فایل جدید: شیدر رأس', src: dd(`
internal static class Shaders
{
    public const string ColoredVertex = """
        #version 330 core
        layout(location = 0) in vec3 aPos;
        layout(location = 1) in vec3 aColor;
        uniform mat4 uMvp;
        out vec3 vColor;
        void main()
        {
            vColor = aColor;
            gl_Position = vec4(aPos, 1.0) * uMvp;
        }
        """;`),
          why: 'تنها تفاوت با درس ۱: <code>uniform mat4 uMvp</code> و ضرب. بالای فایل <code>namespace TreeMaker.Rendering;</code> بگذار.' },
        { file: 'Rendering/Shaders.cs', place: 'زیر شیدر رأس', src: dd(`
    public const string ColoredFragment = """
        #version 330 core
        in vec3 vColor;
        out vec4 FragColor;
        void main()
        {
            FragColor = vec4(vColor, 1.0);
        }
        """;
}`),
          why: 'شیدر قطعه همان قبلی است؛ حالا کنار شیدر رأس، یک جا نگه‌داری می‌شود (DRY).' },
        { file: 'Rendering/ShaderProgram.cs', place: 'داخل کلاس، قبل از Dispose؛ و <code>using OpenTK.Mathematics;</code> بالای فایل', src: dd(`
    // Call Use() first: glUniform* affects the CURRENT program.
    public void SetMatrix(string name, Matrix4 value)
    {
        int location = GL.GetUniformLocation(_handle, name);
        GL.UniformMatrix4(location, true, ref value); // OpenTK is row-major, GLSL column-major
    }`),
          why: 'آرگومان <code>true</code> یعنی «ماتریس را ترانهاده کن»، چون OpenTK سطری و GLSL ستونی است.' }
      ],
      see: 'build سبز؛ اجرا هنوز مثلث درس ۱ را نشان می‌دهد (چون هنوز از شیدر جدید استفاده نمی‌کنیم). این <b>نقطه‌ی توقف امن</b> است.',
      errors: [
        'تصویر وارونه یا آینه‌ای ← ترتیب ضرب یا آرگومان <code>true</code> اشتباه است.',
        'هیچ‌چیز رسم نمی‌شود و خطا هم نیست ← نام uniform را غلط نوشته‌ای؛ مکان <code>-1</code> می‌شود و GL بی‌صدا نادیده‌اش می‌گیرد. (⚠ از حافظه)'
      ],
      safe: true,
      widgets: ['order2']
    },
    {
      title: 'ColoredMesh و شبکه‌ی زمین (Refactor)', minutes: 6,
      problem: 'می‌خواهیم علاوه بر مثلث، یک شبکه‌ی خطی هم بکشیم. اگر <code>TriangleRenderer</code> را کپی کنیم، ۲۰ خط VAO/VBO دوبار تکرار می‌شود.',
      options: [
        'کپی‌کردن کلاس ← سریع، ولی هر اصلاح باید دوبار انجام شود.',
        'ارث‌بری (<code>BaseRenderer</code>) ← برای فقط دو شکل زیاد سنگین است.',
        '<b>ترکیب:</b> یک کلاس <code>ColoredMesh</code> که داده و نوع primitive (مثلث، خط…) را می‌گیرد، و یک «کارخانه» که شکل‌ها را می‌سازد.'
      ],
      choice: 'ترکیب (composition). شکل‌ها فقط <b>داده</b> هستند؛ فقط یک کلاس بلد است داده را به GPU ببرد. (کد VAO همان کد درس ۱ است که جابه‌جا شده.)',
      code: [
        { file: 'Rendering/ColoredMesh.cs', place: 'فایل جدید: ابتدای کلاس', src: dd(`
public sealed class ColoredMesh : IDisposable
{
    private const int FloatsPerVertex = 6;
    private readonly int _vao, _vbo, _count;
    private readonly PrimitiveType _mode;`),
          why: 'بالای فایل <code>using OpenTK.Graphics.OpenGL4;</code> و <code>namespace TreeMaker.Rendering;</code>. <code>_mode</code> یعنی مثلث، خط، ...' },
        { file: 'Rendering/ColoredMesh.cs', place: 'سازنده', src: dd(`
    public ColoredMesh(PrimitiveType mode, float[] data)
    {
        _mode = mode;
        _count = data.Length / FloatsPerVertex;
        _vao = GL.GenVertexArray();
        _vbo = GL.GenBuffer();
        GL.BindVertexArray(_vao);
        GL.BindBuffer(BufferTarget.ArrayBuffer, _vbo);
        GL.BufferData(BufferTarget.ArrayBuffer, data.Length * sizeof(float), data, BufferUsageHint.StaticDraw);
        SetAttribute(0, 0); // position
        SetAttribute(1, 3); // color
    }`),
          why: 'همان VBO/VAO درس ۱؛ ولی داده از بیرون می‌آید و تعداد رأس از طول آرایه حساب می‌شود.' },
        { file: 'Rendering/ColoredMesh.cs', place: 'زیر سازنده', src: dd(`
    private static void SetAttribute(int index, int offsetInFloats)
    {
        GL.VertexAttribPointer(index, 3, VertexAttribPointerType.Float, false,
            FloatsPerVertex * sizeof(float), offsetInFloats * sizeof(float));
        GL.EnableVertexAttribArray(index);
    }

    public void Draw()
    {
        GL.BindVertexArray(_vao);
        GL.DrawArrays(_mode, 0, _count);
    }`),
          why: 'دو تنظیم تکراری درس ۱ حالا یک متد است. (متد <code>Dispose</code> را مثل درس ۱ اضافه کن؛ نسخه‌ی کامل در app/ است.)' },
        { file: 'Rendering/MeshFactory.cs', place: 'فایل جدید، داخل static class MeshFactory', src: dd(`
    public static ColoredMesh Triangle() => new(PrimitiveType.Triangles, new float[]
    {
        // x     y    z     r     g     b
        -0.5f, 0.0f, 0f,  1.0f, 0.3f, 0.3f,
         0.5f, 0.0f, 0f,  0.3f, 1.0f, 0.3f,
         0.0f, 1.0f, 0f,  0.3f, 0.5f, 1.0f,
    });`),
          why: 'حالا مثلث روی زمین ایستاده است (از y=0 تا y=1) و دیگر در فضای برش نیست.' },
        { file: 'Rendering/MeshFactory.cs', place: 'زیر Triangle', src: dd(`
    public static ColoredMesh Grid(int half = 5)
    {
        var v = new List<float>();
        for (int i = -half; i <= half; i++)
        {
            float c = i == 0 ? 0.7f : 0.3f; // the center lines are brighter
            v.AddRange(new float[] { -half, 0, i, c, c, c,  half, 0, i, c, c, c }); // along X
            v.AddRange(new float[] { i, 0, -half, c, c, c,  i, 0, half, c, c, c }); // along Z
        }
        return new ColoredMesh(PrimitiveType.Lines, v.ToArray());
    }`),
          why: 'هر خط = ۲ رأس. برای هر <code>i</code> یک خط موازی X و یک خط موازی Z. بالای فایل <code>using OpenTK.Graphics.OpenGL4;</code> و کلاس <code>public static class MeshFactory</code>.' }
      ],
      see: 'build سبز (کلاس‌های جدید هنوز استفاده نمی‌شوند). <code>TriangleRenderer.cs</code> را فعلاً پاک نکن؛ در قدم بعد پاک می‌شود.',
      errors: [
        '<code>List&lt;float&gt;</code> پیدا نشد ← <code>ImplicitUsings</code> را در csproj روشن نکرده‌ای.',
        'چرا <code>break label</code> (جدید در C# 15) استفاده نشد؟ چون اینجا حلقه‌ی تودرتو نیست. ویژگی را فقط وقتی بیاور که لازم باشد.'
      ],
      widgets: ['diag2']
    },
    {
      title: 'ماوس: چرخش، زوم و رسم نهایی', minutes: 6,
      problem: 'باید حرکت ماوس به <code>Yaw</code> و <code>Pitch</code> تبدیل شود، و در هر فریم ماتریس نهایی به شیدر برسد.',
      options: [
        'رویدادهای ماوس را روی خود <code>GLWpfControl</code> بگیریم ← ممکن است hit-test نشود.',
        'رویدادها را روی یک <code>Grid</code> با پس‌زمینه‌ی <code>Transparent</code> بگیریم ← تضمینی کار می‌کند.',
        'منطق چرخش را در <code>OrbitCamera</code> بگذاریم، نه در پنجره ← قابل تست و قابل‌استفاده‌ی دوباره.'
      ],
      choice: 'گزینه‌های دوم و سوم با هم. پنجره فقط «پیکسل حرکت» را به دوربین می‌دهد. (در درس MVVM این را به Command تبدیل می‌کنیم.) نکته: در WPF یک Grid بدون Background در hit-test دیده نمی‌شود.',
      code: [
        { file: 'Rendering/OrbitCamera.cs', place: 'داخل کلاس، زیر Projection', src: dd(`
    public void Orbit(float dxPixels, float dyPixels)
    {
        Yaw -= dxPixels * 0.01f;
        // Stay below +-90 degrees (1.5708 rad): looking straight up/down breaks LookAt with UnitY.
        Pitch = Math.Clamp(Pitch + dyPixels * 0.01f, -1.5f, 1.5f);
    }

    public void Zoom(float wheelTicks)
        => Distance = Math.Clamp(Distance * MathF.Pow(0.9f, wheelTicks), 0.5f, 50f);`),
          why: '<code>Clamp</code> دوربین را از رسیدن به ۹۰° باز می‌دارد (همان وارونه‌شدن در دموی قدم ۱). زوم <b>ضربی</b> است تا نزدیک‌تر که می‌شویم ریزتر حرکت کند.' },
        { file: 'MainWindow.xaml', place: 'جایگزین &lt;Grid&gt; قبلی', src: dd(`
    <Grid x:Name="Viewport" Background="Transparent"
          MouseDown="OnMouseDown"
          MouseMove="OnMouseMove"
          MouseWheel="OnMouseWheel">
        <gl:GLWpfControl x:Name="GlView" />
    </Grid>`),
          why: '<code>Background="Transparent"</code> کلید ماجراست: Grid را قابل‌کلیک می‌کند، بدون اینکه چیزی رنگ شود.' },
        { file: 'MainWindow.xaml.cs', place: 'فیلدها و سازنده؛ بالای فایل هم <code>using System.Windows.Input;</code>', src: dd(`
    private readonly OrbitCamera _camera = new();
    private ShaderProgram _shader = null!;
    private ColoredMesh _grid = null!;
    private ColoredMesh _triangle = null!;
    private bool _ready;
    private Point _lastMouse;

    public MainWindow()
    {
        InitializeComponent();
        GlView.Start(new GLWpfControlSettings { MajorVersion = 3, MinorVersion = 3 });
        GlView.Render += OnRender; // subscribe only AFTER Start
    }`),
          why: '<code>null!</code> یعنی «می‌دانم هنوز null است، ولی قبل از استفاده در <code>CreateScene</code> پر می‌شود».' },
        { file: 'MainWindow.xaml.cs', place: 'زیر سازنده', src: dd(`
    // GL calls are only valid while the context is current: inside Render.
    private void CreateScene()
    {
        _shader = new ShaderProgram(Shaders.ColoredVertex, Shaders.ColoredFragment);
        _grid = MeshFactory.Grid();
        _triangle = MeshFactory.Triangle();
        _ready = true;
    }`),
          why: 'همان ایده‌ی درس ۱ (ساخت تنبل در Render)، ولی حالا یک متد جدا و خوانا.' },
        { file: 'MainWindow.xaml.cs', place: 'OnRender (بخش ۱)', src: dd(`
    private void OnRender(TimeSpan delta)
    {
        if (!_ready) CreateScene();
        int w = GlView.FrameBufferWidth, h = GlView.FrameBufferHeight;
        if (w == 0 || h == 0) return;

        GL.Viewport(0, 0, w, h);
        GL.ClearColor(0.12f, 0.13f, 0.16f, 1f);
        GL.Clear(ClearBufferMask.ColorBufferBit | ClearBufferMask.DepthBufferBit);
        GL.Enable(EnableCap.DepthTest);`),
          why: '<code>DepthTest</code> می‌گوید «چیزی که نزدیک‌تر است جلوی دورتر را بگیرد». بدون آن ترتیب رسم تعیین می‌کند چه چیزی دیده شود. اگر اندازه صفر بود (پنجره کوچک‌شده) کاری نمی‌کنیم.' },
        { file: 'MainWindow.xaml.cs', place: 'OnRender (بخش ۲)', src: dd(`
        _shader.Use();
        _shader.SetMatrix("uMvp", _camera.View * _camera.Projection((float)w / h));
        _grid.Draw();
        _triangle.Draw();
    }`),
          why: 'مدل همان «ماتریس همانی» است (اشیا جابه‌جا نشده‌اند) پس ضربش را حذف کرده‌ایم. <code>aspect = w / h</code> مانع کشیده‌شدن تصویر می‌شود.' },
        { file: 'MainWindow.xaml.cs', place: 'آخر کلاس', src: dd(`
    private void OnMouseDown(object sender, MouseButtonEventArgs e)
        => _lastMouse = e.GetPosition(Viewport);

    private void OnMouseMove(object sender, MouseEventArgs e)
    {
        var p = e.GetPosition(Viewport);
        if (e.LeftButton == MouseButtonState.Pressed)
            _camera.Orbit((float)(p.X - _lastMouse.X), (float)(p.Y - _lastMouse.Y));
        _lastMouse = p;
    }

    private void OnMouseWheel(object sender, MouseWheelEventArgs e)
        => _camera.Zoom(e.Delta / 120f);`),
          why: 'ماوس فقط اختلاف جابه‌جایی را به دوربین می‌دهد. <code>e.Delta/120</code> = تعداد «تیک» چرخ. حالا فایل <code>TriangleRenderer.cs</code> را پاک کن.' }
      ],
      see: 'شبکه‌ی خاکستری روی زمین، یک مثلث رنگی ایستاده؛ با کشیدن ماوس دورش می‌چرخی و با چرخ ماوس زوم می‌کنی.',
      errors: [
        'ماوس هیچ‌کاری نمی‌کند ← Grid <code>Background</code> ندارد.',
        'مثلث/شبکه نیست ولی خطا هم نیست ← <code>SetMatrix</code> قبل از <code>Use</code> صدا زده شده، یا <code>true</code> فراموش شده.',
        'تصویر کشیده است ← aspect را <code>(float)w / h</code> ننوشته‌ای؛ تقسیم صحیح می‌شود!',
        'ماوس بالا را پایین می‌کند ← علامت <code>dyPixels</code> را برعکس کن؛ سلیقه است، خطا نیست.'
      ]
    }
  ],
  exercise: {
    title: 'تمرین: محورهای رنگی X/Y/Z',
    task: 'سه خط در مبدأ بکش: قرمز برای X، سبز برای Y، آبی برای Z، هر کدام به طول ۱. از <code>ColoredMesh</code> با <code>PrimitiveType.Lines</code> استفاده کن.',
    hints: [
      'سه خط یعنی چند رأس؟ هر خط دو رأس دارد.',
      'متدی در <code>MeshFactory</code> بنویس به اسم <code>Axes()</code> که فقط یک آرایه‌ی float می‌دهد.',
      'در <code>CreateScene</code> یک فیلد <code>_axes</code> بساز و بعد از <code>_grid.Draw()</code> رسمش کن.'
    ],
    answerFile: 'Rendering/MeshFactory.cs',
    answer: dd(`
    public static ColoredMesh Axes() => new(PrimitiveType.Lines, new float[]
    {
        0, 0, 0,  1, 0, 0,   1, 0, 0,  1, 0, 0, // X: red
        0, 0, 0,  0, 1, 0,   0, 1, 0,  0, 1, 0, // Y: green
        0, 0, 0,  0, 0, 1,   0, 0, 1,  0, 0, 1, // Z: blue
    });
    // in MainWindow: _axes = MeshFactory.Axes();  ...  _axes.Draw();`),
    answerNote: 'تمرین است و در <code>/app</code> نیست. (🧪 تست نشده؛ ایده‌ی ساده‌ای است ولی اگر ساختی و کار کرد، commit کن.)'
  },
  quiz: [
    { q: 'اگر <code>Yaw=0</code>، <code>Pitch=0</code>، <code>Distance=4</code> و <code>Target=(0,0.5,0)</code> باشد، <code>Position</code> کجاست؟', o: ['(0, 0.5, 4)', '(4, 0.5, 0)', '(0, 4.5, 0)'], a: 0, e: 'x = cos(0)·sin(0) = 0، y = sin(0) = 0، z = cos(0)·cos(0) = 1 ← 4×(0,0,1) + (0,0.5,0).' },
    { q: 'چرا <code>Pitch</code> را در ±1.5 رادیان محدود کردیم؟', o: ['برای اینکه سریع‌تر شود', 'چون نزدیک ۹۰° جهت نگاه با بردار «بالا» موازی می‌شود و LookAt وارونه یا خراب می‌شود', 'چون OpenGL بیشتر را قبول نمی‌کند'], a: 1, e: 'LookAt با حاصل‌ضرب خارجی «بالا» و جهت نگاه کار می‌کند؛ موازی‌بودن آن‌ها آن را صفر می‌کند. (⚠ ریاضی استاندارد؛ در OpenTK اجرا نشد.) دموی قدم ۱ همین را نشانت داد.' },
    { q: 'چرا <code>OrbitCamera</code> هیچ فراخوانی <code>GL</code> ندارد؟', o: ['چون GL با ماتریس کار نمی‌کند', 'چون ریاضی جدا از GPU قابل تست و قابل‌استفاده‌ی دوباره است (یک مسئولیت)', 'چون ShaderProgram این کار را می‌کند'], a: 1, e: 'اصل مسئولیت واحد: کلاسی که فقط ریاضی است، بدون پنجره و GPU تست‌پذیر است. در درس ۳ برایش تست می‌نویسیم.' }
  ],
  summary: [
    'سه ماتریس: Model (شیء→جهان)، View (جهان→دوربین)، Projection (دوربین→برش). ما فعلاً Model = همانی.',
    '<code>OrbitCamera</code> ریاضی خالص است؛ پنجره فقط ورودی می‌دهد و ماتریس می‌گیرد.',
    'Refactor: کد VAO از یک کلاس موقتی به <code>ColoredMesh</code> رفت و شکل‌ها داده شدند.',
    'OpenTK سطری است و GLSL ستونی؛ <code>true</code> در <code>UniformMatrix4</code> این را جبران می‌کند.'
  ],
  next: 'درس ۳: ماتریس Model (انتقال، چرخش، مقیاس) و اولین تست واحد برای <code>OrbitCamera</code>.',
  commit: 'lesson-02: orbit camera, MVP uniform, grid + mesh refactor',
  tag: 'lesson-2-done',
  sources: [
    ['OpenTK: Transformations (row-major، ترتیب ضرب، UniformMatrix4 با transpose، vec4 * matrix)', 'https://opentk.net/learn/chapter1/7-transformations.html', 'ok'],
    ['OpenTK: Hello Triangle (VAO/VBO که در ColoredMesh استفاده شد)', 'https://opentk.net/learn/chapter1/2-hello-triangle.html', 'ok'],
    ['OpenTK: Coordinate Systems (Matrix4.LookAt / CreatePerspectiveFieldOfView؛ باز نشد)', 'https://opentk.net/learn/chapter1/8-coordinate-systems.html', 'warn'],
    ['GLWpfControl: FrameBufferWidth/Height', 'https://github.com/opentk/GLWpfControl', 'ok'],
    ['Microsoft Learn: What\'s new in C# 15 (برای تصمیم «ویژگی جدید نیاوردن»)', 'https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/csharp-15', 'ok']
  ]
},
{
  id: 3, title: 'ماتریس Model و اولین تست واحد', minutes: 25, safeAfter: 4,
  hook: 'امروز دو مثلث هرکدام جای خودشان می‌ایستند: یکی آرام می‌چرخد و دیگری بلندتر کشیده شده است. پشت این کار ماتریس <b>Model</b> است. و یک کار حرفه‌ای هم می‌کنیم: برای ریاضی دوربین و Model <b>تست واحد</b> می‌نویسیم، تا بدون پنجره و GPU بفهمیم درست کار می‌کنند.',
  hookWidget: 'modelOrder',
  recap: 'درس ۲ را سه جمله‌ای مرور کن: ۱) سه ماتریس Model، View و Projection؛ تا حالا Model «همانی» بود. ۲) <code>OrbitCamera</code> ریاضی خالص است و GL ندارد. ۳) OpenTK سطری است؛ برای همین <code>true</code> در <code>UniformMatrix4</code> و ترتیب <code>model * view * projection</code>. <details><summary>یادآوری کوتاه</summary>در درس ۲ ماتریس نهایی را <code>View * Projection</code> فرستادیم. حالا Model هم از چپ به آن اضافه می‌شود.</details>',
  steps: [
    {
      title: 'کلاس Transform: جای هر شیء', minutes: 5,
      problem: 'می‌خواهیم دو مثلث در دو جای مختلف باشند و یکی بچرخد. هر شیء باید «جای خودش» را نگه دارد و بتواند آن را به یک <code>Matrix4</code> تبدیل کند.',
      options: [
        '<b>یک <code>Matrix4</code> برای هر شیء:</b> سریع است، ولی نمی‌شود گفت «فقط ۱۰ درجه بیشتر بچرخان» یا اسلایدر پارامتر به آن وصل کرد (در درس‌های MVVM لازم می‌شود).',
        '<b>سه ویژگی (Position، Yaw، Scale) و متد <code>ToMatrix()</code>:</b> خوانا است، با اسلایدر جور است و تست‌پذیر.',
        '<b>کواترنیون برای چرخش:</b> برای چرخش آزاد سه‌بعدی بهتر است (آموزش OpenTK هم می‌گوید ترکیب چرخش‌های محوری گیمبال‌لاک دارد). ولی درخت فقط حول محور Y می‌چرخد.'
      ],
      choice: 'گزینه‌ی دوم، با چرخش فقط حول Y (YAGNI: چیزی را که هنوز لازم نداریم نمی‌سازیم). اگر بعداً چرخش آزاد لازم شد، فقط داخل <code>Transform</code> عوض می‌شود. مثل <code>OrbitCamera</code> هیچ GL در آن نیست.',
      code: [
        { file: 'Rendering/Transform.cs', place: 'فایل جدید، بالای فایل', src: dd(`
using OpenTK.Mathematics;

namespace TreeMaker.Rendering;

public sealed class Transform
{
    public Vector3 Position { get; set; } = Vector3.Zero;
    public float YawDegrees { get; set; }   // rotation around the Y axis (a tree stands up)
    public Vector3 Scale { get; set; } = Vector3.One;`),
          why: 'سه عدد، کل «جای شیء» را می‌گویند. چرخش را به <b>درجه</b> نگه می‌داریم چون برای انسان (و اسلایدر) آسان‌تر است؛ تبدیل به رادیان داخل <code>ToMatrix</code> می‌شود.' },
        { file: 'Rendering/Transform.cs', place: 'داخل کلاس، زیر ویژگی‌ها', src: dd(`
    // OpenTK uses row vectors: v * S * R * T applies Scale first, then Rotation, then Translation.
    public Matrix4 ToMatrix()
        => Matrix4.CreateScale(Scale)
         * Matrix4.CreateRotationY(MathHelper.DegreesToRadians(YawDegrees))
         * Matrix4.CreateTranslation(Position);
}`),
          why: 'ترتیب مهم است: اول <b>مقیاس</b> (حول مبدأ خود شیء)، بعد <b>چرخش</b> (باز هم حول مبدأ خود شیء)، آخر <b>جابه‌جایی</b>. اگر جابه‌جایی را زودتر بزنی، چرخش و مقیاس مبدأ جهان را مرکز می‌گیرند و شیء «دور می‌افتد»؛ ویجت بالای درس همین را نشان می‌دهد.' }
      ],
      see: '<code>dotnet build</code> سبز. هنوز چیزی رسم نمی‌شود؛ <code>Transform</code> فقط ماتریس تحویل می‌دهد.',
      errors: [
        '<code>Vector3</code> یا <code>Matrix4</code> پیدا نشد ← <code>using OpenTK.Mathematics;</code> را بالای فایل بگذار.',
        'خطای نام‌های مبهم <code>Transform</code> ← در WPF نوع دیگری هم به نام <code>Transform</code> هست (<code>System.Windows.Media</code>). ما آن را import نکرده‌ایم، پس مشکلی نیست؛ اگر زمانی با آن using قاطی شد، نام کامل <code>TreeMaker.Rendering.Transform</code> را بنویس. (⚠ از حافظه؛ در این پروژه رخ نداد)'
      ],
      widgets: ['guess3a']
    },
    {
      title: 'پروژه‌ی تست و اولین تست', minutes: 6,
      problem: 'می‌خواهیم ریاضی را بدون باز کردن پنجره بیازماییم. ولی پروژه‌ی WPF فقط روی ویندوز اجرا می‌شود و تست باید همه‌جا (لپ‌تاپ، سرور CI) اجرا شود.',
      options: [
        '<b>ارجاع پروژه (<code>ProjectReference</code>) به TreeMaker:</b> ساده است، ولی تست‌ها به <code>net11.0-windows</code> بسته می‌شوند و روی لینوکس اجرا نمی‌شوند.',
        '<b>فقط فایل‌های ریاضی خالص را به پروژه‌ی تست لینک کنیم:</b> کدی جابه‌جا نمی‌شود، تست روی هر سیستم‌عامل اجرا می‌شود. عیبش: فهرست فایل‌ها دستی است.',
        '<b>کتابخانه‌ی <code>TreeMaker.Core</code>:</b> معماری بلندمدتِ بهتر، ولی الان یعنی جابه‌جایی فایل‌ها و یک پروژه‌ی دیگر برای فقط دو فایل.'
      ],
      choice: 'گزینه‌ی دوم الان. قاعده‌ی بازبینی: وقتی فایل‌های خالص از حدود پنج‌تا بیشتر شدند (مثلاً با مدل گراف در درس ۲۸)، گزینه‌ی سوم. xUnit نسخه‌ی ۳ است: پروژه‌ی تست یک برنامه‌ی اجرایی (<code>Exe</code>) است، و پکیج <code>xunit.v3.mtp-v2</code> نسخه‌ی <b>4.0.4</b> (آخرین پایدار در NuGet).',
      code: [
        { file: 'app/TreeMaker.Tests/TreeMaker.Tests.csproj', place: 'فایل جدید، داخل &lt;PropertyGroup&gt;', src: dd(`
    <OutputType>Exe</OutputType>
    <TargetFramework>net11.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>`),
          why: 'هدف <code>net11.0</code> است، <b>نه</b> <code>-windows</code>؛ همین است که روی لینوکس هم اجرا می‌شود.' },
        { file: 'app/TreeMaker.Tests/TreeMaker.Tests.csproj', place: 'زیر PropertyGroup', src: dd(`
  <ItemGroup>
    <Compile Include="..\\TreeMaker\\Rendering\\OrbitCamera.cs" Link="Linked\\OrbitCamera.cs" />
    <Compile Include="..\\TreeMaker\\Rendering\\Transform.cs" Link="Linked\\Transform.cs" />
  </ItemGroup>
  <ItemGroup>
    <Using Include="Xunit" />
    <PackageReference Include="OpenTK.Mathematics" Version="4.9.4" />
    <PackageReference Include="xunit.v3.mtp-v2" Version="4.0.4" />
  </ItemGroup>`),
          why: '<code>Compile Include</code> همان فایل‌های اصلی را داخل پروژه‌ی تست کامپایل می‌کند (کپی نیست). فقط <code>OpenTK.Mathematics</code> لازم است، نه کل OpenTK؛ نسخه‌اش همان 4.9.4 پروژه‌ی اصلی. شروع و پایان فایل <code>&lt;Project Sdk="Microsoft.NET.Sdk"&gt;</code> است.' },
        { file: 'global.json', place: 'فایل جدید، در ریشه‌ی مخزن', src: dd(`
{
  "test": {
    "runner": "Microsoft.Testing.Platform"
  }
}`),
          why: 'با SDK نسخه‌ی ۱۰ به بعد، این فایل به <code>dotnet test</code> می‌گوید از Microsoft Testing Platform استفاده کند (قالب رسمی xUnit همین را می‌سازد).' },
        { file: 'app/TreeMaker.Tests/OrbitCameraTests.cs', place: 'فایل جدید', src: dd(`
using OpenTK.Mathematics;
using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class OrbitCameraTests
{
    [Fact]
    public void Position_WithZeroAngles_IsOnPositiveZ()
    {
        var cam = new OrbitCamera { Yaw = 0, Pitch = 0, Distance = 4 };
        Assert.Equal(new Vector3(0f, 0.5f, 4f), cam.Position);
    }`),
          why: 'همان سؤال کوییز درس ۲، ولی حالا کامپیوتر جوابش را چک می‌کند. <code>[Fact]</code> = «همیشه درست». کلاس را در قدم بعد با <code>}</code> می‌بندیم.' },
        { file: 'ترمینال', place: 'از ریشه‌ی مخزن', src: dd(`
dotnet test --project app/TreeMaker.Tests
# also works: dotnet run --project app/TreeMaker.Tests`),
          why: 'روی .NET 10 به بعد، با Microsoft Testing Platform پروژه را با <code>--project</code> می‌دهیم. چون پروژه‌ی تست خودش یک exe است، <code>dotnet run</code> هم کار می‌کند.' }
      ],
      see: 'آخر خروجی <code>Test run summary: Passed!</code> با <code>total: 1</code>. (برای دیدن قرمز، عدد <code>4f</code> را موقتاً <code>5f</code> کن و دوباره اجرا کن؛ بعد برگردان.)',
      errors: [
        '<code>dotnet test</code> شکست می‌خورد چون هیچ تستی پیدا نشد ← پروژه‌ی تست بدون تست «موفق» حساب نمی‌شود؛ اولین تست را حتماً بنویس. (⚠ از حافظه؛ رفتار دقیق را آزمایش نکردم)',
        '<code>dotnet test</code> از <code>--project</code> گله کرد ← SDK قدیمی‌تر است؛ <code>dotnet run --project app/TreeMaker.Tests</code> را امتحان کن.',
        '<code>Assert</code> پیدا نشد ← <code>&lt;Using Include="Xunit" /&gt;</code> در csproj نیست.',
        'خطای <code>CS0246</code> برای <code>OrbitCamera</code> ← مسیر نسبی <code>..\\TreeMaker\\Rendering\\</code> در <code>Compile Include</code> را چک کن.'
      ],
      widgets: ['order3']
    },
    {
      title: 'تست‌های OrbitCamera: چه چیزی را بیازماییم؟', minutes: 4,
      problem: 'تستی که فرمول را دوباره می‌نویسد فقط خودش را تأیید می‌کند. باید <b>ویژگی‌هایی</b> را بیازماییم که اگر دوربین درست باشد همیشه برقرارند.',
      options: [
        'فرمول <code>Position</code> را در تست کپی کنیم ← اگر فرمول غلط باشد، تست هم همان غلط را دارد.',
        'یک مثال دستی با جواب معلوم (مثل بالا) ← ساده و قابل‌فهم.',
        'یک <b>ویژگی ثابت</b>: «مهم نیست دوربین کجا باشد، هدف همیشه دقیقاً جلوی دوربین و در فاصله‌ی <code>Distance</code> است».'
      ],
      choice: 'گزینه‌های دوم و سوم با هم. گزینه‌ی سوم قوی‌ترین تست درس است: اگر <code>LookAt</code> یا <code>Position</code> یکی خراب شود، این تست می‌افتد. در OpenGL دوربین به سمت <code>-Z</code> نگاه می‌کند، پس هدف در فضای View در <code>(0, 0, -Distance)</code> است.',
      code: [
        { file: 'app/TreeMaker.Tests/OrbitCameraTests.cs', place: 'داخل کلاس، زیر تست اول', src: dd(`
    [Fact]
    public void View_PutsTargetStraightAheadAtDistance()
    {
        var cam = new OrbitCamera { Yaw = 0.6f, Pitch = 0.4f, Distance = 4 };
        var p = new Vector4(cam.Target, 1f) * cam.View; // row vector, like the shader
        Assert.Equal(0f, p.X, 1e-4f);
        Assert.Equal(0f, p.Y, 1e-4f);
        Assert.Equal(-4f, p.Z, 1e-4f); // OpenGL looks down -Z
    }`),
          why: 'بردار را از چپ در ماتریس ضرب می‌کنیم، دقیقاً مثل شیدر. عدد سوم <code>1e-4f</code> «تلورانس» است، چون محاسبه‌ی float دقیق نیست.' },
        { file: 'app/TreeMaker.Tests/OrbitCameraTests.cs', place: 'زیر تست قبلی', src: dd(`
    [Theory]
    [InlineData(-100000f)]
    [InlineData(100000f)]
    public void Orbit_ClampsPitch(float dy)
    {
        var cam = new OrbitCamera();
        cam.Orbit(0f, dy);
        Assert.InRange(cam.Pitch, -1.5f, 1.5f);
    }`),
          why: '<code>[Theory]</code> یک تست با چند ورودی است: یک بار با کشیدن شدید به بالا و یک بار به پایین. مرزی که در درس ۲ گذاشتیم حالا محافظت می‌شود.' },
        { file: 'app/TreeMaker.Tests/OrbitCameraTests.cs', place: 'زیر تست قبلی، و بستن کلاس', src: dd(`
    [Fact]
    public void Zoom_OneTickShrinksDistanceBy10Percent()
    {
        var cam = new OrbitCamera { Distance = 4f };
        cam.Zoom(1f);
        Assert.Equal(3.6f, cam.Distance, 1e-4f);
    }
}`),
          why: 'زوم ضربی است (×۰٫۹ برای هر تیک چرخ). عدد <code>3.6</code> از <code>4 × 0.9</code> می‌آید.' }
      ],
      see: '<code>total: 5</code> و <code>succeeded: 5</code> (تئوری دو بار شمرده می‌شود). این <b>نقطه‌ی توقف امن</b> است.',
      errors: [
        'تست <code>View_...</code> می‌افتد ← احتمالاً بردار را از راست ضرب کرده‌ای (<code>cam.View * p</code>)؛ در OpenTK باید <code>p * cam.View</code> باشد.',
        'خطای <code>Assert.Equal</code> با سه آرگومان float ← نسخه‌ی xUnit پایین است؛ باید <code>xunit.v3.mtp-v2</code> نسخه‌ی 4.0.4 باشد.'
      ],
      safe: true
    },
    {
      title: 'تست‌های Transform: ترتیب را اثبات کن', minutes: 5,
      problem: 'می‌گویند «ترتیب ضرب مهم است». ولی ما باید مطمئن باشیم که در <b>OpenTK</b> دقیقاً کدام ترتیب چه می‌کند، چون منابع گاهی ناهماهنگ‌اند.',
      options: [
        'به متن آموزش تکیه کنیم ← خود آموزش OpenTK هم می‌گوید «از راست به چپ بخوان»، و هم کدش <code>vec *= trans</code> (بردار سطری) و <code>rotation * scale</code> می‌نویسد. این دو در بردار سطری با هم نمی‌خوانند.',
        'با تست واقعی ثابت کنیم ← یک عدد، بدون بحث.'
      ],
      choice: 'تست واقعی. ما یک نقطه را با «مقیاس ۲ سپس انتقال ۱» می‌بریم و نتیجه را می‌خوانیم. (من این تست‌ها را روی لینوکس اجرا کردم: <code>p * s * t</code> مقدار ۳ و <code>p * t * s</code> مقدار ۴ داد.) نتیجه: در OpenTK ماتریس <b>چپ‌تر اول</b> اعمال می‌شود. «از راست به چپ» برای قرارداد بردار ستونی است.',
      code: [
        { file: 'app/TreeMaker.Tests/TransformTests.cs', place: 'فایل جدید', src: dd(`
using OpenTK.Mathematics;
using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class TransformTests
{
    [Fact]
    public void Default_IsIdentity() => Assert.Equal(Matrix4.Identity, new Transform().ToMatrix());

    [Fact]
    public void Translation_MovesAPoint()
    {
        var t = new Transform { Position = new(1f, 2f, 3f) };
        var p = new Vector4(0f, 0f, 0f, 1f) * t.ToMatrix();`),
          why: 'یک <code>Transform</code> تازه نباید چیزی را تکان دهد (ماتریس همانی). خط آخر ادامه‌ی تست انتقال است.' },
        { file: 'app/TreeMaker.Tests/TransformTests.cs', place: 'ادامه‌ی تست قبلی، و تست بعدی', src: dd(`
        Assert.Equal(new Vector4(1f, 2f, 3f, 1f), p);
    }

    [Fact]
    public void ScaleHappensBeforeTranslation()
    {
        var t = new Transform { Scale = new(2f, 2f, 2f), Position = new(1f, 0f, 0f) };
        var p = new Vector4(1f, 0f, 0f, 1f) * t.ToMatrix();
        Assert.Equal(3f, p.X, 1e-5f); // 1*2 + 1. If translation came first: (1+1)*2 = 4.
    }`),
          why: 'این تست قلب درس است: اگر کسی ترتیب را در <code>ToMatrix</code> عوض کند، فوراً قرمز می‌شود.' },
        { file: 'app/TreeMaker.Tests/TransformTests.cs', place: 'زیر تست قبلی', src: dd(`
    [Fact]
    public void Yaw90_TurnsPlusXIntoMinusZ()
    {
        var t = new Transform { YawDegrees = 90f };
        var p = new Vector4(1f, 0f, 0f, 1f) * t.ToMatrix();
        Assert.Equal(0f, p.X, 1e-5f);
        Assert.Equal(-1f, p.Z, 1e-5f);
    }`),
          why: 'جهت چرخش را هم ثبت می‌کنیم: ۹۰ درجه حول Y، محور X را به <code>-Z</code> می‌برد (این عدد از اجرای واقعی آمد، نه حدس).' },
        { file: 'app/TreeMaker.Tests/TransformTests.cs', place: 'زیر تست قبلی، و بستن کلاس', src: dd(`
    [Fact]
    public void ReversedOrder_GivesADifferentResult()
    {
        var s = Matrix4.CreateScale(2f);
        var t = Matrix4.CreateTranslation(1f, 0f, 0f);
        var p = new Vector4(1f, 0f, 0f, 1f);
        Assert.NotEqual((p * s * t).X, (p * t * s).X); // 3 vs 4
    }
}`),
          why: 'این تست «سندِ زنده» است: هر کس بپرسد «چرا S·R·T؟» اینجا جواب را می‌بیند.' }
      ],
      see: '<code>total: 10</code>، <code>succeeded: 10</code> (۵ تست دوربین + ۵ تست Transform).',
      errors: [
        '<code>ScaleHappensBeforeTranslation</code> می‌افتد و ۴ می‌دهد ← ترتیب در <code>ToMatrix</code> برعکس است.',
        '<code>Default_IsIdentity</code> می‌افتد ← <code>Scale</code> را با <code>Vector3.One</code> مقدار نداده‌ای (صفر می‌شود و همه‌چیز محو می‌شود).'
      ],
      widgets: ['guess3b']
    },
    {
      title: 'دو مثلث، دو Model', minutes: 5,
      problem: 'حالا Transform را به صحنه وصل می‌کنیم: یک شبکه (Model همانی) و دو مثلث با Model متفاوت، که یکی هر فریم می‌چرخد.',
      options: [
        'برای هر مثلث یک <code>ColoredMesh</code> جدا بسازیم ← داده‌ی GPU بی‌دلیل دو برابر می‌شود.',
        '<b>یک مش، دو Transform:</b> همان مش را دو بار با ماتریس‌های مختلف می‌کشیم. شکل (داده) جدا از جای شیء (Transform) است.'
      ],
      choice: 'گزینه‌ی دوم. ترتیب نهایی <code>model * view * projection</code> است؛ پس <code>viewProj</code> را یک‌بار در هر فریم حساب می‌کنیم و Model را از چپ ضرب می‌کنیم. چرخش را با <code>delta</code> (زمان بین فریم‌ها) به‌روز می‌کنیم تا سرعت به fps وابسته نباشد.',
      code: [
        { file: 'MainWindow.xaml.cs', place: 'فیلدها، زیر <code>_triangle</code>؛ بالای فایل <code>using OpenTK.Mathematics;</code>', src: dd(`
    private readonly Transform _left = new() { Position = new(-1.5f, 0f, 0f) };
    private readonly Transform _right = new() { Position = new(1.5f, 0f, 0f), Scale = new(1f, 1.6f, 1f) };`),
          why: 'دو «جا» با داده‌ی کوچک: یکی چپ، یکی راست و کشیده در ارتفاع (Scale.Y = 1.6).' },
        { file: 'MainWindow.xaml.cs', place: 'آخر OnRender (جایگزین سه خط آخر قبلی)', src: dd(`
        _left.YawDegrees += 45f * (float)delta.TotalSeconds; // spin: Model changes every frame
        var viewProj = _camera.View * _camera.Projection((float)w / h);

        _shader.Use();
        _shader.SetMatrix("uMvp", viewProj); // grid: Model = identity
        _grid.Draw();
        DrawTriangle(_left, viewProj);
        DrawTriangle(_right, viewProj);
    }`),
          why: '۴۵ درجه در ثانیه × ثانیه‌های گذشته = زاویه‌ی این فریم. شبکه Model ندارد، پس همان <code>viewProj</code> را می‌گیرد.' },
        { file: 'MainWindow.xaml.cs', place: 'زیر OnRender', src: dd(`
    private void DrawTriangle(Transform model, Matrix4 viewProj)
    {
        _shader.SetMatrix("uMvp", model.ToMatrix() * viewProj); // Model * View * Projection
        _triangle.Draw();
    }`),
          why: 'این متد کوچک تکرار را حذف می‌کند (DRY). <code>Use()</code> همان فراخوانی بالاست؛ فقط ماتریس عوض می‌شود.' }
      ],
      see: 'شبکه، یک مثلث چپ که آرام دور خودش می‌چرخد و یک مثلث راست که بلندتر است. دوربین هنوز با ماوس می‌چرخد.',
      errors: [
        'مثلث چپ دور مبدأ جهان می‌چرخد، نه دور خودش ← ترتیب را <code>Translation * Rotation</code> گذاشته‌ای؛ به <code>ToMatrix</code> برگرد.',
        'هر دو مثلث یک‌جا هستند ← <code>model.ToMatrix()</code> را فراموش کرده‌ای و فقط <code>viewProj</code> فرستاده‌ای.',
        'چرخش با سرعت متفاوت روی هر کامپیوتر ← به‌جای <code>delta.TotalSeconds</code> یک عدد ثابت در هر فریم اضافه کرده‌ای.',
        '🧪 اجرای واقعی WPF را روی ویندوز من تست نکردم؛ فقط build و تست‌های ریاضی روی لینوکس.'
      ],
      safe: true,
      widgets: ['diag3']
    }
  ],
  exercise: {
    title: 'تمرین: مرزهای زوم را با تست قفل کن',
    task: 'در <code>OrbitCamera.Zoom</code> مقدار <code>Distance</code> بین ۰٫۵ و ۵۰ می‌ماند. دو تست بنویس که ثابت کنند با زوم بسیار زیاد (۱۰۰۰ تیک به هر دو جهت) از این مرزها بیرون نمی‌رود.',
    hints: [
      'چرخ ماوس به جلو (عدد مثبت) فاصله را کم می‌کند. پس با <code>Zoom(1000f)</code> به کدام مرز می‌رسی؟',
      'دو متد <code>[Fact]</code> در <code>OrbitCameraTests</code>؛ مقدار مرز را با <code>Assert.Equal</code> بسنج.',
      'برای مرز بالا از <code>Zoom(-1000f)</code> استفاده کن.'
    ],
    answerFile: 'app/TreeMaker.Tests/OrbitCameraTests.cs',
    answer: dd(`
    [Fact]
    public void Zoom_NeverGoesBelowMinimum()
    {
        var cam = new OrbitCamera();
        cam.Zoom(1000f);
        Assert.Equal(0.5f, cam.Distance);
    }

    [Fact]
    public void Zoom_NeverGoesAboveMaximum()
    {
        var cam = new OrbitCamera();
        cam.Zoom(-1000f);
        Assert.Equal(50f, cam.Distance);
    }`),
    answerNote: 'تمرین است و در <code>/app</code> نیست. (این دو تست را من روی لینوکس اجرا کردم و سبز شدند.)'
  },
  quiz: [
    { q: 'مقدار <code>(new Vector4(1,0,0,1) * Matrix4.CreateScale(2f) * Matrix4.CreateTranslation(1,0,0)).X</code> چند است؟', o: ['3', '4', '2'], a: 0, e: 'ماتریس چپ‌تر اول اعمال می‌شود: اول مقیاس (۱←۲)، بعد انتقال (۲←۳). این را با تست واقعی ثابت کردیم.' },
    { q: 'چرا پروژه‌ی تست فقط دو فایل ریاضی را لینک کرد و به پروژه‌ی WPF ارجاع نداد؟', o: ['چون پروژه‌ی WPF فقط ویندوز است و تست باید همه‌جا اجرا شود', 'چون xUnit با ProjectReference کار نمی‌کند', 'چون کامپایل سریع‌تر می‌شود'], a: 0, e: 'هدف <code>net11.0-windows</code> به ویندوز می‌بندد. فایل‌های ریاضی خالص به WPF نیازی ندارند. وقتی فایل‌ها زیاد شدند، کتابخانه‌ی Core می‌سازیم. (⚠ پیام خطای دقیق ارجاع مستقیم را آزمایش نکردم.)' },
    { q: 'در تست <code>View_PutsTargetStraightAheadAtDistance</code> هدف در فضای View کجاست؟', o: ['(0, 0, -Distance)', '(0, 0, +Distance)', '(0, 0, 0)'], a: 0, e: 'در فضای View دوربین در مبدأ است و به سمت <code>-Z</code> نگاه می‌کند. آموزش OpenTK هم می‌گوید برای عقب‌رفتن دوربین، صحنه را به <code>-Z</code> می‌بریم.' }
  ],
  summary: [
    'Model = جای شیء در جهان. <code>Transform</code> سه عدد را به یک ماتریس تبدیل می‌کند.',
    'در OpenTK بردار سطری است: <b>چپ‌تر اول اعمال می‌شود</b>؛ ترتیب درست <code>Scale · Rotation · Translation</code> و بعد <code>View · Projection</code>.',
    'تست خوب یک <b>ویژگی ثابت</b> را می‌آزماید، نه کپی فرمول را. «سند زنده» بودن تست‌ها هم مهم است.',
    'ریاضی خالص (بدون GL و WPF) روی هر سیستم‌عامل تست می‌شود. نمونه‌اش: <code>OrbitCamera</code> و <code>Transform</code>.'
  ],
  next: 'درس ۴: مش با ایندکس (EBO)، نرمال و نور ساده. اولین مکعب واقعی با نور.',
  commit: 'lesson-03: Transform (model matrix) + xUnit tests for OrbitCamera and Transform',
  tag: 'lesson-3-done',
  verify: [['ok', '✅ API ها با منبع رسمی بررسی شد (جزئیات: پایان درس)'], ['ok', '✅ build و ۱۰ تست xUnit روی لینوکس (SDK 11.0.101) سبز شد'], ['warn', '🧪 اجرای WPF/OpenGL روی ویندوز انجام نشد']],
  sources: [
    ['OpenTK: Transformations (CreateTranslation، vec *= trans، ماتریس سطری، transpose=true؛ ⚠ متن «راست به چپ» با کد سطری‌اش نمی‌خواند، ما با تست حل کردیم)', 'https://opentk.net/learn/chapter1/7-transformations.html', 'ok'],
    ['OpenTK: Coordinate Systems (model/view/projection، CreatePerspectiveFieldOfView، دستگاه راست‌دست، دوربین به سمت -Z)', 'https://opentk.net/learn/chapter1/8-coordinate-systems.html', 'ok'],
    ['xUnit.net v3: Getting Started (پروژه‌ی Exe، dotnet run، Fact/Theory، dotnet test)', 'https://xunit.net/docs/getting-started/v3/getting-started', 'ok'],
    ['NuGet: xunit.v3 (آخرین نسخه‌ی پایدار 4.0.4 از API رسمی NuGet)', 'https://www.nuget.org/packages/xunit.v3', 'ok'],
    ['global.json و runner «Microsoft.Testing.Platform» (قالب رسمی xunit3 ساخت؛ صفحه‌ی مستند Microsoft Learn باز نشد، ولی اجرای واقعی کار کرد)', 'https://learn.microsoft.com/en-us/dotnet/core/testing/unit-testing-platform-integration-dotnet-test', 'warn']
  ]
},
{
  id: 4, title: 'مش با ایندکس، نرمال و نور ساده', minutes: 25, safeAfter: 3,
  hook: 'امروز اولین جسم سه‌بعدی واقعی ما می‌آید: یک مکعب سبز روی زمین که آرام می‌چرخد و روشنایی هر وجهش با جهت نور فرق می‌کند. دو ایده‌ی تازه: <b>ایندکس (EBO)</b> تا رأس‌ها بی‌دلیل تکرار نشوند و <b>نرمال</b> تا شیدر بداند هر سطح رو به کدام طرف است.',
  hookWidget: 'lightDemo',
  recap: 'درس ۳ را سه جمله‌ای مرور کن: ۱) <code>Transform</code> سه عدد را به ماتریس Model تبدیل می‌کند، به ترتیب Scale، Rotation، Translation. ۲) در OpenTK چپ‌تر اول اعمال می‌شود. ۳) ریاضی خالص را با xUnit تست کردیم. <details><summary>یادآوری کوتاه</summary>ماتریس نهایی هر شیء: <code>model.ToMatrix() * viewProj</code>. امروز همین Model را یک‌بار هم برای چرخاندن نرمال‌ها لازم داریم.</details>',
  steps: [
    {
      title: 'MeshData و مکعب (فقط داده)', minutes: 6,
      problem: 'یک مکعب می‌خواهیم. تا حالا شکل‌ها آرایه‌ی float بودند که مستقیم به <code>ColoredMesh</code> می‌رفتند و نمی‌شد آن‌ها را بدون GL تست کرد.',
      options: [
        'آرایه‌ی مکعب را مستقیم در <code>MainWindow</code> بنویسیم ← سریع، ولی پنجره دوباره همه‌کاره می‌شود.',
        'مثل <code>MeshFactory</code> مستقیم <code>GpuMesh</code> بسازیم ← تولید شکل به GL بسته می‌شود و تست نمی‌شود.',
        '<b>دو کار جدا:</b> یک <code>MeshData</code> (فقط داده‌ی CPU) و یک کلاس که آن را به GPU می‌برد (قدم ۳).'
      ],
      choice: 'گزینه‌ی سوم، یعنی اصل مسئولیت واحد (SRP): «چه رسم شود» (<code>MeshData</code> و <code>Primitives</code>) جدا از «چطور به GPU برود» (<code>IndexedMesh</code>) جدا از «کِی رسم شود» (<code>MainWindow</code>). هر رأس شش عدد دارد: موقعیت (x,y,z) و نرمال (nx,ny,nz). رنگ را بعداً با uniform می‌دهیم.',
      code: [
        { file: 'Rendering/MeshData.cs', place: 'فایل جدید', src: dd(`
namespace TreeMaker.Rendering;

/// <summary>CPU-side geometry: what to draw, not how. Vertices are x,y,z,nx,ny,nz (6 floats); no GL here. Added in lesson 4.</summary>
public sealed record MeshData(float[] Vertices, uint[] Indices);`),
          why: '<code>record</code> یعنی یک بسته‌ی داده‌ی بدون رفتار. <code>uint</code> برای ایندکس چون OpenGL با <code>UnsignedInt</code> می‌خواندش.' },
        { file: 'Rendering/Primitives.cs', place: 'فایل جدید، بالای فایل', src: dd(`
using OpenTK.Mathematics;

namespace TreeMaker.Rendering;

public static class Primitives
{
    // (normal, u, w) with u x w = normal, so the corners below run counter-clockwise seen from outside.
    private static readonly (Vector3 N, Vector3 U, Vector3 W)[] Faces =
    {
        (Vector3.UnitX, Vector3.UnitY, Vector3.UnitZ), (-Vector3.UnitX, Vector3.UnitZ, Vector3.UnitY),
        (Vector3.UnitY, Vector3.UnitZ, Vector3.UnitX), (-Vector3.UnitY, Vector3.UnitX, Vector3.UnitZ),
        (Vector3.UnitZ, Vector3.UnitX, Vector3.UnitY), (-Vector3.UnitZ, Vector3.UnitY, Vector3.UnitX),
    };`),
          why: 'هر وجه با سه بردار تعریف می‌شود: نرمالش و دو جهت روی خودش. به‌جای نوشتن ۱۴۴ عدد با دست، چهار گوشه‌ی هر وجه را با یک حلقه می‌سازیم.' },
        { file: 'Rendering/Primitives.cs', place: 'داخل کلاس، زیر Faces (بخش ۱)', src: dd(`
    public static MeshData Cube(float size = 1f)
    {
        float h = size / 2f;
        var v = new List<float>();
        var i = new List<uint>();
        foreach (var (n, u, w) in Faces)
        {
            uint first = (uint)(v.Count / 6);
            foreach (var (a, b) in new[] { (-1, -1), (1, -1), (1, 1), (-1, 1) })
            {
                var p = (n + a * u + b * w) * h;
                v.AddRange(new[] { p.X, p.Y, p.Z, n.X, n.Y, n.Z });
            }`),
          why: 'گوشه = مرکز وجه (<code>n</code>) ± نیم‌طول در دو جهتِ وجه. هر گوشه با <b>نرمال همان وجه</b> ذخیره می‌شود.' },
        { file: 'Rendering/Primitives.cs', place: 'ادامه‌ی Cube', src: dd(`
            i.AddRange(new[] { first, first + 1, first + 2, first, first + 2, first + 3 });
        }
        return new MeshData(v.ToArray(), i.ToArray());
    }
}`),
          why: 'چهار گوشه ← دو مثلث: <code>(0,1,2)</code> و <code>(0,2,3)</code>. اینجا برای اولین بار از <b>ایندکس</b> استفاده می‌کنیم: گوشه‌های ۰ و ۲ در هر دو مثلث دوباره «اشاره» می‌شوند، نه کپی.' }
      ],
      see: '<code>dotnet build</code> سبز. هنوز چیزی رسم نمی‌شود؛ <code>Primitives.Cube()</code> فقط دو آرایه می‌دهد.',
      errors: [
        '<code>List&lt;float&gt;</code> پیدا نشد ← <code>ImplicitUsings</code> در csproj خاموش است.',
        'خطای deconstruction روی <code>foreach (var (n, u, w) in Faces)</code> ← عضوهای tuple نام ندارند یا تعدادشان با سه‌تایی نمی‌خواند.',
        'نام <code>Vector3.UnitX</code> قرمز است ← <code>using OpenTK.Mathematics;</code>.'
      ]
    },
    {
      title: 'تست‌های مکعب: چرا ۲۴ رأس؟', minutes: 4,
      problem: 'اگر نرمال یا ایندکسی غلط باشد، نتیجه فقط «یک وجه تاریک» روی صفحه است و ردیابی‌اش سخت. می‌خواهیم قبل از GPU، داده را بیازماییم.',
      options: [
        'فقط با چشم روی صفحه ببینیم ← دیر و مبهم.',
        '<b>ویژگی‌های ثابت داده:</b> تعداد، ایندکس‌ها در محدوده، نرمال‌ها واحد، و جهت مثلث با نرمال ذخیره‌شده یکی باشد.'
      ],
      choice: 'گزینه‌ی دوم. و یک سؤال طراحی: چرا ۲۴ رأس و نه ۸؟ هر گوشه‌ی مکعب در سه وجه است و هر وجه نرمال خودش را می‌خواهد؛ یک رأس فقط <b>یک</b> نرمال دارد. پس ایندکس تکرار را کم می‌کند (۳۶ ایندکس به‌جای ۳۶ رأس کامل) ولی نمی‌تواند رأس‌هایی با نرمال متفاوت را یکی کند.',
      code: [
        { file: 'app/TreeMaker.Tests/TreeMaker.Tests.csproj', place: 'کنار دو Compile قبلی', src: dd(`
    <Compile Include="..\\TreeMaker\\Rendering\\MeshData.cs" Link="Linked\\MeshData.cs" />
    <Compile Include="..\\TreeMaker\\Rendering\\Primitives.cs" Link="Linked\\Primitives.cs" />`),
          why: 'همان ترفند درس ۳: دو فایل خالص دیگر هم به تست‌ها لینک می‌شوند.' },
        { file: 'app/TreeMaker.Tests/PrimitivesTests.cs', place: 'فایل جدید', src: dd(`
using OpenTK.Mathematics;
using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class PrimitivesTests
{
    private static readonly MeshData Cube = Primitives.Cube();

    private static Vector3 Pos(uint index) => new(Cube.Vertices[index * 6], Cube.Vertices[index * 6 + 1], Cube.Vertices[index * 6 + 2]);
    private static Vector3 Normal(uint index) => new(Cube.Vertices[index * 6 + 3], Cube.Vertices[index * 6 + 4], Cube.Vertices[index * 6 + 5]);`),
          why: 'دو تابع کمکی که رأس شماره‌ی <code>index</code> را از آرایه‌ی تخت بیرون می‌کشند (هر رأس ۶ عدد).' },
        { file: 'app/TreeMaker.Tests/PrimitivesTests.cs', place: 'داخل کلاس', src: dd(`
    [Fact]
    public void Cube_Has24Vertices_And36Indices()
    {
        Assert.Equal(24 * 6, Cube.Vertices.Length); // 4 per face: normals differ per face, so corners are NOT shared
        Assert.Equal(36, Cube.Indices.Length);      // 6 faces * 2 triangles * 3
    }`),
          why: 'پاسخ «چرا ۲۴» را به‌صورت قابل‌اجرا ثبت می‌کند.' },
        { file: 'app/TreeMaker.Tests/PrimitivesTests.cs', place: 'زیر تست قبلی', src: dd(`
    [Fact]
    public void Cube_TrianglesWindCounterClockwiseSeenFromOutside()
    {
        for (int t = 0; t < Cube.Indices.Length; t += 3)
        {
            uint a = Cube.Indices[t], b = Cube.Indices[t + 1], c = Cube.Indices[t + 2];
            var geometric = Vector3.Cross(Pos(b) - Pos(a), Pos(c) - Pos(a));
            Assert.True(Vector3.Dot(geometric, Normal(a)) > 0f, $"triangle {t / 3} faces inward");
        }
    }`),
          why: 'حاصل‌ضرب خارجی دو ضلع، «نرمال هندسی» مثلث را می‌دهد. اگر با نرمال ذخیره‌شده هم‌جهت نباشد، ترتیب رأس‌ها یا نرمال اشتباه است. سه تست دیگر (ایندکس در محدوده، نرمال واحد، اندازه) در <code>app/</code> هستند.' }
      ],
      see: '<code>dotnet test --project app/TreeMaker.Tests</code> ← <code>total: 15</code>، <code>succeeded: 15</code>. این <b>نقطه‌ی توقف امن</b> است.',
      errors: [
        '<code>Cube_Has24Vertices</code> می‌افتد و ۸ رأس شمرده می‌شود ← رأس‌های هر وجه را بین وجه‌ها مشترک کرده‌ای.',
        'تست جهت مثلث می‌افتد ← ترتیب گوشه‌ها یا سه‌تایی <code>(normal, u, w)</code> اشتباه است؛ باید <code>u × w = normal</code> باشد.',
        'پیام «triangle N faces inward» ← عدد N شماره‌ی مثلث خراب است؛ از آن به وجهش برس (N ÷ 2).'
      ],
      safe: true,
      widgets: ['indexCost']
    },
    {
      title: 'IndexedMesh: VBO + EBO + VAO', minutes: 6,
      problem: 'حالا <code>MeshData</code> باید به GPU برود: رأس‌ها در VBO، ایندکس‌ها در <b>EBO</b>، و VAO قالب خواندن را نگه دارد.',
      options: [
        'به <code>ColoredMesh</code> ایندکس اضافه کنیم ← آن کلاس چیدمان ۶ عددی «موقعیت + رنگ» دارد؛ حالا چیدمان «موقعیت + نرمال» می‌خواهیم و هر تغییرش شبکه و مثلث را می‌شکند.',
        '<b>کلاس جدید <code>IndexedMesh</code></b> که <code>MeshData</code> می‌گیرد ← بدون دست‌زدن به کد کار می‌کند؛ کمی کد VAO تکراری است.'
      ],
      choice: 'گزینه‌ی دوم. تکرار VAO فعلاً قابل تحمل است (دو کلاس). اگر نوع سومی هم آمد، آن‌وقت یک پایه‌ی مشترک یا چیدمان توصیف‌شده با داده می‌سازیم. نکته‌ی کلیدی: طبق آموزش OpenTK، اتصال EBO متعلق به VAO است؛ پس <b>اول VAO را bind کن، بعد EBO</b>.',
      code: [
        { file: 'Rendering/IndexedMesh.cs', place: 'فایل جدید، بالای فایل', src: dd(`
using OpenTK.Graphics.OpenGL4;

namespace TreeMaker.Rendering;

public sealed class IndexedMesh : IDisposable
{
    private const int Stride = 6 * sizeof(float);
    private readonly int _vao, _vbo, _ebo, _indexCount;`),
          why: '<code>Stride</code> فاصله‌ی شروع یک رأس تا رأس بعدی بر حسب بایت است: ۶ عدد float.' },
        { file: 'Rendering/IndexedMesh.cs', place: 'داخل کلاس: سازنده (بخش ۱)', src: dd(`
    public IndexedMesh(MeshData data)
    {
        _indexCount = data.Indices.Length;
        _vao = GL.GenVertexArray();
        _vbo = GL.GenBuffer();
        _ebo = GL.GenBuffer();
        GL.BindVertexArray(_vao); // bind the VAO FIRST: it owns the element-buffer binding
        GL.BindBuffer(BufferTarget.ArrayBuffer, _vbo);
        GL.BufferData(BufferTarget.ArrayBuffer, data.Vertices.Length * sizeof(float), data.Vertices, BufferUsageHint.StaticDraw);`),
          why: '<code>_indexCount</code> را ذخیره می‌کنیم چون <code>DrawElements</code> «تعداد ایندکس» می‌خواهد. بعد از <code>Bind</code> ، داده را به VBO می‌دهیم، مثل درس ۲.' },
        { file: 'Rendering/IndexedMesh.cs', place: 'ادامه‌ی سازنده (بخش ۲)', src: dd(`
        GL.BindBuffer(BufferTarget.ElementArrayBuffer, _ebo);
        GL.BufferData(BufferTarget.ElementArrayBuffer, data.Indices.Length * sizeof(uint), data.Indices, BufferUsageHint.StaticDraw);
        GL.VertexAttribPointer(0, 3, VertexAttribPointerType.Float, false, Stride, 0);                 // position
        GL.VertexAttribPointer(1, 3, VertexAttribPointerType.Float, false, Stride, 3 * sizeof(float)); // normal
        GL.EnableVertexAttribArray(0);
        GL.EnableVertexAttribArray(1);
    }`),
          why: 'EBO همان الگوی VBO است (Gen، Bind، BufferData). بعد دو ویژگی: موقعیت در بایت ۰ و نرمال در بایت ۱۲.' },
        { file: 'Rendering/IndexedMesh.cs', place: 'زیر سازنده، آخر کلاس', src: dd(`
    public void Draw()
    {
        GL.BindVertexArray(_vao);
        GL.DrawElements(PrimitiveType.Triangles, _indexCount, DrawElementsType.UnsignedInt, 0);
    }

    public void Dispose()
    {
        GL.DeleteBuffer(_ebo);
        GL.DeleteBuffer(_vbo);
        GL.DeleteVertexArray(_vao);
    }
}`),
          why: '<code>DrawElements</code> به‌جای <code>DrawArrays</code>. VAO که bind شد، EBO خودش همراه آن است. <code>Dispose</code> هر سه منبع GPU را آزاد می‌کند.' }
      ],
      see: 'build سبز. هنوز چیزی تغییر نکرده، چون صحنه از کلاس جدید استفاده نمی‌کند.',
      errors: [
        'مکعب نمی‌آید و خطا هم نیست ← EBO قبل از <code>BindVertexArray</code> bind شده؛ به VAO دیگری (یا هیچ‌کدام) رفته. (طبق آموزش OpenTK)',
        'فقط بخشی از مکعب رسم می‌شود ← در <code>DrawElements</code> تعداد رأس (۲۴) داده‌ای، نه تعداد ایندکس (۳۶).',
        'مکعب پر از اسپایک است ← <code>Stride</code> یا offset نرمال اشتباه است (باید ۲۴ و ۱۲ بایت باشد).'
      ],
      widgets: ['order4', 'guess4']
    },
    {
      title: 'شیدر نور: نرمال × ماتریس Model', minutes: 5,
      problem: 'شیدر باید بداند هر پیکسل چقدر رو به نور است. نور را «از یک جهت» می‌گیریم (مثل خورشید)، و روشنایی را از زاویه‌ی نرمال و جهت نور حساب می‌کنیم.',
      options: [
        '<b>نور محیطی (ambient) ثابت:</b> همه‌جا یکسان؛ شکل مسطح دیده می‌شود.',
        '<b>پخشی (diffuse):</b> <code>max(dot(نرمال, جهت‌به‌سمت‌نور), 0)</code>؛ وجه رو به نور روشن‌تر است. آموزش رسمی OpenTK همین فرمول را می‌دهد.',
        '<b>بازتابی (specular):</b> برق‌انداختن؛ به موقعیت دوربین هم نیاز دارد. فعلاً لازم نیست.'
      ],
      choice: 'ambient + diffuse. یک نکته‌ی مهم: نرمال‌ها در «فضای خود شیء» هستند ولی نور در «فضای جهان»؛ پس نرمال را با Model می‌چرخانیم: <code>aNormal * mat3(uModel)</code>. برای همین <code>uModel</code> را جدا می‌فرستیم. ⚠ این فرمول فقط برای چرخش و مقیاس <b>یکنواخت</b> درست است؛ برای مقیاس غیریکنواخت آموزش OpenTK «ماتریس نرمال» (ترانهاده‌ی وارون) را پیشنهاد می‌کند، که بعداً می‌آید.',
      code: [
        { file: 'Rendering/Shaders.cs', place: 'داخل کلاس Shaders، زیر شیدرهای قبلی', src: dd(`
    public const string LitVertex = """
        #version 330 core
        layout(location = 0) in vec3 aPos;
        layout(location = 1) in vec3 aNormal;
        uniform mat4 uMvp;
        uniform mat4 uModel;
        out vec3 vNormal;
        void main()
        {
            vNormal = aNormal * mat3(uModel); // rotate the normal with the object
            gl_Position = vec4(aPos, 1.0) * uMvp;
        }
        """;`),
          why: '<code>vec * mat3</code> یعنی همان ضرب سطری OpenTK. <code>mat3(uModel)</code> بخش چرخش/مقیاس را می‌گیرد و جابه‌جایی را کنار می‌گذارد (نرمال یک «جهت» است).' },
        { file: 'Rendering/Shaders.cs', place: 'زیر LitVertex', src: dd(`
    public const string LitFragment = """
        #version 330 core
        in vec3 vNormal;
        uniform vec3 uToLight;
        uniform vec3 uColor;
        out vec4 FragColor;
        void main()
        {
            float diffuse = max(dot(normalize(vNormal), uToLight), 0.0);
            FragColor = vec4(uColor * (0.25 + 0.75 * diffuse), 1.0); // 0.25 = ambient
        }
        """;`),
          why: '<code>normalize</code> چون درون‌یابی بین رأس‌ها طول نرمال را کم می‌کند. <code>max(…, 0)</code> وجه‌های پشت به نور را سیاه نمی‌کند بلکه فقط ambient می‌دهد. <code>uToLight</code> جهت <b>به‌سمت</b> نور است (واحد).' },
        { file: 'Rendering/ShaderProgram.cs', place: 'داخل کلاس، قبل از Dispose؛ و <code>using OpenTK.Mathematics;</code> دارد', src: dd(`
    // Added in lesson 4: for light direction and color.
    public void SetVector3(string name, Vector3 value)
        => GL.Uniform3(GL.GetUniformLocation(_handle, name), value);`),
          why: 'برای فرستادن جهت نور و رنگ. مثل <code>SetMatrix</code>، اول <code>Use()</code> را صدا بزن.' }
      ],
      see: 'build سبز. اگر شیدر غلط باشد، در قدم بعد هنگام ساخت <code>ShaderProgram</code> متن خطا را به‌صورت <code>InvalidOperationException</code> می‌بینی (درس ۱).',
      errors: [
        'همه‌ی وجه‌ها یک‌رنگ و بی‌نور ← <code>uToLight</code> واحد نیست یا فرستاده نشده (پیش‌فرض صفر است).',
        'نور با چرخش مکعب نمی‌چرخد ← <code>aNormal * mat3(uModel)</code> را به <code>aNormal</code> ساده کرده‌ای. (ویجت بالای درس)',
        'وجه‌ها سیاه‌اند ← نرمال‌ها داخل‌رو هستند یا <code>uToLight</code> برعکس است؛ علامتش را عوض کن.'
      ],
      widgets: ['guessNormal']
    },
    {
      title: 'مکعب را به صحنه بیاور', minutes: 4,
      problem: 'همه‌چیز آماده است. فقط باید مکعب و شیدر نور ساخته شوند و در هر فریم، بعد از مثلث‌ها، با ماتریس‌های درست رسم شوند.',
      options: [
        'همه‌چیز را با شیدر نور رسم کنیم ← شبکه و مثلث نرمال ندارند.',
        '<b>دو شیدر در یک فریم:</b> شیدر رنگی برای شبکه و مثلث‌ها، شیدر نور فقط برای مکعب.'
      ],
      choice: 'گزینه‌ی دوم؛ هر شیء شیدری را انتخاب می‌کند که داده‌اش می‌خواهد. بعداً (درس‌های متریال) این انتخاب را به «متریال به‌عنوان داده» می‌دهیم.',
      code: [
        { file: 'MainWindow.xaml.cs', place: 'فیلدها، بالای <code>_left</code>', src: dd(`
    private ShaderProgram _lit = null!;
    private IndexedMesh _cubeMesh = null!;
    private readonly Transform _cube = new() { Position = new(0f, 0.5f, 0f) };`),
          why: 'مکعب به طول ۱ است؛ <code>y = 0.5</code> آن را دقیقاً روی شبکه می‌نشاند.' },
        { file: 'MainWindow.xaml.cs', place: 'داخل CreateScene، زیر ساخت مثلث', src: dd(`
        _lit = new ShaderProgram(Shaders.LitVertex, Shaders.LitFragment);
        _cubeMesh = new IndexedMesh(Primitives.Cube());`),
          why: 'مثل همیشه، ساخت منابع GL فقط داخل <code>Render</code> (با context فعال).' },
        { file: 'MainWindow.xaml.cs', place: 'آخر OnRender + متد جدید', src: dd(`
        DrawCube(viewProj, (float)delta.TotalSeconds);
    }

    private void DrawCube(Matrix4 viewProj, float dt)
    {
        _cube.YawDegrees += 20f * dt;
        var model = _cube.ToMatrix();
        _lit.Use();
        _lit.SetMatrix("uMvp", model * viewProj);
        _lit.SetMatrix("uModel", model);
        _lit.SetVector3("uToLight", Vector3.Normalize(new(0.4f, 1f, 0.6f)));
        _lit.SetVector3("uColor", new(0.35f, 0.75f, 0.45f));
        _cubeMesh.Draw();
    }`),
          why: 'همان Model هم در <code>uMvp</code> است و هم جدا در <code>uModel</code> (برای نرمال). جهت نور بالا و کمی از جلو است.' }
      ],
      see: 'یک مکعب سبز که روی شبکه آرام می‌چرخد؛ وجه بالا روشن‌ترین است و وجه‌های کناری هنگام چرخش کم‌وزیاد می‌شوند. دو مثلث درس ۳ هم هستند.',
      errors: [
        'مکعب رنگی/تخت دیده می‌شود ← هنوز با شیدر رنگی رسم می‌شود (<code>_lit.Use()</code> را فراموش کرده‌ای).',
        'مکعب نیست و خطایی نیست ← <code>DrawCube</code> را در <code>OnRender</code> صدا نزده‌ای، یا <code>Position</code> مکعب جایی بیرون از دید است.',
        '🧪 اجرای واقعی OpenGL روی ویندوز انجام نشد؛ فقط build و تست‌های داده روی لینوکس.'
      ],
      safe: true,
      widgets: ['diag4']
    }
  ],
  exercise: {
    title: 'تمرین: یک زمین (Plane)',
    task: 'در <code>Primitives</code> متد <code>Plane(float size = 1f)</code> بنویس: یک مربع افقی روی <code>y = 0</code> با <b>چهار رأس</b> و <b>شش ایندکس</b>، با نرمال رو به بالا <code>(0,1,0)</code>. مثلث‌ها باید از بالا پادساعت‌گرد باشند.',
    hints: [
      'چهار گوشه: <code>(-h,0,-h)</code>، <code>(h,0,-h)</code>، <code>(h,0,h)</code>، <code>(-h,0,h)</code> با <code>h = size/2</code>. هر رأس شش عدد دارد.',
      'نرمال هر چهار رأس همان <code>0, 1, 0</code> است (برخلاف مکعب، همه‌ی رأس‌ها یک نرمال دارند).',
      'ایندکس‌ها: <code>0, 2, 1</code> و <code>0, 3, 2</code>. با حاصل‌ضرب خارجی بررسی کن که به بالا می‌روند (یا یک تست مثل تست مکعب بنویس).'
    ],
    answerFile: 'Rendering/Primitives.cs',
    answer: dd(`
    public static MeshData Plane(float size = 1f)
    {
        float h = size / 2f;
        return new MeshData(
            new float[] { -h, 0, -h, 0, 1, 0,   h, 0, -h, 0, 1, 0,   h, 0, h, 0, 1, 0,   -h, 0, h, 0, 1, 0 },
            new uint[] { 0, 2, 1, 0, 3, 2 });
    }`),
    answerNote: 'تمرین است و در <code>/app</code> نیست. (جهت مثلث‌ها را با حاصل‌ضرب خارجی روی لینوکس آزمودم: هر دو به بالا می‌روند.)'
  },
  quiz: [
    { q: 'چرا مکعب ما ۲۴ رأس دارد و نه ۸؟', o: ['چون هر گوشه در سه وجه با سه نرمال متفاوت است و یک رأس فقط یک نرمال دارد', 'چون OpenGL حداقل ۲۴ رأس می‌خواهد', 'چون ایندکس‌ها فقط تا ۲۴ می‌روند'], a: 0, e: 'رأس = «همه‌ی ویژگی‌ها در یک نقطه». اگر نرمال‌ها متفاوت‌اند، رأس‌ها هم متفاوت‌اند؛ ایندکس فقط جلوی تکرار <b>یکسان‌ها</b> را می‌گیرد.' },
    { q: 'در <code>GL.DrawElements(PrimitiveType.Triangles, count, ...)</code> چه عددی به‌جای <code>count</code> می‌گذاریم؟', o: ['تعداد ایندکس‌ها (۳۶)', 'تعداد رأس‌ها (۲۴)', 'تعداد مثلث‌ها (۱۲)'], a: 0, e: 'طبق آموزش رسمی OpenTK، تعداد عناصر رسم‌شده برابر طول آرایه‌ی ایندکس است. هر ۳ ایندکس یک مثلث.' },
    { q: 'چرا در سازنده‌ی <code>IndexedMesh</code> اول VAO را bind می‌کنیم و بعد EBO را؟', o: ['چون اتصال EBO متعلق به VAO فعلی است', 'چون VAO سریع‌تر از EBO است', 'چون ترتیب الفبایی است'], a: 0, e: 'آموزش OpenTK: اتصال element array buffer فقط وقتی معنی دارد که یک VAO فعال باشد؛ مثل اینکه VAO صاحب آن «شکاف» باشد.' }
  ],
  summary: [
    '<b>سه کار، سه کلاس:</b> <code>MeshData</code> (چه)، <code>IndexedMesh</code> (چطور به GPU)، <code>MainWindow</code> (کِی). این همان SRP است.',
    '<b>EBO:</b> آرایه‌ی ایندکس؛ با <code>DrawElements</code> و تعدادِ ایندکس‌ها. اتصالش به VAO تعلق دارد.',
    '<b>نرمال</b> جهت رو به بیرون سطح است. رأس دارای یک نرمال است؛ برای همین مکعب ۲۴ رأس دارد.',
    '<b>نور پخشی:</b> <code>max(dot(n, L), 0)</code> به‌علاوه‌ی ambient. نرمال را با Model بچرخان؛ فقط برای چرخش و مقیاس یکنواخت.'
  ],
  next: 'درس ۵: Git برای این پروژه (commit کوچک، tag، branch). بعد از آن وارد فاز MVVM می‌شویم.',
  commit: 'lesson-04: MeshData + IndexedMesh (EBO), normals and a simple diffuse light',
  tag: 'lesson-4-done',
  verify: [['ok', '✅ API ها با منبع رسمی بررسی شد (جزئیات: پایان درس)'], ['ok', '✅ build و ۱۵ تست xUnit روی لینوکس (SDK 11.0.101) سبز شد'], ['warn', '🧪 اجرای WPF/OpenGL روی ویندوز انجام نشد (شیدر نور روی GPU واقعی کامپایل نشد)']],
  sources: [
    ['OpenTK: Element Buffer Objects (DrawElements، EBO، «VAO صاحب اتصال EBO است»)', 'https://opentk.net/learn/chapter1/3-element-buffer-objects.html', 'ok'],
    ['OpenTK: Basic Lighting (ambient/diffuse، max(dot)، ماتریس نرمال = ترانهاده‌ی وارون)', 'https://opentk.net/learn/chapter2/2-basic-lighting.html', 'ok'],
    ['OpenTK: Coordinate Systems (مکعب با ۳۶ رأس؛ ما نسخه‌ی ایندکس‌دار ساختیم)', 'https://opentk.net/learn/chapter1/8-coordinate-systems.html', 'ok'],
    ['Khronos: Vertex Specification (VAO و element array buffer؛ صفحه خطای 403 داد و باز نشد)', 'https://www.khronos.org/opengl/wiki/Vertex_Specification', 'warn'],
    ['«جهت پیش‌فرض وجه جلو در OpenGL پادساعت‌گرد است» (از حافظه؛ ما culling را روشن نکردیم و تست فقط یکی‌بودن جهت با نرمال را می‌سنجد)', 'https://www.khronos.org/opengl/wiki/Face_Culling', 'warn']
  ]
},
{
  id: 5, title: 'Git برای این پروژه: commit کوچک، tag و branch', minutes: 22, safeAfter: 2,
  hook: 'امروز کد برنامه عوض نمی‌شود. یک «تور ایمنی» می‌سازیم: هر درس یک عکس قابل‌برگشت دارد، آزمایش‌های ترسناک روی شاخه‌ی جدا انجام می‌شود و توکن هرگز وارد مخزن نمی‌شود. برای ذهنی که زود می‌پرد، تور ایمنی یعنی جرأت آزمایش. ویجت پایین را امتحان کن: <b>ویرایش ← add ← ویرایش ← commit</b>.',
  hookWidget: 'gitAreas',
  recap: 'درس ۴ را سه جمله‌ای مرور کن: ۱) <code>MeshData</code> فقط داده است، <code>IndexedMesh</code> آن را به GPU می‌برد و <code>MainWindow</code> تصمیم می‌گیرد کِی رسم شود (SRP). ۲) EBO یعنی آرایه‌ی ایندکس و <code>DrawElements</code>. ۳) نرمال برای نور است و مکعب ۲۴ رأس دارد. <details><summary>یادآوری کوتاه</summary>امروز هیچ فایلی در <code>/app</code> عوض نمی‌شود. پروژه همان است که در پایان درس ۴ build شد؛ ما فقط یاد می‌گیریم چطور از آن مراقبت کنیم.</details>',
  steps: [
    {
      title: 'سه جا و یک commit کوچک', minutes: 6,
      problem: 'فایلی را ویرایش کرده‌ای. کدام نسخه‌اش وارد تاریخچه می‌شود؟ بسیاری فکر می‌کنند <code>git add</code> یعنی «ذخیره». نه؛ add یعنی «این نسخه را برای commit بعدی کنار بگذار».',
      options: [
        'همیشه <code>git add -A</code> و یک commit بزرگ ← سریع است، ولی تاریخچه می‌شود «امروز یک چیزهایی کردم» و نمی‌شود فقط یک بخش را برگرداند.',
        '<b>هر commit یک فکر:</b> با staging انتخاب می‌کنی چه چیزی برود و پیام می‌نویسی «چه و چرا». کمی کار بیشتر، برگشت‌پذیری خیلی بهتر.'
      ],
      choice: 'گزینه‌ی دوم. سه جا را بشناس: <b>working tree</b> (فایل‌های روی دیسک)، <b>staging</b> (چیزی که commit بعدی را می‌سازد) و <b>repository</b> (تاریخچه). یک قاعده‌ی ساده برای اندازه: اگر پیام commit بدون «و» نوشته نمی‌شود، احتمالاً دو commit است.',
      code: [
        { file: 'ترمینال', place: 'فقط اگر پوشه‌ات از zip آمده و پوشه‌ی <code>.git</code> ندارد', src: dd(`
git init -b main
git add -A
git commit -m "init: TreeMaker after lesson 4"`),
          why: 'zip فقط فایل‌ها را دارد، نه تاریخچه را. <code>init</code> مخزن خالی می‌سازد و <code>-b main</code> نام شاخه را تعیین می‌کند. اگر مخزن را clone کرده‌ای، این قدم را رد کن.' },
        { file: 'ترمینال', place: 'ریشه‌ی مخزن، بعد از ویرایش یک فایل', src: dd(`
git status
git diff
git add app/TreeMaker/Rendering/Transform.cs
git diff --staged
git commit -m "lesson-03: Transform.ToMatrix with S*R*T order"`),
          why: '<code>status</code> می‌گوید چه عوض شده. <code>diff</code> تفاوت «دیسک» با «staging» را نشان می‌دهد و <code>diff --staged</code> تفاوت «staging» با «آخرین commit» را؛ یعنی دقیقاً همان چیزی که commit می‌گیرد. اول نگاه کن، بعد commit.' },
        { file: 'ترمینال', place: 'وقتی در یک فایل دو فکر مخلوط شده', src: dd(`
git add -p
git restore --staged app/TreeMaker/MainWindow.xaml.cs
git log --oneline -5`),
          why: '<code>add -p</code> تکه‌تکه می‌پرسد کدام تغییر برود (<code>y</code> بله، <code>n</code> نه). <code>restore --staged</code> فایل را از staging برمی‌گرداند <b>بدون پاک‌کردن ویرایش‌هایت</b>. <code>log --oneline</code> تاریخچه را کوتاه نشان می‌دهد.' }
      ],
      see: '<code>git status</code> می‌گوید <code>nothing to commit, working tree clean</code> و <code>git log --oneline</code> در بالاترین خط پیام تو را دارد.',
      errors: [
        '<code>nothing added to commit but untracked files present</code> ← فایل تازه هنوز track نشده؛ اول <code>git add &lt;file&gt;</code>.',
        'بعد از add دوباره ویرایش کردی و فایل هم در «Changes to be committed» است هم در «Changes not staged» ← طبیعی است؛ commit فقط نسخه‌ی add‌شده را می‌گیرد (ویجت بالا و حدس زیر).',
        '<code>fatal: not a git repository</code> ← در پوشه‌ی اشتباه هستی یا هنوز <code>git init</code> نزده‌ای.'
      ],
      widgets: ['guess5a']
    },
    {
      title: 'توکن هرگز در مخزن', minutes: 6,
      problem: 'یک فایل <code>.env</code>، یک یادداشت یا یک توکن می‌تواند ناخواسته commit شود. بعد از push در تاریخچه می‌ماند؛ حذف فایل در commit بعدی آن را از تاریخچه پاک نمی‌کند.',
      options: [
        'به حافظه و دقت خودم تکیه کنم ← برای ذهنی که زود می‌پرد، همین قدم است که یک روز فراموش می‌شود.',
        '<b>سیستم بسازم:</b> <code>.gitignore</code> برای فایل‌های رازدار، یک بررسی ثابت قبل از هر commit، و توکن فقط در جایی که خارج از مخزن است (credential helper یا متغیر محیطی).'
      ],
      choice: 'گزینه‌ی دوم: ایمنی را به عادت و ابزار بسپار، نه به حافظه. توجه: <code>.gitignore</code> فقط فایل‌های <b>track‌نشده</b> را کنار می‌گذارد و جای یک بررسی نهایی را نمی‌گیرد.',
      code: [
        { file: '.gitignore', place: 'ریشه‌ی مخزن (همین حالا در مخزن هست؛ نیمه‌ی دوم فایل)', src: dd(`
# Never commit secrets: tokens, keys, .env files
.env
*.pem
*.token
TestResults/`),
          why: 'هر الگو یک نوع فایل را نادیده می‌گیرد. <code>bin/</code> و <code>obj/</code> (خروجی build) در نیمه‌ی اول همین فایل‌اند.' },
        { file: 'ترمینال', place: 'قبل از هر commit', src: dd(`
git add -A
git diff --cached | grep -i "ghp_\\|token"`),
          why: '<code>--cached</code> یعنی «آنچه در staging است». اگر <code>grep</code> خطی چاپ کرد، خطر است. <b>سکوت یعنی چیزی با این الگو پیدا نشد</b>، نه اینکه همه‌چیز قطعاً امن است. فقط خط‌های تغییر‌یافته را می‌بیند.' },
        { file: 'ترمینال', place: 'ویندوز با Git for Windows', src: dd(`
git config --global credential.helper manager
git remote -v`),
          why: 'Git Credential Manager یک‌بار از تو ورود می‌خواهد (مرورگر) و توکن را در ذخیره‌گاه امن سیستم‌عامل نگه می‌دارد، نه در فایل پروژه. <code>remote -v</code> باید آدرس <b>بدون توکن</b> را نشان دهد.' },
        { file: 'ترمینال', place: 'برای اسکریپت‌ها و اجراهای خودکار (Git Bash / لینوکس)', src: dd(`
printf '#!/bin/sh\\ncase "$1" in Username*) echo "$GH_USER";; *) echo "$GH_TOKEN";; esac\\n' > ~/askpass.sh
chmod +x ~/askpass.sh
read -rs GH_TOKEN && export GH_TOKEN
GH_USER=me GIT_ASKPASS=~/askpass.sh git push`),
          why: 'طبق مستندات Git، اگر <code>GIT_ASKPASS</code> تنظیم باشد، Git آن برنامه را با یک پرسش صدا می‌زند و جواب را از خروجی‌اش می‌خواند. <code>read -rs</code> توکن را بدون نمایش می‌گیرد؛ نه در فایل می‌ماند نه در آدرس.' }
      ],
      see: '<code>git remote -v</code> فقط <code>https://github.com/...</code> نشان می‌دهد و <code>grep</code> هیچ خطی چاپ نمی‌کند. این <b>نقطه‌ی توقف امن</b> است.',
      errors: [
        'فایل <code>.env</code> را در <code>.gitignore</code> گذاشتی ولی هنوز در <code>git status</code> می‌آید ← قبلاً track شده بود. <code>git rm --cached .env</code> و commit (فایل روی دیسک می‌ماند).',
        '<code>git remote -v</code> توکن را در آدرس نشان می‌دهد ← <code>git remote set-url origin https://github.com/OWNER/REPO.git</code> و توکن را باطل (revoke) کن.',
        'توکن یک‌بار push شد ← حذف فایل کافی نیست. توکن را همان لحظه در GitHub باطل و تازه بساز.'
      ],
      safe: true,
      widgets: ['guess5b']
    },
    {
      title: 'tag: برچسب پایان هر درس', minutes: 5,
      problem: 'می‌خواهی بعد از دو هفته به «پایان درس ۴» برگردی. شماره‌ی commit را از کجا می‌دانی؟',
      options: [
        'hash را در یک یادداشت بنویسم ← فراموش می‌شود و با کپی خراب می‌شود.',
        'tag سبک (<code>git tag name</code>) ← فقط اشاره‌گر است.',
        '<b>tag توضیح‌دار (annotated)</b> ← نام، تاریخ و پیام دارد و Pro Git هم همین را توصیه می‌کند.'
      ],
      choice: 'گزینه‌ی سوم، با الگوی ثابت <code>lesson-N-done</code>. tag مثل شاخه‌ای است که هرگز جلو نمی‌رود: فقط یک commit را نام‌گذاری می‌کند.',
      code: [
        { file: 'ترمینال', place: 'روی commit فعلی، یا با hash روی commit قدیمی‌تر', src: dd(`
git tag -a lesson-4-done -m "End of lesson 4: IndexedMesh and a simple light"
git tag -l "lesson-*"
git log --oneline
git tag -a lesson-3-done -m "End of lesson 3" a1b2c3d`),
          why: '<code>-a</code> یعنی توضیح‌دار و <code>-m</code> پیامش. خط آخر «tag بعداً» است: <code>a1b2c3d</code> هفت حرف اول hash از <code>log</code> است (نمونه).' },
        { file: 'ترمینال', place: 'فرستادن و دیدن یک tag', src: dd(`
git push origin lesson-4-done
git switch --detach lesson-4-done
git status
git switch -`),
          why: '<code>push</code> به‌طور پیش‌فرض tag نمی‌فرستد؛ باید نامش را بدهی. <code>--detach</code> فقط برای <b>نگاه‌کردن</b> است. <code>switch -</code> به جای قبلی برمی‌گرداند.' }
      ],
      see: '<code>git status</code> در حالت نگاه‌کردن می‌گوید <code>HEAD detached at lesson-4-done</code>؛ بعد از <code>switch -</code> دوباره روی <code>main</code> هستی.',
      errors: [
        '<code>fatal: tag \'lesson-4-done\' already exists</code> ← tag جابه‌جا نمی‌شود. اگر اشتباهی ساختی: <code>git tag -d lesson-4-done</code> و دوباره بساز.',
        'tag در GitHub دیده نمی‌شود ← <code>git push</code> ساده tag نمی‌فرستد؛ <code>git push origin lesson-4-done</code>.',
        'در حالت detached commit زدی و بعد جایی رفتی ← commit به هیچ شاخه‌ای تعلق ندارد. قبل از رفتن: <code>git switch -c rescue</code>.'
      ],
      widgets: ['guess5c']
    },
    {
      title: 'branch: آزمایش بدون ترس', minutes: 5,
      problem: 'می‌خواهی ببینی <code>Transform</code> با کواترنیون بهتر است یا نه (ROADMAP برای درس‌های باد/شاخه این را نگه داشته). ولی نمی‌خواهی <code>main</code> که build می‌شود خراب شود.',
      options: [
        'کپی‌کردن پوشه‌ی پروژه ← سنگین و درهم.',
        'کد قدیمی را comment کنم ← شلوغ و بدون برگشت تمیز.',
        '<b>یک شاخه‌ی آزمایشی</b> ← طبق Pro Git شاخه فقط یک اشاره‌گر سبک به یک commit است؛ ساختنش آنی است.'
      ],
      choice: 'گزینه‌ی سوم. اسم شاخه را از جنس کار بگذار: <code>experiment/…</code>. اگر خوب شد، merge می‌کنی؛ اگر نشد، دور می‌اندازی و <code>main</code> دست‌نخورده می‌ماند.',
      code: [
        { file: 'ترمینال', place: 'شروع آزمایش', src: dd(`
git switch -c experiment/quaternion
git add -A
git commit -m "try: quaternion yaw in Transform"
git switch main`),
          why: '<code>switch -c</code> شاخه را می‌سازد و همان لحظه به آن می‌رود. بعد از commit به <code>main</code> برمی‌گردیم؛ فایل‌های دیسک همان لحظه به حالت <code>main</code> برمی‌گردند.' },
        { file: 'ترمینال', place: 'اگر آزمایش خوب بود', src: dd(`
git log --oneline --graph --all
git merge experiment/quaternion
git branch -d experiment/quaternion`),
          why: '<code>--graph --all</code> همه‌ی شاخه‌ها را نقاشی می‌کند. <code>merge</code> کار را به <code>main</code> می‌آورد و <code>-d</code> نام شاخه را (نه commitها را) پاک می‌کند.' },
        { file: 'ترمینال', place: 'اگر آزمایش خوب نبود', src: dd(`
git branch -d experiment/quaternion
git branch -D experiment/quaternion`),
          why: 'خط اول امن است و اگر کار merge‌نشده باشد <b>امتناع می‌کند</b>. خط دوم زور می‌زند: فقط وقتی مطمئنی می‌خواهی دورش بریزی.' }
      ],
      see: 'بعد از merge، اگر <code>main</code> در این فاصله جلو نرفته بود، <code>Fast-forward</code> می‌بینی (commit اضافه نمی‌شود). اگر هر دو جلو رفته بودند، <code>Merge made by the \'ort\' strategy</code> و یک commit ادغام. این <b>نقطه‌ی توقف امن</b> است.',
      errors: [
        '<code>error: The branch \'…\' is not fully merged.</code> ← در آن شاخه کاری هست که جای دیگر نیست. merge کن، یا مطمئنی؟ <code>-D</code>.',
        '<code>error: You have local changes to \'…\'; not switching branches.</code> ← ویرایش‌هایت با شاخه‌ی مقصد تداخل دارند؛ اول commit کن (یا ویرایش را برگردان).',
        'بعد از <code>switch main</code> کدی که نوشتی «گم شد» ← گم نشده؛ روی شاخه‌ی آزمایشی است. <code>git switch experiment/quaternion</code>.'
      ],
      safe: true,
      widgets: ['order5']
    }
  ],
  exercise: {
    title: 'تمرین: tag و شاخه‌ی Plane',
    task: 'تمرین درس ۴ (متد <code>Primitives.Plane</code>) را در یک شاخه‌ی آزمایشی انجام بده: اول روی commit فعلی tag <code>lesson-4-done</code> بزن، بعد شاخه‌ی <code>experiment/plane</code> بساز، <code>Plane</code> را بنویس، قبل از commit تغییر staging را ببین و توکن را جست‌وجو کن، بعد به <code>main</code> برگرد و merge کن.',
    hints: [
      'tag توضیح‌دار: <code>git tag -a lesson-4-done -m "..."</code>. اگر قبلاً ساخته بودی، خطای «already exists» عادی است.',
      'شاخه: <code>git switch -c experiment/plane</code>. بعد فایل <code>Primitives.cs</code> را ویرایش کن (متد <code>Plane</code> از تمرین درس ۴).',
      'قبل از commit: <code>git add</code> برای همان یک فایل، <code>git diff --staged</code> و <code>git diff --cached | grep -i "ghp_\\|token"</code>.',
      'برگشت: <code>git switch main</code>، بعد <code>git merge experiment/plane</code>، و در آخر <code>git branch -d experiment/plane</code>.'
    ],
    answerFile: 'ترمینال',
    answer: dd(`
git tag -a lesson-4-done -m "End of lesson 4"
git switch -c experiment/plane
# ... write Primitives.Plane, then:
git add app/TreeMaker/Rendering/Primitives.cs
git diff --staged
git diff --cached | grep -i "ghp_\\|token"
git commit -m "try: Primitives.Plane"
git switch main
git merge experiment/plane
git branch -d experiment/plane
git tag -l "lesson-*"`),
    answerNote: 'تمرین است و در <code>/app</code> نیست. همین توالی (با فایلی دیگر) روی یک مخزن موقت واقعاً اجرا شد: merge با <code>Fast-forward</code> انجام شد و <code>-d</code> بدون خطا پاک کرد.'
  },
  quiz: [
    { q: 'فایلی را ویرایش و <code>git add</code> کردی، بعد دوباره ویرایشش کردی و <code>git commit -m x</code> (بدون <code>-a</code>) زدی. چه چیزی ثبت می‌شود؟', o: ['نسخه‌ای که add کرده بودی', 'آخرین نسخه‌ی روی دیسک', 'commit خطا می‌دهد'], a: 0, e: 'commit از staging ساخته می‌شود. ویرایش دوم روی دیسک می‌ماند و در <code>git status</code> زیر «Changes not staged» دیده می‌شود. (این را روی مخزن موقت اجرا کردیم.)' },
    { q: 'چرا توکن را داخل آدرس remote (<code>https://user:TOKEN@github.com/…</code>) نمی‌گذاریم؟', o: ['چون آدرس در <code>.git/config</code> به‌صورت متن ساده می‌ماند و با <code>git remote -v</code> یا کپی‌کردن پوشه لو می‌رود', 'چون GitHub آدرس‌های طولانی را رد می‌کند', 'چون push را کند می‌کند'], a: 0, e: 'آدرس remote در تنظیمات مخزن ذخیره می‌شود. تست کردیم: <code>git config --get remote.origin.url</code> همان رشته را با توکن (ساختگی) برگرداند.' },
    { q: 'تفاوت <code>git branch -d</code> و <code>-D</code> چیست؟', o: ['<code>-d</code> اگر شاخه merge نشده باشد امتناع می‌کند؛ <code>-D</code> به هر حال پاک می‌کند', '<code>-d</code> فقط شاخه‌ی محلی و <code>-D</code> شاخه‌ی GitHub را پاک می‌کند', 'هیچ تفاوتی ندارند'], a: 0, e: 'پیام واقعی: «The branch … is not fully merged. If you are sure you want to delete it, run git branch -D …». پیام <code>Deleted branch … (was 57a2bc0)</code> hash آخرین commit را می‌دهد؛ پس اگر اشتباه کردی، می‌شود با <code>git switch -c name hash</code> شاخه را برگرداند.' }
  ],
  summary: [
    '<b>سه جا:</b> working tree ← (<code>add</code>) ← staging ← (<code>commit</code>) ← repository. commit فقط staging را می‌گیرد.',
    '<b>commit کوچک:</b> یک فکر، یک پیام «چه و چرا». قبل از آن <code>diff --staged</code>.',
    '<b>توکن هرگز در مخزن:</b> <code>.gitignore</code> + بررسی <code>grep</code> + credential helper یا <code>GIT_ASKPASS</code>. لو رفت؟ فوراً revoke.',
    '<b>tag</b> = نام ثابت برای یک commit (<code>lesson-N-done</code>)؛ <b>branch</b> = مسیر آزمایشی که جلو می‌رود. <code>push</code> ساده tag نمی‌فرستد.'
  ],
  next: 'درس ۶: چرا MVVM؟ (شروع فاز B). اولین ViewModel با <code>ObservableObject</code> از CommunityToolkit.Mvvm. قبل از آن، با شاخه‌ی <code>experiment/…</code> یک ایده‌ات را امتحان کن 🙂',
  commit: 'lesson-05: git workflow (small commits, tags, branches, no tokens)',
  tag: 'lesson-5-done',
  verify: [['ok', '✅ همه‌ی دستورهای این درس روی یک مخزن موقت واقعاً اجرا شد (Git 2.39.5) و خروجی‌ها با متن درس چک شد'], ['ok', '✅ build و ۱۵ تست درس‌های قبل روی لینوکس (SDK 11.0.101) هنوز سبز است (کد /app این درس عوض نشد)'], ['warn', '🧪 Git Credential Manager روی ویندوز و <code>GIT_ASKPASS</code> روی Windows (PowerShell) اجرا نشد؛ فقط مستندات و اسکریپت لینوکسی']],
  sources: [
    ['Pro Git: Tagging (tag توضیح‌دار، tag بعداً، push نکردن پیش‌فرض tag، detached HEAD)', 'https://git-scm.com/book/en/v2/Git-Basics-Tagging', 'ok'],
    ['Pro Git: Branches in a Nutshell (شاخه = اشاره‌گر سبک، git switch، log --graph --all)', 'https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell', 'ok'],
    ['git-switch (switch -c، --detach، switch -، خطای local changes)', 'https://git-scm.com/docs/git-switch', 'ok'],
    ['gitcredentials (ترتیب GIT_ASKPASS، credential.helper، helperهای امن)', 'https://git-scm.com/docs/gitcredentials', 'ok'],
    ['Git Credential Manager: تنظیم <code>credential.helper manager</code>', 'https://github.com/git-ecosystem/git-credential-manager/blob/main/docs/configuration.md', 'ok'],
    ['Pro Git: Recording Changes و git-restore (add، diff --staged، restore --staged، add -p؛ صفحه‌ها باز نشد؛ رفتار با اجرای واقعی Git 2.39.5 تأیید شد)', 'https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes', 'warn'],
    ['«حذف فایل در commit بعدی توکن را از تاریخچه پاک نمی‌کند» (منطق عمومی Git؛ مستند رسمی GitHub برای پاک‌سازی باز نشد)', 'https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository', 'warn']
  ]
},
{
  id: 6, title: 'چرا MVVM؟ اولین ViewModel با ObservableObject', minutes: 22, safeAfter: 2,
  hook: 'امروز عدد <code>20f</code> که مکعب را می‌چرخاند از <code>MainWindow</code> بیرون می‌آید و به یک کلاس کوچک به نام <b>ViewModel</b> می‌رود. یک اسلایدر پایین پنجره سرعت را عوض می‌کند. فقط <b>یک</b> چیز جابه‌جا می‌شود و بقیه‌ی برنامه دست‌نخورده می‌ماند. ویجت پایین را امتحان کن: یک بار با setter ساده و یک بار با <code>SetProperty</code>؛ ببین UI از کجا خبردار می‌شود.',
  hookWidget: 'pcSim',
  recap: 'درس ۵ را مرور کن: ۱) هر commit یک فکر است. ۲) آزمایش‌های ترسناک روی شاخه‌ی جدا انجام می‌شود. ۳) توکن هرگز وارد مخزن نمی‌شود. و از درس ۴: <code>MainWindow</code> تصمیم می‌گیرد «کِی» چه چیزی رسم شود. <details><summary>یادآوری کوتاه</summary>از امروز یک شاخه‌ی آزمایشی هم خوب است: <code>git switch -c experiment/viewmodel</code>. اگر خوب شد merge می‌کنی؛ اگر نه، فقط شاخه را پاک می‌کنی. پروژه‌ی درس ۴ همچنان مبنای ماست.</details>',
  steps: [
    {
      title: 'وضعیت برنامه کجا زندگی می‌کند؟', minutes: 4,
      problem: 'می‌خواهیم کاربر سرعت چرخش مکعب را با اسلایدر عوض کند. الان این عدد یک <code>20f</code> ثابت وسط <code>DrawCube</code> است. اگر اسلایدر بیاید، عدد باید «جایی» زندگی کند که هم اسلایدر و هم رندر ببینندش. آن «جا» کجاست؟',
      options: [
        '<b>یک فیلد در <code>MainWindow</code> + رویداد <code>ValueChanged</code>:</b> سریع است. ولی کلاس پنجره حالا هم صفحه را می‌شناسد، هم رندر را، هم وضعیت را؛ و هیچ‌چیزش بدون WPF تست نمی‌شود.',
        '<b>کلاس جدا که خودمان <code>INotifyPropertyChanged</code> را در آن بنویسیم:</b> درست است، ولی برای هر ویژگی باید مقایسه، تغییر فیلد و ارسال رویداد را تکرار کنیم (کپی‌کاری).',
        '<b>کلاس جدا که از <code>ObservableObject</code> ارث می‌برد:</b> همان کار قبلی، ولی در یک خط (<code>SetProperty</code>). پکیج از درس ۱ در csproj pin شده است.'
      ],
      choice: 'گزینه‌ی سوم. نام الگو <b>MVVM</b> است: <b>View</b> = ظاهر (XAML)، <b>ViewModel</b> = وضعیت و رفتار ظاهر، <b>Model</b> = داده/ریاضی (برای ما <code>Transform</code>). ViewModel هیچ چیز از <code>Slider</code> یا <code>Window</code> نمی‌داند؛ برای همین بعداً تست‌پذیر است.',
      code: [
        { file: 'MainWindow.xaml.cs', place: 'داخل DrawCube؛ <b>همین الان</b> (قبل از تغییر)', src: dd(`
    private void DrawCube(Matrix4 viewProj, float dt)
    {
        _cube.YawDegrees += 20f * dt;`),
          why: 'اینجا «وضعیت برنامه» (سرعت) و «رسم» در هم‌اند. هنوز چیزی عوض نمی‌کنیم؛ فقط خط <code>20f</code> را پیدا کن، چون تا ده دقیقه‌ی دیگر جایش عوض می‌شود.' }
      ],
      see: 'کدی تغییر نکرده. فقط بررسی کن که <code>20f</code> را در <code>MainWindow.xaml.cs</code> پیدا می‌کنی (با جست‌وجوی <code>20f</code>).',
      errors: [
        'گیج‌شدن بین View و ViewModel ← قاعده‌ی کوچک: اگر کلاس <code>using System.Windows</code> لازم دارد، View است؛ ViewModel آن را لازم ندارد.',
        'فکر کردن «MVVM یعنی هر چیز یک کلاس جدا» ← نه؛ فقط وضعیتی که UI نشان می‌دهد از ظاهر جدا می‌شود.'
      ]
    },
    {
      title: 'SceneViewModel با ObservableObject', minutes: 5,
      problem: 'یک کلاس می‌خواهیم که سرعت را نگه دارد و <b>وقتی عوض شد، به همه خبر بدهد</b>. WPF به رویداد <code>PropertyChanged</code> گوش می‌دهد؛ اگر نیاید، UI همان مقدار قدیمی را نشان می‌دهد.',
      options: [
        'یک ویژگی خودکار (<code>{ get; set; }</code>) ← رویدادی نمی‌فرستد؛ UI خبردار نمی‌شود.',
        '<code>PropertyChanged?.Invoke(...)</code> دستی در هر setter ← کار می‌کند، ولی یادآوری‌اش با ما است و اسم ویژگی را باید دستی بنویسیم.',
        '<code>SetProperty(ref field, value)</code> ← مقایسه، تغییر فیلد و ارسال رویداد را یک‌جا انجام می‌دهد و اسم ویژگی را خودش می‌فهمد.'
      ],
      choice: 'گزینه‌ی سوم. طبق مستندات پکیج، <code>SetProperty</code> مقدار فعلی و جدید را مقایسه می‌کند؛ فقط اگر فرق داشتند فیلد را عوض و <code>PropertyChanged</code> را صدا می‌زند و <code>true</code> برمی‌گرداند. اسم ویژگی را هم با <code>[CallerMemberName]</code> خودش می‌گیرد.',
      code: [
        { file: 'ViewModels/SceneViewModel.cs', place: 'فایل جدید، بالای فایل', src: dd(`
using CommunityToolkit.Mvvm.ComponentModel;

namespace TreeMaker.ViewModels;

public class SceneViewModel : ObservableObject
{
    private double _cubeSpeed = 20; // degrees per second`),
          why: 'پوشه‌ی <code>ViewModels</code> را بساز. <code>double</code> را انتخاب کردیم چون <code>Slider.Value</code> هم <code>double</code> است؛ نوع‌ها یکی باشند، تبدیل لازم نمی‌شود. مقدار اولیه همان <code>20</code> قبلی است.' },
        { file: 'ViewModels/SceneViewModel.cs', place: 'داخل کلاس، زیر فیلد', src: dd(`
    public double CubeSpeed
    {
        get => _cubeSpeed;
        set => SetProperty(ref _cubeSpeed, value);
    }
}`),
          why: 'getter فقط فیلد را می‌خواند. setter همه‌ی کار را به <code>SetProperty</code> می‌سپارد. نکته: این کلاس هیچ <code>using System.Windows</code> ندارد.' }
      ],
      see: 'build سبز. هنوز چیزی روی صفحه عوض نشده (کلاس هنوز به جایی وصل نیست).',
      errors: [
        '<code>The type or namespace name ObservableObject could not be found</code> ← <code>using CommunityToolkit.Mvvm.ComponentModel;</code> یادت رفته (فضای نام <code>ComponentModel</code> است، نه <code>Input</code>).',
        'نوشتن <code>_cubeSpeed = value;</code> به‌جای <code>SetProperty</code> ← کامپایل می‌شود، ولی هیچ رویدادی نمی‌آید. (ویجت بالای درس همین را نشان می‌داد.)'
      ],
      widgets: ['diag6'],
      safe: true
    },
    {
      title: 'DataContext و اسلایدر در XAML', minutes: 6,
      problem: 'حالا باید (۱) ViewModel را به پنجره بدهیم، (۲) اسلایدر را به آن وصل کنیم و (۳) رندر را از آن بخوانیم. <code>{Binding CubeSpeed}</code> در XAML نمی‌داند <code>CubeSpeed</code> مال کدام شیء است؛ جواب را از <b>DataContext</b> می‌گیرد.',
      options: [
        'در <code>MainWindow.xaml.cs</code> بنویسیم <code>DataContext = _vm;</code> ← یک خط، صریح، قابل‌دیدن.',
        'در XAML شیء بسازیم (<code>&lt;Window.DataContext&gt;</code>) ← ممکن است، ولی ViewModel را «پنهان» می‌کند و ما در C# به همان نمونه هم نیاز داریم (رندر از آن می‌خواند).'
      ],
      choice: 'گزینه‌ی اول، چون رندر هم باید همین نمونه را بخواند. طبق مستندات، <code>DataContext</code> ارث‌بری می‌شود: عنصرهای فرزند همان مقدار نزدیک‌ترین والد را می‌گیرند. پس یک بار روی پنجره بگذاریم، همه‌ی عنصرها می‌بینند.',
      code: [
        { file: 'MainWindow.xaml.cs', place: 'بالای فایل، کنار usingهای دیگر', src: dd(`
using TreeMaker.ViewModels;`),
          why: 'فضای نام ViewModel که امروز ساختیم.' },
        { file: 'MainWindow.xaml.cs', place: 'کنار فیلدهای کلاس', src: dd(`
    private readonly SceneViewModel _vm = new();`),
          why: 'پنجره یک نمونه از ViewModel نگه می‌دارد. <code>readonly</code> یعنی این پنجره همیشه با همین یک نمونه کار می‌کند.' },
        { file: 'MainWindow.xaml.cs', place: 'داخل سازنده، زیر InitializeComponent', src: dd(`
        InitializeComponent();
        DataContext = _vm; // XAML bindings look here`),
          why: 'حالا هر <code>{Binding ...}</code> داخل این پنجره از <code>_vm</code> می‌خواند.' },
        { file: 'MainWindow.xaml.cs', place: 'داخل DrawCube؛ جایگزین خط 20f', src: dd(`
        _cube.YawDegrees += (float)_vm.CubeSpeed * dt;`),
          why: 'رندر حالا سرعت را از ViewModel می‌خواند. <code>(float)</code> در «مرز» است: ViewModel با نوع WPF (<code>double</code>) کار می‌کند و رندر با نوع OpenGL (<code>float</code>).' },
        { file: 'MainWindow.xaml', place: 'جایگزین &lt;Grid x:Name=&quot;Viewport&quot;&gt;؛ Grid را داخل DockPanel ببر', src: dd(`
    <DockPanel>
        <!-- Outside Viewport: dragging the slider must not orbit the camera. -->
        <StackPanel DockPanel.Dock="Bottom" Orientation="Horizontal" Margin="8">
            <TextBlock Text="Cube speed" VerticalAlignment="Center" Margin="0,0,8,0" />
            <Slider Width="200" Minimum="0" Maximum="180"
                    Value="{Binding CubeSpeed, Mode=TwoWay}" />
        </StackPanel>`),
          why: 'نوار اسلایدر پایین پنجره است؛ بقیه‌ی فایل (Grid ناحیه‌ی رسم، حالا داخل DockPanel) مثل قبل است و در انتها <code>&lt;/DockPanel&gt;</code> می‌بندی.' }
      ],
      see: 'پایین پنجره یک اسلایدر. بکشش: چرخش مکعب سریع‌تر یا کندتر می‌شود. روی صحنه بکش: دوربین مثل قبل می‌چرخد.',
      errors: [
        'اسلایدر حرکت می‌کند ولی مکعب نه ← <code>DataContext = _vm</code> را فراموش کرده‌ای، یا در <code>DrawCube</code> هنوز <code>20f</code> مانده است.',
        'برای نام اشتباه در Binding خطای کامپایل نمی‌آید: Binding در زمان اجرا حل می‌شود. اثرش فقط «کار نکردن» است (⚠ این رفتار در این اجرا دیده نشد؛ درس ۷ بیشتر می‌گوید).',
        'اگر اسلایدر را داخل همان Grid بگذاری، کشیدنش دوربین را هم می‌چرخاند؛ رویدادهای ماوس به والد می‌رسند (⚠ استدلال از رفتار رویدادهای مسیریابی‌شده؛ اجرا نشد). برای همین بیرونش گذاشتیم.'
      ],
      widgets: ['guess6a']
    },
    {
      title: 'تست ViewModel، بدون WPF و بدون OpenGL', minutes: 5,
      problem: 'اولین مزیت واقعی MVVM: کلاسی که چیزی از WPF نمی‌داند را می‌شود با xUnit روی هر سیستمی تست کرد. می‌خواهیم دو قول را تست کنیم: «تغییر مقدار رویداد می‌فرستد» و «مقدار تکراری رویداد نمی‌فرستد».',
      options: [
        'تست‌کردن با اجرای برنامه و کشیدن اسلایدر ← کند و دستی، و هر بار باید ویندوز داشته باشی.',
        'پروژه‌ی تست را به <code>TreeMaker</code> (WPF) وصل کنیم ← روی لینوکس کامپایل نمی‌شود.',
        'همان فایل را مثل درس ۳ به پروژه‌ی تست <b>لینک</b> کنیم ← فقط به‌شرطی که به WPF وابسته نباشد؛ ما همین شرط را رعایت کردیم.'
      ],
      choice: 'گزینه‌ی سوم. پروژه‌ی تست یک <code>PackageReference</code> به <code>CommunityToolkit.Mvvm</code> هم لازم دارد. (یادآوری: وقتی فایل‌های لینک‌شده زیاد شوند، آن‌ها را به یک کتابخانه‌ی <code>TreeMaker.Core</code> می‌بریم؛ الان ۵ فایل شده‌اند و این کار در یادداشت ROADMAP ثبت شد.)',
      code: [
        { file: 'TreeMaker.Tests.csproj', place: 'کنار Compile Include های قبلی و کنار PackageReferenceها', src: dd(`
    <Compile Include="..\\TreeMaker\\ViewModels\\SceneViewModel.cs" Link="Linked\\SceneViewModel.cs" />
    <PackageReference Include="CommunityToolkit.Mvvm" Version="8.4.2" />`),
          why: 'خط اول داخل <code>ItemGroup</code> فایل‌های لینک و خط دوم داخل <code>ItemGroup</code> پکیج‌هاست. همان نسخه‌ی pin‌شده‌ی برنامه.' },
        { file: 'SceneViewModelTests.cs', place: 'فایل جدید در TreeMaker.Tests', src: dd(`
    [Fact]
    public void ChangingSpeed_RaisesPropertyChangedWithTheName()
    {
        var vm = new SceneViewModel();
        var names = new List<string?>();
        vm.PropertyChanged += (_, e) => names.Add(e.PropertyName);

        vm.CubeSpeed = 90;

        Assert.Equal("CubeSpeed", Assert.Single(names));
        Assert.Equal(90, vm.CubeSpeed);
    }`),
          why: 'Arrange: یک لیست که نام هر رویداد را جمع می‌کند. Act: مقدار را عوض می‌کنیم. Assert: دقیقاً <b>یک</b> رویداد با نام درست آمد. این متد داخل کلاس <code>SceneViewModelTests</code> است (فایل کامل در <code>app/</code>).' },
        { file: 'SceneViewModelTests.cs', place: 'متد دوم، همان کلاس', src: dd(`
    [Fact]
    public void SettingTheSameValue_RaisesNothing()
    {
        var vm = new SceneViewModel();
        int raised = 0;
        vm.PropertyChanged += (_, _) => raised++;

        vm.CubeSpeed = 20; // already 20

        Assert.Equal(0, raised);
    }`),
          why: 'قول دوم <code>SetProperty</code>: مقدار برابر یعنی بی‌صدا. این همان چیزی است که UI را از بازسازی بیهوده نجات می‌دهد.' }
      ],
      see: '<code>dotnet test --project app/TreeMaker.Tests/TreeMaker.Tests.csproj</code> ← ۱۸ تست سبز (۱۵ قبلی + ۳ جدید). این را با SDK 11.0.101 روی لینوکس اجرا کردیم.',
      errors: [
        '<code>CS0246: SceneViewModel could not be found</code> ← خط <code>Compile Include</code> یا <code>using TreeMaker.ViewModels;</code> بالای فایل تست نیست.',
        '<code>ObservableObject</code> پیدا نمی‌شود فقط در پروژه‌ی تست ← <code>PackageReference</code> فقط در پروژه‌ی برنامه بود.'
      ],
      widgets: ['guess6b'],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: سرعت مثلث هم از ViewModel بیاید',
    task: 'الان مثلث چپ هنوز <code>45f</code> ثابت دارد (<code>_left.YawDegrees += 45f * ...</code> در <code>OnRender</code>). یک ویژگی <code>TriangleSpeed</code> با مقدار اولیه‌ی ۴۵ به ViewModel اضافه کن، یک اسلایدر دوم بگذار و رندر را از آن بخوان. یک تست هم بنویس که رویداد <code>"TriangleSpeed"</code> را چک کند.',
    hints: [
      'ویژگی را عیناً مثل <code>CubeSpeed</code> بنویس: یک فیلد خصوصی، یک ویژگی عمومی با <code>SetProperty</code>.',
      'در XAML یک <code>Slider</code> دیگر کنار اولی بگذار؛ فقط مسیر Binding فرق می‌کند.',
      'در <code>OnRender</code> عدد <code>45f</code> را با <code>(float)_vm.TriangleSpeed</code> عوض کن. تست: کپی تست قبلی با نام ویژگی جدید.'
    ],
    answerFile: 'SceneViewModel.cs',
    answer: dd(`
// SceneViewModel.cs
private double _triangleSpeed = 45;

public double TriangleSpeed
{
    get => _triangleSpeed;
    set => SetProperty(ref _triangleSpeed, value);
}

// MainWindow.xaml.cs, OnRender
_left.YawDegrees += (float)_vm.TriangleSpeed * (float)delta.TotalSeconds;

// MainWindow.xaml: second slider
// <Slider Width="200" Maximum="180" Value="{Binding TriangleSpeed}" />`),
    answerNote: 'تمرین است و در <code>/app</code> نیست (⚠ این پاسخ جدا کامپایل نشد؛ ساختارش عیناً <code>CubeSpeed</code> است که کامپایل و تست شده). اگر خواستی، روی شاخه‌ی <code>experiment/triangle-speed</code> انجامش بده (درس ۵).'
  },
  quiz: [
    { q: 'مقدار <code>CubeSpeed</code> الان ۲۰ است و کد می‌نویسد <code>vm.CubeSpeed = 20;</code>. چه می‌شود؟', o: ['<code>PropertyChanged</code> یک بار می‌آید', '<code>SetProperty</code> مقدار را برابر می‌بیند، <code>false</code> برمی‌گرداند و رویدادی نمی‌آید', 'استثنا پرتاب می‌شود'], a: 1, e: 'طبق مستندات پکیج: فقط اگر مقدار «تغییر کرده» باشد رویداد می‌آید. تستی که امروز نوشتیم (<code>SettingTheSameValue_RaisesNothing</code>) همین را اثبات می‌کند.' },
    { q: 'چرا <code>DataContext = _vm;</code> لازم است؟', o: ['چون بدون آن XAML کامپایل نمی‌شود', 'چون <code>{Binding CubeSpeed}</code> منبعش را از DataContext می‌گیرد؛ بدون آن «از کجا؟» معلوم نیست', 'چون رندر از آن می‌خواند'], a: 1, e: 'کامپایل می‌شود، ولی در زمان اجرا Binding منبعی ندارد و اسلایدر به جایی وصل نیست. DataContext ارث‌بری می‌شود: فرزندان همان را می‌بینند.' },
    { q: 'چرا ViewModel را می‌شود روی لینوکس تست کرد ولی <code>MainWindow</code> را نه؟', o: ['چون ViewModel کوچک‌تر است', 'چون ViewModel به WPF وابسته نیست؛ فقط به .NET پایه و CommunityToolkit.Mvvm', 'چون xUnit فقط کلاس‌های عمومی را می‌شناسد'], a: 1, e: 'پروژه‌ی تست <code>net11.0</code> است (نه <code>-windows</code>). هر فایلی که <code>System.Windows</code> بخواهد در آن کامپایل نمی‌شود. این محدودیت را «طراحی» کرد: ViewModel عمداً WPF را نمی‌شناسد.' }
  ],
  summary: [
    '<b>MVVM:</b> View (XAML) ← Binding ← ViewModel (وضعیت و رفتار) ← Model (داده/ریاضی). ViewModel هیچ کنترلی را نمی‌شناسد.',
    '<b><code>ObservableObject.SetProperty</code></b> مقدار را مقایسه می‌کند و فقط در صورت تغییر <code>PropertyChanged</code> می‌فرستد.',
    '<b>DataContext</b> می‌گوید Binding از کدام شیء بخواند و به فرزندان ارث می‌رسد.',
    '<b>تست:</b> ViewModel بدون WPF تست‌پذیر است (۱۸ تست سبز).'
  ],
  next: 'درس ۷: Binding از نزدیک: <code>Mode</code>، <code>UpdateSourceTrigger</code> و ویژگی‌های محاسبه‌شده، با یک <code>TextBox</code> کنار اسلایدر. قبلش اگر خواستی، تمرین را در شاخه‌ی آزمایشی انجام بده 🙂',
  commit: 'lesson-06: SceneViewModel with ObservableObject (cube speed slider)',
  tag: 'lesson-6-done',
  verify: [['ok', '✅ API ها با مستندات رسمی و XML خود پکیج بررسی شد (جزئیات: پایان درس)'], ['ok', '✅ build (بدون خطا و هشدار) و ۱۸ تست xUnit روی لینوکس (SDK 11.0.101) سبز شد'], ['warn', '🧪 اجرای WPF/OpenGL روی ویندوز انجام نشد: اسلایدر، Binding و چرخش مکعب دیده نشدند']],
  sources: [
    ['ObservableObject (SetProperty، رویدادها، [CallerMemberName]) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/observableobject', 'ok'],
    ['XML مستندات داخل پکیج CommunityToolkit.Mvvm 8.4.2: SetProperty «true اگر تغییر کرد» و رویداد فقط هنگام تغییر', 'https://www.nuget.org/packages/CommunityToolkit.Mvvm/8.4.2', 'ok'],
    ['FrameworkElement.DataContext (ارث‌بری، ElementName/Source/RelativeSource) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.frameworkelement.datacontext?view=windowsdesktop-9.0', 'ok'],
    ['اثر رویدادهای ماوس (bubbling) روی Grid والد هنگام کشیدن اسلایدر (استدلال از دانش عمومی WPF؛ صفحه‌ی Routed Events باز نشد)', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/events/routed-events-overview', 'warn'],
    ['اجرای واقعی WPF: دیده نشد', 'https://github.com/CommunityToolkit/dotnet', 'warn']
  ]
},
{
  id: 7, title: 'Binding از نزدیک: Mode، UpdateSourceTrigger و ویژگی محاسبه‌شده', minutes: 23, safeAfter: 2,
  hook: 'امروز کنار اسلایدر یک <code>TextBox</code> و یک برچسب «دور در دقیقه» می‌گذاریم. سه سؤال را جواب می‌دهیم: داده <b>در کدام جهت</b> می‌رود (<code>Mode</code>)؟ <b>کِی</b> از کنترل به ViewModel برمی‌گردد (<code>UpdateSourceTrigger</code>)؟ و اگر یک ویژگی «محاسبه‌شده» باشد، چه کسی خبرش را می‌دهد؟ شبیه‌ساز پایین را با حالت‌های مختلف امتحان کن؛ اشتباه‌کردن اینجا ارزان است.',
  hookWidget: 'bindSim',
  recap: 'درس ۶ را مرور کن: ۱) <code>SceneViewModel</code> از <code>ObservableObject</code> ارث می‌برد. ۲) <code>SetProperty</code> فقط وقتی مقدار عوض شود <code>PropertyChanged</code> می‌فرستد. ۳) <code>DataContext = _vm</code> منبع همه‌ی Bindingهای پنجره است. <details><summary>یادآوری کوتاه</summary>اسلایدر پایین پنجره با <code>{Binding CubeSpeed, Mode=TwoWay}</code> به <code>CubeSpeed</code> وصل است و ۱۸ تست سبز داریم. ViewModel هیچ‌چیز از کنترل‌ها نمی‌داند.</details>',
  steps: [
    {
      title: 'یک Binding را بخوان: منبع، مسیر، هدف و جهت', minutes: 4,
      problem: 'خطی که درس قبل نوشتیم را کلمه‌به‌کلمه بخوان. هر Binding چهار جزء دارد و بیشتر خطاهای «چرا کار نمی‌کند؟» از گم‌شدن یکی از آن‌هاست.',
      options: [
        '<b>هدف (Target):</b> ویژگی وابستگی روی کنترل، اینجا <code>Slider.Value</code>.',
        '<b>منبع (Source):</b> شیئی که داده دارد؛ پیش‌فرض همان <code>DataContext</code>.',
        '<b>مسیر (Path):</b> کدام ویژگی منبع، اینجا <code>CubeSpeed</code>.',
        '<b>جهت (Mode):</b> <code>OneWay</code> (منبع ← هدف)، <code>TwoWay</code> (هر دو)، <code>OneTime</code> (فقط یک بار)، <code>OneWayToSource</code> (هدف ← منبع).'
      ],
      choice: 'اسلایدر را <code>TwoWay</code> نگه می‌داریم: هم باید مقدار ViewModel را نشان بدهد و هم وقتی کاربر کشید، آن را عوض کند. طبق مستندات <code>BindingMode</code>، ویژگی‌های قابل‌ویرایش (مثل متن) معمولاً پیش‌فرض دوطرفه‌اند و بقیه یک‌طرفه؛ ما برای اسلایدر صریح می‌نویسیم تا حدس‌زدن لازم نشود.',
      code: [
        { file: 'MainWindow.xaml', place: 'همان اسلایدر درس ۶ (فقط بخوان)', src: dd(`
            <Slider Width="200" Minimum="0" Maximum="180"
                    Value="{Binding CubeSpeed, Mode=TwoWay}" />`),
          why: 'هدف: <code>Value</code>. مسیر: <code>CubeSpeed</code>. منبع: <code>DataContext</code> (که <code>_vm</code> است). جهت: <code>TwoWay</code>.' }
      ],
      see: 'آزمایش دو دقیقه‌ای (بعد برگردانش): <code>Mode=TwoWay</code> را به <code>Mode=OneWay</code> تغییر بده و اجرا کن. اسلایدر را بکش: مکعب دیگر سرعتش را عوض نمی‌کند. چرا؟ چون جهت «هدف ← منبع» خاموش شده است. حالا برگردانش به <code>TwoWay</code>.',
      errors: [
        'گیج‌شدن «منبع» و «هدف» ← هدف همیشه کنترل است، منبع همیشه داده.',
        'خالی‌گذاشتن <code>Mode</code> و تعجب از رفتار ← پیش‌فرض به خود ویژگی وابسته است (جدول مستندات <code>BindingMode.Default</code>)؛ اگر مطمئن نیستی، صریح بنویس.'
      ],
      widgets: ['guess7a']
    },
    {
      title: 'TextBox و UpdateSourceTrigger', minutes: 5,
      problem: 'یک <code>TextBox</code> کنار اسلایدر می‌گذاریم تا بشود عدد دقیق تایپ کرد. اگر فقط <code>{Binding CubeSpeed}</code> بنویسیم، شاید تعجب کنی: تایپ می‌کنی و چیزی عوض نمی‌شود، تا از کادر بیرون بروی.',
      options: [
        '<b>پیش‌فرض (<code>LostFocus</code>):</b> مستندات می‌گوید پیش‌فرض ویژگی <code>TextBox.Text</code> همین است: منبع فقط وقتی کنترل فوکوس را از دست بدهد به‌روز می‌شود.',
        '<b><code>PropertyChanged</code>:</b> با هر حرف تایپ‌شده منبع به‌روز می‌شود؛ بازخورد فوری، ولی با هر کلید یک setter اجرا می‌شود.',
        '<b><code>Explicit</code>:</b> فقط وقتی خودت <code>UpdateSource()</code> را صدا بزنی؛ برای فرم‌های «تأیید/لغو» مناسب است.'
      ],
      choice: '<code>PropertyChanged</code>، چون می‌خواهیم مکعب همان لحظه که عدد تایپ می‌شود واکنش نشان بدهد و setter ما ارزان است. اگر setter کند بود (مثلاً دیسک یا شبکه)، <code>LostFocus</code> بهتر بود.',
      code: [
        { file: 'MainWindow.xaml', place: 'داخل StackPanel، زیر Slider', src: dd(`
            <TextBox Width="60" Margin="8,0,0,0"
                     Text="{Binding CubeSpeed, UpdateSourceTrigger=PropertyChanged}" />`),
          why: '<code>Mode</code> را ننوشتیم: <code>Text</code> به‌صورت پیش‌فرض دوطرفه است. فقط <code>UpdateSourceTrigger</code> را عوض کردیم. رشته‌ی تایپ‌شده خودکار به <code>double</code> تبدیل می‌شود.' }
      ],
      see: 'عدد ۹۰ را در کادر تایپ کن: مکعب همزمان با تایپ تند می‌شود و اسلایدر هم جابه‌جا می‌شود (چون <code>CubeSpeed</code> رویداد می‌فرستد). برای دیدن تفاوت: <code>UpdateSourceTrigger</code> را موقتاً پاک کن؛ حالا تا Tab نزنی چیزی عوض نمی‌شود.',
      errors: [
        'تایپ <code>abc</code> یا حذف کامل متن: تبدیل به <code>double</code> شکست می‌خورد. منبع تغییر نمی‌کند و کنترل خطای اعتبارسنجی نشان می‌دهد (⚠ از رفتار عمومی WPF؛ در این اجرا دیده نشد).',
        'نوشتن عدد اعشاری با <code>,</code> یا <code>٫</code> (جداکننده‌ی فارسی) ← فرهنگ (culture) ممکن است روی تبدیل اثر بگذارد (⚠ تست نشد؛ فعلاً عدد صحیح انگلیسی تایپ کن).'
      ],
      widgets: ['order7'],
      safe: true
    },
    {
      title: 'ویژگی محاسبه‌شده و Binding یک‌طرفه', minutes: 6,
      problem: 'می‌خواهیم کنار اسلایدر بنویسیم «چند دور در دقیقه». این عدد از <code>CubeSpeed</code> محاسبه می‌شود (درجه در ثانیه × ۶۰ ÷ ۳۶۰). ذخیره‌ی جدا برایش بد است (دو عدد که ممکن است ناهماهنگ شوند). ولی اگر ذخیره نکنیم، چه کسی به UI می‌گوید عوض شد؟',
      options: [
        '<b>ذخیره‌ی جدا:</b> فیلد دوم باید همیشه با اول هماهنگ بماند؛ منبع خطای آینده.',
        '<b>فقط محاسبه، بدون خبر:</b> UI فقط یک بار می‌خواندش؛ بعد کهنه می‌شود.',
        '<b>محاسبه + <code>OnPropertyChanged(nameof(...))</code> در setter منبع:</b> داده یکی است و UI به‌روز می‌ماند.'
      ],
      choice: 'گزینه‌ی سوم. ویژگی فقط getter دارد (بدون فیلد). هر وقت <code>CubeSpeed</code> واقعاً عوض شد، خودمان نام ویژگی وابسته را اعلام می‌کنیم. <code>SetProperty</code> فقط برای ویژگی خودش اعلام می‌کند و از وابستگی‌ها خبر ندارد. چون ویژگی setter ندارد، در Binding <code>Mode=OneWay</code> می‌گذاریم.',
      code: [
        { file: 'ViewModels/SceneViewModel.cs', place: 'setter ویژگی CubeSpeed را این‌طور کن', src: dd(`
    public double CubeSpeed
    {
        get => _cubeSpeed;
        set
        {
            if (SetProperty(ref _cubeSpeed, value))
                OnPropertyChanged(nameof(RevolutionsPerMinute));
        }
    }`),
          why: 'از <code>SetProperty</code> که <code>bool</code> برمی‌گرداند استفاده می‌کنیم: فقط وقتی مقدار واقعاً عوض شد، خبر وابسته را هم می‌دهیم. <code>nameof</code> غلط املایی را به خطای کامپایل تبدیل می‌کند.' },
        { file: 'ViewModels/SceneViewModel.cs', place: 'زیر ویژگی CubeSpeed', src: dd(`
    // Read-only and computed: no field, no setter, so we must announce it ourselves.
    public double RevolutionsPerMinute => _cubeSpeed / 6; // deg/s * 60 / 360`),
          why: '<code>=&gt;</code> یعنی هر بار که کسی بخواند، دوباره محاسبه می‌شود. تقسیم بر ۶: درجه بر ثانیه × ۶۰ ÷ ۳۶۰.' },
        { file: 'MainWindow.xaml', place: 'داخل StackPanel، زیر TextBox', src: dd(`
            <TextBlock Margin="8,0,0,0" VerticalAlignment="Center"
                       Text="{Binding RevolutionsPerMinute, Mode=OneWay, StringFormat='{}{0:F1} rev/min'}" />`),
          why: '<code>{}</code> اول رشته‌ی <code>StringFormat</code> لازم است، وگرنه XAML آکولاد را شروع یک افزونه‌ی نشانه‌گذاری می‌پندارد (⚠ از دانش عمومی XAML؛ این اجرا نشد). <code>F1</code> یعنی یک رقم اعشار.' }
      ],
      see: 'اسلایدر را بکش: برچسب بلافاصله از <code>3.3 rev/min</code> (برای ۲۰) تا <code>30.0 rev/min</code> (برای ۱۸۰) عوض می‌شود. اگر خط <code>OnPropertyChanged</code> را پاک کنی، برچسب روی <code>3.3</code> گیر می‌کند؛ امتحانش کن.',
      errors: [
        'برچسب فقط در شروع درست است و بعد کهنه می‌شود ← <code>OnPropertyChanged(nameof(RevolutionsPerMinute))</code> یادت رفته (ویجت حدس‌زدن را ببین).',
        'خطای XAML روی <code>StringFormat</code> ← <code>{}</code> اول رشته یا نقل‌قول تکی دور آن را از قلم انداخته‌ای.',
        'نوشتن <code>Mode=TwoWay</code> روی ویژگی بدون setter ← معمولاً خطای زمان اجرا می‌دهد (⚠ دیده نشد)؛ برای ویژگی فقط‌خواندنی <code>OneWay</code> بگذار.'
      ],
      widgets: ['guess7b']
    },
    {
      title: 'تست: وقتی رفتار عمداً عوض می‌شود', minutes: 4,
      problem: 'قدم قبل setter را عوض کرد؛ حالا یک رویداد دیگر هم می‌آید. تست درس ۶ می‌گفت «دقیقاً یک رویداد». آن تست <b>باید</b> قرمز شود و این خبر خوبی است: تست همان‌جا ایستاد که رفتار عوض شد.',
      options: [
        'تست را پاک کنیم ← قولش را گم می‌کنیم.',
        'تست را طوری بنویسیم که فقط به «وجود رویداد درست» اهمیت بدهد، نه به شمار کل رویدادها ← قولِ مهم (نام درست) می‌ماند.'
      ],
      choice: 'گزینه‌ی دوم: <code>Assert.Contains</code> به‌جای <code>Assert.Single</code>، و یک تست جدید برای ویژگی وابسته. قاعده: تست باید «چه» را تأیید کند، نه «چند بار» را، مگر «چند بار» خودش قول باشد (مثل مقدار تکراری در درس ۶).',
      code: [
        { file: 'SceneViewModelTests.cs', place: 'تست درس ۶ (قبل از تغییر؛ حالا قرمز است)', src: dd(`
        Assert.Equal("CubeSpeed", Assert.Single(names));`),
          why: 'الان دو رویداد داریم (<code>CubeSpeed</code> و <code>RevolutionsPerMinute</code>)، پس <code>Single</code> شکست می‌خورد.' },
        { file: 'SceneViewModelTests.cs', place: 'جایگزین همان خط', src: dd(`
        Assert.Contains("CubeSpeed", names);`),
          why: 'فقط می‌پرسد: «رویداد با نام درست هم آمد؟».' },
        { file: 'SceneViewModelTests.cs', place: 'تست جدید، همان کلاس', src: dd(`
    [Fact]
    public void ChangingSpeed_AlsoNotifiesTheDerivedProperty()
    {
        var vm = new SceneViewModel();
        var names = new List<string?>();
        vm.PropertyChanged += (_, e) => names.Add(e.PropertyName);

        vm.CubeSpeed = 60;

        Assert.Contains("RevolutionsPerMinute", names);
        Assert.Equal(10, vm.RevolutionsPerMinute); // 60 deg/s = 10 rev/min
    }`),
          why: 'هم اعلام وابسته را تست می‌کند و هم خود فرمول را (۶۰ درجه بر ثانیه = ۱۰ دور در دقیقه).' }
      ],
      see: '<code>dotnet test</code> ← ۱۹ تست سبز (۱۸ قبلی + ۱ جدید). این را روی لینوکس اجرا کردیم.',
      errors: [
        'تست قدیمی قرمز می‌ماند ← خط <code>Assert.Single</code> را عوض نکرده‌ای.',
        'نام ویژگی را در تست دستی نوشتیم (<code>"RevolutionsPerMinute"</code>) ← اگر ویژگی را تغییر نام بدهی، تست قرمز می‌شود و این همان هدف است.',
        'Binding با نام اشتباه: خطا نمی‌دهد؛ کنترل خالی می‌ماند و لاگ Output ویژوال استودیو پیام می‌دهد (⚠ تأییدنشده در این اجرا). تست ViewModel این را نمی‌گیرد؛ فقط نام‌های ویژگی خود را می‌پوشاند.'
      ],
      widgets: ['guess7c'],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: برچسب «Stopped / Slow / Fast»',
    task: 'یک ویژگی فقط‌خواندنی <code>SpeedLabel</code> بساز: برای ۰ بنویسد <code>Stopped</code>، برای کمتر از ۶۰ بنویسد <code>Slow</code> و بقیه <code>Fast</code>. در XAML یک <code>TextBlock</code> به آن وصل کن. یادت نرود وقتی <code>CubeSpeed</code> عوض می‌شود، خبرش را بدهی. یک تست هم بنویس.',
    hints: [
      'ویژگی با <code>=&gt;</code> و عملگر شرطی <code>?:</code> (تو در تو) کافی است؛ فیلد لازم نیست.',
      'خبرش را همان‌جا بده که <code>RevolutionsPerMinute</code> را می‌دهی: داخل <code>if (SetProperty(...))</code>.',
      'تست: <code>vm.CubeSpeed = 0;</code> و بعد <code>Assert.Equal("Stopped", vm.SpeedLabel)</code>. مقدار ۱۰۰ و ۳۰ را هم امتحان کن.'
    ],
    answerFile: 'SceneViewModel.cs',
    answer: dd(`
// SceneViewModel.cs, next to RevolutionsPerMinute
public string SpeedLabel =>
    _cubeSpeed == 0 ? "Stopped" : _cubeSpeed < 60 ? "Slow" : "Fast";

// in the CubeSpeed setter, inside the if (SetProperty(...)):
OnPropertyChanged(nameof(SpeedLabel));

// MainWindow.xaml
// <TextBlock Margin="8,0,0,0" Text="{Binding SpeedLabel, Mode=OneWay}" />

// test
// vm.CubeSpeed = 30; Assert.Equal("Slow", vm.SpeedLabel);`),
    answerNote: 'تمرین است و در <code>/app</code> نیست (⚠ این پاسخ جدا کامپایل نشد؛ ساختارش عیناً <code>RevolutionsPerMinute</code> است که کامپایل و تست شده).'
  },
  quiz: [
    { q: 'پیش‌فرض <code>UpdateSourceTrigger</code> برای <code>TextBox.Text</code> چیست؟', o: ['<code>PropertyChanged</code>', '<code>LostFocus</code>', '<code>Explicit</code>'], a: 1, e: 'مستندات <code>UpdateSourceTrigger.Default</code>: پیش‌فرض بیشتر ویژگی‌های وابسته <code>PropertyChanged</code> است، ولی <code>TextBox.Text</code> پیش‌فرضش <code>LostFocus</code> است. برای همین ما صریح <code>PropertyChanged</code> نوشتیم.' },
    { q: '<code>RevolutionsPerMinute</code> فقط getter دارد و در setter <code>CubeSpeed</code> اعلام نشده. برچسب چه می‌شود؟', o: ['خودکار به‌روز می‌شود، چون WPF getter را دوباره می‌خواند', 'همان مقدار قبلی را نشان می‌دهد تا کسی <code>PropertyChanged("RevolutionsPerMinute")</code> بفرستد', 'خطا می‌دهد'], a: 1, e: 'Binding فقط وقتی دوباره می‌خواند که رویداد برای <b>همان نام</b> بیاید. <code>SetProperty</code> فقط نام ویژگی خودش را اعلام می‌کند.' },
    { q: 'کدام حالت <code>Mode</code> فقط یک بار مقدار منبع را می‌خواند (مثلاً برای داده‌ی ثابت)؟', o: ['<code>OneWay</code>', '<code>OneTime</code>', '<code>OneWayToSource</code>'], a: 1, e: 'طبق مستندات <code>BindingMode.OneTime</code>: هدف هنگام شروع برنامه یا تغییر DataContext به‌روز می‌شود؛ برای داده‌ای که عوض نمی‌شود سبک‌تر از <code>OneWay</code> است.' }
  ],
  summary: [
    '<b>Binding = هدف + مسیر + منبع + جهت.</b> منبع پیش‌فرض: <code>DataContext</code>.',
    '<b><code>Mode</code>:</b> جهت داده؛ <b><code>UpdateSourceTrigger</code>:</b> کِی از کنترل به منبع برمی‌گردد (<code>TextBox.Text</code>: پیش‌فرض <code>LostFocus</code>).',
    '<b>ویژگی محاسبه‌شده:</b> داده یکی است؛ <code>OnPropertyChanged(nameof(...))</code> به UI خبر می‌دهد.',
    '<b>تست:</b> وقتی رفتار عمداً عوض می‌شود، تست را از «چند بار» به «چه» ببر. حالا ۱۹ تست سبز داریم.'
  ],
  next: 'درس ۸: Command. دکمه‌های «Pause» و «Reset speed» که کارشان را از ViewModel می‌گیرند (<code>RelayCommand</code> و <code>CanExecute</code>)، بدون هیچ <code>Click</code> در <code>MainWindow</code>.',
  commit: 'lesson-07: TextBox binding, UpdateSourceTrigger, computed RevolutionsPerMinute',
  tag: 'lesson-7-done',
  verify: [['ok', '✅ API ها با مستندات رسمی بررسی شد (جزئیات: پایان درس)'], ['ok', '✅ build (بدون خطا و هشدار، شامل کامپایل XAML) و ۱۹ تست روی لینوکس سبز شد'], ['warn', '🧪 اجرای WPF روی ویندوز انجام نشد: رفتار واقعی TextBox، StringFormat و Binding دیده نشد']],
  sources: [
    ['BindingMode (TwoWay، OneWay، OneTime، OneWayToSource، Default) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.data.bindingmode?view=windowsdesktop-9.0', 'ok'],
    ['UpdateSourceTrigger (Default، PropertyChanged، LostFocus، Explicit؛ پیش‌فرض TextBox.Text = LostFocus) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.data.updatesourcetrigger?view=windowsdesktop-9.0', 'ok'],
    ['FrameworkElement.DataContext (منبع پیش‌فرض Binding و ارث‌بری) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.frameworkelement.datacontext?view=windowsdesktop-9.0', 'ok'],
    ['ObservableObject: SetProperty و OnPropertyChanged — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/observableobject', 'ok'],
    ['گرامر <code>{}</code> و StringFormat در Binding، رفتار خطای تبدیل متن و لاگ «BindingExpression path error» (از دانش عمومی؛ صفحه‌ها باز نشد)', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/data/', 'warn']
  ]
},
{
  id: 8, title: 'Command: RelayCommand و CanExecute', minutes: 23, safeAfter: 2,
  hook: 'امروز دو دکمه به پنجره اضافه می‌کنیم: «Pause cube» و «Reset speed». هیچ‌کدام <code>Click</code> در <code>MainWindow</code> ندارند؛ کارشان را از ViewModel می‌گیرند. جالب‌ترین بخش: دکمه‌ی Reset وقتی سرعت همان ۲۰ است <b>خاکستری</b> می‌شود، و این را <code>CanExecute</code> تصمیم می‌گیرد. در شبیه‌ساز، یک بار خبر دادن را خاموش کن و ببین چه می‌شود.',
  hookWidget: 'cmdSim',
  recap: 'درس ۷ را مرور کن: ۱) Binding = هدف + مسیر + منبع + جهت. ۲) <code>TextBox.Text</code> پیش‌فرض <code>LostFocus</code> است؛ ما <code>PropertyChanged</code> گذاشتیم. ۳) ویژگی محاسبه‌شده را باید خودمان با <code>OnPropertyChanged(nameof(...))</code> اعلام کنیم. <details><summary>یادآوری کوتاه</summary>setter <code>CubeSpeed</code> حالا با <code>if (SetProperty(...))</code> نام <code>RevolutionsPerMinute</code> را هم اعلام می‌کند. امروز یک خط دیگر کنار آن می‌آید.</details>',
  steps: [
    {
      title: 'فرمان به‌جای Click: Pause cube', minutes: 6,
      problem: 'دکمه‌ی «Pause» باید یک مقدار بولی را عوض کند. اگر <code>Click</code> بنویسیم، منطق در <code>MainWindow</code> می‌ماند، دکمه باید اسمش را از کد بداند، و تست‌کردنش بدون پنجره ممکن نیست.',
      options: [
        '<b>رویداد <code>Click</code> در code-behind:</b> سریع؛ ولی ViewModel بی‌خبر می‌ماند و منطق در View می‌رود.',
        '<b><code>ICommand</code> در ViewModel:</b> اینترفیس WPF با سه عضو: <code>Execute</code> (انجام بده)، <code>CanExecute</code> (می‌شود؟) و <code>CanExecuteChanged</code> (جواب عوض شد). <code>Button.Command</code> به آن وصل می‌شود.',
        '<b><code>RelayCommand</code> از CommunityToolkit.Mvvm:</b> پیاده‌سازی آماده‌ی <code>ICommand</code> که یک <code>Action</code> (و اختیاری یک <code>Func&lt;bool&gt;</code>) می‌گیرد.'
      ],
      choice: 'گزینه‌ی سوم (که همان دوم را پیاده می‌کند). این هم الگوی <b>Command</b> از الگوهای طراحی است: «یک عمل را به یک شیء تبدیل کن»؛ شیء را می‌شود نگه داشت، به دکمه داد، غیرفعال کرد و تست کرد. (در درس ۳۳ همین الگو برای Undo/Redo دوباره می‌آید.)',
      code: [
        { file: 'ViewModels/SceneViewModel.cs', place: 'بالای فایل', src: dd(`
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;`),
          why: '<code>RelayCommand</code> در فضای نام <code>Input</code> است (نه <code>ComponentModel</code>).' },
        { file: 'ViewModels/SceneViewModel.cs', place: 'داخل کلاس: فیلد، سازنده و ویژگی فرمان', src: dd(`
    private bool _isPaused;

    public SceneViewModel()
    {
        TogglePauseCommand = new RelayCommand(() => IsPaused = !IsPaused);
    }

    public IRelayCommand TogglePauseCommand { get; }`),
          why: 'فرمان یک بار در سازنده ساخته می‌شود و فقط‌خواندنی است. نوع <code>IRelayCommand</code> علاوه بر <code>ICommand</code>، <code>NotifyCanExecuteChanged</code> را هم دارد (قدم ۳). این حالت میانی است؛ یک خط دیگر هم به سازنده می‌آید.' },
        { file: 'ViewModels/SceneViewModel.cs', place: 'زیر ویژگی فرمان', src: dd(`
    public bool IsPaused
    {
        get => _isPaused;
        set
        {
            if (SetProperty(ref _isPaused, value))
                OnPropertyChanged(nameof(PauseLabel));
        }
    }

    public string PauseLabel => IsPaused ? "Resume cube" : "Pause cube";`),
          why: 'همان الگوی درس ۷: یک ویژگی واقعی (<code>IsPaused</code>) و یک ویژگی محاسبه‌شده (<code>PauseLabel</code>) که متن دکمه است.' }
      ],
      see: 'build سبز (هنوز دکمه‌ای در XAML نیست).',
      errors: [
        '<code>RelayCommand</code> پیدا نمی‌شود ← <code>using CommunityToolkit.Mvvm.Input;</code> را اضافه نکرده‌ای.',
        'فرمان را در یک ویژگی با <code>=&gt; new RelayCommand(...)</code> نوشتن ← هر بار که کسی بخواند، یک فرمان تازه ساخته می‌شود. ما یک بار در سازنده می‌سازیم.'
      ],
      widgets: ['diag8']
    },
    {
      title: 'دکمه‌ی XAML و رندر', minutes: 5,
      problem: 'فرمان آماده است؛ باید (۱) دکمه را به آن وصل کنیم و (۲) رندر وقتی <code>IsPaused</code> درست است، چرخش را متوقف کند.',
      options: [
        '<code>Button.Command</code> را با Binding به فرمان وصل کنیم ← کلیک، <code>Execute</code> را صدا می‌زند.',
        'همان Binding را برای متن دکمه (<code>Content</code>) به <code>PauseLabel</code> بدهیم ← متن با وضعیت عوض می‌شود، بدون یک خط C# در پنجره.'
      ],
      choice: 'هر دو، با هم. رندر هم فقط یک خط <code>if</code> می‌گیرد؛ نکته‌ی طراحی: رندر <code>IsPaused</code> را فقط می‌خواند و هرگز تغییرش نمی‌دهد.',
      code: [
        { file: 'MainWindow.xaml', place: 'داخل StackPanel، زیر TextBlock', src: dd(`
            <Button Margin="16,0,0,0" Padding="8,0"
                    Content="{Binding PauseLabel}" Command="{Binding TogglePauseCommand}" />`),
          why: '<code>Command</code> به یک <code>ICommand</code> وصل می‌شود؛ <code>Content</code> متن را از ViewModel می‌گیرد.' },
        { file: 'MainWindow.xaml.cs', place: 'داخل DrawCube؛ جایگزین خط چرخش مکعب', src: dd(`
        if (!_vm.IsPaused) _cube.YawDegrees += (float)_vm.CubeSpeed * dt;`),
          why: 'وقتی متوقف است، <code>YawDegrees</code> عوض نمی‌شود و مکعب همان‌جا می‌ماند (مثلث چپ همچنان می‌چرخد؛ فقط مکعب فرمان می‌گیرد).' }
      ],
      see: 'دکمه‌ی «Pause cube» ← کلیک: مکعب می‌ایستد و متن می‌شود «Resume cube». دوباره کلیک: ادامه. اسلایدر در حالت توقف هم کار می‌کند (سرعت عوض می‌شود، فقط اثرش دیده نمی‌شود).',
      errors: [
        'دکمه کلیک می‌شود ولی هیچ‌چیز عوض نمی‌شود ← <code>DataContext</code> یا نام فرمان در Binding اشتباه است (نام دقیقاً <code>TogglePauseCommand</code>؛ اگر خطای Binding باشد، فقط در لاگ Output ویژوال استودیو می‌آید ⚠).',
        'متن دکمه عوض نمی‌شود ← <code>OnPropertyChanged(nameof(PauseLabel))</code> در setter <code>IsPaused</code> یادت رفته (درس ۷).'
      ],
      safe: true
    },
    {
      title: 'CanExecute: دکمه‌ی Reset که گاهی خاموش است', minutes: 7,
      problem: 'می‌خواهیم «Reset speed» سرعت را به ۲۰ برگرداند. وقتی سرعت همین الان ۲۰ است، دکمه بی‌معنی است و باید خاکستری باشد. چه کسی این را تصمیم بدهد، و چطور دکمه بفهمد که تصمیم عوض شد؟',
      options: [
        '<b>در code-behind هر جا سرعت عوض می‌شود:</b> <code>ResetButton.IsEnabled = ...</code> ← پنجره دوباره همه‌چیز را می‌داند؛ یک جا فراموش شود، باگ است.',
        '<b><code>CanExecute</code> داخل خود فرمان:</b> دکمه فقط می‌پرسد «می‌شود؟»، و ViewModel فقط وقتی جواب ممکن است عوض شده باشد خبر می‌دهد (<code>NotifyCanExecuteChanged</code>).'
      ],
      choice: 'گزینه‌ی دوم. دو تکه: یک متد <code>CanReset</code> که جواب «الان؟» را می‌دهد، و صدا زدن <code>NotifyCanExecuteChanged()</code> در جایی که <b>وابستگی</b> عوض می‌شود (سرعت). فرمان خودش نمی‌فهمد <code>CubeSpeed</code> عوض شد؛ مستندات پکیج می‌گوید <code>NotifyCanExecuteChanged</code> همان رویداد <code>CanExecuteChanged</code> را بالا می‌آورد.',
      code: [
        { file: 'ViewModels/SceneViewModel.cs', place: 'بالای کلاس: مقدار پیش‌فرض را نام بده', src: dd(`
    private const double DefaultSpeed = 20;
    private double _cubeSpeed = DefaultSpeed; // degrees per second`),
          why: 'عدد <code>20</code> حالا یک نام دارد تا هم فیلد و هم Reset از یک منبع بخوانند (DRY).' },
        { file: 'ViewModels/SceneViewModel.cs', place: 'سازنده را کامل کن + متدها و ویژگی', src: dd(`
    public SceneViewModel()
    {
        TogglePauseCommand = new RelayCommand(() => IsPaused = !IsPaused);
        ResetCommand = new RelayCommand(Reset, CanReset);
    }

    public IRelayCommand TogglePauseCommand { get; }
    public IRelayCommand ResetCommand { get; }

    private void Reset() => CubeSpeed = DefaultSpeed;
    private bool CanReset() => CubeSpeed != DefaultSpeed;`),
          why: 'سازنده‌ی <code>RelayCommand(Action, Func&lt;bool&gt;)</code> دو مفوض می‌گیرد: «چه کنم» و «می‌شود؟». هر دو متد خصوصی‌اند؛ بیرون فقط خود فرمان دیده می‌شود.' },
        { file: 'ViewModels/SceneViewModel.cs', place: 'setter ویژگی CubeSpeed', src: dd(`
        set
        {
            if (SetProperty(ref _cubeSpeed, value))
            {
                OnPropertyChanged(nameof(RevolutionsPerMinute));
                ResetCommand.NotifyCanExecuteChanged(); // CanReset may have changed
            }
        }`),
          why: 'هر بار که سرعت واقعاً عوض شود، به همه‌ی دکمه‌های وصل‌شده به <code>ResetCommand</code> می‌گوییم دوباره بپرسند. اگر این خط نباشد، دکمه همان حالت قدیمی را نگه می‌دارد.' },
        { file: 'MainWindow.xaml', place: 'داخل StackPanel، زیر دکمه‌ی Pause', src: dd(`
            <Button Margin="8,0,0,0" Padding="8,0"
                    Content="Reset speed" Command="{Binding ResetCommand}" />`),
          why: 'هیچ <code>IsEnabled</code> دستی ندارد: وضعیت فعال/غیرفعال از <code>CanExecute</code> می‌آید (⚠ طبق مستندات Commanding؛ صفحه‌اش در این اجرا باز نشد).' }
      ],
      see: 'در شروع «Reset speed» خاکستری است. اسلایدر را روی ۹۰ ببر: فعال می‌شود. کلیک: سرعت ۲۰ می‌شود، اسلایدر برمی‌گردد و دکمه دوباره خاکستری می‌شود. (🧪 رفتار واقعی روی ویندوز دیده نشد؛ تست‌های ViewModel آن را تأیید می‌کنند.)',
      errors: [
        'دکمه همیشه فعال یا همیشه غیرفعال می‌ماند ← <code>NotifyCanExecuteChanged()</code> را در setter صدا نزده‌ای، یا در setter خارج از بلاک <code>if</code> گذاشته‌ای.',
        '<code>CanReset</code> با <code>!=</code> بین دو <code>double</code>: برای ۲۰ دقیقاً ۲۰ می‌شود؛ ولی اگر بعداً مقداری مثل <code>20.0000001</code> بیاید «متفاوت» حساب می‌شود (برای اسلایدر عادی مهم نیست).',
        'فراموش‌کردن اینکه <code>Reset</code> خودش <code>CubeSpeed</code> را عوض می‌کند و در نتیجه خودش <code>NotifyCanExecuteChanged</code> را صدا می‌زند ← عمداً همین‌طور است؛ لازم نیست دستی دوباره بنویسی.'
      ],
      widgets: ['order8', 'guess8a']
    },
    {
      title: 'تست فرمان‌ها، بدون دکمه', minutes: 5,
      problem: 'منطق دکمه‌ها حالا در ViewModel است؛ پس بدون دکمه تست‌پذیر است. می‌خواهیم قول‌ها را تست کنیم: «در شروع غیرفعال»، «با تغییر سرعت فعال می‌شود و رویداد می‌آید»، «Reset سرعت را برمی‌گرداند». یک تست هم برای یک رفتار کتابخانه می‌نویسیم که ممکن است جا بخورد.',
      options: [
        'فقط <code>CanExecute(null)</code> را بخوانیم ← حالت را می‌بینیم، ولی نه اینکه خبر هم آمد.',
        'به <code>CanExecuteChanged</code> هم گوش بدهیم و بشماریم ← هر دو قول (جواب و خبر) تست می‌شوند.'
      ],
      choice: 'گزینه‌ی دوم. «تست یادگیری» (learning test) هم سودمند است: به‌جای حدس‌زدن رفتار یک کتابخانه، یک تست کوچک می‌نویسیم تا واقعیت را نشان بدهد.',
      code: [
        { file: 'SceneViewModelTests.cs', place: 'بالای فایل: using جدید', src: dd(`
using CommunityToolkit.Mvvm.Input;`),
          why: 'فقط تست آخر (RelayCommand مستقیم) آن را لازم دارد.' },
        { file: 'SceneViewModelTests.cs', place: 'تست‌های جدید، همان کلاس', src: dd(`
    [Fact]
    public void ChangingSpeed_EnablesResetAndRaisesCanExecuteChanged()
    {
        var vm = new SceneViewModel();
        int raised = 0;
        vm.ResetCommand.CanExecuteChanged += (_, _) => raised++;

        vm.CubeSpeed = 50;

        Assert.True(vm.ResetCommand.CanExecute(null));
        Assert.Equal(1, raised);
    }`),
          why: 'هم «جواب» (فعال شد) و هم «خبر» (دقیقاً یک بار) را تست می‌کند. در شروع غیرفعال بودن تست جدا دارد (در فایل کامل).' },
        { file: 'SceneViewModelTests.cs', place: 'تست یادگیری', src: dd(`
    [Fact]
    public void LibraryFact_ExecuteDoesNotCheckCanExecute()
    {
        int calls = 0;
        var cmd = new RelayCommand(() => calls++, () => false);

        cmd.Execute(null); // the Button would not call this; code can

        Assert.False(cmd.CanExecute(null));
        Assert.Equal(1, calls);
    }`),
          why: 'نتیجه‌ی واقعی: <code>Execute</code> خودش <code>CanExecute</code> را چک نمی‌کند؛ دکمه است که موقع غیرفعال بودن صدایش نمی‌زند. پس <b>CanExecute امنیت نیست</b>، فقط راهنمای UI است.' }
      ],
      see: '<code>dotnet test</code> ← ۲۴ تست سبز (۱۹ قبلی + ۵ جدید). روی لینوکس با SDK 11.0.101 اجرا شد.',
      errors: [
        '<code>raised</code> برابر ۲ یا ۰ شد ← <code>NotifyCanExecuteChanged</code> را دو بار یا هیچ‌بار صدا زده‌ای؛ شمارنده همین را می‌گیرد.',
        'تست <code>Reset</code> بعد از <code>Execute</code> انتظار دارد دکمه غیرفعال شود ← فقط اگر <code>CubeSpeed</code> را عوض کند و setter خبر بدهد (که می‌دهد).'
      ],
      widgets: ['guess8b'],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: دکمه‌ی Stop که فقط وقتی سرعت صفر نیست فعال است',
    task: 'یک فرمان <code>StopCommand</code> اضافه کن که سرعت را صفر کند و فقط وقتی <code>CubeSpeed != 0</code> است فعال باشد. یک دکمه‌ی «Stop» در XAML بگذار. حواست باشد دو فرمان به یک ویژگی وابسته‌اند. یک تست هم بنویس.',
    hints: [
      'مثل <code>ResetCommand</code>: ویژگی <code>IRelayCommand</code>، ساخت در سازنده با دو مفوض.',
      'در setter <code>CubeSpeed</code> هر <b>دو</b> فرمان را <code>NotifyCanExecuteChanged</code> کن، هر دو داخل <code>if (SetProperty(...))</code>.',
      'پکیج برای همین یک ویژگی <code>[NotifyCanExecuteChangedFor]</code> دارد (درس ۱۰)؛ امروز دستی بنویس تا ببینی چه چیزی را خودکار می‌کند.'
    ],
    answerFile: 'SceneViewModel.cs',
    answer: dd(`
public IRelayCommand StopCommand { get; }

// in the constructor:
StopCommand = new RelayCommand(() => CubeSpeed = 0, () => CubeSpeed != 0);

// in the CubeSpeed setter, next to the Reset line:
StopCommand.NotifyCanExecuteChanged();

// MainWindow.xaml:
// <Button Content="Stop" Command="{Binding StopCommand}" />

// test: new SceneViewModel { CubeSpeed = 0 }
//       -> StopCommand.CanExecute(null) is false`),
    answerNote: 'تمرین است و در <code>/app</code> نیست (⚠ این پاسخ جدا کامپایل نشد؛ ساختارش عیناً <code>ResetCommand</code> است که کامپایل و تست شده).'
  },
  quiz: [
    { q: 'سه عضو <code>ICommand</code> کدام‌اند؟', o: ['<code>Execute</code>، <code>CanExecute</code>، <code>CanExecuteChanged</code>', '<code>Click</code>، <code>Enabled</code>، <code>Changed</code>', '<code>Run</code>، <code>Stop</code>، <code>Notify</code>'], a: 0, e: 'طبق مستندات <code>ICommand</code>: دو متد و یک رویداد. <code>RelayCommand</code> هر سه را برایمان پیاده کرده است.' },
    { q: 'سرعت عوض شد ولی <code>NotifyCanExecuteChanged</code> صدا زده نشد. دکمه‌ی Reset چه می‌شود؟', o: ['خودش بلافاصله دوباره می‌پرسد', 'ممکن است حالت قدیمی را نگه دارد، چون خبری از تغییر نیامده', 'برنامه خطا می‌دهد'], a: 1, e: '<code>CanExecuteChanged</code> همان «جواب ممکن است عوض شده باشد» است. بدون آن، دکمه دوباره نمی‌پرسد. (🧪 رفتار دقیق دکمه در WPF روی ویندوز دیده نشد؛ مستندات <code>ICommand</code> و <code>RelayCommand</code> همین را می‌گویند.)' },
    { q: 'اگر کدی مستقیم <code>cmd.Execute(null)</code> بزند و <code>CanExecute</code> نادرست باشد، با <code>RelayCommand</code> چه می‌شود؟', o: ['استثنا پرتاب می‌شود', 'کار اجرا می‌شود؛ <code>Execute</code> خودش چک نمی‌کند', 'چیزی اجرا نمی‌شود'], a: 1, e: 'تست یادگیری امروز همین را نشان داد (<code>calls</code> شد ۱). پس <code>CanExecute</code> فقط راهنمای UI است؛ اگر امنیت یا درستی داده مهم است، داخل خود متد هم بررسی کن.' }
  ],
  summary: [
    '<b>Command:</b> یک عمل به‌شکل شیء (<code>ICommand</code>): <code>Execute</code>، <code>CanExecute</code>، <code>CanExecuteChanged</code>.',
    '<b><code>RelayCommand(Action, Func&lt;bool&gt;)</code>:</b> پیاده‌سازی آماده. دکمه با <code>Command="{Binding ...}"</code> وصل می‌شود، بدون <code>Click</code>.',
    '<b><code>NotifyCanExecuteChanged()</code>:</b> هر جا وابستگی <code>CanExecute</code> عوض می‌شود صدایش بزن.',
    '<b><code>CanExecute</code> امنیت نیست:</b> <code>Execute</code> خودش چک نمی‌کند (تست کردیم). حالا ۲۴ تست سبز داریم.'
  ],
  next: 'درس ۹: Converter (<code>IValueConverter</code>). وقتی داده با شکلی که UI می‌خواهد نمی‌خواند (مثلاً بولی ← رنگ)، به‌جای ویژگی اضافه در ViewModel یک مبدل کوچک می‌نویسیم. بعد از آن، درس ۱۰ این همه‌ی کدهای تکراری را با <code>[ObservableProperty]</code> و <code>[RelayCommand]</code> کوتاه می‌کند.',
  commit: 'lesson-08: RelayCommand (pause, reset with CanExecute) and command tests',
  tag: 'lesson-8-done',
  verify: [['ok', '✅ API ها با مستندات رسمی و XML خود پکیج بررسی شد (جزئیات: پایان درس)'], ['ok', '✅ build (بدون خطا و هشدار، شامل کامپایل XAML) و ۲۴ تست روی لینوکس سبز شد'], ['warn', '🧪 اجرای WPF روی ویندوز انجام نشد: فعال/غیرفعال‌شدن واقعی دکمه‌ها و Pause دیده نشد']],
  sources: [
    ['RelayCommand (ICommand، NotifyCanExecuteChanged، سازنده‌ها) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/relaycommand', 'ok'],
    ['RelayCommand Class: سازنده‌ی (Action, Func&lt;bool&gt;)، CanExecute، Execute، NotifyCanExecuteChanged، CanExecuteChanged — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/communitytoolkit.mvvm.input.relaycommand?view=win-comm-toolkit-dotnet-8.4', 'ok'],
    ['ICommand (Execute، CanExecute، CanExecuteChanged) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.input.icommand?view=windowsdesktop-9.0', 'ok'],
    ['XML مستندات داخل پکیج 8.4.2: NotifyCanExecuteChangedFor و IRelayCommand.NotifyCanExecuteChanged', 'https://www.nuget.org/packages/CommunityToolkit.Mvvm/8.4.2', 'ok'],
    ['اینکه Button فعال/غیرفعال‌شدنش را از CanExecute می‌گیرد (دانش عمومی؛ صفحه‌ی WPF Commanding Overview باز نشد)', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/advanced/commanding-overview', 'warn']
  ]
}
,{
  id: 9, title: 'Converter: وقتی داده شکل دلخواه UI را ندارد', minutes: 23, safeAfter: 1,
  hook: 'امروز دو چیز به پنجره اضافه می‌کنیم: برچسب «Paused» که فقط وقتی مکعب ایستاده دیده می‌شود، و رنگ متن «rev/min» که با سرعت از سبز به نارنجی و قرمز می‌رود. هیچ‌کدام ویژگی تازه‌ای در ViewModel نمی‌گیرند. در شبیه‌ساز اسلایدر را بکش و ببین <code>Convert</code> چه برمی‌گرداند؛ بعد حالت <code>TwoWay</code> را امتحان کن.',
  hookWidget: 'convSim',
  recap: 'درس ۸ را مرور کن: ۱) Command = یک عمل به شکل شیء (<code>Execute</code>، <code>CanExecute</code>، <code>CanExecuteChanged</code>). ۲) <code>NotifyCanExecuteChanged()</code> را هر جا وابستگی عوض می‌شود صدا بزن. ۳) <code>CanExecute</code> امنیت نیست. <details><summary>یادآوری کوتاه</summary>ViewModel الان <code>IsPaused</code> (bool) و <code>CubeSpeed</code> (double) دارد. امروز فقط <b>View</b> عوض می‌شود؛ ViewModel دست نمی‌خورد.</details>',
  steps: [
    {
      title: 'مسئله: bool را نمی‌شود روی Visibility گذاشت', minutes: 6,
      problem: 'می‌خواهیم یک <code>TextBlock</code> با متن «Paused» فقط وقتی <code>IsPaused</code> درست است دیده شود. ولی <code>Visibility</code> یک enum است (<code>Visible</code>، <code>Hidden</code>، <code>Collapsed</code>) و <code>IsPaused</code> یک <code>bool</code>. دو طرف Binding هم‌نوع نیستند.',
      options: [
        '<b>ویژگی <code>PausedVisibility</code> از نوع <code>Visibility</code> در ViewModel:</b> کار می‌کند، ولی ViewModel به نوع WPF وابسته می‌شود و دیگر در پروژه‌ی تست خالص (<code>net11.0</code>) کامپایل نمی‌شود. همان چیزی که در درس ۶ می‌خواستیم از آن دور شویم.',
        '<b>Trigger در Style:</b> بدون C# هم می‌شود، ولی Style را هنوز نخوانده‌ایم (درس ۱۲).',
        '<b>Converter (<code>IValueConverter</code>):</b> یک کلاس کوچک با دو متد: <code>Convert</code> (منبع ← هدف) و <code>ConvertBack</code> (هدف ← منبع). WPF برای همین حالت یکی آماده دارد: <code>BooleanToVisibilityConverter</code>.'
      ],
      choice: 'گزینه‌ی سوم، و اول سراغ <b>آماده</b>. قاعده‌ی کوچک: قبل از نوشتن Converter ببین WPF خودش دارد یا نه. طبق مستندات، <code>true</code> را به <code>Visible</code> و <code>false</code> را به <code>Collapsed</code> تبدیل می‌کند (و <code>Collapsed</code> برخلاف <code>Hidden</code> جا هم نمی‌گیرد).',
      code: [
        { file: 'MainWindow.xaml', place: 'داخل Window، قبل از DockPanel', src: dd(`
    <Window.Resources>
        <BooleanToVisibilityConverter x:Key="BoolToVisibility" />
    </Window.Resources>`),
          why: 'مبدل یک بار به‌عنوان «منبع» (Resource) ساخته می‌شود و با <code>x:Key</code> نام می‌گیرد. هر Binding می‌تواند با همین نام از آن استفاده کند. این حالت میانی است؛ یک خط دیگر هم به آن می‌آید (قدم ۳).' },
        { file: 'MainWindow.xaml', place: 'داخل StackPanel پایین، زیر دکمه‌ی Reset', src: dd(`
            <TextBlock Margin="12,0,0,0" VerticalAlignment="Center" Text="Paused"
                       Visibility="{Binding IsPaused, Converter={StaticResource BoolToVisibility}}" />`),
          why: '<code>Converter={StaticResource ...}</code> یعنی «پیش از دادن مقدار به <code>Visibility</code>، آن را از این مبدل رد کن». ViewModel هنوز فقط یک <code>bool</code> دارد.' }
      ],
      see: 'build سبز. کادر «Paused» اول دیده نمی‌شود. دکمه‌ی «Pause cube» را بزن: «Paused» ظاهر می‌شود؛ دوباره بزن: ناپدید می‌شود. (🧪 روی ویندوز دیده نشد؛ build و کامپایل XAML روی لینوکس سبز است.)',
      errors: [
        'خطای XAML درباره‌ی پیدا نشدن منبع ← کلید در <code>StaticResource</code> با <code>x:Key</code> یکی نیست. مستندات می‌گویند <code>StaticResource</code> نباید به منبعی اشاره کند که <b>پایین‌تر</b> در همان فایل تعریف شده؛ پس <code>Window.Resources</code> را بالای <code>DockPanel</code> بگذار.',
        '«Paused» همیشه دیده می‌شود ← Binding به نام ویژگی اشتباه است (<code>IsPaused</code> دقیقاً) یا <code>DataContext</code> ست نشده (درس ۶).',
        'انتظار <code>Hidden</code> داشتی و فضای خالی نمی‌بینی ← <code>BooleanToVisibilityConverter</code> همیشه <code>Collapsed</code> می‌دهد، نه <code>Hidden</code>.'
      ],
      widgets: ['diag9'],
      safe: true
    },
    {
      title: 'Converter خودمان: سرعت ← رنگ', minutes: 7,
      problem: 'می‌خواهیم رنگ متن «rev/min» با سرعت عوض شود: زیر ۶۰ سبز، از ۶۰ تا ۱۱۹ نارنجی، ۱۲۰ به بالا قرمز. WPF مبدل آماده‌ای برای «عدد ← رنگ با قاعده‌ی ما» ندارد.',
      options: [
        '<b>ویژگی <code>SpeedBrush</code> در ViewModel:</b> رنگ یک تصمیم <b>ظاهری</b> است؛ ViewModel باید <code>System.Windows.Media</code> را بشناسد. دوباره همان مشکل قدم ۱.',
        '<b><code>StringFormat</code> (درس ۷):</b> فقط قالب متن را عوض می‌کند، نه رنگ را، و منطق ندارد.',
        '<b>Converter اختصاصی:</b> ViewModel فقط عدد را می‌دهد؛ مبدل می‌گوید این عدد چه رنگی است.'
      ],
      choice: 'گزینه‌ی سوم. قاعده‌ی طراحی: مبدل باید <b>بدون حالت</b> (stateless) و کوچک باشد: ورودی می‌گیرد، خروجی می‌دهد، چیز دیگری از برنامه نمی‌داند. سه برس را یک بار می‌سازیم و هر بار همان‌ها را برمی‌گردانیم.',
      code: [
        { file: 'Converters/SpeedToBrushConverter.cs', place: 'فایل جدید؛ داخل کلاس', src: dd(`
public sealed class SpeedToBrushConverter : IValueConverter
{
    private static readonly Brush Calm = Frozen(Colors.SeaGreen);
    private static readonly Brush Busy = Frozen(Colors.DarkOrange);
    private static readonly Brush Wild = Frozen(Colors.Crimson);`),
          why: 'کلاس <code>IValueConverter</code> را پیاده می‌کند. سه برس <code>static</code> هستند: به‌جای ساختن برس تازه در هر تغییر اسلایدر، همان‌ها دوباره استفاده می‌شوند.' },
        { file: 'Converters/SpeedToBrushConverter.cs', place: 'زیر برس‌ها', src: dd(`
    public object? Convert(object? value, Type targetType, object? parameter, CultureInfo culture)
    {
        if (value is not double speed) return DependencyProperty.UnsetValue;
        return speed >= 120 ? Wild : speed >= 60 ? Busy : Calm;
    }`),
          why: '<code>value</code> از جنس <code>object</code> می‌رسد (Binding هر نوعی را می‌تواند بدهد)، پس اول نوعش را چک می‌کنیم. <code>UnsetValue</code> یعنی «مقدار نمی‌دانم» و به‌جای <code>null</code> می‌آید چون <code>null</code> هم می‌تواند مقدار معتبر باشد (طبق مستندات). قاعده‌ی رنگ‌ها فقط همین یک خط است.' },
        { file: 'Converters/SpeedToBrushConverter.cs', place: 'پایین کلاس', src: dd(`
    public object? ConvertBack(object? value, Type targetType, object? parameter, CultureInfo culture)
        => throw new NotSupportedException("SpeedToBrushConverter is one-way.");

    private static Brush Frozen(Color color)
    {
        var brush = new SolidColorBrush(color);
        brush.Freeze(); // frozen brushes are cheaper and safe to share
        return brush;
    }`),
          why: '«رنگ ← سرعت» معنی ندارد، پس <code>ConvertBack</code> صریحاً خطا می‌دهد تا کسی اشتباهاً آن را <code>TwoWay</code> نکند. <code>Freeze()</code> برس را تغییرناپذیر می‌کند (⚠ دلیل «ارزان‌تر و امن برای اشتراک» از دانش عمومی WPF؛ صفحه‌ی Freezable باز نشد).' }
      ],
      see: 'build سبز و ۰ هشدار (امضاهای <code>object?</code> با اینترفیس .NET 11 همخوان‌اند). هنوز در XAML استفاده نشده.',
      errors: [
        'استفاده در XAML ناموفق است ← کلاس باید <code>public</code> باشد و سازنده‌ی بدون پارامتر داشته باشد، چون XAML خودش می‌سازدش (⚠ قاعده‌ی عمومی XAML).',
        'کار با <code>(double)value</code> مستقیم و بدون چک ← اگر Binding روزی <code>null</code> یا <code>int</code> بدهد، <code>InvalidCastException</code> می‌گیری. <code>is not double</code> امن‌تر است.',
        'ساختن <code>new SolidColorBrush</code> داخل <code>Convert</code> ← با هر حرکت اسلایدر یک شیء تازه می‌سازد. برس را یک بار بساز.'
      ],
      widgets: ['order9']
    },
    {
      title: 'وصل‌کردن مبدل به XAML', minutes: 5,
      problem: 'کلاس آماده است ولی XAML هنوز نمی‌داند <code>conv:</code> یعنی چه. باید (۱) فضای نام را معرفی کنیم، (۲) نمونه‌ای از مبدل را در Resources بسازیم، (۳) آن را روی <code>Foreground</code> بگذاریم.',
      options: [
        'مبدل را در <code>Window.Resources</code> بسازیم و با <code>StaticResource</code> بخوانیم ← یک نمونه، چند استفاده.',
        'مبدل را داخل خود Binding بسازیم (<code>&lt;Binding.Converter&gt;&lt;conv:.../&gt;&lt;/Binding.Converter&gt;</code>) ← طولانی‌تر و برای هر Binding یک نمونه.'
      ],
      choice: 'گزینه‌ی اول: کوتاه‌تر است و اگر بعداً چند جا رنگ سرعت لازم شد، همان یک نمونه را به کار می‌بریم. دقت کن Binding رنگ به <code>CubeSpeed</code> است، نه <code>RevolutionsPerMinute</code>: آستانه‌ها بر حسب «درجه بر ثانیه»اند و setter هر دو ویژگی را با هم اعلام می‌کند (درس ۷).',
      code: [
        { file: 'MainWindow.xaml', place: 'ریشه‌ی Window، کنار بقیه‌ی xmlns', src: dd(`
        xmlns:conv="clr-namespace:TreeMaker.Converters"`),
          why: 'پیشوند <code>conv</code> را به فضای نام C# گره می‌زند.' },
        { file: 'MainWindow.xaml', place: 'داخل Window.Resources، زیر مبدل قبلی', src: dd(`
        <conv:SpeedToBrushConverter x:Key="SpeedToBrush" />`),
          why: 'اینجا نمونه ساخته می‌شود؛ <code>x:Key</code> همان نامی است که Binding صدا می‌زند.' },
        { file: 'MainWindow.xaml', place: 'جایگزین TextBlock مربوط به rev/min', src: dd(`
            <TextBlock Margin="8,0,0,0" VerticalAlignment="Center"
                       Foreground="{Binding CubeSpeed, Converter={StaticResource SpeedToBrush}}"
                       Text="{Binding RevolutionsPerMinute, Mode=OneWay, StringFormat='{}{0:F1} rev/min'}" />`),
          why: 'دو Binding روی یک <code>TextBlock</code>: متن از <code>RevolutionsPerMinute</code> با <code>StringFormat</code>، و رنگ از <code>CubeSpeed</code> با <code>Converter</code>. (⚠ پیش‌فرض <code>Foreground</code> یک‌طرفه است؛ دانش عمومی.)' }
      ],
      see: 'اسلایدر را بین ۰ تا ۵۹ ببر: متن سبز. ۶۰ تا ۱۱۹: نارنجی. ۱۲۰ به بالا: قرمز. «Reset speed» را بزن: دوباره سبز. (🧪 رنگ واقعی روی ویندوز دیده نشد؛ قاعده‌ی سه‌بخشی را از روی کد می‌گویم.)',
      errors: [
        'رنگ همیشه پیش‌فرض (مشکی) است ← کلید <code>SpeedToBrush</code> غلط است، یا <code>Convert</code> مقدار غیر <code>double</code> گرفته و <code>UnsetValue</code> داده.',
        'خطای پیدا نشدن نوع <code>conv</code> ← <code>xmlns:conv</code> یادت رفته یا نام فضای نام (<code>TreeMaker.Converters</code>) با فایل C# یکی نیست.',
        'مبدل در <code>Window.Resources</code> است ولی بعد از استفاده نوشته شده ← مستندات: <code>StaticResource</code> به منبع پایین‌تر اشاره نکند.'
      ],
      widgets: ['guess9a'],
      safe: true
    },
    {
      title: 'چه وقت Converter؟ و چرا تستش نمی‌کنیم', minutes: 5,
      problem: 'کد جدید در دو جا نشسته: View (XAML) و کلاسی که به WPF وابسته است. سؤال طراحی: هر تصمیم «تبدیل» را کجا بگذاریم؟ و سؤال دوم: Converter را چطور تست کنیم؟',
      options: [
        '<b>قاعده‌ی سرانگشتی:</b> تبدیل <b>ظاهر</b> (رنگ، Visibility، قالب متن) ← Converter یا Style. قاعده‌ی <b>دامنه</b> («سرعت بالای ۱۸۰ مجاز نیست») ← ViewModel.',
        '<b>تست Converter:</b> فایل <code>using System.Windows.Data</code> دارد و پروژه‌ی تست ما <code>net11.0</code> (بدون WPF) است، پس مثل پنج فایل قبلی لینک نمی‌شود. یک پروژه‌ی تست ویندوزی ممکن است، ولی روی لینوکس اجرا نمی‌شود.',
        '<b>اگر منطق زیاد شد:</b> تصمیم را در یک کلاس خالص بنویس (قابل‌تست) و Converter را فقط «چسب» نازک نگه دار.'
      ],
      choice: 'امروز Converter را <b>تست نمی‌کنیم</b> و صریح می‌گوییم: قاعده‌اش یک خط است. اگر آستانه‌ها زیاد یا پیچیده شدند، راه سوم را می‌رویم. «تست نکردن» وقتی انتخاب خوبی است که علتش را بنویسی.',
      code: [
        { file: 'ترمینال', place: 'از ریشه‌ی مخزن', src: dd(`
dotnet build app/TreeMaker/TreeMaker.csproj -p:EnableWindowsTargeting=true
dotnet test --project app/TreeMaker.Tests`),
          why: 'build کل برنامه (با کامپایل XAML) و بعد تست‌های ViewModel. تعداد تست‌ها عوض نمی‌شود؛ چون ViewModel امروز تغییر نکرد.' }
      ],
      see: '<code>Build succeeded</code> با ۰ هشدار و ۰ خطا، و <code>succeeded: 24</code>. (روی لینوکس با SDK 11.0.101.) این هم <b>نقطه‌ی توقف امن</b> است.',
      errors: [
        'دنبال تست Converter می‌گردی و <code>Compile Include</code> می‌گذاری ← کامپایل نمی‌شود، چون <code>IValueConverter</code> در اسمبلی‌های WPF است (فقط برای ویندوز).',
        'منطق دامنه را در Converter می‌گذاری («اگر سرعت > ۱۸۰ مقدار ۱۸۰ را بده») ← دو جا قاعده‌ی سرعت پیدا می‌کنی. اعتبارسنجی مقدار کار ViewModel است.'
      ],
      widgets: ['guess9b'],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: اسلایدر فقط وقتی مکعب Pause نیست فعال باشد',
    task: 'یک <code>InverseBooleanConverter</code> بنویس که <code>bool</code> را وارونه کند، و <code>IsEnabled</code> اسلایدر را با آن به <code>IsPaused</code> وصل کن. بعد فکر کن: چرا یک ویژگی <code>IsRunning</code> در ViewModel هم گزینه‌ی قابل‌قبولی بود؟ تفاوتشان را در دو جمله بنویس.',
    hints: [
      'مثل <code>SpeedToBrushConverter</code>: <code>IValueConverter</code>، <code>public sealed</code>، یک نمونه در <code>Window.Resources</code>.',
      '<code>Convert</code>: اگر <code>value is bool b</code> بود <code>!b</code>، وگرنه <code>DependencyProperty.UnsetValue</code>.',
      'اگر Binding را <code>TwoWay</code> کنی <code>ConvertBack</code> هم لازم می‌شود؛ برای <code>bool</code> همان وارونه‌کردن است. برای <code>IsEnabled</code> یک‌طرفه کافی است.'
    ],
    answerFile: 'InverseBooleanConverter.cs',
    answer: dd(`
public sealed class InverseBooleanConverter : IValueConverter
{
    public object? Convert(object? value, Type targetType, object? parameter, CultureInfo culture)
        => value is bool b ? !b : DependencyProperty.UnsetValue;

    public object? ConvertBack(object? value, Type targetType, object? parameter, CultureInfo culture)
        => value is bool b ? !b : DependencyProperty.UnsetValue;
}

// MainWindow.xaml, on the speed Slider:
// IsEnabled="{Binding IsPaused, Converter={StaticResource Inverse}}"`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ کلاس موقتاً در پروژه گذاشته و build شد (🧪 اجرا روی ویندوز نه). درباره‌ی <code>IsRunning</code>: ViewModel ساده‌تر می‌شود و Converter لازم نیست، ولی یک ویژگی «وارونه» دیگر باید نگه داری و اعلام کنی. انتخاب بین «یک کلاس کوچک در View» و «یک ویژگی بیشتر در ViewModel» است.'
  },
  quiz: [
    { q: 'جهت <code>Convert</code> و <code>ConvertBack</code> چیست؟', o: ['<code>Convert</code>: منبع ← هدف؛ <code>ConvertBack</code>: هدف ← منبع', '<code>Convert</code>: هدف ← منبع؛ <code>ConvertBack</code>: منبع ← هدف', 'هر دو از منبع به هدف'], a: 0, e: 'Convert داده‌ی منبع را برای نمایش درمی‌آورد؛ ConvertBack وقتی هدف باید منبع را عوض کند (مثلاً <code>TwoWay</code>). در Binding یک‌طرفه‌ی ما ConvertBack بی‌کار است (استنتاج از تعریف <code>BindingMode</code>).' },
    { q: '<code>false</code> را به <code>BooleanToVisibilityConverter</code> می‌دهیم. چه برمی‌گردد؟', o: ['<code>Hidden</code>', '<code>Collapsed</code>', '<code>Visible</code>'], a: 1, e: 'طبق مستندات: <code>true</code> ← <code>Visible</code>، <code>false</code> ← <code>Collapsed</code>. <code>Collapsed</code> کنترل را پنهان می‌کند و جایی هم نگه نمی‌دارد.' },
    { q: 'کدام یک بهتر است در یک Converter باشد؟', o: ['تبدیل عدد سرعت به رنگ نمایش', 'تصمیم اینکه سرعت بالای ۱۸۰ مجاز نیست', 'ذخیره‌ی تنظیمات در فایل'], a: 0, e: 'رنگ «ظاهر» است. مجاز بودن سرعت قاعده‌ی «دامنه» است و جایش ViewModel (یا مدل) است؛ ذخیره‌ی فایل هم هیچ ربطی به Binding ندارد.' }
  ],
  summary: [
    '<b>Converter:</b> کلاسی با <code>IValueConverter</code> که بین شکل داده و شکل مورد نیاز UI ترجمه می‌کند: <code>Convert</code> (منبع ← هدف) و <code>ConvertBack</code> (هدف ← منبع).',
    '<b>اول آماده:</b> <code>BooleanToVisibilityConverter</code> داخل WPF هست (<code>true</code>←<code>Visible</code>، <code>false</code>←<code>Collapsed</code>).',
    '<b>مبدل خوب:</b> کوچک، بدون حالت، یک‌کاره. برس‌ها static و frozen؛ <code>ConvertBack</code> صریحاً <code>NotSupportedException</code>.',
    '<b>قاعده‌ی تقسیم:</b> ظاهر ← Converter/Style؛ قاعده‌ی دامنه ← ViewModel. Converter امروز تست واحد ندارد و دلیلش را نوشتیم.'
  ],
  next: 'درس ۱۰: <code>[ObservableProperty]</code> و <code>[RelayCommand]</code>. در درس‌های ۶ تا ۸ کلی کد تکراری نوشتیم (فیلد، setter، <code>SetProperty</code>، اعلام وابسته‌ها). پکیج همین کد را در زمان کامپایل برایمان می‌نویسد؛ ما فقط <b>همه‌ی ۲۴ تست قدیمی را بدون تغییر</b> دوباره اجرا می‌کنیم تا ثابت شود رفتار عوض نشده. در همان درس کلیدواژه‌ی <code>field</code> (جدید، C# 14) را هم می‌بینیم.',
  commit: 'lesson-09: value converters (BooleanToVisibility, SpeedToBrush)',
  tag: 'lesson-9-done',
  verify: [['ok', '✅ API ها با مستندات رسمی بررسی شد (جزئیات: پایان درس)'], ['ok', '✅ build (بدون خطا و هشدار، شامل کامپایل XAML) و ۲۴ تست روی لینوکس سبز شد'], ['warn', '🧪 اجرای WPF روی ویندوز انجام نشد: رنگ و Visibility واقعی دیده نشد. Converter تست واحد ندارد (عمداً، توضیح در قدم ۴)']],
  sources: [
    ['IValueConverter (Convert، ConvertBack، culture، parameter) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.data.ivalueconverter?view=windowsdesktop-9.0', 'ok'],
    ['BooleanToVisibilityConverter (true→Visible، false→Collapsed) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.controls.booleantovisibilityconverter?view=windowsdesktop-9.0', 'ok'],
    ['Data binding overview (بخش Data conversion: چه موقع مبدل لازم است) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/data/?view=netdesktop-9.0', 'ok'],
    ['BindingMode (OneWay، TwoWay، OneWayToSource) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.data.bindingmode?view=windowsdesktop-9.0', 'ok'],
    ['StaticResource Markup Extension (ارجاع رو به جلو پشتیبانی نمی‌شود) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/advanced/staticresource-markup-extension?view=netdesktop-9.0', 'ok'],
    ['DependencyProperty.UnsetValue (مقدار نگهبان، نه null) و Binding.DoNothing — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.dependencyproperty.unsetvalue?view=windowsdesktop-9.0', 'ok'],
    ['Freezable Objects Overview (دلیل Freeze؛ صفحه در این اجرا خوانده نشد، فقط دانش عمومی)', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/advanced/freezable-objects-overview', 'warn']
  ]
}
,{
  id: 10, title: 'کد کمتر، همان رفتار: [ObservableProperty]، [RelayCommand] و field', minutes: 24, safeAfter: 1,
  hook: 'امروز <code>SceneViewModel</code> را از حدود ۴۸ خط به حدود ۲۸ خط می‌رسانیم، و <b>هیچ تستی را تغییر نمی‌دهیم</b>: ۲۴ تست قدیمی باید همان‌طور سبز بمانند. پکیج همان فیلد، setter و <code>NotifyCanExecuteChanged</code> را در زمان کامپایل برایمان می‌نویسد. در شبیه‌ساز دو attribute را خاموش و روشن کن و ببین هرکدام چه چیزی را از دست می‌دهیم.',
  hookWidget: 'genSim',
  recap: 'درس ۹ را مرور کن: ۱) Converter = ترجمه بین شکل داده و شکل UI (<code>Convert</code>/<code>ConvertBack</code>). ۲) اول مبدل آماده (<code>BooleanToVisibilityConverter</code>). ۳) ظاهر ← Converter؛ قاعده‌ی دامنه ← ViewModel. <details><summary>یادآوری کوتاه</summary>ViewModel از درس ۶ تا ۸ کد دستی دارد: هر ویژگی یک فیلد، یک setter با <code>SetProperty</code> و چند خط «اعلام». امروز همان را کوتاه می‌کنیم. XAML و View هیچ تغییری نمی‌کنند.</details>',
  steps: [
    {
      title: 'مسئله: همان الگو، دوباره و دوباره', minutes: 6,
      problem: 'هر ویژگی قابل‌مشاهده در <code>SceneViewModel</code> همان شکل را دارد: فیلد خصوصی، getter، setter با <code>if (SetProperty(...))</code> و چند خط اعلام وابسته‌ها. این الگو مکانیکی است و جای اشتباه دارد (یک اعلام فراموش‌شده، مثل درس ۷ و ۸).',
      options: [
        '<b>ادامه با کد دستی:</b> کنترل کامل؛ ولی با هر ویژگی تازه همین ۹ تا ۱۲ خط تکرار می‌شود.',
        '<b><code>[ObservableProperty]</code> روی <i>فیلد</i>:</b> روش قدیمی‌تر پکیج؛ از فیلد <code>_isPaused</code> یک ویژگی عمومی <code>IsPaused</code> ساخته می‌شود.',
        '<b><code>[ObservableProperty]</code> روی ویژگی <code>partial</code>:</b> روش جدید (از نسخه‌ی 8.4). خود ویژگی را ما می‌نویسیم و فقط پیاده‌سازی‌اش را تولیدکننده می‌دهد.'
      ],
      choice: 'گزینه‌ی سوم. ویژگی واقعاً در کد ما دیده می‌شود (ابزارها و تولیدکننده‌های دیگر می‌بینندش)، و نوشتن <code>get; set;</code> هم عادی است. در نسخه‌ی pin‌شده‌ی ما (8.4.2) دیگر <code>LangVersion=preview</code> لازم نیست (⚠ طبق نقل یادداشت انتشار؛ شاهد خودمان: build با SDK 11 بدون هیچ تنظیم زبانی سبز شد). شرط‌ها: کلاس <code>partial</code> باشد و ویژگی نمونه‌ای (non-static) با getter و setter غیر-<code>init</code>.',
      code: [
        { file: 'ViewModels/SceneViewModel.cs', place: 'بالای کلاس: partial شد', src: dd(`
public partial class SceneViewModel : ObservableObject
{
    private const double DefaultSpeed = 20;`),
          why: 'تولیدکننده یک «نیمه‌ی دیگر» از همین کلاس می‌نویسد؛ پس باید <code>partial</code> باشد. فیلدهای <code>_cubeSpeed</code> و <code>_isPaused</code> را پاک کرده‌ایم (به‌زودی دلیلش را می‌بینی).' },
        { file: 'ViewModels/SceneViewModel.cs', place: 'جایگزین فیلد _isPaused و ویژگی ۹ خطی IsPaused', src: dd(`
    [ObservableProperty]
    [NotifyPropertyChangedFor(nameof(PauseLabel))]
    public partial bool IsPaused { get; set; }`),
          why: '«IsPaused را مشاهده‌پذیر کن، و وقتی عوض شد <code>PauseLabel</code> را هم اعلام کن». دقیقاً همان کاری که <code>if (SetProperty(...)) OnPropertyChanged(nameof(PauseLabel))</code> می‌کرد.' }
      ],
      see: 'build سبز و ۰ هشدار. ۲۴ تست هنوز سبز (امتحان کن: <code>dotnet test --project app/TreeMaker.Tests</code>). این حالت میانی است؛ <code>CubeSpeed</code> هنوز دستی است.',
      errors: [
        'خطا درباره‌ی نبودن <code>partial</code> روی کلاس یا ویژگی ← هر دو باید <code>partial</code> باشند. پیام‌های پکیج با <code>MVVMTK</code> شروع می‌شوند؛ مثلاً <code>MVVMTK0043</code>: ویژگی باید نمونه‌ای و <code>partial</code> با getter و setter (نه init) باشد.',
        '<code>MVVMTK0041</code> درباره‌ی <code>LangVersion</code> ← مال نسخه‌های قدیمی‌تر (8.4.0). با 8.4.2 و SDK 11 ما این خطا را نگرفتیم؛ اگر پکیج دیگری pin کردی، یادداشت انتشارش را بخوان.',
        'فراموش‌کردن اینکه <code>_isPaused</code> را باید پاک کنی ← دو نسخه‌ی مقدار می‌ماند و کسی از دیگری خبر ندارد.'
      ],
      widgets: ['diag10'],
      safe: true
    },
    {
      title: 'CubeSpeed و وابسته‌هایش با دو attribute', minutes: 7,
      problem: 'ویژگی <code>CubeSpeed</code> دو وابسته دارد: متن rev/min (<code>OnPropertyChanged</code>) و فرمان Reset (<code>NotifyCanExecuteChanged</code>). هر دو را هم‌اکنون دستی در setter صدا می‌زنیم.',
      options: [
        '<b>نوشتن <code>OnCubeSpeedChanged</code>:</b> تولیدکننده‌ی partial method می‌دهد که بعد از تغییر صدا زده می‌شود؛ می‌شود دو خط را آنجا گذاشت ← ولی باز هم کد دستی.',
        '<b><code>[NotifyPropertyChangedFor]</code> و <code>[NotifyCanExecuteChangedFor]</code>:</b> وابستگی را <i>اعلام</i> می‌کنیم، نه اینکه صدا بزنیم. خوانا و کم‌اشتباه.'
      ],
      choice: 'گزینه‌ی دوم. وابستگی‌ها کنار تعریف ویژگی دیده می‌شوند، نه پنهان در بدنه‌ی setter. <b>نکته:</b> <code>RevolutionsPerMinute</code> هنوز ویژگی دستی و محاسبه‌شده است؛ فقط به‌جای فیلد از <code>CubeSpeed</code> می‌خواند.',
      code: [
        { file: 'ViewModels/SceneViewModel.cs', place: 'جایگزین فیلد _cubeSpeed و setter ۱۰ خطی', src: dd(`
    [ObservableProperty]
    [NotifyPropertyChangedFor(nameof(RevolutionsPerMinute))]
    [NotifyCanExecuteChangedFor(nameof(ResetCommand))]
    public partial double CubeSpeed { get; set; } = DefaultSpeed; // degrees per second`),
          why: 'سه تصمیم در چهار خط: مشاهده‌پذیر، «rev/min هم عوض می‌شود»، «وضعیت Reset هم». مقدار اولیه (<code>= DefaultSpeed</code>) مثل هر ویژگی معمولی نوشته شده.' },
        { file: 'ViewModels/SceneViewModel.cs', place: 'ویژگی محاسبه‌شده', src: dd(`
    // Read-only and computed: no field, no setter, so [NotifyPropertyChangedFor] announces it.
    public double RevolutionsPerMinute => CubeSpeed / 6; // deg/s * 60 / 360`),
          why: 'تنها تغییر: <code>_cubeSpeed</code> دیگر وجود ندارد، پس از خود ویژگی می‌خوانیم.' },
        { file: 'ترمینال', place: 'ببین تولیدکننده چه نوشت (از ریشه‌ی مخزن)', src: dd(`
dotnet build app/TreeMaker.Tests/TreeMaker.Tests.csproj --no-incremental \\
  -p:EmitCompilerGeneratedFiles=true \\
  -p:CompilerGeneratedFilesOutputPath=/tmp/gen
# open /tmp/gen/CommunityToolkit.Mvvm.SourceGenerators/**/SceneViewModel.g.cs`),
          why: 'کد تولیدشده جادو نیست؛ فایل معمولی است و می‌شود خواند. (روی ویندوز یک مسیر دلخواه بگذار. دو پرچم <code>EmitCompilerGeneratedFiles</code> و <code>CompilerGeneratedFilesOutputPath</code> را همین‌جا آزمودم.)' },
        { file: 'SceneViewModel.g.cs', place: 'کد تولیدشده (فقط ببین): سر ویژگی', src: dd(`
        public partial double CubeSpeed
        {
            get => field;
            set
            {
                if (!global::System.Collections.Generic.EqualityComparer<double>.Default.Equals(field, value))
                {
                    OnCubeSpeedChanging(value);`),
          why: 'اینجا <b>کلیدواژه‌ی <code>field</code></b> (جدید در C# 14) را می‌بینی: خود کامپایلر یک فیلد پشتیبان می‌سازد و فقط داخل accessorهای همین ویژگی به آن دسترسی می‌دهد؛ برای همین دیگر <code>_cubeSpeed</code> لازم نیست. مقایسه قبل از هر کاری است، پس مقدار برابر هیچ اعلامی ندارد (تست درس ۶ هم همین را می‌گفت).' },
        { file: 'SceneViewModel.g.cs', place: 'کد تولیدشده: ته setter', src: dd(`
                    field = value;
                    OnCubeSpeedChanged(value);
                    OnCubeSpeedChanged(default, value);
                    OnPropertyChanged(global::CommunityToolkit.Mvvm.ComponentModel.__Internals.__KnownINotifyPropertyChangedArgs.CubeSpeed);
                    OnPropertyChanged(global::CommunityToolkit.Mvvm.ComponentModel.__Internals.__KnownINotifyPropertyChangedArgs.RevolutionsPerMinute);
                    ResetCommand.NotifyCanExecuteChanged();`),
          why: 'همان سه کاری که دستی می‌کردیم: فیلد، اعلام ویژگی، اعلام وابسته (rev/min) و فرمان. (این برش از فایل تولیدشده‌ی همین ویژگی است؛ در <code>app/snapshots/lesson-10/</code> نگه‌داشته شده.)' }
      ],
      see: 'build سبز و ۰ هشدار. <code>dotnet test</code> ← <code>succeeded: 24</code>، یعنی <b>هیچ تست قدیمی عوض نشد و سبز ماند</b>. فایل‌های تولیدشده زیر <code>/tmp/gen</code> هستند. (فایل تولیدشده در سرتیتر «8.4.0.0» می‌نویسد؛ ⚠ دلیل این عدد را بررسی نکردم، پکیج pin‌شده 8.4.2 است.)',
      errors: [
        '<code>[NotifyCanExecuteChangedFor(nameof(ResetCommand))]</code> خطا می‌دهد ← <code>ResetCommand</code> باید یک ویژگی از نوع <code>IRelayCommand</code> باشد (چه دستی، چه تولیدشده؛ قدم بعد).',
        'متوجه نمی‌شوی تغییر کجا رخ داد ← فایل تولیدشده را باز کن؛ ترتیب دقیق اجرا همان‌جاست.',
        'از <code>_cubeSpeed</code> در جایی هنوز استفاده می‌کنی ← خطای «نام وجود ندارد». به‌جایش <code>CubeSpeed</code> بنویس.'
      ],
      widgets: ['order10', 'guess10a']
    },
    {
      title: '[RelayCommand]: متد را به فرمان تبدیل کن', minutes: 6,
      problem: 'سازنده، دو ویژگی فرمان و دو متد خصوصی داریم؛ فقط برای اینکه <code>Reset</code> و <code>TogglePause</code> به دکمه برسند. همه‌ی اطلاعات در خود متدها هست: نامشان، اینکه <code>CanReset</code> شرط آن است.',
      options: [
        'نگه‌داشتن سازنده و <code>new RelayCommand(...)</code> ← صریح، ولی نام‌ها و ویژگی‌ها را دستی هماهنگ می‌کنیم.',
        '<code>[RelayCommand]</code> روی خود متد: تولیدکننده ویژگی <code>XxxCommand</code> را می‌سازد؛ شرط را با <code>CanExecute = nameof(...)</code> می‌دهیم.'
      ],
      choice: 'گزینه‌ی دوم. نام ویژگی از نام متد + <code>Command</code> ساخته می‌شود، پس XAML بدون تغییر همان <code>TogglePauseCommand</code> و <code>ResetCommand</code> را پیدا می‌کند. از فایل تولیدشده هم دیدیم که فرمان تنبل (lazy) و فقط یک بار ساخته می‌شود (<code>??=</code>).',
      code: [
        { file: 'ViewModels/SceneViewModel.cs', place: 'جایگزین سازنده و دو ویژگی فرمان و دو متد قدیمی', src: dd(`
    [RelayCommand]
    private void TogglePause() => IsPaused = !IsPaused;

    [RelayCommand(CanExecute = nameof(CanReset))]
    private void Reset() => CubeSpeed = DefaultSpeed;

    private bool CanReset() => CubeSpeed != DefaultSpeed;`),
          why: 'سازنده پاک شد. دو متد خصوصی می‌مانند و بیرون فقط فرمان‌های تولیدشده دیده می‌شوند. <code>CanReset</code> دقیقاً همان شرط درس ۸ است؛ و خبر تغییرش را <code>[NotifyCanExecuteChangedFor]</code> قدم قبل می‌دهد.' }
      ],
      see: 'XAML دست نخورد، ولی دکمه‌ها مثل قبل کار می‌کنند: Pause/Resume، و Reset که در سرعت ۲۰ خاکستری است. build سبز و ۲۴ تست سبز. (🧪 رفتار دکمه‌ها روی ویندوز دیده نشد؛ تست‌ها همان قول‌ها را روی ViewModel می‌سنجند.)',
      errors: [
        'خطای «<code>TogglePauseCommand</code> پیدا نشد» در XAML ← فراموش کرده‌ای کلاس <code>partial</code> باشد یا <code>using CommunityToolkit.Mvvm.Input;</code> را نداری.',
        '<code>CanExecute = nameof(CanReset)</code> را با پرانتز نوشته‌ای (<code>CanReset()</code>) ← باید فقط نام متد باشد.',
        'متد را <code>public</code> کرده‌ای و فکر می‌کنی دکمه مستقیم به آن می‌خورد ← دکمه به <code>ICommand</code> وصل می‌شود، نه به متد.'
      ],
      widgets: ['guess10b'],
      safe: true
    },
    {
      title: 'تست: رفتار همان است', minutes: 5,
      problem: 'قول ما این بود که رفتار تغییر نکند. دلیلش تست‌های درس ۶ تا ۸ است که اصلاً نمی‌دانند ViewModel دستی است یا تولیدشده. دو چیز تازه را هم می‌خواهیم بسنجیم: فرمان تولیدشده هر بار همان شیء است، و <code>PauseLabel</code> با <code>Toggle</code> اعلام می‌شود.',
      options: [
        'فقط تست‌های قدیمی را اجرا کنیم ← رفتار قدیمی را نگه می‌دارد.',
        'دو تست کوچک اضافه کنیم برای چیزی که تولیدکننده <i>تازه</i> به ما داده (فرمان lazy و اعلام <code>PauseLabel</code>).'
      ],
      choice: 'هر دو. تست‌های قدیمی ثابت می‌کنند «چیزی نشکسته»، دو تست تازه هم دو قراردادی را قفل می‌کنند که دیگر خودمان ننوشته‌ایم و ممکن است با ارتقای پکیج عوض شوند.',
      code: [
        { file: 'SceneViewModelTests.cs', place: 'تست‌های جدید، همان کلاس', src: dd(`
    [Fact]
    public void GeneratedCommand_IsTheSameInstanceEveryTime()
    {
        var vm = new SceneViewModel();

        Assert.Same(vm.TogglePauseCommand, vm.TogglePauseCommand);
    }`),
          why: 'اگر فرمان هر بار ساخته می‌شد، <code>CanExecuteChanged</code> به شیء دیگری وصل می‌شد و دکمه خبر نمی‌گرفت.' },
        { file: 'SceneViewModelTests.cs', place: 'تست دوم', src: dd(`
    [Fact]
    public void TogglePause_AnnouncesThePauseLabel()
    {
        var vm = new SceneViewModel();
        var names = new List<string?>();
        vm.PropertyChanged += (_, e) => names.Add(e.PropertyName);

        vm.TogglePauseCommand.Execute(null);

        Assert.Contains("PauseLabel", names);
    }`),
          why: 'قفل می‌کند که <code>[NotifyPropertyChangedFor(nameof(PauseLabel))]</code> کار می‌کند؛ اگر کسی آن attribute را حذف کند، این تست می‌افتد.' }
      ],
      see: '<code>dotnet test --project app/TreeMaker.Tests</code> ← <code>succeeded: 26</code> (۲۴ قبلی + ۲ جدید). روی لینوکس با SDK 11.0.101 اجرا شد. این <b>نقطه‌ی توقف امن</b> است.',
      errors: [
        'تست <code>Assert.Same</code> می‌افتد ← احتمالاً فرمان را دستی با <code>=&gt; new RelayCommand(...)</code> ساخته‌ای (درس ۸).',
        'تست‌های قدیمی از <code>_cubeSpeed</code> یا فیلدها استفاده می‌کردند؟ نه؛ فقط API عمومی را می‌دیدند. اگر تستی به جزئیات خصوصی وابسته بود، همین‌جا معلوم می‌شد.'
      ],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: سرعت را با field به ۰ تا ۱۸۰ محدود کن',
    task: 'اسلایدر ۰ تا ۱۸۰ است، ولی در <code>TextBox</code> می‌شود ۹۹۹ تایپ کرد. بخواه <code>CubeSpeed</code> همیشه در ۰ تا ۱۸۰ بماند. تولیدکننده نمی‌تواند مقدار را «گیر» کند، پس این بار <code>CubeSpeed</code> را <b>دستی</b> و با کلیدواژه‌ی <code>field</code> بنویس (بدون <code>[ObservableProperty]</code>).',
    hints: [
      '<code>[ObservableProperty]</code> و دو attribute دیگر را از <code>CubeSpeed</code> بردار؛ ویژگی دیگر <code>partial</code> نیست.',
      'getter را بدون بدنه (<code>get;</code>) بگذار و setter را با بدنه بنویس. <code>field</code> همان فیلد پشتیبان است.',
      'در setter: <code>if (SetProperty(ref field, Math.Clamp(value, 0, 180)))</code> و داخلش دو اعلامی که قبلاً attribute می‌داد.'
    ],
    answerFile: 'SceneViewModel.cs',
    answer: dd(`
public double CubeSpeed
{
    get;
    set
    {
        if (SetProperty(ref field, Math.Clamp(value, 0, 180)))
        {
            OnPropertyChanged(nameof(RevolutionsPerMinute));
            ResetCommand.NotifyCanExecuteChanged();
        }
    }
} = DefaultSpeed;`),
    answerNote: 'تمرین است و در <code>/app</code> نیست. نسخه‌ی کوچک‌تر (بدون خط Reset) در یک پروژه‌ی آزمایشی اجرا شد: ۹۹۹ ← ۱۸۰ با ۲ اعلام، دوباره ۱۸۰ بی‌اعلام، ۵- ← ۰. نسخه‌ی کامل با <code>ResetCommand</code> هم در همین پروژه build شد. نکته: مقدار گیرکردن در setter یعنی TextBox ممکن است «۹۹۹» نشان بدهد ولی مقدار واقعی ۱۸۰ است (⚠ رفتار نمایش TextBox در WPF دیده نشد).'
  },
  quiz: [
    { q: 'برای <code>[ObservableProperty]</code> روی ویژگی <code>partial</code> چه چیزی لازم است؟', o: ['کلاس <code>partial</code> و ویژگی نمونه‌ای <code>partial</code> با getter و setter', 'فقط یک فیلد خصوصی با پیشوند <code>_</code>', 'حتماً <code>LangVersion=preview</code> در هر نسخه‌ی پکیج'], a: 0, e: 'شرط‌ها همان‌هایی است که پیام‌های <code>MVVMTK</code> می‌گویند. <code>preview</code> فقط برای نسخه‌های 8.4.0 لازم بود؛ 8.4.2 (نسخه‌ی ما) دیگر نمی‌خواهد.' },
    { q: 'چرا <code>ResetCommand</code> در XAML کار می‌کند، با اینکه آن را در هیچ فایل ما نمی‌بینیم؟', o: ['چون تولیدکننده هنگام کامپایل آن را از روی متد <code>Reset</code> ساخته', 'چون WPF خودش فرمان می‌سازد', 'چون در پوشه‌ی <code>obj</code> دستی نوشته شده'], a: 0, e: 'از نام متد + <code>Command</code>. فایل تولیدشده را با پرچم‌های <code>EmitCompilerGeneratedFiles</code> می‌توان دید؛ فایل معمولی C# است.' },
    { q: 'کلیدواژه‌ی <code>field</code> (C# 14) چیست؟', o: ['اشاره به فیلد پشتیبانِ ساخته‌ی کامپایلر، فقط داخل accessorهای همان ویژگی', 'یک نوع داده‌ی جدید برای ستون‌های پایگاه داده', 'نام دیگر <code>this</code>'], a: 0, e: 'طبق مستندات C#: با آن می‌شود بدنه‌ی یک accessor را نوشت و دیگری را به کامپایلر سپرد. تولیدکننده‌ی پکیج هم همین را در کد تولیدشده به کار برده (<code>get => field;</code>).' }
  ],
  summary: [
    '<b><code>[ObservableProperty]</code> روی ویژگی <code>partial</code>:</b> ما <code>get; set;</code> را می‌نویسیم، تولیدکننده پیاده‌سازی را. در 8.4.2 بدون <code>LangVersion=preview</code>.',
    '<b>وابسته‌ها را اعلام کن:</b> <code>[NotifyPropertyChangedFor]</code> و <code>[NotifyCanExecuteChangedFor]</code> به‌جای صدا زدن دستی.',
    '<b><code>[RelayCommand]</code>:</b> متد ← ویژگی <code>XxxCommand</code>؛ شرط با <code>CanExecute = nameof(...)</code>. تنبل و تک‌نمونه.',
    '<b>اثبات رفتار یکسان:</b> ۲۴ تست قدیمی بدون تغییر + ۲ تست تازه = ۲۶ سبز. <b><code>field</code> (جدید C# 14):</b> فیلد پشتیبان بی‌نام، جایی که باز هم ویژگی دستی لازم است.'
  ],
  next: 'درس ۱۱: اتصال ViewModel به صحنه‌ی OpenGL. پارامترهای صحنه (ارتفاع مکعب، نمایش گرید) از ViewModel به رندر می‌رسند؛ الگوی <b>Observer</b> را با <code>PropertyChanged</code> می‌بینیم. چون فایل‌های «خالص» به ۵ رسیده‌اند، همان‌جا کتابخانه‌ی <code>TreeMaker.Core</code> را می‌سازیم (قاعده‌ی ROADMAP).',
  commit: 'lesson-10: ObservableProperty (partial), RelayCommand attributes, field keyword',
  tag: 'lesson-10-done',
  verify: [['ok', '✅ API ها با مستندات رسمی و یادداشت انتشار 8.4 بررسی شد؛ کد تولیدشده واقعاً خوانده شد'], ['ok', '✅ build (بدون خطا و هشدار) و ۲۶ تست روی لینوکس سبز شد؛ ۲۴ تست قدیمی بدون تغییر'], ['warn', '🧪 اجرای WPF روی ویندوز انجام نشد: Binding به فرمان‌های تولیدشده در XAML دیده نشد (نام‌ها ثابت‌اند)']],
  sources: [
    ['ObservableProperty attribute (فیلد، NotifyPropertyChangedFor، NotifyCanExecuteChangedFor، partial methods) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/generators/observableproperty', 'ok'],
    ['Announcing .NET Community Toolkit 8.4 (ویژگی partial، استفاده‌ی تولیدکننده از field، MVVMTK0041–0052) — .NET Blog', 'https://devblogs.microsoft.com/dotnet/announcing-the-dotnet-community-toolkit-840/', 'ok'],
    ['MVVM Toolkit error MVVMTK0041 (LangVersion) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/generators/errors/mvvmtk0041', 'ok'],
    ['یادداشت انتشار 8.4.2 («ObservableProperty روی partial property دیگر preview نمی‌خواهد») — فقط از نقل‌قول در توضیح یک PR دیدم؛ صفحه‌ی Release مستقیم خوانده نشد. شاهد عملی: build ما با SDK 11 بدون LangVersion سبز است', 'https://github.com/CommunityToolkit/dotnet/releases/tag/v8.4.2', 'warn'],
    ['The field contextual keyword (C# 14) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/field', 'ok'],
    ['RelayCommand attribute (نام فرمان = نام متد + Command، CanExecute = nameof، NotifyCanExecuteChangedFor) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/generators/relaycommand', 'ok'],
    ['اینکه مقداردهی اولیه‌ی ویژگی از setter نمی‌گذرد (در پروژه‌ی آزمایشی دیدم: بعد از ساخت ۰ بار OnCubeSpeedChanged)؛ صفحه‌ی مرجع زبان باز نشد', 'https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/properties', 'warn']
  ]
}
,{
  id: 11, title: 'ViewModel به صحنه می‌رسد: TreeMaker.Core و الگوی Observer', minutes: 24, safeAfter: 1,
  hook: 'امروز اولین بار چیزی که کاربر در پنل می‌کشد، صحنه‌ی OpenGL را عوض می‌کند: یک اسلایدر ارتفاع مکعب و یک چک‌باکس «Show grid». قبلش یک کار نظافت لازم است: فایل‌های «خالص» به پنج تا رسیده‌اند، پس کتابخانه‌ی <code>TreeMaker.Core</code> را می‌سازیم. در شبیه‌ساز ببین دو راه رساندن تغییر به رندر (کشیدن در هر فریم، یا خبر گرفتن فقط هنگام تغییر) چقدر کار می‌کنند، و یک اشتباه رایج را عمداً بساز.',
  hookWidget: 'obsSim',
  recap: 'درس ۱۰ را مرور کن: ۱) <code>[ObservableProperty]</code> روی ویژگی <code>partial</code> و دو attribute اعلام وابسته. ۲) <code>[RelayCommand]</code> متد را به <code>XxxCommand</code> تبدیل می‌کند. ۳) ۲۴ تست قدیمی بدون تغییر ماندند. <details><summary>یادآوری کوتاه</summary><code>SceneViewModel</code> الان <code>CubeSpeed</code>، <code>IsPaused</code> و دو فرمان دارد، و <code>MainWindow</code> فقط <code>_vm.CubeSpeed</code> و <code>_vm.IsPaused</code> را می‌خواند.</details>',
  steps: [
    {
      title: 'TreeMaker.Core: مرزی که تست را ساده می‌کند', minutes: 6,
      problem: 'پروژه‌ی تست پنج فایل را با <code>&lt;Compile Include ... Link&gt;</code> از پروژه‌ی WPF می‌کشد (درس‌های ۳، ۴، ۶). هر فایل خالص تازه یعنی یک خط دیگر در <code>.csproj</code> تست، و اگر فراموش شود، تست آن فایل را نمی‌بیند. قاعده‌ی نقشه‌ی راه از اول این بود: در ۵ فایل، کتابخانه.',
      options: [
        '<b>ادامه‌ی لینک‌کردن:</b> بدون جابه‌جایی؛ ولی فهرست دستی بلند می‌شود.',
        '<b>کتابخانه‌ی <code>TreeMaker.Core</code> (<code>net11.0</code>):</b> فایل‌های بدون WPF و بدون فراخوانی GL آنجا می‌روند؛ برنامه و تست هر دو <code>ProjectReference</code> می‌دهند.',
        '<b>تست‌ها داخل پروژه‌ی WPF:</b> هدف <code>net11.0-windows</code> است و روی لینوکس تست اجرا نمی‌شود.'
      ],
      choice: 'گزینه‌ی دوم. <b>فضای نام با اسمبلی فرق دارد</b>: فایل‌ها هنوز در <code>TreeMaker.Rendering</code> و <code>TreeMaker.ViewModels</code> هستند، پس هیچ <code>using</code> و XAML عوض نمی‌شود. به Core می‌رود: <code>OrbitCamera</code>، <code>Transform</code>، <code>MeshData</code>، <code>Primitives</code>، <code>SceneViewModel</code>. در برنامه می‌ماند هر چیزی که GL یا WPF صدا می‌زند: <code>ShaderProgram</code>، مش‌ها، <code>Converters</code>، <code>MainWindow</code>. درس‌های قبلی مسیر قدیم (<code>app/TreeMaker/Rendering/…</code>) را نشان می‌دهند؛ فقط محل فایل عوض شده، نه محتوا.',
      code: [
        { file: 'ترمینال', place: 'از ریشه‌ی مخزن؛ git تاریخچه را نگه می‌دارد', src: dd(`
mkdir -p app/TreeMaker.Core/Rendering app/TreeMaker.Core/ViewModels
git mv app/TreeMaker/Rendering/OrbitCamera.cs app/TreeMaker.Core/Rendering/
git mv app/TreeMaker/Rendering/Transform.cs app/TreeMaker.Core/Rendering/
git mv app/TreeMaker/Rendering/MeshData.cs app/TreeMaker.Core/Rendering/
git mv app/TreeMaker/Rendering/Primitives.cs app/TreeMaker.Core/Rendering/
git mv app/TreeMaker/ViewModels/SceneViewModel.cs app/TreeMaker.Core/ViewModels/`),
          why: '<code>git mv</code> به‌جای کپی و حذف: تاریخچه‌ی هر فایل (درس ۵) سالم می‌ماند.' },
        { file: 'TreeMaker.Core.csproj', place: 'فایل جدید app/TreeMaker.Core/ (داخل &lt;Project&gt;)', src: dd(`
  <PropertyGroup>
    <TargetFramework>net11.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <RootNamespace>TreeMaker</RootNamespace>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="CommunityToolkit.Mvvm" Version="8.4.2" />
    <PackageReference Include="OpenTK.Mathematics" Version="4.9.4" />
  </ItemGroup>`),
          why: 'بدون <code>UseWPF</code> و بدون <code>-windows</code>: روی هر سیستمی build می‌شود. فقط دو پکیج لازم دارد: ریاضی (<code>OpenTK.Mathematics</code>) و MVVM (<code>CommunityToolkit.Mvvm</code>)؛ هر دو با همان نسخه‌های pin‌شده.' },
        { file: 'TreeMaker.csproj', place: 'برنامه‌ی WPF: ItemGroup جدید، ته فایل', src: dd(`
  <ItemGroup>
    <ProjectReference Include="..\\TreeMaker.Core\\TreeMaker.Core.csproj" />
  </ItemGroup>`),
          why: 'برنامه به Core وابسته می‌شود؛ جهت فلش مهم است: Core هرگز برنامه را نمی‌شناسد. (فهرست پکیج‌های برنامه همان قبلی ماند؛ <code>CommunityToolkit.Mvvm</code> الان مستقیم استفاده نمی‌شود ولی برای کم‌کردن تغییرات حذفش نکردیم.)' },
        { file: 'TreeMaker.Tests.csproj', place: 'تست: جایگزین پنج Compile و دو پکیج', src: dd(`
  <ItemGroup>
    <ProjectReference Include="..\\TreeMaker.Core\\TreeMaker.Core.csproj" />
  </ItemGroup>

  <ItemGroup>
    <Using Include="Xunit" />
    <PackageReference Include="xunit.v3.mtp-v2" Version="4.0.4" />
  </ItemGroup>`),
          why: 'پنج خط لینک رفتند. دو پکیجی که فایل‌ها لازم داشتند از طریق <code>ProjectReference</code> به تست می‌رسند (وابستگی گذرا).' }
      ],
      see: '<code>dotnet build app/TreeMaker/TreeMaker.csproj -p:EnableWindowsTargeting=true</code> ← سبز با ۰ هشدار. <code>dotnet test --project app/TreeMaker.Tests</code> ← <code>succeeded: 26</code>. <code>git status</code> فایل‌ها را «renamed» نشان می‌دهد. این <b>نقطه‌ی توقف امن</b> است.',
      errors: [
        '<code>CS2001: Source file ... could not be found</code> ← بعد از <code>git mv</code>، خط‌های <code>Compile Include</code> قدیمی هنوز در <code>.csproj</code> تست مانده‌اند. (همین خطا را موقع نوشتن این درس واقعاً گرفتم.)',
        'خطای نبودن <code>System.Windows</code> در Core ← یک فایل وابسته به WPF را اشتباهاً به Core برده‌ای. برش گردان؛ Core باید بدون WPF و بدون <code>GL.</code> کامپایل شود.',
        'تست‌ها <code>OrbitCamera</code> را پیدا نمی‌کنند ← <code>ProjectReference</code> در پروژه‌ی تست نیست، یا مسیر نسبی <code>..\\TreeMaker.Core</code> اشتباه است.'
      ],
      widgets: ['diag11'],
      safe: true
    },
    {
      title: 'پارامترهای صحنه: دو ویژگی و دو کنترل', minutes: 4,
      problem: 'می‌خواهیم کاربر دو چیز را کنترل کند: ارتفاع مکعب (مقیاس روی محور Y) و دیدن یا ندیدن گرید. این‌ها «وضعیت» برنامه‌اند و باید جایی بنشینند که هم UI و هم رندر بخوانندشان.',
      options: [
        '<b>ویژگی در <code>SceneViewModel</code>:</b> همان‌جایی که سرعت هست؛ UI با Binding و رندر با خواندن از آن.',
        '<b>رندر مستقیم از کنترل بخواند</b> (<code>HeightSlider.Value</code>): View به View وابسته می‌شود و تست‌پذیری از بین می‌رود.',
        '<b>کلاس جدا <code>SceneSettings</code>:</b> برای وقتی که ده‌ها پارامتر درخت داریم؛ برای دو پارامتر زیادی است.'
      ],
      choice: 'گزینه‌ی اول. وقتی پارامترهای درخت زیاد شدند (فاز D و E)، به کلاس جدا می‌رویم؛ امروز «ساده‌ترین چیزی که کار می‌کند» کافی است.',
      code: [
        { file: 'ViewModels/SceneViewModel.cs', place: 'زیر IsPaused', src: dd(`
    [ObservableProperty]
    public partial double CubeHeight { get; set; } = 1; // scale on Y; the View reacts when it changes

    [ObservableProperty]
    public partial bool ShowGrid { get; set; } = true; // the View reads it every frame`),
          why: 'همان الگوی درس ۱۰. مقدار اولیه‌ها همان چیزی است که صحنه الان نشان می‌دهد (مکعب با ارتفاع ۱، گرید روشن).' },
        { file: 'MainWindow.xaml', place: 'داخل DockPanel، قبل از پنل سرعت', src: dd(`
        <StackPanel DockPanel.Dock="Bottom" Orientation="Horizontal" Margin="8,0,8,0">
            <TextBlock Text="Cube height" VerticalAlignment="Center" Margin="0,0,8,0" />
            <Slider Width="200" Minimum="0.5" Maximum="3" Value="{Binding CubeHeight}" />
            <CheckBox Content="Show grid" Margin="16,0,0,0" VerticalAlignment="Center"
                      IsChecked="{Binding ShowGrid}" />
        </StackPanel>`),
          why: 'یک ردیف دوم پایین پنجره. <code>DockPanel</code> به ترتیب تعریف می‌چیند: این اولی است، پس پایین‌ترین ردیف می‌شود. (⚠ پیش‌فرض Binding برای <code>Slider.Value</code> و <code>CheckBox.IsChecked</code> دوطرفه است؛ دانش عمومی، صریح ننوشتیم.)' }
      ],
      see: 'build سبز. اسلایدر «Cube height» و چک‌باکس «Show grid» پایین پنجره دیده می‌شوند. هنوز هیچ‌کدام صحنه را عوض نمی‌کنند: رندر آن‌ها را نمی‌خواند (قدم بعد). (🧪 روی ویندوز دیده نشد.)',
      errors: [
        'اسلایدر یک‌باره بین ۰.۵ و ۳ نمی‌رود ← <code>Minimum</code> و <code>Maximum</code> را بررسی کن؛ <code>Value</code> مقدار اولیه‌ی ۱ را از Binding می‌گیرد.',
        'ردیف‌ها جابه‌جا شده‌اند ← ترتیب تعریف در <code>DockPanel</code> مهم است. اگر اسلایدر ارتفاع را بعد از پنل سرعت بنویسی، بالای آن می‌نشیند.'
      ],
      safe: false
    },
    {
      title: 'کشیدن یا فرستادن؟ دو راه رساندن تغییر به رندر', minutes: 8,
      problem: 'رندر هر فریم اجرا می‌شود. باید از پارامتر جدید خبر بگیرد. دو راه هست و هر کدام جای خودش را دارد.',
      options: [
        '<b>Pull (کشیدن):</b> هر فریم از ViewModel می‌خوانیم (<code>if (_vm.ShowGrid)</code>). ساده؛ مقدار همیشه تازه؛ هزینه: هر فریم یک خواندن.',
        '<b>Push / Observer (فرستادن):</b> به <code>PropertyChanged</code> گوش می‌دهیم و فقط وقتی چیزی عوض شد کار می‌کنیم. بیشتر کد دارد (اشتراک، لغو اشتراک، مقدار اولیه)؛ ولی کار گران را فقط یک‌بار می‌کند.',
        '<b>هر پارامتر راه خودش:</b> ارزان ← Pull، گران ← Push.'
      ],
      choice: 'گزینه‌ی سوم. <code>ShowGrid</code> یک <code>bool</code> است، پس Pull. <code>CubeHeight</code> را به <b>Push</b> می‌دهیم. صادقانه: برای دو مقدار <code>Transform</code> هر دو راه ارزان است؛ Push را اینجا برای تمرین الگو می‌گذاریم، چون از درس ۱۵ به بعد تغییر پارامتر یعنی ساختن دوباره‌ی مش درخت، و آن را نباید ۶۰ بار در ثانیه انجام داد. طبق مستندات Microsoft، الگوی Observer برای «اعلان مبتنی بر push» است؛ و <code>INotifyPropertyChanged</code> همان‌طور که در درس ۶ دیدیم نقش «provider» را دارد.',
      code: [
        { file: 'MainWindow.xaml.cs', place: 'بالای فایل', src: dd(`
using System.ComponentModel;`),
          why: 'برای <code>PropertyChangedEventArgs</code>.' },
        { file: 'MainWindow.xaml.cs', place: 'داخل سازنده، زیر DataContext', src: dd(`
        DataContext = _vm; // XAML bindings look here
        _vm.PropertyChanged += OnViewModelChanged; // Observer: we get told when a parameter changes
        Closed += (_, _) => _vm.PropertyChanged -= OnViewModelChanged;
        ApplyCubeHeight(); // the first value never "changes", so apply it once by hand`),
          why: 'سه کار: اشتراک، لغو اشتراک هنگام بستن پنجره، و یک بار اعمال مقدار اولیه. Observer فقط «تغییر» را خبر می‌دهد؛ مقدار اولیه هرگز نمی‌آید.' },
        { file: 'MainWindow.xaml.cs', place: 'متدهای جدید پنجره', src: dd(`
    private void OnViewModelChanged(object? sender, PropertyChangedEventArgs e)
    {
        if (e.PropertyName == nameof(SceneViewModel.CubeHeight)) ApplyCubeHeight();
    }

    private void ApplyCubeHeight()
    {
        float h = (float)_vm.CubeHeight;
        _cube.Scale = new(1f, h, 1f);
        _cube.Position = new(0f, 0.5f * h, 0f); // keep the bottom face on the grid
    }`),
          why: 'رویداد برای <i>هر</i> ویژگی می‌آید، پس با <code>nameof</code> فیلتر می‌کنیم. مکعب به اندازه‌ی ۱ حول مرکزش مقیاس می‌شود؛ برای اینکه کف آن روی گرید بماند، مرکز را به <code>0.5 × h</code> می‌بریم.' },
        { file: 'MainWindow.xaml.cs', place: 'داخل OnRender، جایگزین _grid.Draw();', src: dd(`
        if (_vm.ShowGrid) _grid.Draw(); // pulled every frame: cheap, so no event needed`),
          why: 'Pull: هر فریم یک خواندن <code>bool</code>. رندر فقط می‌خواند، هرگز ViewModel را عوض نمی‌کند.' }
      ],
      see: 'اسلایدر ارتفاع را بکش: مکعب (که هنوز می‌چرخد) بلندتر یا کوتاه‌تر می‌شود و کفش روی گرید می‌ماند. چک‌باکس را بردار: گرید ناپدید می‌شود و مثلث‌ها و مکعب می‌مانند. (🧪 روی ویندوز دیده نشد؛ build سبز است.)',
      errors: [
        'مکعب با بلندشدن در زمین فرو می‌رود ← فقط <code>Scale</code> را عوض کرده‌ای؛ <code>Position.Y</code> هم باید <code>0.5 × h</code> شود.',
        'اگر مقدار پیش‌فرض ViewModel ۱ نبود، مکعب در شروع اشتباه است تا اسلایدر را تکان بدهی ← <code>ApplyCubeHeight()</code> اولیه را در سازنده صدا نزده‌ای.',
        'فراموش‌کردن <code>-=</code>: ناشر (ViewModel) تا وقتی زنده است به پنجره ارجاع نگه می‌دارد. اینجا هم‌عمرند و مشکلی نیست، ولی عادت درست همین است (⚠ دلیل «نشت» از دانش عمومی؛ صفحه‌ی رویدادها را کامل نخواندم).',
        '<b>نخ (thread):</b> فرض می‌کنیم هم اسلایدر و هم رندر روی نخ رابط‌اند، پس مسابقه‌ای نیست. اگر روزی ViewModel را از نخ دیگری عوض کردی، باید دوباره فکر کنی (⚠ تأییدنشده؛ نخ <code>Render</code> کنترل را بررسی نکردم).'
      ],
      widgets: ['order11', 'guess11a'],
      safe: true
    },
    {
      title: 'تست: قراردادهای ViewModel', minutes: 3,
      problem: 'خود <code>MainWindow</code> را نمی‌شود تست کرد (WPF و OpenGL). ولی دو قول ViewModel، که View روی آن‌ها حساب می‌کند، قابل‌تست است: مقدارهای پیش‌فرض و اینکه تغییر ارتفاع دقیقاً نام <code>CubeHeight</code> را اعلام می‌کند.',
      options: [
        'تست نکنیم و فقط اجرا کنیم ← روی لینوکس نمی‌شود اجرا کرد، و اشتباه نام فقط در ویندوز معلوم می‌شود.',
        'دو تست کوچک روی ViewModel ← قرارداد بین ViewModel و View را قفل می‌کنند.'
      ],
      choice: 'گزینه‌ی دوم. Observer ما با رشته‌ی <code>"CubeHeight"</code> (از <code>nameof</code>) مقایسه می‌کند؛ اگر کسی ویژگی را تغییر نام بدهد، <code>nameof</code> خودش به‌روز می‌شود، ولی تست می‌گوید ViewModel هنوز همان اعلام را می‌کند.',
      code: [
        { file: 'SceneViewModelTests.cs', place: 'تست جدید ۱', src: dd(`
    [Fact]
    public void SceneParameters_HaveTheDefaultsTheViewAssumes()
    {
        var vm = new SceneViewModel();

        Assert.Equal(1, vm.CubeHeight);
        Assert.True(vm.ShowGrid);
    }`),
          why: 'مقدارهای اولیه با چیزی که صحنه قبل از درس نشان می‌داد یکی است؛ پس برنامه بدون تکان دادن کنترل‌ها همان ظاهر قدیمی را دارد.' },
        { file: 'SceneViewModelTests.cs', place: 'تست جدید ۲', src: dd(`
    [Fact]
    public void ChangingCubeHeight_TellsObserversWhichPropertyChanged()
    {
        var vm = new SceneViewModel();
        var names = new List<string?>();
        vm.PropertyChanged += (_, e) => names.Add(e.PropertyName);

        vm.CubeHeight = 2;

        Assert.Equal(new[] { "CubeHeight" }, names);
    }`),
          why: 'دقیقاً یک اعلام با نام درست. اگر روزی ویژگی وابسته‌ای (مثلاً «حجم») اضافه شود، این تست عمداً می‌افتد تا ببینیم Observer باید چه کند.' }
      ],
      see: '<code>dotnet test --project app/TreeMaker.Tests</code> ← <code>succeeded: 28</code> (۲۶ قبلی + ۲ جدید). روی لینوکس با SDK 11.0.101 اجرا شد.',
      errors: [
        'تست دوم <code>["CubeHeight", ...]</code> بیشتر می‌بیند ← وابسته‌ای اضافه کرده‌ای (مثلاً با <code>[NotifyPropertyChangedFor]</code>). اگر عمدی است تست را عوض کن؛ اگر نه، attribute را بردار.',
        'تست‌ها نمی‌دانند <code>MainWindow</code> درست عمل می‌کند ← درست است؛ ⚠ آن بخش فقط روی ویندوز دیده می‌شود (HANDOFF).'
      ],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: عنوان پنجره «(paused)» را با Observer عوض کن',
    task: 'وقتی <code>IsPaused</code> درست است، عنوان پنجره بشود «TreeMaker (paused)» و بعد دوباره «TreeMaker». این را با همان <code>OnViewModelChanged</code> بنویس. فکر کن: آیا اینجا مثل <code>ApplyCubeHeight()</code> یک اعمال اولیه هم لازم داری؟ چرا؟',
    hints: [
      'یک <code>if</code> دوم در <code>OnViewModelChanged</code> با <code>nameof(SceneViewModel.IsPaused)</code>.',
      'کار واقعی را در یک متد کوچک (<code>UpdateTitle</code>) بگذار، مثل <code>ApplyCubeHeight</code>.',
      'مقدار اولیه‌ی <code>IsPaused</code> <code>false</code> است و عنوان در XAML «TreeMaker». اگر یکی از این‌ها عوض شود، چه می‌شود؟'
    ],
    answerFile: 'MainWindow.xaml.cs',
    answer: dd(`
private void OnViewModelChanged(object? sender, PropertyChangedEventArgs e)
{
    if (e.PropertyName == nameof(SceneViewModel.CubeHeight)) ApplyCubeHeight();
    if (e.PropertyName == nameof(SceneViewModel.IsPaused)) UpdateTitle();
}

private void UpdateTitle()
    => Title = _vm.IsPaused ? "TreeMaker (paused)" : "TreeMaker";

// No initial call needed: IsPaused starts false and the XAML title is "TreeMaker".
// If the default ever changes, call UpdateTitle() in the constructor too.`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ موقتاً در پروژه گذاشته و build شد (🧪 اجرا روی ویندوز نه).'
  },
  quiz: [
    { q: 'چرا <code>TreeMaker.Core</code> را <code>net11.0</code> ساختیم، نه <code>net11.0-windows</code>؟', o: ['چون WPF و GL ندارد و باید روی هر سیستمی (حتی لینوکس) build و تست شود', 'چون <code>-windows</code> سریع‌تر build می‌شود', 'چون ViewModel فقط در <code>net11.0</code> کار می‌کند'], a: 0, e: 'مرز Core = «بدون WPF و بدون فراخوانی GL». هرچه در آن باشد روی لینوکس هم تست می‌شود؛ همین مرز است که ۲۸ تست ما را قابل اجرا نگه می‌دارد.' },
    { q: 'کدام کار برای Push (گوش‌دادن به <code>PropertyChanged</code>) مناسب‌تر است؟', o: ['ساختن دوباره‌ی مش بزرگ یک درخت وقتی پارامتر عوض می‌شود', 'خواندن یک bool برای تصمیم رسم گرید', 'چاپ هر فریم در لاگ'], a: 0, e: 'Push وقتی می‌ارزد که کار گران باشد و فقط هنگام تغییر لازم. خواندن یک <code>bool</code> در هر فریم تقریباً رایگان است، پس Pull ساده‌تر است.' },
    { q: 'چرا <code>ApplyCubeHeight()</code> را یک بار در سازنده صدا زدیم؟', o: ['چون Observer فقط تغییرها را خبر می‌دهد و مقدار اولیه هرگز «تغییر» نمی‌کند', 'چون وگرنه برنامه کامپایل نمی‌شود', 'چون <code>PropertyChanged</code> در شروع برنامه حتماً یک بار می‌آید'], a: 0, e: 'اگر پیش‌فرض ViewModel ۲ بود و صدا نمی‌زدیم، مکعب تا اولین حرکت اسلایدر با ارتفاع ۱ می‌ماند. شبیه‌ساز بالای درس همین را نشان می‌دهد.' }
  ],
  summary: [
    '<b><code>TreeMaker.Core</code> (<code>net11.0</code>):</b> هرچه WPF و GL را نمی‌شناسد. برنامه و تست به آن <code>ProjectReference</code> می‌دهند؛ فضای نام‌ها عوض نشد.',
    '<b>Pull:</b> رندر هر فریم می‌خواند (ارزان، ساده). <b>Push / Observer:</b> رندر به <code>PropertyChanged</code> گوش می‌دهد (برای کار گران).',
    '<b>سه عادت Observer:</b> فیلتر با <code>nameof</code>، <code>-=</code> هنگام بستن، و یک بار اعمال مقدار اولیه.',
    '<b>رندر فقط می‌خواند:</b> هرگز ViewModel را عوض نمی‌کند. حالا ۲۸ تست سبز داریم.'
  ],
  next: 'درس ۱۲: Style و Trigger. پنل پایین پنجره الان پر از <code>Margin</code> و <code>VerticalAlignment</code> تکراری است. Style آن‌ها را یک‌جا جمع می‌کند و Trigger (مثلاً «وقتی ماوس روی دکمه است») ظاهر را بدون کد C# عوض می‌کند. (فاز C: Style، ResourceDictionary، تم.)',
  commit: 'lesson-11: TreeMaker.Core library, scene parameters (pull and observer)',
  tag: 'lesson-11-done',
  verify: [['ok', '✅ APIها با مستندات رسمی (INotifyPropertyChanged، Observer، ProjectReference) بررسی شد'], ['ok', '✅ build (WPF + Core) بدون خطا و هشدار و ۲۸ تست روی لینوکس سبز شد'], ['warn', '🧪 اجرای WPF + OpenGL روی ویندوز انجام نشد: تغییر ارتفاع و پنهان‌شدن گرید دیده نشد؛ نخِ رویداد ⚠ بررسی نشد']],
  sources: [
    ['INotifyPropertyChanged (اعلان تغییر برای کلاینت‌های Binding) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.inotifypropertychanged?view=net-9.0', 'ok'],
    ['Observer design pattern (اعلان مبتنی بر push؛ provider و observer) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/standard/events/observer-design-pattern', 'ok'],
    ['MSBuild: ProjectReference (ارجاع به پروژه‌ی دیگر) — Microsoft Learn', 'https://learn.microsoft.com/en-us/visualstudio/msbuild/common-msbuild-project-items?view=vs-2022', 'ok'],
    ['How to subscribe to and unsubscribe from events (C#) — Microsoft Learn؛ صفحه فقط عنوان و ساختارش دیده شد، ادعای «نشت حافظه» از دانش عمومی است', 'https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/events/how-to-subscribe-to-and-unsubscribe-from-events', 'warn'],
    ['DockPanel و پیش‌فرض Binding برای Slider.Value/CheckBox.IsChecked (دانش عمومی؛ صفحه‌ها باز نشدند)', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/controls/dockpanel-overview', 'warn']
  ]
},

{
  id: 12, title: 'Style و Trigger: تکرار را جمع کن، ظاهر را به وضعیت وصل کن', minutes: 22, safeAfter: 1,
  hook: 'پنل پایین پنجره پر از <code>VerticalAlignment="Center"</code> و <code>Padding="8,0"</code> تکراری است، و برچسب «Paused» برای دیده‌شدن به یک Converter جدا نیاز دارد. امروز تکرار را در <b>Style</b> جمع می‌کنیم و ظاهر را با <b>Trigger</b> به وضعیت وصل می‌کنیم، بدون یک خط C#. در شبیه‌ساز ببین وقتی یک ویژگی از چند جا مقدار می‌گیرد، کدام مقدار برنده می‌شود.',
  hookWidget: 'precSim',
  recap: 'درس ۱۱ را مرور کن: ۱) <code>TreeMaker.Core</code> هرچه WPF و GL ندارد. ۲) Pull یعنی رندر هر فریم می‌خواند، Push یعنی گوش‌دادن به <code>PropertyChanged</code>. ۳) مقدار اولیه هرگز «تغییر» نمی‌کند. <details><summary>یادآوری کوتاه</summary>امروز فقط <code>MainWindow.xaml</code> عوض می‌شود. <code>SceneViewModel</code> و تست‌ها دست نمی‌خورند: Style و Trigger کار «ظاهر» هستند، نه «وضعیت».</details>',
  steps: [
    {
      title: 'Style ضمنی و Style کلیددار: تکرار را جمع کن', minutes: 6,
      problem: 'در پنل پایین، چهار <code>TextBlock</code> یک <code>VerticalAlignment="Center"</code> دارند، دو دکمه یک <code>Padding="8,0"</code>، و دو <code>StackPanel</code> یک <code>Orientation="Horizontal"</code>. اگر فردا بخواهیم ارتفاع تراز را عوض کنیم، هشت جا باید دست بزنیم.',
      options: [
        '<b>ادامه‌ی تکرار:</b> ساده است تا روزی که یکی را یادمان برود.',
        '<b>Style ضمنی</b> (<code>TargetType</code> بدون <code>x:Key</code>): روی همه‌ی عنصرهای آن نوع در دامنه اثر می‌گذارد.',
        '<b>Style کلیددار</b> (<code>x:Key</code> دارد): فقط عنصری که <code>Style="{StaticResource ...}"</code> بنویسد می‌گیرد.'
      ],
      choice: 'ترکیب دو و سه. <code>TextBlock</code> و <code>Button</code> را ضمنی می‌کنیم، چون می‌خواهیم همه‌شان یک‌شکل باشند. <code>PanelRow</code> را کلیددار می‌کنیم، چون یک <code>StackPanel</code> دیگر شاید قرار باشد عمودی باشد. قاعده‌ی کار: <b>چیزی که تکرار می‌شود در Style؛ چیزی که فرق دارد (مثل <code>Margin</code>) روی خود عنصر می‌ماند.</b> طبق مستندات، Style با <code>x:Key</code> دیگر خودکار روی همه‌ی عنصرها نمی‌نشیند. ⚠ یادم هست Style ضمنیِ <code>TextBlock</code> به متنِ داخل دکمه‌ها و ComboBox هم می‌رسد؛ در مستندات پیدا نکردم و روی ویندوز ندیدم. برای همین این Style را عمداً با یک Setter بی‌خطر نگه داشتیم.',
      code: [
        { file: 'MainWindow.xaml', place: 'داخل Window.Resources، زیر Converter', src: dd(`
        <!-- No x:Key: this is an implicit style, it applies to every TextBlock in this window. -->
        <Style TargetType="TextBlock">
            <Setter Property="VerticalAlignment" Value="Center" />
        </Style>`),
          why: 'بدون <code>x:Key</code>: کلید پنهانش «نوع TextBlock» است. حالا هر <code>TextBlock</code> این پنجره وسط‌چین عمودی است و <code>VerticalAlignment="Center"</code> را از چهار TextBlock پاک می‌کنیم.' },
        { file: 'MainWindow.xaml', place: 'زیر Style قبلی؛ Padding از هر دو دکمه پاک می‌شود', src: dd(`
        <Style TargetType="Button">
            <Setter Property="Padding" Value="8,0" />
        </Style>`),
          why: 'همان کار برای دکمه‌ها. در قدم بعد داخل همین Style یک Trigger هم می‌گذاریم.' },
        { file: 'MainWindow.xaml', place: 'زیر Style دکمه', src: dd(`
        <Style x:Key="PanelRow" TargetType="StackPanel">
            <Setter Property="Orientation" Value="Horizontal" />
        </Style>`),
          why: 'کلیددار: تا وقتی عنصری آن را صدا نزند اثری ندارد.' },
        { file: 'MainWindow.xaml', place: 'جایگزین سرتگ هر دو StackPanel پایین (مثال: ردیف دوم)', src: dd(`
        <StackPanel DockPanel.Dock="Bottom" Style="{StaticResource PanelRow}" Margin="8">`),
          why: '<code>Orientation</code> رفت، <code>Margin</code> ماند (دو ردیف حاشیه‌ی متفاوت دارند). <code>DockPanel.Dock</code> هم روی عنصر ماند؛ نمی‌دانم Setter برای ویژگی پیوست در این‌جا لازم است یا نه، پس دست نزدم.' }
      ],
      see: 'build سبز و ظاهر پنجره دقیقاً مثل قبل (وسط‌چین‌ها، فاصله‌ی دکمه‌ها، دو ردیف افقی). این یک <b>refactor</b> است: رفتار عوض نشده، فقط تکرار کم شده. این <b>نقطه‌ی توقف امن</b> است. (🧪 روی ویندوز دیده نشد.)',
      errors: [
        'اسم ویژگی را اشتباه نوشتی (<code>Paddingg</code>) ← build خطای <code>MC4005: Cannot find the Style Property</code> می‌دهد؛ این را موقع نوشتن درس واقعاً امتحان کردم. اشتباه در <i>مقدار</i> (مثلاً <code>DodgerBluee</code>) یا کلید منبع را build <b>نمی‌گیرد</b> (۰ خطا؛ امتحان کردم)؛ خطا هنگام اجرا می‌آید. درس بعد برایش تست می‌گذارد.',
        '<code>x:Key</code> گذاشتی ولی در عنصر <code>Style="{StaticResource ...}"</code> ننوشتی ← هیچ اتفاقی نمی‌افتد و خطایی هم نیست.',
        'Padding را از دکمه‌ها پاک نکردی ← کار می‌کند (مقدار محلی برنده است)، ولی تکرار هنوز هست.'
      ],
      widgets: ['guess12a'],
      safe: true
    },
    {
      title: 'Trigger: ظاهر بر اساس وضعیت، بدون C#', minutes: 5,
      problem: 'می‌خواهیم وقتی ماوس روی یک دکمه‌ی <i>فعال</i> است، رنگ متنش آبی شود. دکمه‌ی «Reset speed» وقتی سرعت ۲۰ است غیرفعال است (درس ۸) و نباید آبی شود.',
      options: [
        '<b>رویدادهای <code>MouseEnter</code>/<code>MouseLeave</code> در code-behind:</b> کار می‌کند، ولی View را با کد پر می‌کند و برای هر دکمه باید تکرار شود.',
        '<b>Trigger در Style:</b> «وقتی ویژگی X برابر Y بود، این Setterها اعمال شوند؛ وقتی نبود، خودشان برمی‌گردند».',
        '<b>ControlTemplate و VisualState:</b> کنترل کامل، ولی بزرگ؛ جایش درس ۲۱ است.'
      ],
      choice: 'گزینه‌ی دوم. یک <code>Trigger</code> ساده (<code>Property="IsMouseOver"</code>) کافی به نظر می‌رسد، ولی ما دو شرط می‌خواهیم؛ پس از <code>MultiTrigger</code> استفاده می‌کنیم که طبق مستندات «بر اساس چند شرط» ویژگی را عوض می‌کند. ⚠ فکر می‌کنم <code>IsMouseOver</code> روی دکمه‌ی غیرفعال هم <code>true</code> می‌شود؛ تأیید نکردم. شرط دوم یک خط خرج دارد و در هر دو حالت درست است. چرا <code>Foreground</code> و نه <code>Background</code>؟ ⚠ از حافظه: قالب پیش‌فرض دکمه برای hover پس‌زمینه‌ی خودش را می‌کشد و <code>Background</code> شما را پنهان می‌کند. متن رنگی همه‌جا دیده می‌شود.',
      code: [
        { file: 'MainWindow.xaml', place: 'Style دکمه (جایگزین نسخه‌ی قدم ۱)', src: dd(`
        <Style TargetType="Button">
            <Setter Property="Padding" Value="8,0" />
            <Style.Triggers>
                <MultiTrigger>
                    <MultiTrigger.Conditions>
                        <Condition Property="IsMouseOver" Value="True" />
                        <Condition Property="IsEnabled" Value="True" />
                    </MultiTrigger.Conditions>
                    <Setter Property="Foreground" Value="DodgerBlue" />
                </MultiTrigger>
            </Style.Triggers>
        </Style>`),
          why: 'هر دو <code>Condition</code> باید هم‌زمان درست باشند. وقتی یکی نادرست شد، Trigger خاموش می‌شود و <code>Foreground</code> خودش به مقدار قبلی برمی‌گردد؛ برگرداندن را ما ننوشتیم.' }
      ],
      see: 'ماوس را روی «Pause cube» ببر: متن آبی می‌شود، با رفتن ماوس برمی‌گردد. «Reset speed» را غیرفعال کن (سرعت ۲۰) و ماوس را رویش ببر: آبی نمی‌شود. (🧪 روی ویندوز دیده نشد؛ build سبز است.)',
      errors: [
        'متن دکمه تغییر نمی‌کند ← جای دیگری <code>Foreground</code> را محلی (روی خود دکمه) نوشته‌ای؛ مقدار محلی از Trigger قوی‌تر است (قدم ۴).',
        '<code>Property="IsMouseOver"</code> را داخل <code>Condition</code> نوشته‌ای ولی <code>Setter</code> بیرون از <code>MultiTrigger</code> است ← Setter باید داخل خود Trigger باشد، وگرنه همیشه اعمال می‌شود.'
      ],
      widgets: ['order12'],
      safe: false
    },
    {
      title: 'DataTrigger: Converter درس ۹ بازنشسته می‌شود', minutes: 6,
      problem: 'برچسب «Paused» الان با <code>BooleanToVisibilityConverter</code> دیده یا پنهان می‌شود. ولی «دیده شود یا نه» فقط یک تصمیم ظاهری است و Trigger هم می‌تواند آن را بگیرد. کدام بهتر است؟',
      options: [
        '<b>ماندن با Converter:</b> کار می‌کند و تست‌شده است (درس ۹).',
        '<b>DataTrigger در Style:</b> به یک داده‌ی Binding نگاه می‌کند (<code>IsPaused</code>) و ظاهر را عوض می‌کند؛ یک منبع (Converter) کمتر.',
        '<b>ویژگی <code>PausedVisibility</code> در ViewModel:</b> <code>Visibility</code> نوع WPF است و به Core نمی‌رسد (درس ۱۱: Core بدون WPF).'
      ],
      choice: 'گزینه‌ی دوم. <code>Trigger</code> به ویژگی خود عنصر نگاه می‌کند؛ <code>DataTrigger</code> به داده‌ی Binding (مستندات: وقتی ویژگی شرط Binding دارد). دو نکته‌ی مهم: ۱) این Style کلیددار است و <b>جای Style ضمنی را می‌گیرد</b>، پس <code>BasedOn</code> می‌خواهد تا وسط‌چینی از دست نرود. ۲) <code>Visibility="Collapsed"</code> را داخل Style می‌گذاریم (مقدار پیش‌فرض)، و Trigger آن را <code>Visible</code> می‌کند؛ اگر <code>Visibility</code> محلی روی عنصر بماند، Trigger هیچ‌وقت برنده نمی‌شود.',
      code: [
        { file: 'MainWindow.xaml', place: 'Window.Resources، زیر PanelRow', src: dd(`
        <Style x:Key="PausedBadge" TargetType="TextBlock" BasedOn="{StaticResource {x:Type TextBlock}}">
            <Setter Property="Visibility" Value="Collapsed" />
            <Style.Triggers>
                <DataTrigger Binding="{Binding IsPaused}" Value="True">
                    <Setter Property="Visibility" Value="Visible" />
                </DataTrigger>
            </Style.Triggers>
        </Style>`),
          why: '<code>BasedOn</code> یعنی «همه‌ی Setterهای Style ضمنی TextBlock را هم داشته باش». <code>DataTrigger</code> هر بار <code>IsPaused</code> عوض شود دوباره ارزیابی می‌شود (Binding همان <code>PropertyChanged</code> درس ۶ را می‌شنود).' },
        { file: 'MainWindow.xaml', place: 'جایگزین TextBlock «Paused» (Visibility و Converter پاک شد)', src: dd(`
            <TextBlock Margin="12,0,0,0" Text="Paused" Style="{StaticResource PausedBadge}" />`),
          why: 'خط <code>&lt;BooleanToVisibilityConverter x:Key="BoolToVisibility" /&gt;</code> هم از <code>Window.Resources</code> حذف می‌شود: منبع بی‌مصرف نگه نداریم. <code>SpeedToBrushConverter</code> می‌ماند (قدم ۴ می‌گوید چرا).' }
      ],
      see: 'برنامه را اجرا کن: «Paused» دیده نمی‌شود. «Pause cube» را بزن: ظاهر می‌شود؛ «Resume cube»: ناپدید می‌شود. همان رفتار درس ۹ با یک Converter کمتر. (🧪 روی ویندوز دیده نشد.)',
      errors: [
        'برچسب همیشه دیده می‌شود ← <code>Visibility="..."</code> محلی روی TextBlock مانده است. حذفش کن.',
        'وسط‌چین عمودی «Paused» از دست رفت ← <code>BasedOn</code> را ننوشته‌ای؛ Style کلیددار جای Style ضمنی را می‌گیرد، روی آن اضافه نمی‌شود.',
        'برچسب هیچ‌وقت دیده نمی‌شود ← نام مسیر Binding را اشتباه نوشته‌ای (<code>IsPausedd</code>). Binding نادرست معمولاً فقط در خروجی اشکال‌زدا پیام می‌دهد و صفحه خالی می‌ماند (⚠ این بخش را در مستندات نخواندم).'
      ],
      widgets: ['guess12b'],
      safe: true
    },
    {
      title: 'Style/Trigger یا Converter؟ و چرا مقدار محلی برنده است', minutes: 5,
      problem: 'متن «rev/min» دو چیز دارد: رنگی که از سرعت می‌آید (سبز، نارنجی، قرمز) و کم‌رنگ‌شدن هنگام توقف. هر کدام با کدام ابزار؟',
      options: [
        '<b>همه با Converter:</b> یک Converter که سرعت و توقف را با هم می‌گیرد (<code>IMultiValueConverter</code>) پیچیده می‌شود.',
        '<b>همه با Trigger:</b> رنگ به <i>عدد پیوسته</i> بسته است؛ برای هر آستانه یک DataTrigger باید بنویسیم و آستانه‌ها در XAML پراکنده می‌شوند.',
        '<b>تقسیم بر اساس نوع:</b> مقدار محاسبه‌شده از عدد ← Converter. چند حالت ثابت (روشن/خاموش) ← Trigger.'
      ],
      choice: 'گزینه‌ی سوم. رنگ‌ها همان <code>SpeedToBrushConverter</code> می‌مانند. کم‌رنگ‌شدن دو حالت دارد، پس <code>DataTrigger</code> روی <code>Opacity</code>. یک نکته‌ی مهم: <code>Foreground</code> این TextBlock یک Binding <i>محلی</i> است. طبق جدول اولویت مستندات، مقدار محلی (حتی از Binding یا منبع) از Style Trigger قوی‌تر است؛ پس اگر <code>Foreground</code> را هم در Trigger می‌گذاشتیم، هیچ‌وقت دیده نمی‌شد. ما <code>Opacity</code> را انتخاب کردیم چون محلی نیست.',
      code: [
        { file: 'MainWindow.xaml', place: 'Window.Resources، زیر PausedBadge', src: dd(`
        <Style x:Key="RevText" TargetType="TextBlock" BasedOn="{StaticResource {x:Type TextBlock}}">
            <Style.Triggers>
                <DataTrigger Binding="{Binding IsPaused}" Value="True">
                    <Setter Property="Opacity" Value="0.5" />
                </DataTrigger>
            </Style.Triggers>
        </Style>`),
          why: 'Style فقط یک Trigger دارد و هیچ Setter ثابتی. همین کافی است: وقتی <code>IsPaused</code> درست شد، نیمه‌شفاف می‌شود.' },
        { file: 'MainWindow.xaml', place: 'جایگزین TextBlock «rev/min»', src: dd(`
            <TextBlock Margin="8,0,0,0" Style="{StaticResource RevText}"
                       Foreground="{Binding CubeSpeed, Converter={StaticResource SpeedToBrush}}"
                       Text="{Binding RevolutionsPerMinute, Mode=OneWay, StringFormat='{}{0:F1} rev/min'}" />`),
          why: 'دو منبع مقدار برای دو ویژگی جدا: <code>Foreground</code> از Converter (محلی)، <code>Opacity</code> از Style. هیچ‌کدام دیگری را خنثی نمی‌کند، چون ویژگی‌هایشان فرق دارد.' }
      ],
      see: 'سرعت را عوض کن: رنگ متن مثل درس ۹ تغییر می‌کند. «Pause cube» را بزن: متن rev/min کم‌رنگ می‌شود و با «Resume» برمی‌گردد. (🧪 روی ویندوز دیده نشد.)',
      errors: [
        'کم‌رنگ نمی‌شود ← <code>Opacity="1"</code> (یا هر مقداری) را محلی روی TextBlock نوشته‌ای. مقدار محلی همیشه برنده است.',
        'رنگ متن همیشه یک رنگ است ← <code>Foreground</code> را در Style گذاشته‌ای و Binding محلی را پاک کرده‌ای، و Converter دیگر صدا نمی‌خورد.',
        '<b>تقسیم‌بندی در زندگی واقعی:</b> اگر شرط «دو حالت ثابت» به شش حالت رسید، دوباره به Converter یا یک ویژگی در ViewModel فکر کن. این یک قاعده‌ی سرانگشتی است، نه قانون مستندات.'
      ],
      widgets: ['decide12'],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: لغزنده‌ی سرعت هنگام توقف کم‌رنگ شود',
    task: 'وقتی <code>IsPaused</code> درست است، اسلایدر «Cube speed» نیمه‌شفاف شود (<code>Opacity</code> برابر <code>0.5</code>). یک Style کلیددار بنویس و روی اسلایدر بگذار. فکر کن: آیا اینجا <code>BasedOn</code> لازم داری؟ اگر <code>Opacity="1"</code> هم روی خود اسلایدر بنویسی چه می‌شود؟',
    hints: [
      'شکلش مثل <code>RevText</code> است: <code>TargetType="Slider"</code> و یک <code>DataTrigger</code> روی <code>IsPaused</code>.',
      'برای <code>BasedOn</code> بپرس: آیا Style ضمنی برای <code>Slider</code> داریم؟ (ما فقط برای TextBlock، Button و StackPanel نوشتیم.)',
      'مقدار محلی از Trigger قوی‌تر است؛ پس <code>Opacity="1"</code> روی خود اسلایدر Trigger را بی‌اثر می‌کند.'
    ],
    answerFile: 'MainWindow.xaml',
    answer: dd(`
<!-- in Window.Resources -->
<Style x:Key="SpeedSlider" TargetType="Slider">
    <Style.Triggers>
        <DataTrigger Binding="{Binding IsPaused}" Value="True">
            <Setter Property="Opacity" Value="0.5" />
        </DataTrigger>
    </Style.Triggers>
</Style>

<!-- on the speed Slider: no BasedOn needed (no implicit Slider style) -->
<Slider Style="{StaticResource SpeedSlider}" Width="200" Minimum="0" Maximum="180"
        Value="{Binding CubeSpeed, Mode=TwoWay}" />`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ موقتاً در پروژه گذاشته و build شد (🧪 اجرا روی ویندوز نه).'
  },
  quiz: [
    { q: 'تفاوت <code>&lt;Style TargetType="Button"&gt;</code> با <code>&lt;Style x:Key="Primary" TargetType="Button"&gt;</code> چیست؟', o: ['اولی خودکار روی همه‌ی دکمه‌های دامنه می‌نشیند؛ دومی فقط روی دکمه‌ای که <code>Style="{StaticResource Primary}"</code> بنویسد', 'اولی فقط در code-behind کار می‌کند', 'دومی روی همه‌ی دکمه‌ها می‌نشیند ولی کندتر است'], a: 0, e: 'مستندات: با <code>TargetType</code> و بدون <code>x:Key</code>، کلید خودکار <code>{x:Type Button}</code> است و Style «ضمنی» می‌شود. با <code>x:Key</code> دیگر خودکار اعمال نمی‌شود.' },
    { q: 'روی یک دکمه <code>Foreground="Red"</code> نوشته‌ایم و Style یک Trigger دارد که هنگام hover رنگ را آبی می‌کند. هنگام hover چه رنگی می‌بینیم؟', o: ['قرمز: مقدار محلی از Style Trigger قوی‌تر است', 'آبی: Trigger همیشه آخرین حرف را می‌زند', 'پیش‌فرض سیستم'], a: 0, e: 'جدول اولویت در مستندات: مقدار محلی بالاتر از Style Trigger و Style Setter است. (خود مستندات همین مثال را با <code>Background</code> قرمز و hover زرد می‌آورد.)' },
    { q: 'کدام مورد بهتر با Converter حل می‌شود تا DataTrigger؟', o: ['رنگ متن از روی یک عدد پیوسته با چند آستانه', 'پنهان‌کردن برچسب وقتی یک bool درست است', 'تغییر رنگ هنگام ماوس‌روی'], a: 0, e: 'دو حالت ثابت (bool) یا وضعیت خود عنصر (ماوس) با Trigger ساده‌تر است. وقتی مقدار از یک عدد محاسبه می‌شود، Converter منطق را یک‌جا نگه می‌دارد.' }
  ],
  summary: [
    '<b>Style ضمنی</b> (بدون <code>x:Key</code>) روی همه‌ی عنصرهای آن نوع می‌نشیند؛ <b>Style کلیددار</b> فقط وقتی صدایش بزنی. چیزی که تکرار می‌شود در Style، چیزی که فرق دارد روی عنصر.',
    '<b>Trigger</b> ظاهر را به وضعیت خود عنصر وصل می‌کند؛ <b>DataTrigger</b> به داده‌ی Binding؛ <b>MultiTrigger</b> به چند شرط هم‌زمان. وقتی شرط تمام شد، مقدار خودش برمی‌گردد.',
    '<b>Style کلیددار جای ضمنی را می‌گیرد</b>؛ برای اضافه‌شدن روی آن، <code>BasedOn</code>.',
    '<b>مقدار محلی از Style Trigger و Setter قوی‌تر است.</b> مقدار محاسبه‌شده از عدد پیوسته ← Converter؛ چند حالت ثابت ← Trigger.'
  ],
  next: 'درس ۱۳: ResourceDictionary و Merge. Style‌ها الان همه داخل <code>Window.Resources</code> هستند و فقط همین پنجره می‌بیندشان. به فایل‌های جدا می‌بریمشان، به <code>App.xaml</code> وصل می‌کنیم و برای رنگ‌ها نام می‌گذاریم. درس خوبی برای فهمیدن این است که build کلید اشتباه را نمی‌گیرد؛ پس تستش را هم می‌نویسیم. (فاز C، ادامه.)',
  commit: 'lesson-12: implicit and keyed styles, MultiTrigger, DataTrigger replaces the visibility converter',
  tag: 'lesson-12-done',
  verify: [['ok', '✅ مفهوم‌ها با مستندات رسمی (Styles and templates، Create a style، Dependency property value precedence) و XML مستندات بسته‌ی مرجع 11.0.1 بررسی شد'], ['ok', '✅ build WPF بدون خطا و هشدار؛ خطای نام ویژگی/نوع را build می‌گیرد (امتحان شد)، خطای مقدار رنگ و کلید منبع را نمی‌گیرد (امتحان شد)'], ['warn', '🧪 اجرای WPF روی ویندوز انجام نشد: hover، MultiTrigger و DataTrigger دیده نشد. ادعای IsMouseOver روی دکمه‌ی غیرفعال، قالب پیش‌فرض دکمه و Style ضمنی TextBlock ⚠ از حافظه است']],
  sources: [
    ['Styles and templates (WPF): Style، Trigger، DataTrigger، MultiTrigger — Microsoft Learn (متن خام صفحه از مخزن dotnet/docs-desktop، ms.date 03/20/2026)', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/controls/styles-templates-overview', 'ok'],
    ['Create a style for a control: ضمنی، x:Key، BasedOn — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/controls/how-to-create-apply-style', 'ok'],
    ['Dependency property value precedence: مقدار محلی، Style Trigger، Style Setter — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/properties/dependency-property-value-precedence', 'ok'],
    ['مستندات API در بسته‌ی مرجع Microsoft.WindowsDesktop.App.Ref 11.0.1: MultiTrigger.Conditions، DataTrigger.Binding، Style.BasedOn', 'https://www.nuget.org/packages/Microsoft.WindowsDesktop.App.Ref/11.0.1', 'ok'],
    ['رفتار IsMouseOver روی عنصر غیرفعال، قالب پیش‌فرض Button (پس‌زمینه‌ی hover) و رسیدن Style ضمنی TextBlock به متن داخل کنترل‌ها: از حافظه، تأییدنشده', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/controls/button', 'warn']
  ]
},

{
  id: 13, title: 'ResourceDictionary و Merge: Styleها به فایل خودشان می‌روند', minutes: 22, safeAfter: 1,
  hook: 'پنجره حالا پنج Style دارد و همه داخل <code>Window.Resources</code> نشسته‌اند: فایل XAML بلند شده و پنجره‌ی دومی که بسازیم این Styleها را نمی‌بیند. امروز آن‌ها را به فایل‌های جدا می‌بریم، در <code>App.xaml</code> ادغام می‌کنیم و برای رنگ‌ها اسم «معنایی» می‌گذاریم. یک نکته‌ی غافلگیرکننده هم هست: build اشتباه در <i>کلید منبع</i> را نمی‌گیرد؛ برای همین یک تست می‌نویسیم. در شبیه‌ساز ببین یک کلید از کجا پیدا می‌شود.',
  hookWidget: 'lookupSim',
  recap: 'درس ۱۲ را مرور کن: ۱) Style ضمنی بدون <code>x:Key</code> روی همه‌ی عنصرهای آن نوع می‌نشیند. ۲) Trigger ظاهر را به وضعیت وصل می‌کند و خودش برمی‌گرداند. ۳) مقدار محلی از Trigger و Setter قوی‌تر است. <details><summary>یادآوری کوتاه</summary>همه‌ی Styleهای درس ۱۲ داخل <code>Window.Resources</code> هستند: <code>TextBlock</code>، <code>Button</code> (با MultiTrigger)، <code>PanelRow</code>، <code>PausedBadge</code>، <code>RevText</code>، و Converter سرعت.</details>',
  steps: [
    {
      title: 'کجا بگذاریم؟ Window، App یا فایل جدا', minutes: 7,
      problem: 'منابع (Style، Brush، Converter) باید جایی بنشینند که هم خوانا باشد و هم بیش از یک پنجره بتواند ببیندشان. در درس ۱۱ یاد گرفتیم که فایل‌ها را بر اساس «چه کسی به آن‌ها وابسته است» جدا کنیم؛ همین فکر برای XAML هم هست.',
      options: [
        '<b>ماندن در <code>Window.Resources</code>:</b> نزدیک مصرف‌کننده، ولی فقط همین پنجره (و فرزندانش) می‌بینند.',
        '<b>همه در <code>Application.Resources</code> همان‌جا:</b> همه‌جا دیده می‌شود، ولی <code>App.xaml</code> بلند و شلوغ می‌شود.',
        '<b>فایل‌های جدا و <code>MergedDictionaries</code>:</b> هر فایل یک مسئولیت؛ <code>App.xaml</code> فقط فهرست آن‌ها را دارد.'
      ],
      choice: 'گزینه‌ی سوم، با دو فایل: <code>Palette.xaml</code> (فقط <i>مقدارها</i>: رنگ‌ها) و <code>Controls.xaml</code> (<i>Styleها</i> و Converter که از آن مقدارها استفاده می‌کنند). این همان SRP است: «مقدار» با «کاربرد» جدا. مستندات: منابع یک فایل ادغام‌شده در محلی از جست‌وجو قرار می‌گیرند که «درست بعد از دیکشنری اصلی» است، و اگر یک کلید در چند دیکشنری ادغام‌شده تکرار شود، <b>آخرین</b> دیکشنری برنده است. فایل XAML منبع باید در پروژه‌ی WPF بماند، نه Core (Core بدون WPF است). ⚠ پروژه‌ی SDK-style برای فایل‌های XAML خودش Build Action مناسب (Page) می‌گذارد؛ در build این درس چیزی در csproj عوض نشد و فایل‌ها کامپایل شدند (<code>Controls.baml</code> در <code>obj</code> دیده شد).',
      code: [
        { file: 'App.xaml', place: 'جایگزین <Application.Resources />', src: dd(`
    <Application.Resources>
        <ResourceDictionary>
            <ResourceDictionary.MergedDictionaries>
                <!-- Order matters: for a repeated key, the LAST dictionary wins. -->
                <ResourceDictionary Source="Styles/Palette.xaml" />
                <ResourceDictionary Source="Styles/Controls.xaml" />
            </ResourceDictionary.MergedDictionaries>
        </ResourceDictionary>
    </Application.Resources>`),
          why: 'دیکشنری بیرونی هیچ منبعی ندارد؛ فقط دو فایل را ادغام می‌کند. <code>Source</code> نسبی است و در زمان کامپایل حل می‌شود (مستندات: برای منابع کامپایل‌شده در پروژه، مسیر نسبی).' },
        { file: 'Palette.xaml', place: 'فایل جدید app/TreeMaker/Styles/Palette.xaml', src: dd(`
<ResourceDictionary xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
                    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">

    <!-- Colours get a name by meaning (Accent), not by value (Blue). Styles refer to the name. -->
    <SolidColorBrush x:Key="Brush.Accent" Color="DodgerBlue" />
    <SolidColorBrush x:Key="Brush.Muted" Color="Gray" />
</ResourceDictionary>`),
          why: 'اسم بر اساس <i>معنا</i>: «Accent»، نه «Blue». روزی که رنگ تأکید عوض شد، یک خط عوض می‌شود. (در درس ۱۴ همین اسم‌ها به تم تبدیل می‌شوند.)' }
      ],
      see: 'فعلاً فقط دو فایل و یک ادغام داریم، ولی <code>Controls.xaml</code> هنوز نیست؛ build در این لحظه خطا می‌دهد. قدم بعد را همین‌جا ادامه بده؛ نقطه‌ی توقف امن بعد از قدم ۲ است.',
      errors: [
        'برنامه هنگام اجرا با <code>XamlParseException</code> می‌افتد ← <code>Source</code> به فایلی اشاره می‌کند که نیست یا مسیرش غلط است (مثلاً <code>Style/</code> به‌جای <code>Styles/</code>). (⚠ نام دقیق استثنا از حافظه.)',
        'به‌جای <code>ResourceDictionary.MergedDictionaries</code> مستقیم <code>Application.Resources</code> را پر کرده‌ای ← مستندات: <code>MergedDictionaries</code> زیر یک <code>ResourceDictionary</code> می‌نشیند؛ آن بیرونی نباید <code>x:Key</code> داشته باشد.'
      ],
      widgets: ['guess13a'],
      safe: false
    },
    {
      title: 'ببر و بچسبان: Controls.xaml و یک تصمیم درباره‌ی کلیدها', minutes: 7,
      problem: 'Styleها را از <code>Window.Resources</code> به <code>Controls.xaml</code> می‌بریم. ولی یک سؤال هست: Styleها حالا رنگ‌ها را از <i>فایل دیگری</i> می‌خوانند. <code>StaticResource</code> یا <code>DynamicResource</code>؟',
      options: [
        '<b><code>StaticResource</code>:</b> هنگام بارگذاری حل می‌شود و ارزان است؛ ولی مستندات می‌گوید ارجاع به رو (forward reference) پشتیبانی نمی‌شود.',
        '<b><code>DynamicResource</code>:</b> تا لحظه‌ی نیاز حل نمی‌شود، پس ترتیب فایل‌ها مهم نیست و اگر بعداً دیکشنری عوض شود، به‌روز می‌شود (تم در درس ۱۴).'
      ],
      choice: 'گزینه‌ی دوم برای رنگ‌های Palette. دلیل صادقانه: مستندات می‌گوید <code>DynamicResource</code> برای «Style که مقدار Setterش از چیزهای تحت‌تأثیر تم می‌آید» و «ساختار پیچیده با وابستگی» مناسب است، و ما در درس بعد به همین نیاز داریم. ⚠ نمی‌دانم <code>StaticResource</code> از یک فایل ادغام‌شده به فایل هم‌ردیفش روی ویندوز کار می‌کند یا نه؛ امتحان نکردم، چون به آن نیاز نداریم. <code>BasedOn</code> و Converter در همان فایل هستند و <code>StaticResource</code> می‌مانند (تعریف‌شان بالاتر است). از طرف دیگر <code>MainWindow</code> هنوز <code>{StaticResource SpeedToBrush}</code> می‌نویسد: کلید در دامنه‌ی برنامه است و پنجره آن را از طریق <code>App.Resources</code> می‌یابد.',
      code: [
        { file: 'Controls.xaml', place: 'فایل جدید app/TreeMaker/Styles/Controls.xaml، سرِ فایل', src: dd(`
<ResourceDictionary xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
                    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
                    xmlns:conv="clr-namespace:TreeMaker.Converters">

    <conv:SpeedToBrushConverter x:Key="SpeedToBrush" />`),
          why: 'ریشه <code>ResourceDictionary</code> است، نه <code>Window</code>. <code>xmlns:conv</code> و Converter از <code>Window.Resources</code> به این‌جا آمدند. بقیه‌ی فایل همان Styleهای درس ۱۲ است (بدون یک سطح تورفتگی).' },
        { file: 'Controls.xaml', place: 'داخل Style دکمه، جایگزین مقدار DodgerBlue', src: dd(`
                <Setter Property="Foreground" Value="{DynamicResource Brush.Accent}" />`),
          why: 'رنگ حالا نام دارد. <code>DodgerBlue</code> فقط در <code>Palette.xaml</code> می‌ماند.' },
        { file: 'Controls.xaml', place: 'داخل PausedBadge، زیر Visibility', src: dd(`
        <Setter Property="Visibility" Value="Collapsed" />
        <Setter Property="Foreground" Value="{DynamicResource Brush.Muted}" />`),
          why: 'برچسب «Paused» حالا کم‌رنگ هم هست. یک Setter تازه با نام معنایی، بدون عدد و رنگ ثابت.' },
        { file: 'MainWindow.xaml', place: 'سر فایل: <Window.Resources> حذف می‌شود، xmlns:conv هم', src: dd(`
        xmlns:gl="clr-namespace:OpenTK.Wpf;assembly=GLWpfControl"
        Title="TreeMaker" Width="1000" Height="650">

    <DockPanel>`),
          why: '<code>MainWindow.xaml</code> کوتاه شد و هیچ Styleی در آن نیست؛ فقط از آن‌ها استفاده می‌کند.' }
      ],
      see: '<code>dotnet build app/TreeMaker/TreeMaker.csproj -p:EnableWindowsTargeting=true</code> ← سبز با ۰ هشدار. ظاهر باید مثل درس ۱۲ باشد؛ فقط برچسب «Paused» حالا خاکستری است. <code>app/TreeMaker/obj/.../Styles/</code> دو فایل <code>.baml</code> دارد. این <b>نقطه‌ی توقف امن</b> است. (🧪 روی ویندوز دیده نشد.)',
      errors: [
        '<code>InvalidCastException</code> یا خطای نوع هنگام اجرا ← روی ریشه‌ی <code>Controls.xaml</code> <code>&lt;Window&gt;</code> مانده است. (⚠ نام دقیق استثنا از حافظه.)',
        'Style پیدا نمی‌شود ← یک Style ضمنی را داخل <code>Window.Resources</code> جا گذاشته‌ای و نسخه‌ی تکراری هم در <code>Controls.xaml</code> هست؛ نزدیک‌ترین دامنه برنده است و دیگری بی‌اثر می‌ماند.',
        'برچسب Paused خاکستری نیست ← <code>Foreground</code> محلی روی TextBlock مانده است (درس ۱۲، قدم ۴).'
      ],
      widgets: ['diag13'],
      safe: true
    },
    {
      title: 'build کلید را نمی‌گیرد، پس تست بگیرد', minutes: 8,
      problem: 'موقع نوشتن درس ۱۲ دیدم: <code>{StaticResource PanelRoww}</code> و <code>DodgerBluee</code> هر دو «۰ خطا» می‌دهند. کامپایلر XAML نام ویژگی‌ها و نوع‌ها را می‌سنجد، ولی کلید منبع را هنگام اجرا پیدا می‌کند. با چند فایل، یک غلط املایی در کلید فقط روی ویندوز و هنگام بالا آمدن پنجره معلوم می‌شود.',
      options: [
        '<b>فقط اجرا کنیم:</b> روی لینوکس نمی‌شود؛ و غلط املایی دیر معلوم می‌شود.',
        '<b>XAML را به‌صورت متن بخوانیم:</b> هر <code>{StaticResource X}</code> و <code>{DynamicResource X}</code> باید یک <code>x:Key="X"</code> در یکی از فایل‌ها داشته باشد. WPF لازم نیست؛ روی لینوکس هم اجرا می‌شود.',
        '<b>XAML را با WPF بارگذاری کنیم (<code>XamlReader</code>):</b> دقیق‌تر است ولی فقط روی ویندوز.'
      ],
      choice: 'گزینه‌ی دوم. محدودیتش را صادقانه بگوییم: این تست «دامنه» را نمی‌سنجد (کلید همه‌ی فایل‌ها را یک مجموعه می‌گیرد) و کلیدهای نوع (<code>{x:Type TextBlock}</code>) را نادیده می‌گیرد. ولی همان خطای رایج را می‌گیرد و ارزان است. دو جزئیات مهم: ۱) توضیح‌های <code>&lt;!-- ... --&gt;</code> را پیش از جست‌وجو حذف می‌کنیم، چون خودمان در توضیح‌ها نمونه‌ی <code>{StaticResource ...}</code> نوشته‌ایم. ۲) خود تست باید بتواند شکست بخورد؛ برای همین یک تست «غلط املایی را گزارش می‌دهد» هم می‌گذاریم.',
      code: [
        { file: 'XamlResourceTests.cs', place: 'فایل جدید app/TreeMaker.Tests/XamlResourceTests.cs، متد اصلی', src: dd(`
    internal static IReadOnlyList<string> MissingKeys(IEnumerable<string> xaml)
    {
        var texts = xaml.Select(t => Regex.Replace(t, "<!--.*?-->", "", RegexOptions.Singleline)).ToList();
        var defined = texts.SelectMany(t => Regex.Matches(t, "x:Key=\\"([^\\"]+)\\"").Select(m => m.Groups[1].Value));
        var used = texts.SelectMany(t => Regex.Matches(t, @"\\{(?:Static|Dynamic)Resource\\s+([^\\s{}]+)\\}").Select(m => m.Groups[1].Value));
        return used.Except(defined).Distinct().ToList();
    }`),
          why: 'خالص: رشته می‌گیرد، فهرست کلیدهای گم‌شده برمی‌گرداند. به همین دلیل می‌شود با رشته‌ی ساختگی آن را تست کرد.' },
        { file: 'XamlResourceTests.cs', place: 'همان کلاس، متد کمکی', src: dd(`
    internal static IEnumerable<string> AppXaml()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(dir.FullName, "TreeMaker", "App.xaml"))) dir = dir.Parent!;
        var root = Path.Combine(dir.FullName, "TreeMaker");
        return Directory.EnumerateFiles(root, "*.xaml", SearchOption.AllDirectories)
            .Where(f => !f.Contains($"{Path.DirectorySeparatorChar}obj{Path.DirectorySeparatorChar}"))
            .Select(File.ReadAllText);
    }`),
          why: 'از پوشه‌ی خروجی تست بالا می‌رود تا پوشه‌ای که <code>TreeMaker/App.xaml</code> دارد را پیدا کند و همه‌ی <code>.xaml</code>ها را بخواند (غیر از <code>obj</code>). فایل XAML تازه خودکار زیر پوشش می‌رود.' },
        { file: 'XamlResourceTests.cs', place: 'دو تست', src: dd(`
    [Fact]
    public void EveryResourceReference_HasADefinition() => Assert.Empty(MissingKeys(AppXaml()));

    [Fact]
    public void ATypoInAKey_IsReported()
    {
        const string xaml = "<R><Brush x:Key=\\"Brush.Accent\\"/><B Foreground=\\"{StaticResource Brush.Acent}\\"/></R>";

        Assert.Equal(new[] { "Brush.Acent" }, MissingKeys(new[] { xaml }));
    }`),
          why: 'اولی برنامه‌ی واقعی را می‌سنجد؛ دومی ثابت می‌کند که تست اولی می‌تواند ایراد را ببیند.' }
      ],
      see: '<code>dotnet test --project app/TreeMaker.Tests</code> ← <code>succeeded: 31</code> (۲۸ قبلی + ۳ جدید). امتحان واقعی: در <code>Controls.xaml</code> <code>Brush.Muted</code> را <code>Brush.Mutted</code> کردم؛ build همچنان «۰ خطا» داد ولی تست با <code>Collection: ["Brush.Mutted"]</code> شکست خورد. بعد برش گرداندم.',
      errors: [
        'تست «همه‌چیز پیدا شد» می‌دهد ولی برنامه می‌افتد ← تست دامنه را نمی‌سنجد: کلیدی که فقط در <code>Window.Resources</code> یک پنجره‌ی دیگر هست و از جای دیگر صدا زده شده، دیده نمی‌شود.',
        'تست یک کلید «ناموجود» نشان می‌دهد که در توضیح XML نوشته‌ای ← باید داخل <code>&lt;!-- --&gt;</code> باشد تا حذف شود؛ بیرون از آن، خود متن هم ارجاع حساب می‌شود.',
        '<code>NullReferenceException</code> در تست هنگام یافتن پوشه ← ساختار پوشه‌ها را عوض کرده‌ای و <code>TreeMaker/App.xaml</code> دیگر بالاتر از خروجی تست نیست.'
      ],
      widgets: ['guess13b'],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: رنگ «خطر» و یک Style برای متن خطا',
    task: 'یک رنگ <code>Brush.Danger</code> (مثلاً <code>Crimson</code>) به <code>Palette.xaml</code> اضافه کن و در <code>Controls.xaml</code> یک Style کلیددار به نام <code>ErrorText</code> برای <code>TextBlock</code> بنویس که <code>Foreground</code> را از آن رنگ بگیرد. تست‌ها را اجرا کن؛ بعد عمداً اسم کلید را در Style غلط بنویس و دوباره اجرا کن.',
    hints: [
      'رنگ در <code>Palette.xaml</code> و Style در <code>Controls.xaml</code>؛ مثل <code>PausedBadge</code>.',
      'Style ضمنی <code>TextBlock</code> داریم، پس <code>BasedOn="{StaticResource {x:Type TextBlock}}"</code> را فراموش نکن.',
      'اگر تست شکست نخورد، یعنی غلطت را درست در جایی نوشته‌ای که کلید دارد؛ یک حرف را عوض کن.'
    ],
    answerFile: 'Controls.xaml',
    answer: dd(`
<!-- Palette.xaml: a new value, named by meaning -->
<SolidColorBrush x:Key="Brush.Danger" Color="Crimson" />

<!-- Controls.xaml: a keyed style that uses it -->
<Style x:Key="ErrorText" TargetType="TextBlock" BasedOn="{StaticResource {x:Type TextBlock}}">
    <Setter Property="Foreground" Value="{DynamicResource Brush.Danger}" />
</Style>

<!-- misspelling it (Brush.Dangr) keeps the build green;
     EveryResourceReference_HasADefinition fails with ["Brush.Dangr"] -->`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ موقتاً در پروژه گذاشته، build و تست شد، و غلط املایی عمدی واقعاً تست را شکست داد (🧪 اجرا روی ویندوز نه).'
  },
  quiz: [
    { q: 'دو دیکشنری ادغام‌شده هر دو <code>Brush.Accent</code> دارند: اولی <code>DodgerBlue</code>، دومی <code>Crimson</code> (به این ترتیب در <code>MergedDictionaries</code>). کدام اعمال می‌شود؟', o: ['<code>Crimson</code>: آخرین دیکشنری برنده است', '<code>DodgerBlue</code>: اولین یافت‌شده', 'خطا: کلید تکراری'], a: 0, e: 'مستندات: یک کلید می‌تواند در چند دیکشنری ادغام‌شده باشد و منبع از آخرین دیکشنری در مجموعه می‌آید. پس ترتیب خط‌ها در <code>App.xaml</code> معنا دارد.' },
    { q: 'چرا build با <code>{StaticResource Brush.Acent}</code> (غلط املایی) خطا نمی‌دهد؟', o: ['کامپایلر XAML نام ویژگی‌ها و نوع‌ها را می‌سنجد؛ کلید منبع هنگام اجرا حل می‌شود', 'چون <code>StaticResource</code> هیچ‌وقت خطا نمی‌دهد', 'چون فایل‌های XAML اصلاً کامپایل نمی‌شوند'], a: 0, e: 'امتحان کردیم: <code>Paddingg</code> ← <code>MC4005</code>؛ <code>Buttonn</code> ← <code>MC3066</code>؛ ولی کلید و رنگ غلط ← ۰ خطا. برای همین تست متنی اضافه شد.' },
    { q: 'چرا فایل‌های XAML منابع را در <code>TreeMaker.Core</code> نمی‌گذاریم؟', o: ['چون Core بدون WPF است و ResourceDictionary/Style نوع‌های WPF هستند', 'چون Core فقط برای تست است', 'چون XAML در کتابخانه‌ها ممنوع است'], a: 0, e: 'مرز درس ۱۱: Core = هرچه WPF و GL را نمی‌شناسد. منابع ظاهری در پروژه‌ی WPF می‌مانند؛ فقط <i>تصمیم‌ها</i> (مثل رنگ پس‌زمینه‌ی صحنه در درس ۱۴) به Core می‌روند.' }
  ],
  summary: [
    '<b>ResourceDictionary</b> یک فایل XAML با ریشه‌ی <code>ResourceDictionary</code> است؛ <b>MergedDictionaries</b> آن را به <code>App.Resources</code> وصل می‌کند. برای کلید تکراری، آخرین دیکشنری برنده است.',
    '<b>جست‌وجوی منبع:</b> خود عنصر ← والدها ← <code>Application</code>. نزدیک‌ترین تعریف برنده است.',
    '<b>اسم رنگ بر اساس معنا</b> (<code>Brush.Accent</code>)؛ Style با <code>DynamicResource</code> به آن وصل می‌شود تا در درس ۱۴ تم‌پذیر باشد.',
    '<b>build کلید را نمی‌گیرد.</b> تست متنی ما (کل: ۳۱ تست) این خطا را روی هر سیستمی می‌گیرد؛ دامنه را نمی‌سنجد.'
  ],
  next: 'درس ۱۴: تم روشن و تیره با <code>DynamicResource</code>. <code>Palette.xaml</code> به دو فایل با کلیدهای یکسان تبدیل می‌شود (<code>Light.xaml</code> و <code>Dark.xaml</code>)، با یک چک‌باکس در زمان اجرا عوض می‌شوند، و رنگ پس‌زمینه‌ی OpenGL هم باید همراهشان بشود. (OpenGL از XAML خبر ندارد!)',
  commit: 'lesson-13: ResourceDictionary files merged in App.xaml, named palette, XAML resource-key test',
  tag: 'lesson-13-done',
  verify: [['ok', '✅ API ها با مستندات رسمی (Merged resource dictionaries، XAML resources overview، StaticResource/DynamicResource) بررسی شد'], ['ok', '✅ build بدون خطا و هشدار؛ ۳۱ تست (شامل آزمون جهش: کلید غلط تست را شکست داد) روی لینوکس سبز شد'], ['warn', '🧪 اجرای WPF روی ویندوز انجام نشد: بارگذاری فایل‌های ادغام‌شده هنگام اجرا و حل‌شدن <code>DynamicResource</code> از فایل هم‌ردیف دیده نشد. رفتار StaticResource بین فایل‌های هم‌ردیف ⚠ بررسی نشد']],
  sources: [
    ['Merged resource dictionaries: نحو، ترتیب (آخرین برنده)، مسیر نسبی — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/systems/xaml-resources-merged-dictionaries', 'ok'],
    ['XAML resources overview: دامنه و ترتیب جست‌وجو، ایستا یا پویا — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/systems/xaml-resources-overview', 'ok'],
    ['StaticResource markup extension: بدون ارجاع به رو — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/advanced/staticresource-markup-extension', 'ok'],
    ['DynamicResource markup extension — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/advanced/dynamicresource-markup-extension', 'ok'],
    ['How to: use an application-scope resource dictionary — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/app-development/how-to-use-an-application-scope-resource-dictionary', 'ok'],
    ['Build Action پیش‌فرض (Page) برای XAML در پروژه‌ی SDK-style: از مشاهده‌ی build (فایل‌های baml)، نه از مستندات', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/app-development/wpf-application-resource-content-and-data-files', 'warn']
  ]
},

{
  id: 14, title: 'تم روشن و تیره: DynamicResource و عوض‌کردن دیکشنری در زمان اجرا', minutes: 24, safeAfter: 2,
  hook: 'امروز کنار «Show grid» یک چک‌باکس «Dark theme» می‌آید: با یک کلیک پس‌زمینه، متن‌ها و حتی رنگ صحنه‌ی OpenGL عوض می‌شوند. سه چیز را یاد می‌گیری: دو دیکشنری با <i>کلیدهای یکسان</i>، فرق <code>StaticResource</code> و <code>DynamicResource</code>، و اینکه OpenGL از XAML خبر ندارد. در شبیه‌ساز ببین چرا یک تم با <code>StaticResource</code> «گیر» می‌کند.',
  hookWidget: 'themeSim',
  recap: 'درس ۱۳ را مرور کن: ۱) <code>MergedDictionaries</code> در <code>App.xaml</code>؛ برای کلید تکراری آخری برنده است. ۲) <code>Palette.xaml</code> رنگ‌ها را با نام معنایی دارد و Styleها با <code>DynamicResource</code> می‌خوانندشان. ۳) build کلید غلط را نمی‌گیرد؛ تست متنی می‌گیرد. <details><summary>یادآوری کوتاه</summary>امروز <code>Palette.xaml</code> می‌رود و دو فایل <code>Themes/Dark.xaml</code> و <code>Themes/Light.xaml</code> جایش می‌آیند. <code>App.xaml</code> همیشه یکی از آن‌ها را در «جایگاه صفر» ادغام می‌کند.</details>',
  steps: [
    {
      title: 'یک پالت ثابت ← دو پالت با کلیدهای یکسان', minutes: 5,
      problem: 'می‌خواهیم رنگ‌ها هنگام اجرا عوض شوند. چهار رنگ داریم: پس‌زمینه‌ی پنجره، متن، تأکید (hover) و کم‌رنگ (Paused). هر کدام در تیره و روشن مقدار متفاوت دارد.',
      options: [
        '<b>یک دیکشنری و تغییر <code>Color</code> برس‌ها در کد:</b> ساده به نظر می‌رسد، ولی برس‌ها اشیای مشترک‌اند و قفل‌شدن/Freeze آن‌ها پیچیدگی می‌آورد (⚠ صفحه‌ی Freezable خوانده نشد).',
        '<b>دو دیکشنری با <b>همان کلیدها</b> و عوض‌کردن کل دیکشنری:</b> مستندات: «swapping entire resource dictionaries ... allows you to support application-scope themes, where each theme is encapsulated by a single resource dictionary».',
        '<b>رنگ‌های سیستم (<code>SystemColors</code>):</b> به تم ویندوز وصل می‌شود؛ جالب است ولی «تم خود برنامه» نیست.'
      ],
      choice: 'گزینه‌ی دوم. قرارداد ساده است: <b>هر دو فایل دقیقاً همان کلیدها را دارند؛ فقط مقدارها فرق می‌کند.</b> اگر یکی از کلیدها در یکی از آن‌ها بیفتد، Style آن کلید را هنگام اجرا پیدا نمی‌کند و build هم نمی‌فهمد. تست‌های درس ۱۳ اتحاد کلیدها را (در مجموع فایل‌ها) می‌سنجند و این مورد را نمی‌بینند؛ پس یک تست «دو تم کلیدهای یکسان دارند» می‌نویسیم.',
      code: [
        { file: 'Dark.xaml', place: 'app/TreeMaker/Themes/Dark.xaml (جای Palette.xaml؛ آن را پاک کن)', src: dd(`
<ResourceDictionary xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
                    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">

    <!-- Light.xaml must define exactly the same keys (a test checks it). Only the values differ. -->
    <SolidColorBrush x:Key="Brush.Window" Color="#1E2127" />
    <SolidColorBrush x:Key="Brush.Text" Color="#E6E6E6" />
    <SolidColorBrush x:Key="Brush.Accent" Color="#5AA9FF" />
    <SolidColorBrush x:Key="Brush.Muted" Color="#9AA0A6" />
</ResourceDictionary>`),
          why: 'چهار کلید. <code>Brush.Window</code> و <code>Brush.Text</code> تازه‌اند؛ <code>Accent</code> و <code>Muted</code> از درس ۱۳ آمده‌اند (با مقدارهای روشن‌تر برای زمینه‌ی تیره).' },
        { file: 'Light.xaml', place: 'app/TreeMaker/Themes/Light.xaml (فقط چهار رنگ؛ بقیه‌ی فایل مثل Dark.xaml)', src: dd(`
    <SolidColorBrush x:Key="Brush.Window" Color="#F4F5F7" />
    <SolidColorBrush x:Key="Brush.Text" Color="#1B1B1B" />
    <SolidColorBrush x:Key="Brush.Accent" Color="#0B63C5" />
    <SolidColorBrush x:Key="Brush.Muted" Color="#6B7075" />`),
          why: 'همان کلیدها، مقدارهای روشن. این‌ها را با ابزار کنتراست سنجیدم (تمرین پایین درس).' },
        { file: 'App.xaml', place: 'MergedDictionaries، جایگزین خط Palette', src: dd(`
                <!-- Slot 0 is the theme: ThemeManager replaces exactly this item. Dark is the start theme. -->
                <ResourceDictionary Source="Themes/Dark.xaml" />`),
          why: 'تم همیشه «جایگاه صفر» است و Controls.xaml بعد از آن می‌آید. تم تیره پیش‌فرض است.' },
        { file: 'XamlResourceTests.cs', place: 'همان کلاس: دو متد کمکی (AppDir از AppXaml بیرون کشیده شد)', src: dd(`
    internal static string AppDir()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(dir.FullName, "TreeMaker", "App.xaml"))) dir = dir.Parent!;
        return Path.Combine(dir.FullName, "TreeMaker");
    }

    internal static IEnumerable<string> DefinedKeys(string xaml)
        => Regex.Matches(xaml, "x:Key=\\"([^\\"]+)\\"").Select(m => m.Groups[1].Value);`),
          why: 'رفتار قبلی <code>AppXaml()</code> همان ماند؛ فقط پیدا کردن پوشه جدا شد تا تست تازه هم بتواند از آن استفاده کند.' },
        { file: 'XamlResourceTests.cs', place: 'تست تازه', src: dd(`
    [Fact]
    public void LightAndDarkThemes_DefineExactlyTheSameKeys()
    {
        var light = DefinedKeys(File.ReadAllText(Path.Combine(AppDir(), "Themes", "Light.xaml"))).Order().ToList();
        var dark = DefinedKeys(File.ReadAllText(Path.Combine(AppDir(), "Themes", "Dark.xaml"))).Order().ToList();

        Assert.NotEmpty(light);
        Assert.Equal(light, dark);
    }`),
          why: '<code>NotEmpty</code> مانع می‌شود که با دو فایل خالی «سبز» بشویم. روی واقعیت امتحان کردم: خط <code>Brush.Muted</code> را از Light پاک کردم، تست با <code>Actual: "Brush.Muted"</code> شکست خورد.' }
      ],
      see: '<code>dotnet test --project app/TreeMaker.Tests</code> سبز؛ build سبز. هنوز چیزی روی صفحه عوض نشده (پنجره از تم تیره هیچ رنگی نمی‌خواند). این <b>نقطه‌ی توقف امن</b> است. (🧪 روی ویندوز دیده نشد.)',
      errors: [
        '<code>Palette.xaml</code> را پاک نکرده‌ای ولی از <code>App.xaml</code> برداشته‌ای ← خطایی نمی‌آید؛ فایل بی‌مصرف می‌ماند (و کلیدهایش همچنان در تست «تعریف‌شده» حساب می‌شوند!). پاکش کن.',
        'تست اتحاد کلیدها شکست می‌خورد ← یکی از دو فایل کلیدی کم یا اضافه دارد؛ پیام <code>Expected/Actual</code> فهرست مرتب‌شده را نشان می‌دهد.'
      ],
      widgets: ['guess14a'],
      safe: true
    },
    {
      title: 'DynamicResource، و کنترل‌هایی که رنگ خودشان را دارند', minutes: 5,
      problem: 'حالا Window باید پس‌زمینه و رنگ متن را از تم بگیرد. دو سؤال: ۱) <code>StaticResource</code> یا <code>DynamicResource</code>؟ ۲) آیا همه‌ی کنترل‌ها خودبه‌خود از رنگ متن پنجره پیروی می‌کنند؟',
      options: [
        '<b><code>StaticResource</code>:</b> یک‌بار هنگام بارگذاری حل می‌شود. مستندات: دوباره ارزیابی نمی‌شود؛ پس بعد از عوض‌شدن تم همان رنگ قدیمی می‌ماند.',
        '<b><code>DynamicResource</code>:</b> به‌صورت یک عبارت می‌ماند و هر بار دیکشنری عوض شود دوباره حل می‌شود. مستندات: مناسب «تم‌های برنامه که می‌توانند عوض شوند».'
      ],
      choice: 'گزینه‌ی دوم برای هر چیزی که به تم وابسته است. سؤال دوم: <b>نه.</b> <code>Foreground</code> پنجره به <code>TextBlock</code>ها ارث می‌رسد، ولی مستندات خودش در یک مثال نشان می‌دهد که Style پیش‌فرض <code>CheckBox</code> یک Setter صریح برای <code>Foreground</code> دارد (از <code>SystemColors</code>)؛ پس متن CheckBox پیرو پنجره نیست و باید یک Style ضمنی بگیرد. دکمه، TextBox و Slider را عمداً دست نمی‌زنیم: قالب‌شان رنگ خودش را می‌کشد و تم‌دارکردن درست‌شان کار ControlTemplate (درس ۲۱) است. (⚠ ظاهر واقعی روی ویندوز را ندیدم.)',
      code: [
        { file: 'MainWindow.xaml', place: 'سر Window، بعد از Height', src: dd(`
        Title="TreeMaker" Width="1000" Height="650"
        Background="{DynamicResource Brush.Window}" Foreground="{DynamicResource Brush.Text}">`),
          why: 'دو ویژگی با <code>DynamicResource</code>. <code>Foreground</code> به همه‌ی <code>TextBlock</code>های داخل ارث می‌رسد.' },
        { file: 'Controls.xaml', place: 'زیر Style دکمه', src: dd(`
    <!-- CheckBox keeps its own Foreground from the default style, so it needs one explicit setter to follow the theme. -->
    <Style TargetType="CheckBox">
        <Setter Property="VerticalAlignment" Value="Center" />
        <Setter Property="Foreground" Value="{DynamicResource Brush.Text}" />
    </Style>`),
          why: 'هم متن را تم‌پذیر می‌کند و هم <code>VerticalAlignment="Center"</code> را از «Show grid» برمی‌دارد (همان تکرارزدایی درس ۱۲).' },
        { file: 'MainWindow.xaml', place: 'ردیف اول، جایگزین CheckBox «Show grid»', src: dd(`
            <CheckBox Content="Show grid" Margin="16,0,0,0" IsChecked="{Binding ShowGrid}" />
            <CheckBox Content="Dark theme" Margin="16,0,0,0" IsChecked="{Binding IsDarkTheme}" />`),
          why: 'چک‌باکس تازه به <code>IsDarkTheme</code> بسته است؛ این ویژگی را در قدم ۴ می‌سازیم. (تا آن‌جا build نمی‌شود.)' }
      ],
      see: 'تا قدم ۴ ویژگی <code>IsDarkTheme</code> وجود ندارد و Binding بی‌صدا شکست می‌خورد (برنامه بالا می‌آید ولی چک‌باکس کاری نمی‌کند؛ ⚠ رفتار دقیق Binding ناموفق خوانده نشد). این را در قدم‌های بعد کامل می‌کنیم؛ نقطه‌ی توقف امن بعد از قدم ۳ است.',
      errors: [
        'متن چک‌باکس روی پس‌زمینه‌ی تیره سیاه می‌ماند ← Style ضمنی <code>CheckBox</code> ننوشته‌ای.',
        'تم عوض می‌شود ولی بعضی رنگ‌ها نه ← جایی هنوز <code>StaticResource</code> یا رنگ ثابت می‌خوانی؛ همه‌ی <code>Brush.*</code> باید <code>DynamicResource</code> باشند.',
        'رنگ درخشان «Paused» روی روشن خوانا نیست ← کنتراست را بسنج (تمرین).'
      ],
      widgets: ['guess14b'],
      safe: false
    },
    {
      title: 'دو دنیا: OpenGL از XAML خبر ندارد', minutes: 5,
      problem: 'پنجره تم عوض می‌کند، ولی ناحیه‌ی سه‌بعدی را OpenGL می‌کشد و رنگ پس‌زمینه‌اش را <code>GL.ClearColor(0.12f, ...)</code> داده‌ایم. هیچ برس XAML به آن نمی‌رسد؛ در حالت روشن یک مستطیل تیره‌ی عجیب می‌ماند.',
      options: [
        '<b>خواندن رنگ از <code>Application.Current.Resources</code> داخل <code>OnRender</code>:</b> رندر به WPF وابسته می‌شود و هر فریم دنبال منبع می‌گردد.',
        '<b>تصمیم در Core، به‌صورت عدد:</b> یک تابع خالص <code>Background(bool dark)</code> رنگ را برمی‌گرداند؛ پنجره آن را یک‌بار موقع تغییر تم نگه می‌دارد (Push، درس ۱۱) و رندر فقط می‌خواند.'
      ],
      choice: 'گزینه‌ی دوم. هر دو دنیا یک «تصمیم» را می‌گیرند (تیره یا روشن) ولی با زبان خودشان: WPF با دیکشنری، OpenGL با عدد. تصمیم از <code>ViewModel</code> می‌آید و رنگ OpenGL یک تابع خالص در Core است، پس تست‌پذیر. مقدار تیره همان رنگی است که از درس ۱ داشتیم، پس برنامه در حالت پیش‌فرض عوض نشده. یک ضعف: رنگ خطوط گرید ثابت است؛ روی زمینه‌ی روشن کم‌رنگ‌تر دیده می‌شود (⚠ ندیده‌ام).',
      code: [
        { file: 'ScenePalette.cs', place: 'فایل جدید app/TreeMaker.Core/Rendering/ScenePalette.cs', src: dd(`
using OpenTK.Mathematics;

namespace TreeMaker.Rendering;

// The viewport is drawn by OpenGL, so it cannot use XAML brushes. The same
// light/dark decision lives here as plain numbers, which also makes it testable.
public static class ScenePalette
{
    public static Vector3 Background(bool dark)
        => dark ? new Vector3(0.12f, 0.13f, 0.16f) : new Vector3(0.93f, 0.94f, 0.96f);
}`),
          why: 'بدون WPF و GL: در Core می‌نشیند. <code>Vector3</code> از <code>OpenTK.Mathematics</code> است که Core از قبل دارد.' },
        { file: 'MainWindow.xaml.cs', place: 'فیلد جدید و OnRender', src: dd(`
    private Vector3 _background; // GL clear colour: OpenGL cannot read XAML resources
        GL.ClearColor(_background.X, _background.Y, _background.Z, 1f);`),
          why: 'فیلد جایگزین سه عدد ثابت. رندر فقط می‌خواند و هرگز عوضش نمی‌کند (مثل ارتفاع مکعب در درس ۱۱).' },
        { file: 'ScenePaletteTests.cs', place: 'فایل جدید app/TreeMaker.Tests/ScenePaletteTests.cs (دو تست)', src: dd(`
    [Fact]
    public void DarkBackground_IsDarkerThanLight()
        => Assert.True(Brightness(ScenePalette.Background(true)) < Brightness(ScenePalette.Background(false)));

    [Fact]
    public void DarkBackground_IsTheColourTheSceneAlwaysHad()
        => Assert.Equal(new Vector3(0.12f, 0.13f, 0.16f), ScenePalette.Background(true));

    private static float Brightness(Vector3 c) => (c.X + c.Y + c.Z) / 3f;`),
          why: 'تست دوم «رفتار قدیمی را قفل می‌کند»: تا کسی عمداً رنگ تیره را عوض نکند، شکست می‌خورد.' }
      ],
      see: 'build و تست سبز (فیلد هنوز با ViewModel وصل نیست و <code>_background</code> صفر است: صحنه تا قدم ۴ سیاه می‌شود). این را در قدم بعد جبران می‌کنیم؛ برای همین بین قدم ۳ و ۴ برنامه را اجرا نکن.',
      errors: [
        'صحنه سیاه است ← <code>_background</code> مقدار نگرفته: <code>ApplyTheme()</code> را در سازنده صدا نزده‌ای (قدم ۴).',
        'تست رنگ پیش‌فرض می‌افتد ← عددها را با <code>0.12f, 0.13f, 0.16f</code> دقیق مقایسه می‌کنیم؛ اگر عمداً عوض کردی، تست را هم عوض کن.'
      ],
      widgets: ['diag14'],
      safe: false
    },
    {
      title: 'عوض‌کردن در لحظه: ViewModel، Observer و ThemeManager', minutes: 7,
      problem: 'چک‌باکس باید تم را عوض کند. «وضعیت» (تیره یا نه) جایش ViewModel است؛ «اجرا» (عوض‌کردن دیکشنری و رنگ OpenGL) کار View است، چون به WPF و GL وابسته است.',
      options: [
        '<b>Click در code-behind:</b> کار می‌کند ولی وضعیت در View می‌ماند و تست‌پذیر نیست.',
        '<b>ویژگی در ViewModel + Observer در View:</b> همان الگوی درس ۱۱: ViewModel وضعیت را می‌گوید و View گوش می‌دهد.'
      ],
      choice: 'گزینه‌ی دوم. کلاس کوچک <code>ThemeManager</code> فقط یک کار دارد: جایگاه صفر <code>MergedDictionaries</code> را با دیکشنری تازه عوض کند. سه عادت درس ۱۱ اینجا هم هست: فیلتر با <code>nameof</code>، اعمال مقدار اولیه در سازنده (چون Observer فقط «تغییر» می‌گیرد) و <code>ViewModel</code> که هیچ چیز از WPF نمی‌داند. صادقانه: ⚠ این‌که عوض‌کردن <i>یک عضو</i> از <code>MergedDictionaries</code> همه‌ی <code>DynamicResource</code>ها را به‌روز می‌کند را روی ویندوز ندیدم؛ مستندات فقط می‌گوید عوض‌کردن دیکشنری‌های برنامه تم را می‌سازد و <code>DynamicResource</code> برای همین است. ⚠ آدرس نسبی (<code>Uri</code> نسبی) در کد هم از دانش عمومی است؛ اگر روی ویندوز کار نکرد، آدرس pack را امتحان کن.',
      code: [
        { file: 'SceneViewModel.cs', place: 'زیر ShowGrid', src: dd(`
    [ObservableProperty]
    public partial bool IsDarkTheme { get; set; } = true; // the View swaps the theme dictionary and the GL clear colour`),
          why: 'همان الگوی درس ۱۰. پیش‌فرض تیره است (هم‌سو با <code>App.xaml</code>).' },
        { file: 'ThemeManager.cs', place: 'فایل جدید app/TreeMaker/Themes/ThemeManager.cs', src: dd(`
using System.Windows;

namespace TreeMaker.Themes;

public static class ThemeManager
{
    // MergedDictionaries[0] is always the theme (see App.xaml), so we replace exactly that item.
    public static void Apply(bool dark)
    {
        var uri = new Uri($"Themes/{(dark ? "Dark" : "Light")}.xaml", UriKind.Relative);
        Application.Current.Resources.MergedDictionaries[0] = new ResourceDictionary { Source = uri };
    }
}`),
          why: 'در پروژه‌ی WPF می‌ماند (<code>Application</code>، <code>ResourceDictionary</code>). فقط ۱۰ خط و یک مسئولیت.' },
        { file: 'MainWindow.xaml.cs', place: 'سازنده، OnViewModelChanged و متد جدید', src: dd(`
        ApplyTheme(); // same rule for the theme
        if (e.PropertyName == nameof(SceneViewModel.IsDarkTheme)) ApplyTheme();

    private void ApplyTheme()
    {
        ThemeManager.Apply(_vm.IsDarkTheme); // WPF side: swap the dictionary
        _background = ScenePalette.Background(_vm.IsDarkTheme); // GL side: same decision, as numbers
    }`),
          why: 'دو خط اول در جای خودشان در سازنده و <code>OnViewModelChanged</code> می‌روند (با <code>using TreeMaker.Themes;</code> بالای فایل)؛ متد زیرشان تازه است. هر دو دنیا در یک متد هماهنگ می‌شوند.' },
        { file: 'SceneViewModelTests.cs', place: 'تست تازه', src: dd(`
    [Fact]
    public void DarkTheme_IsTheDefault_AndChangingItIsAnnounced()
    {
        var vm = new SceneViewModel();
        var names = new List<string?>();
        vm.PropertyChanged += (_, e) => names.Add(e.PropertyName);

        vm.IsDarkTheme = false;

        Assert.Equal(new[] { "IsDarkTheme" }, names);
        Assert.True(new SceneViewModel().IsDarkTheme);
    }`),
          why: 'قرارداد ViewModel–View: نام ویژگی و پیش‌فرض.' }
      ],
      see: '<code>dotnet build app/TreeMaker/TreeMaker.csproj -p:EnableWindowsTargeting=true</code> ← سبز، ۰ هشدار. <code>dotnet test --project app/TreeMaker.Tests</code> ← <code>succeeded: 35</code> (۳۱ قبلی + ۴ جدید؛ با تمرین موقت ۳۷). روی ویندوز باید ببینی: «Dark theme» را بردار ← پنجره و صحنه روشن می‌شوند؛ بگذار ← برمی‌گردند؛ دکمه‌ها و TextBox ظاهر سیستم را نگه می‌دارند. (🧪 روی ویندوز دیده نشد.)',
      errors: [
        'چک‌باکس کار می‌کند ولی صحنه‌ی OpenGL عوض نمی‌شود ← <code>_background</code> را در <code>ApplyTheme()</code> به‌روز نکرده‌ای، یا <code>GL.ClearColor</code> هنوز عددهای ثابت دارد.',
        'پنجره بدون تم بالا می‌آید ← <code>ApplyTheme()</code> را در سازنده صدا نزده‌ای؛ Observer مقدار اولیه را خبر نمی‌دهد (درس ۱۱). دیکشنری شروع در <code>App.xaml</code> تیره است و فقط به این دلیل که پیش‌فرض ViewModel هم تیره است «اتفاقاً» درست می‌ماند.',
        '<code>ArgumentOutOfRangeException</code> در <code>ThemeManager</code> ← <code>MergedDictionaries[0]</code> وجود ندارد: <code>App.xaml</code> دیکشنری ادغام‌شده ندارد.'
      ],
      widgets: ['order14'],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: تست کنتراست متن در هر دو تم',
    task: 'رنگ متن باید روی پس‌زمینه خوانا باشد. با فرمول کنتراست WCAG یک تست بنویس که برای هر دو تم (<code>Dark</code> و <code>Light</code>) نسبت <code>Brush.Text</code> به <code>Brush.Window</code> را بخواند و مطمئن شود حداقل <code>4.5</code> است. فکر کن: چرا این را در تست می‌گذاریم و در چشم‌دیدن نمی‌ماند؟',
    hints: [
      'رنگ را با Regex از فایل بخوان: <code>x:Key="Brush.Text" Color="#RRGGBB"</code>.',
      'روشنایی نسبی: هر کانال را به ۰..۱ ببر، اگر <code>≤ 0.04045</code> است بر ۱۲.۹۲ تقسیم کن وگرنه <code>((c+0.055)/1.055)^2.4</code>؛ بعد <code>0.2126 R + 0.7152 G + 0.0722 B</code>.',
      'نسبت = <code>(روشن‌تر + 0.05) / (تیره‌تر + 0.05)</code>.'
    ],
    answerFile: 'ThemeContrastTests.cs',
    answer: dd(`
static double Lum(string hex)
{
    double Lin(int i) { var c = Convert.ToInt32(hex.Substring(i, 2), 16) / 255.0; return c <= 0.04045 ? c / 12.92 : Math.Pow((c + 0.055) / 1.055, 2.4); }
    return 0.2126 * Lin(1) + 0.7152 * Lin(3) + 0.0722 * Lin(5);
}

[Theory, InlineData("Dark"), InlineData("Light")]
public void Text_OnWindow_HasContrastOf4_5(string theme)
{
    var xaml = File.ReadAllText(Path.Combine(XamlResourceTests.AppDir(), "Themes", theme + ".xaml"));
    string Hex(string key) => Regex.Match(xaml, $"x:Key=\\"{key}\\" Color=\\"(#[0-9A-Fa-f]{{6}})\\"").Groups[1].Value;
    var (a, b) = (Lum(Hex("Brush.Text")), Lum(Hex("Brush.Window")));
    Assert.True((Math.Max(a, b) + 0.05) / (Math.Min(a, b) + 0.05) >= 4.5);
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ موقتاً گذاشته و اجرا شد (۳۷ تست سبز). نسبت‌های واقعی: تیره: متن ۱۲٫۹۲، Accent ‏۶٫۵۷، Muted ‏۶٫۱۱؛ روشن: متن ۱۵٫۷۹، Accent ‏۵٫۳۴، <b>Muted ‏۴٫۵۸ (کمی بالای حد)</b>. فرمول از WCAG 2.1 (که ثابت <code>0.04045</code> در آن پس از ۲۰۲۱ اصلاح شده؛ نسخه‌ی قدیمی <code>0.03928</code> بود).'
  },
  quiz: [
    { q: 'چرا رنگ‌های Style را با <code>DynamicResource</code> می‌خوانیم، نه <code>StaticResource</code>؟', o: ['چون با <code>StaticResource</code> بعد از عوض‌شدن تم دوباره ارزیابی نمی‌شود و رنگ قدیمی می‌ماند', 'چون <code>DynamicResource</code> هیچ‌وقت خطا نمی‌دهد', 'چون <code>StaticResource</code> در Style مجاز نیست'], a: 0, e: 'مستندات: ارجاع ایستا هنگام بارگذاری حل می‌شود و دوباره ارزیابی نمی‌شود؛ پویا برای «تم‌های سطح برنامه که می‌توانند عوض شوند» است. شبیه‌ساز بالای درس همین را نشان می‌دهد.' },
    { q: 'چرا رنگ پس‌زمینه‌ی صحنه را در <code>ScenePalette</code> (Core) به‌صورت عدد نگه داشتیم؟', o: ['چون OpenGL برس‌های XAML را نمی‌شناسد، و تابع خالص تست‌پذیر است', 'چون XAML رنگ‌های روشن را پشتیبانی نمی‌کند', 'چون <code>GL.ClearColor</code> فقط یک‌بار قابل صدا زدن است'], a: 0, e: 'دو دنیا، یک تصمیم: WPF با دیکشنری، OpenGL با عدد. تصمیم از <code>IsDarkTheme</code> می‌آید و <code>ScenePalette</code> در Core بدون WPF تست می‌شود.' },
    { q: 'چرا تست «Light و Dark کلیدهای یکسان دارند» لازم است، با اینکه تست «هر ارجاع تعریف دارد» هم داریم؟', o: ['چون آن تست کلیدها را از <b>همه‌ی</b> فایل‌ها با هم جمع می‌کند؛ کلیدی که فقط در یک تم افتاده در جمع دیده می‌شود و گم‌شدنش پنهان می‌ماند', 'چون تست اول Light را نمی‌خواند', 'چون این‌ها یک تست‌اند'], a: 0, e: 'اگر <code>Brush.Muted</code> فقط در Dark باشد، اتحاد کلی «تعریف‌شده» می‌گوید همه‌چیز هست، ولی با تم روشن آن کلید نیست. تست اتحاد دقیقاً همین را می‌گیرد (آزمون جهش را انجام دادیم).' }
  ],
  summary: [
    '<b>یک تم = یک دیکشنری.</b> هر دو فایل <b>همان کلیدها</b> را دارند؛ <code>App.xaml</code> یکی را در جایگاه صفر ادغام می‌کند و <code>ThemeManager</code> آن را عوض می‌کند.',
    '<b><code>DynamicResource</code></b> برای هرچه به تم وابسته است؛ <code>StaticResource</code> بعد از بارگذاری دوباره حل نمی‌شود.',
    '<b>کنترل‌هایی که رنگ خودشان را می‌کشند</b> (دکمه، TextBox) با Style ساده تم نمی‌گیرند؛ آن‌ها کار ControlTemplate هستند (درس ۲۱).',
    '<b>OpenGL از XAML خبر ندارد:</b> تصمیم در ViewModel، رنگ XAML در دیکشنری، رنگ GL در تابع خالص Core. ۳۵ تست سبز.'
  ],
  next: 'درس ۱۵ (شروع فاز D): تنه‌ی درخت. به‌جای مکعب، یک استوانه‌ی پارامتری می‌سازیم: حلقه‌ها، ایندکس‌ها و نرمال‌ها. همه‌ی کار در Core است و روی لینوکس تست می‌شود؛ پارامتر «تعداد ضلع» را با همان الگوی Push درس ۱۱ به صحنه می‌رسانیم. (فاز C تمام شد.)',
  commit: 'lesson-14: light and dark themes (DynamicResource), ThemeManager, ScenePalette in Core, theme tests',
  tag: 'lesson-14-done',
  verify: [['ok', '✅ API ها با مستندات رسمی (DynamicResource، XAML resources، application-scope dictionary، WCAG 2.1) بررسی شد'], ['ok', '✅ build بدون خطا و هشدار؛ ۳۵ تست سبز (آزمون جهش: حذف یک کلید از Light تست اتحاد را شکست داد)؛ تمرین کنتراست جداگانه اجرا شد'], ['warn', '🧪 اجرای WPF روی ویندوز انجام نشد: عوض‌شدن واقعی تم، به‌روزشدن DynamicResource با جایگزینی یک عضو MergedDictionaries، Uri نسبی در کد و ظاهر کنترل‌های سیستمی در تم تیره ⚠ دیده نشد']],
  sources: [
    ['DynamicResource markup extension — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/advanced/dynamicresource-markup-extension', 'ok'],
    ['XAML resources overview: چه وقت ایستا و چه وقت پویا (تم‌های برنامه) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/systems/xaml-resources-overview', 'ok'],
    ['How to: use an application-scope resource dictionary (عوض‌کردن کل دیکشنری برای تم) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/app-development/how-to-use-an-application-scope-resource-dictionary', 'ok'],
    ['Styles and templates: Style پیش‌فرض CheckBox با Setter صریح Foreground (مثال مستندات) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/controls/styles-templates-overview', 'ok'],
    ['WCAG 2.1: نسبت کنتراست (L1+0.05)/(L2+0.05)، روشنایی نسبی، حداقل ۴٫۵:۱؛ توجه: ثابت ۰٫۰۴۰۴۵ پس از مه ۲۰۲۱ اصلاح شد — W3C', 'https://www.w3.org/TR/WCAG21/', 'ok'],
    ['Freezable Objects (برس‌های مشترک و Freeze) — صفحه خوانده نشد، فقط به‌عنوان دلیل «احتیاط» نام برده شد', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/advanced/freezable-objects-overview', 'warn'],
    ['جایگزینی یک عضو MergedDictionaries و Uri نسبی در کد: از دانش عمومی، تأییدنشده روی ویندوز', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.resourcedictionary.source', 'warn']
  ]
}
,
{
  id: 15, title: 'تنه‌ی درخت: استوانه‌ی پارامتری و بازسازی مش با «پرچم کثیف»', minutes: 24, safeAfter: 3,
  hook: 'امروز اولین تکه‌ی «درخت واقعی» ساخته می‌شود: یک استوانه‌ی قهوه‌ای که تعداد ضلعش را با اسلایدر عوض می‌کنی. سه چیز یاد می‌گیری: رأس‌ها را با حلقه و فرمول بساز، جهت مثلث‌ها را با تست ثابت کن، و بدان چرا اسلایدر نباید مستقیم به OpenGL دست بزند. در دمو ببین تعداد رأس و ایندکس با تعداد ضلع چطور رشد می‌کند.',
  hookWidget: 'cylSim',
  recap: 'درس ۱۴ را مرور کن: ۱) تصمیم «تیره یا روشن» در ViewModel است؛ هم دیکشنری XAML و هم رنگ OpenGL از آن می‌آیند. ۲) <code>MainWindow</code> با رویداد <code>PropertyChanged</code> خبردار می‌شود (Observer). ۳) از درس ۴: <code>MeshData</code> فقط داده است و <code>IndexedMesh</code> آن را به GPU می‌برد. <details><summary>یادآوری کوتاه</summary>امروز همان الگوی Observer را برای مش به کار می‌بریم، ولی با یک تفاوت مهم: ساختن مش به GPU نیاز دارد و GPU فقط داخل <code>OnRender</code> در دسترس است.</details>',
  steps: [
    {
      title: 'حلقه‌ی کناره: رأس‌ها با فرمول', minutes: 4,
      problem: 'می‌خواهیم یک استوانه با <code>segments</code> ضلع بسازیم که روی شبکه (y = 0) بایستد. در درس ۴ مکعب را با دست نوشتیم (۲۴ رأس)؛ برای ۳۲ ضلع دیگر نمی‌شود دست‌نویس کرد.',
      options: [
        '<b>هر رأس یک‌بار و نرمال مشترک بین کناره و درپوش:</b> رأس کمتر، ولی روی لبه‌ی بالا نرمال یا افقی است یا عمودی؛ هر دو را نمی‌شود با یک نرمال داشت، پس نور لبه را خراب می‌کند.',
        '<b>دو حلقه‌ی رأس برای کناره (پایین و بالا) با نرمال افقی و رو به بیرون، و رأس‌های جدا برای درپوش‌ها:</b> دقیقاً همان منطق مکعب درس ۴ (نرمال متفاوت = رأس جدا).',
        '<b>یک حلقه‌ی بالا و یک «فن» مثلثی:</b> برای مخروط خوب است، برای استوانه‌ی کناره‌دار کافی نیست.'
      ],
      choice: 'گزینه‌ی دوم. قانون درس ۴ همچنان برقرار است: <b>رأسی که نرمال دیگری می‌خواهد، رأس دیگری است.</b> کناره: نرمال افقی = جهت شعاع، یعنی <code>(cos a, 0, sin a)</code>. این بردار همان‌جا <i>طول ۱</i> دارد و موقعیت رأس فقط <code>n × radius</code> است؛ پس یک بردار دو کار می‌کند.',
      code: [
        { file: 'Primitives.cs', place: 'داخل کلاس <code>Primitives</code>، زیر <code>Cube</code> (app/TreeMaker.Core/Rendering/)', src: dd(`
public static MeshData Cylinder(int segments = 12, float radius = 0.5f, float height = 1f)
{
    ArgumentOutOfRangeException.ThrowIfLessThan(segments, 3); // fewer than 3 sides cannot enclose a volume
    var v = new List<float>();
    var i = new List<uint>();
    AddSide(v, i, segments, radius, height);
    AddCap(v, i, segments, radius, 0f, -1f);     // bottom cap: normal -Y
    AddCap(v, i, segments, radius, height, 1f);  // top cap: normal +Y
    return new MeshData(v.ToArray(), i.ToArray());
}`),
          why: 'اسکلت کار: کناره، درپوش پایین (نرمال −Y)، درپوش بالا (نرمال +Y). <code>ThrowIfLessThan</code> (از .NET 8) به‌جای <code>if</code> و <code>throw</code> دست‌نویس؛ با کمتر از ۳ ضلع حجمی وجود ندارد.' },
        { file: 'Primitives.cs', place: 'زیر <code>Cylinder</code>', src: dd(`
private static void Add(List<float> v, Vector3 p, Vector3 n) => v.AddRange(new[] { p.X, p.Y, p.Z, n.X, n.Y, n.Z });`),
          why: 'یک رأس = ۶ عدد (موقعیت + نرمال)، همان قرارداد <code>MeshData</code>. اسم کوتاه یعنی حلقه‌ها خوانا می‌مانند.' },
        { file: 'Primitives.cs', place: 'داخل <code>AddSide</code> (خط ایندکس در قدم ۲ می‌آید)', src: dd(`
for (int k = 0; k < segments; k++)
{
    float a = MathHelper.TwoPi * k / segments;
    var n = new Vector3(MathF.Cos(a), 0f, MathF.Sin(a)); // outward and horizontal
    Add(v, n * radius, n);                               // vertex 2k: bottom ring
    Add(v, n * radius + new Vector3(0f, height, 0f), n); // vertex 2k+1: top ring
}`),
          why: 'هر ضلع دو رأس می‌دهد: <b>پایین</b> در شماره‌ی <code>2k</code> و <b>بالا</b> در <code>2k+1</code>. این قاعده‌ی شماره‌گذاری در قدم بعد همه‌چیز را ساده می‌کند. <code>MathHelper.TwoPi</code> از OpenTK است.' }
      ],
      see: 'هنوز نمی‌شود build کرد: <code>AddSide</code> و <code>AddCap</code> کامل نیستند. اگر کامپایلر از <code>AddCap</code> شکایت کرد، طبیعی است؛ قدم ۳ آن را می‌سازد.',
      errors: [
        '<code>CS0103: AddSide does not exist</code> ← هنوز متد را ننوشته‌ای؛ امضای کامل در قدم ۲ و فایل <code>/app</code> هست.',
        '<code>using OpenTK.Mathematics;</code> بالای <code>Primitives.cs</code> از درس ۴ هست؛ اگر <code>MathHelper</code> قرمز شد، آن را بررسی کن.',
        'استوانه‌ی «چاق» یا «بلند» نشد؟ پارامترها را جابه‌جا نداده باشی: ترتیب <code>(segments, radius, height)</code>.'
      ],
      widgets: ['guess15a']
    },
    {
      title: 'ایندکس‌ها و جهت مثلث‌ها (Winding)', minutes: 5,
      problem: 'رأس‌ها آماده‌اند؛ حالا باید بگوییم کدام سه‌تا یک مثلث می‌سازند. هر ضلع یک «چهارضلعی» بین دو حلقه است، یعنی دو مثلث. ترتیب سه رأس تعیین می‌کند مثلث از کدام سو «جلو» حساب شود.',
      options: [
        '<b>جهت را حدسی انتخاب کن و با چشم بررسی کن:</b> ما Cull Face را روشن نکرده‌ایم، پس خطا دیده نمی‌شود و بعداً (درس ۲۶) غافلگیر می‌شویم.',
        '<b>قاعده‌ی «پادساعتگرد از بیرون» و تست خودکار:</b> ضرب خارجی <code>(B−A)×(C−A)</code> باید هم‌جهت نرمال باشد. درس ۴ همین قاعده را برای مکعب داشت.',
        '<b>هر مثلث را دوبار بکش (هر دو جهت):</b> هزینه‌ی دوبرابر و نرمال‌ها باز هم برای یک سو درست‌اند.'
      ],
      choice: 'گزینه‌ی دوم. طبق مستندات OpenGL «پیش‌فرض: مثلث‌های پادساعتگرد در مختصات پنجره روبه‌رو هستند» (<code>glFrontFace</code>، مقدار اولیه <code>GL_CCW</code>). حذف پشت مثلث‌ها (<code>GL_CULL_FACE</code>) فعلاً خاموش است، پس اشتباه در جهت امروز دیده نمی‌شود؛ ولی تست آن را می‌گیرد.',
      code: [
        { file: 'Primitives.cs', place: 'داخل حلقه‌ی <code>AddSide</code>، بعد از دو <code>Add</code>', src: dd(`
uint b0 = (uint)(2 * k), b1 = (uint)(2 * ((k + 1) % segments)); // % wraps the last quad to the first ring
i.AddRange(new[] { b0, b1 + 1, b1, b0, b0 + 1, b1 + 1 });`),
          why: '<code>b0</code> رأس پایین ضلع فعلی و <code>b1</code> رأس پایین ضلع بعدی است (بالایشان یکی بیشتر). <code>%</code> باعث می‌شود ضلع آخر به حلقه‌ی اول وصل شود؛ بدون آن یک شکاف می‌ماند. مثلث اول <code>(b0، بالای b1، b1)</code> و دوم <code>(b0، بالای b0، بالای b1)</code> است؛ ترتیبی که با ضرب خارجی «بیرون‌رو» از کار درآمد.' }
      ],
      see: 'هنوز build نمی‌شود (<code>AddCap</code> نیست). ولی در قدم ۴ یک تست داریم که اگر این ترتیب را برعکس کنی دقیقاً می‌گوید «triangle N faces inward».',
      errors: [
        '<b>یک شکاف در استوانه</b> (یک ضلع کم) ← <code>% segments</code> را فراموش کرده‌ای.',
        'نور درون استوانه تاریک و بیرون روشن است ← ترتیب سه رأس برعکس است (تست جهت می‌گیردش).',
        '<code>uint</code> و <code>int</code>: ایندکس‌ها باید <code>uint</code> باشند چون <code>MeshData.Indices</code> و <code>DrawElementsType.UnsignedInt</code> این‌طور هستند.'
      ],
      widgets: ['windSim']
    },
    {
      title: 'درپوش‌ها: رأس جدا و مثلث‌های فن', minutes: 4,
      problem: 'سطح بالا و پایین یک دایره‌ی تخت‌اند. اگر آن‌ها را با رأس‌های کناره بسازیم، نرمال افقی روی سطح تخت می‌افتد و نور غلط می‌شود.',
      options: [
        '<b>رأس‌های کناره را برای درپوش هم استفاده کن:</b> نرمال افقی روی سطح بالایی = نور غلط (همان خطای رأس مشترک در مکعب).',
        '<b>یک مرکز و یک حلقه‌ی رأس تازه با نرمال ±Y، و مثلث‌های «فن» (مرکز، رأس k، رأس k+۱):</b> هر درپوش <code>s+۱</code> رأس و <code>s</code> مثلث.',
        '<b>یک چندضلعی بزرگ و تقسیم‌کننده‌ی خودکار (triangulation):</b> برای شکل دلخواه لازم است؛ برای دایره‌ی محدب، فن کافی است.'
      ],
      choice: 'گزینه‌ی دوم. چون چندضلعی محدب است، فن از مرکز همیشه درست است. <b>جهت</b> به رو به بالا یا پایین بودن بستگی دارد: برای نرمال +Y ترتیب را معکوس می‌کنیم. یک تابع برای هر دو درپوش، با پارامتر <code>ny</code>.',
      code: [
        { file: 'Primitives.cs', place: 'متد کامل <code>AddCap</code>', src: dd(`
private static void AddCap(List<float> v, List<uint> i, int segments, float radius, float y, float ny)
{
    uint center = (uint)(v.Count / 6);
    Add(v, new Vector3(0f, y, 0f), new Vector3(0f, ny, 0f));
    for (int k = 0; k < segments; k++)
    {
        float a = MathHelper.TwoPi * k / segments;
        Add(v, new Vector3(MathF.Cos(a) * radius, y, MathF.Sin(a) * radius), new Vector3(0f, ny, 0f));
        uint p0 = center + 1 + (uint)k, p1 = center + 1 + (uint)((k + 1) % segments);
        i.AddRange(ny > 0f ? new[] { center, p1, p0 } : new[] { center, p0, p1 }); // winding flips with the facing
    }
}`),
          why: '<code>v.Count / 6</code> شماره‌ی رأس بعدی است (هر رأس ۶ عدد)، پس مرکز درپوش شماره‌ی درست را می‌گیرد، چه درپوش اول چه دوم. <code>ny</code> هم جای درپوش را (پایین یا بالا) و هم جهت مثلث‌ها را تعیین می‌کند.' }
      ],
      see: '<code>dotnet build app/TreeMaker.Core/TreeMaker.Core.csproj</code> باید با ۰ خطا و ۰ هشدار سبز شود. این <b>نقطه‌ی توقف امن</b> است؛ هنوز چیزی روی صفحه نیست.',
      errors: [
        'درپوش از بیرون «شفاف» دیده می‌شود (فقط داخلش پیداست) ← ترتیب <code>p0/p1</code> برعکس است.',
        'ایندکس بیرون از آرایه (در اجرا: صفحه‌ی خالی یا خطای درایور) ← <code>center</code> را با <code>v.Count</code> <b>قبل از</b> اضافه‌کردن مرکز بگیر، نه بعدش.',
        '<code>ny</code> را عدد صحیح گرفتی؟ <code>float</code> باشد تا مستقیم نرمال شود.'
      ],
      safe: true
    },
    {
      title: 'تست‌های خالص: شمارش، بازه و جهت', minutes: 4,
      problem: 'اجرای WPF روی هر لینوکسی ممکن نیست، ولی ریاضی استوانه بدون GL است. بیایید ثابت کنیم درست است، برای هر تعداد ضلع.',
      options: [
        '<b>فقط یک مقدار (۱۲) را امتحان کن:</b> باگ‌های «ضلع آخر» اغلب فقط با اعداد خاص دیده می‌شوند.',
        '<b>تست پارامتری (<code>Theory</code>) با چند عدد مرزی (۳، ۸، ۳۲) و تست‌های ویژگی (جهت، بازه):</b> یک قانون، چند ورودی.',
        '<b>مقایسه با یک فایل OBJ از Blender:</b> خوب است ولی هنوز parser نداریم (درس ۴۰).'
      ],
      choice: 'گزینه‌ی دوم. <b>۳</b> کوچک‌ترین حالت مجاز است، <b>۳۲</b> بزرگ‌ترین مقدار اسلایدر، و <b>۸</b> یک مقدار میانی. دو تست مهم: شمارش با فرمول (<code>4s+2</code> رأس، <code>12s</code> ایندکس) و جهت مثلث با ضرب خارجی.',
      code: [
        { file: 'CylinderTests.cs', place: 'تست شمارش (app/TreeMaker.Tests/)', src: dd(`
[Theory]
[InlineData(3)]
[InlineData(8)]
[InlineData(32)]
public void Cylinder_VertexAndIndexCountsFollowTheFormula(int s)
{
    var m = Primitives.Cylinder(s);
    Assert.Equal((4 * s + 2) * 6, m.Vertices.Length); // side 2s + two caps of (s + 1) each
    Assert.Equal(12 * s, m.Indices.Length);           // side 2 triangles per segment + 2 caps of 1 triangle per segment
}`),
          why: 'فرمول را از شمارش دستی بیرون کشیدیم: کناره <code>2s</code> رأس، هر درپوش <code>s+1</code>. اگر کسی بعداً درپوش را بردارد یا رأس اضافه کند، این تست می‌افتد.' },
        { file: 'CylinderTests.cs', place: 'تست جهت (بدنه‌ی حلقه)', src: dd(`
for (int t = 0; t < m.Indices.Length; t += 3)
{
    uint a = m.Indices[t], b = m.Indices[t + 1], c = m.Indices[t + 2];
    var geometric = Vector3.Cross(Pos(m, b) - Pos(m, a), Pos(m, c) - Pos(m, a));
    Assert.True(Vector3.Dot(geometric, Normal(m, a)) > 0f, $"triangle {t / 3} faces inward");
}`),
          why: 'ضرب خارجی دو لبه، «نرمال هندسی» مثلث است. اگر با نرمال رأس هم‌جهت نباشد (ضرب داخلی ≤ ۰)، مثلث رو به داخل است. پیام شکست شماره‌ی مثلث را هم می‌گوید.' }
      ],
      see: '<code>dotnet test app/TreeMaker.Tests/TreeMaker.Tests.csproj</code> ← ۴۴ تست سبز (۳۵ قبلی + ۹ تازه). <b>آزمون جهش:</b> ترتیب مثلث درپوش بالا را برعکس کردم، تست با <code>triangle 9 faces inward</code> شکست خورد (برای ۳ ضلع: کناره ۶ مثلث، درپوش پایین ۳، پس مثلث ۹ اولین مثلث درپوش بالاست)، بعد برش گرداندم.',
      errors: [
        'تست جهت برای ضلع آخر می‌افتد ← معمولاً <code>%</code> بی‌دلیل برداشته یا ایندکس بالا/پایین جابه‌جا شده.',
        '<code>Assert.Equal</code> با اعشاری دو سربار دارد: آرگومان سوم <code>int</code> (مثل <code>3</code>) یعنی «تعداد رقم اعشار»، و <code>float</code> (مثل <code>1e-5f</code>) یعنی «حد خطا». هر دو در این پروژه هستند؛ نوع عدد را عوض نکن بی‌آنکه معنایش را بدانی.',
        'تستی که هیچ‌وقت نمی‌افتد بی‌ارزش است. یک‌بار عمداً کد را خراب کن و ببین قرمز می‌شود (آزمون جهش).'
      ]
    },
    {
      title: 'اسلایدر ← مش جدید: «پرچم کثیف» به‌جای ساختن در رویداد', minutes: 7,
      problem: 'اسلایدر «Trunk sides» باید تنه را دوباره بسازد. درس ۱۱ گفت: تغییر پارامتر که یعنی ساخت مجدد، به <b>Push</b> (Observer) می‌رود. اما اینجا یک گیر هست: ساختن <code>IndexedMesh</code> یعنی <code>GL.GenBuffer</code>، و دستور GL فقط وقتی معتبر است که context فعال باشد (درس ۱).',
      options: [
        '<b>داخل <code>OnViewModelChanged</code> مش را بساز:</b> کوتاه‌ترین کد، ولی این متد از رویداد اسلایدر می‌آید و تضمینی نیست context فعال باشد. بدشانسی: صفحه‌ی خالی، خطای GL یا بافر روی context دیگر.',
        '<b>یک پرچم <code>_trunkDirty</code>:</b> Observer فقط پرچم را روشن می‌کند؛ <code>OnRender</code> (که context فعال است) پرچم را می‌بیند، مش قدیمی را <code>Dispose</code> می‌کند و جدید می‌سازد. اسلایدر ۶۰ بار در ثانیه هم فقط پرچم را روشن می‌کند، و ساخت حداکثر یک‌بار در فریم است.',
        '<b>تایمر/debounce:</b> کار اضافه؛ با پرچم لازم نیست (⚠ debounce برای کار سنگین‌تر بعداً).'
      ],
      choice: 'گزینه‌ی دوم. بونوس: پرچم در ابتدا <code>true</code> است، پس ساخت اولیه هم از همین مسیر می‌آید و برخلاف <code>ApplyCubeHeight()</code> دیگر لازم نیست «یک‌بار دستی» صدایش بزنیم. ⚠ فرض: رویداد <code>Render</code> و <code>PropertyChanged</code> روی یک رشته (UI) می‌آیند؛ README کنترل این را صریح نمی‌گوید.',
      code: [
        { file: 'SceneViewModel.cs', place: 'کنار بقیه‌ی ویژگی‌ها', src: dd(`
[ObservableProperty]
public partial int TrunkSegments { get; set; } = 12; // sides of the trunk; the View rebuilds the mesh when it changes`),
          why: 'همان الگوی درس ۱۰: یک ویژگی با <code>[ObservableProperty]</code>. ViewModel از وجود OpenGL خبر ندارد.' },
        { file: 'MainWindow.xaml', place: 'یک ردیف تازه بالای دو ردیف قبلی (قبل از <code>Viewport</code>)', src: dd(`
<StackPanel DockPanel.Dock="Bottom" Style="{StaticResource PanelRow}" Margin="8,0,8,0">
    <TextBlock Text="Trunk sides" Margin="0,0,8,0" />
    <Slider Width="200" Minimum="3" Maximum="32" TickFrequency="1" IsSnapToTickEnabled="True"
            Value="{Binding TrunkSegments}" />
    <TextBlock Margin="8,0,0,0" Text="{Binding TrunkSegments}" />
</StackPanel>`),
          why: 'حداقل ۳ (همان حد <code>Cylinder</code>)، حداکثر ۳۲. <code>IsSnapToTickEnabled</code> با <code>TickFrequency=1</code> اسلایدر را روی عدد صحیح می‌چسباند. ⚠ بایند <code>double</code> به <code>int</code> و رفتار دقیق Snap روی ویندوز دیده نشد.' },
        { file: 'MainWindow.xaml.cs', place: 'فیلدها (کنار <code>_cubeMesh</code>)', src: dd(`
private IndexedMesh? _trunkMesh; // rebuilt whenever the segment count changes
private bool _trunkDirty = true; // true at the start, so the first frame builds it
private readonly Transform _trunk = new() { Position = new(3f, 0f, 0f) };`),
          why: '<code>?</code> یعنی «شاید هنوز ساخته نشده». پرچم از اول <code>true</code> است. تنه ۳ واحد کنار مکعب می‌ایستد.' },
        { file: 'MainWindow.xaml.cs', place: 'در <code>OnViewModelChanged</code> و اول <code>OnRender</code>', src: dd(`
if (e.PropertyName == nameof(SceneViewModel.TrunkSegments)) _trunkDirty = true; // no GL here: only raise a flag
if (_trunkDirty) RebuildTrunk(); // the context is current here, so GL calls are safe`),
          why: 'دو خط، دو نقش: Observer فقط یادداشت می‌گذارد؛ <code>OnRender</code> کار را انجام می‌دهد. (خط اول داخل <code>OnViewModelChanged</code> و خط دوم بعد از <code>CreateScene</code> است.)' },
        { file: 'MainWindow.xaml.cs', place: 'متد تازه زیر <code>OnRender</code>', src: dd(`
private void RebuildTrunk()
{
    _trunkMesh?.Dispose(); // free the old GPU buffers first
    _trunkMesh = new IndexedMesh(Primitives.Cylinder(_vm.TrunkSegments, 0.3f, 2f));
    _trunkDirty = false;
}`),
          why: 'ترتیب مهم است: اول قدیمی آزاد شود (<code>glDeleteBuffers</code> برای بافرها و <code>DeleteVertexArray</code> برای VAO)، بعد جدید ساخته شود، آخر پرچم خاموش. بدون <code>Dispose</code> با هر حرکت اسلایدر بافر GPU نشت می‌کند.' },
        { file: 'MainWindow.xaml.cs', place: 'متد تازه؛ <code>DrawCube</code> هم حالا آن را صدا می‌زند (DRY)', src: dd(`
private void DrawLit(IndexedMesh mesh, Matrix4 model, Matrix4 viewProj, Vector3 color)
{
    _lit.Use();
    _lit.SetMatrix("uMvp", model * viewProj);
    _lit.SetMatrix("uModel", model);
    _lit.SetVector3("uToLight", Vector3.Normalize(new(0.4f, 1f, 0.6f)));
    _lit.SetVector3("uColor", color);
    mesh.Draw();
}`),
          why: 'پنج خط یکسان بین <code>DrawCube</code> و تنه تکرار می‌شد. حالا <code>DrawCube</code> فقط زاویه را عوض می‌کند و <code>DrawLit</code> را صدا می‌زند؛ تنه هم همین‌طور (آخر <code>OnRender</code>: <code>DrawLit(_trunkMesh!, _trunk.ToMatrix(), viewProj, new(0.55f, 0.38f, 0.22f))</code>).' }
      ],
      see: 'build سبز (<code>dotnet build app/TreeMaker/TreeMaker.csproj -p:EnableWindowsTargeting=true</code>، ۰ هشدار). روی ویندوز: یک استوانه‌ی قهوه‌ای کنار مکعب؛ اسلایدر روی ۳ = منشور مثلثی، روی ۳۲ = تقریباً گرد. (🧪 اجرای ویندوز دیده نشد.)',
      errors: [
        'صفحه‌ی خالی یا قفل ← <code>RebuildTrunk</code> قبل از <code>CreateScene</code> یا خارج از <code>OnRender</code> صدا زده شده.',
        '<code>NullReferenceException</code> روی <code>_trunkMesh!</code> ← پرچم از اول <code>false</code> است؛ باید <code>true</code> باشد.',
        'مصرف حافظه‌ی GPU با کشیدن اسلایدر بالا می‌رود ← <code>Dispose</code> قدیمی را فراموش کرده‌ای.'
      ],
      safe: true,
      widgets: ['order15', 'guess15b']
    }
  ],
  exercise: {
    title: 'تمرین: مساحت سطح را با فرمول بسنج',
    task: 'تست‌های امروز شمارش و جهت را می‌سنجند، ولی نه «پر بودن» را. اگر یک مثلث جا بیفتد، شاید جای دیگر چیزی جبرانش کند. یک تست بنویس که مجموع مساحت همه‌ی مثلث‌ها را با مساحت <b>چندضلعی منتظم</b> مقایسه کند (کناره: <code>s·2r·sin(π/s)·h</code>، دو درپوش: <code>2·½·s·r²·sin(2π/s)</code>). تقریباً ۱۲ خط.',
    hints: [
      'مساحت یک مثلث: نصفِ طول ضرب خارجی دو لبه‌اش، <code>0.5f * Vector3.Cross(b - a, c - a).Length</code>.',
      'حلقه‌ی روی ایندکس‌ها را مثل تست جهت بزن (قدم ۴) و مساحت‌ها را جمع کن.',
      'کناره: هر ضلع یک مستطیل به عرض <code>2·r·sin(π/s)</code> (طول وتر) و ارتفاع <code>h</code> است. مقایسه با ۳ رقم اعشار بس است.'
    ],
    answerFile: 'CylinderTests.cs',
    answer: dd(`
[Fact]
public void Cylinder_SurfaceAreaMatchesThePolygonFormula()
{
    int s = 10; float r = 0.3f, h = 2f;
    var m = Primitives.Cylinder(s, r, h);
    float area = 0f;
    for (int t = 0; t < m.Indices.Length; t += 3)
        area += 0.5f * Vector3.Cross(Pos(m, m.Indices[t + 1]) - Pos(m, m.Indices[t]), Pos(m, m.Indices[t + 2]) - Pos(m, m.Indices[t])).Length;
    float side = s * 2f * r * MathF.Sin(MathF.PI / s) * h;
    float caps = 2f * 0.5f * s * r * r * MathF.Sin(MathHelper.TwoPi / s);
    Assert.Equal(side + caps, area, 3);
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ موقتاً گذاشته و اجرا شد (سبز).'
  },
  quiz: [
    { q: 'چرا درپوش‌ها رأس‌های جدا از کناره دارند، با اینکه موقعیت لبه یکی است؟', o: ['چون نرمال لبه برای کناره افقی و برای درپوش عمودی است و یک رأس فقط یک نرمال دارد', 'چون OpenGL اجازه نمی‌دهد دو مثلث رأس مشترک داشته باشند', 'چون درپوش به رنگ دیگری است'], a: 0, e: 'همان قانون مکعب درس ۴: «نرمال متفاوت = رأس متفاوت». رأس مشترک، نور لبه را یک‌جور می‌کند و لبه‌ی تیز نرم دیده می‌شود.' },
    { q: 'چرا در <code>OnViewModelChanged</code> فقط <code>_trunkDirty = true</code> می‌گذاریم و مش را همان‌جا نمی‌سازیم؟', o: ['چون ساخت مش به GL نیاز دارد و GL فقط وقتی context فعال است (داخل Render) مطمئن است', 'چون <code>bool</code> سریع‌تر از <code>new</code> است', 'چون ViewModel اجازه‌ی ساختن شیء ندارد'], a: 0, e: 'رویداد اسلایدر هر زمانی می‌آید، ولی <code>Render</code> از طرف کنترل با context فعال صدا زده می‌شود. پرچم کار را به لحظه‌ی امن می‌برد و چند تغییر پشت‌سرهم را هم در یک ساخت جمع می‌کند.' },
    { q: 'در <code>RebuildTrunk</code> اگر <code>Dispose</code> نکنیم چه می‌شود؟', o: ['برنامه کار می‌کند ولی با هر تغییر اسلایدر بافر و VAO تازه روی GPU باقی می‌ماند (نشت)', 'مش جدید کشیده نمی‌شود', 'Garbage Collector خودش بافر GPU را آزاد می‌کند'], a: 0, e: 'شیء C# جمع می‌شود، ولی شناسه‌ی بافر OpenGL فقط با <code>glDeleteBuffers</code> آزاد می‌شود (⚠ فرض: کلاس‌های ما Finalizer ندارند؛ کد را نگاه کن). درس ۴۶ درباره‌ی نشت منابع GPU.' }
  ],
  summary: [
    '<b>استوانه = حلقه + فرمول:</b> رأس‌های کناره <code>(cos a, 0, sin a)</code> هم نرمال و هم (ضرب در شعاع) موقعیت‌اند؛ درپوش‌ها رأس و نرمال جدا دارند. <code>4s+2</code> رأس، <code>12s</code> ایندکس.',
    '<b>جهت مثلث (Winding)</b> را با تست ضرب خارجی ثابت کن، حتی وقتی چشمی دیده نمی‌شود. آزمون جهش اثبات می‌کند تست کار می‌کند.',
    '<b>اسلایدر ← مش:</b> Observer پرچم می‌گذارد، <code>OnRender</code> (با context فعال) مش قدیمی را آزاد و جدید را می‌سازد. ۴۴ تست سبز.',
    '<b>DRY:</b> <code>DrawLit</code> کد رسم مشترک مکعب و تنه است.'
  ],
  next: 'درس ۱۶: شاخه‌ی بازگشتی. تنه فقط یک خط راست است؛ درخت از «هر شاخه چند شاخه‌ی کوچک‌تر می‌زند» ساخته می‌شود. بازگشت (recursion)، حالت پایه، و چرخش با کواترنیون OpenTK را می‌بینی؛ همه در Core و با تست.',
  commit: 'lesson-15: parametric cylinder trunk (Primitives.Cylinder), rebuild mesh in OnRender via dirty flag, DrawLit, cylinder tests',
  tag: 'lesson-15-done',
  verify: [['ok', '✅ API ها با مستندات رسمی (glDrawElements، glDeleteBuffers، glFrontFace، ThrowIfLessThan) بررسی شد'], ['ok', '✅ build بدون خطا/هشدار؛ ۴۴ تست سبز؛ آزمون جهش جهت درپوش شکست را نشان داد'], ['warn', '🧪 اجرای WPF/OpenGL روی ویندوز انجام نشد: ظاهر استوانه، Snap اسلایدر عدد صحیح، بایند double←int و هم‌رشته‌بودن Render با PropertyChanged ⚠ دیده نشد']],
  sources: [
    ['glDrawElements — OpenGL 4 reference (docs.gl)', 'https://docs.gl/gl4/glDrawElements', 'ok'],
    ['glDeleteBuffers: حذف بافر و آزادشدن نام — docs.gl', 'https://docs.gl/gl4/glDeleteBuffers', 'ok'],
    ['glFrontFace: پیش‌فرض GL_CCW، و حذف پشت مثلث‌ها با GL_CULL_FACE — docs.gl', 'https://docs.gl/gl4/glFrontFace', 'ok'],
    ['ArgumentOutOfRangeException.ThrowIfLessThan — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.argumentoutofrangeexception.throwiflessthan', 'ok'],
    ['GLWpfControl README (Start و رویداد Render؛ هم‌رشته‌بودن با UI صریح نیامده) — GitHub', 'https://github.com/opentk/GLWpfControl', 'warn'],
    ['Slider.IsSnapToTickEnabled و بایند double به int: از دانش عمومی، خوانده نشد', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.controls.slider.issnaptotickenabled', 'warn']
  ]
}
,
{
  id: 16, title: 'شاخه‌ی بازگشتی: هر شاخه چند شاخه‌ی کوچک‌تر می‌زند', minutes: 25, safeAfter: 4,
  hook: 'امروز تنه‌ی تک‌خطی به یک اسکلت درخت تبدیل می‌شود: هر شاخه در نوکش چند شاخه‌ی کوتاه‌تر می‌زند، و آن‌ها هم همین کار را می‌کنند. این یعنی <b>بازگشت</b>. سه چیز را یاد می‌گیری: حالت پایه (کی بایستیم)، چرا تعداد شاخه‌ها منفجر می‌شود، و چرخش با کواترنیون. در دمو عمق و تعداد فرزندها را عوض کن و شمارنده را ببین.',
  hookWidget: 'recSim',
  recap: 'درس ۱۵ را مرور کن: ۱) <code>Primitives.Cylinder</code> رأس‌ها را با حلقه و فرمول می‌سازد و تست‌های خالص دارد. ۲) تغییر پارامتر مش، فقط یک <b>پرچم کثیف</b> می‌گذارد و <code>OnRender</code> مش را می‌سازد و مش قدیمی را <code>Dispose</code> می‌کند. ۳) کار منطقی در <code>TreeMaker.Core</code>، کار GL در برنامه. <details><summary>یادآوری کوتاه</summary>امروز همین الگو را تکرار می‌کنیم: منطق رشد در Core (تست‌پذیر)، و پرچم <code>_treeDirty</code> در <code>MainWindow</code>. فقط «شکل» مش فرق می‌کند: خط‌ها به‌جای مثلث.</details>',
  steps: [
    {
      title: 'مدل داده: Branch و GrowthSettings', minutes: 4,
      problem: 'قبل از الگوریتم باید بدانیم خروجی چیست. درخت را چطور نگه داریم؟ و چه اعدادی شکلش را تعیین می‌کنند؟',
      options: [
        '<b>درخت از اشیای تو در تو (هر شاخه لیست فرزندانش):</b> طبیعی به نظر می‌رسد، ولی برای رسم و تست باید دوباره پیمایش شود.',
        '<b>یک فهرست تخت از شاخه‌ها (شروع، پایان، عمق):</b> ساده، سریع برای رسم، و تست‌ها فقط با <code>Count</code> و <code>Where</code> کار می‌کنند. رابطه‌ی پدر-فرزند را مختصات نگه می‌دارد (شروع فرزند = پایان پدر).',
        '<b>رشته‌ی L-system و تفسیر آن:</b> الگوی کلاسیک؛ برای دوره‌ی ما بار مفهومی اضافه است (⚠ خارج از این درس).'
      ],
      choice: 'گزینه‌ی دوم. <code>Branch</code> یک <code>record struct</code> فقط‌خواندنی است: داده‌ی خالص، بدون رفتار. تنظیمات هم یک <code>record</code> جدا با مقدار پیش‌فرض است، تا <code>new GrowthSettings(MaxDepth: 2)</code> در تست‌ها کوتاه باشد.',
      code: [
        { file: 'Branch.cs', place: 'فایل تازه: app/TreeMaker.Core/Growth/Branch.cs', src: dd(`
public readonly record struct Branch(Vector3 Start, Vector3 End, int Depth);`),
          why: 'سه عدد: کجا شروع می‌شود، کجا تمام می‌شود، و چند انشعاب از تنه فاصله دارد (تنه = ۰). <code>readonly record struct</code> مقایسه‌ی ارزشی می‌دهد، که درس ۱۷ برای «دو درخت یکی‌اند؟» لازم دارد.' },
        { file: 'GrowthSettings.cs', place: 'فایل تازه: app/TreeMaker.Core/Growth/GrowthSettings.cs', src: dd(`
public sealed record GrowthSettings(
    int MaxDepth = 4,           // 0 = only the trunk
    int Children = 2,           // branches born at the end of each branch
    float TrunkLength = 1.5f,
    float LengthFactor = 0.7f,  // each generation is this much shorter
    float SpreadDegrees = 30f); // angle between a child and its parent`),
          why: 'پارامترهای نام‌دار با پیش‌فرض: خوانایی در تست و جای خالی برای افزودن‌های بعدی (درس ۱۷ دو عدد دیگر می‌آورد، بدون شکستن کد فعلی).' }
      ],
      see: 'build سبز نیست ولی نباید خطای تازه بدهد؛ فقط دو فایل داده‌ایم. (<code>using OpenTK.Mathematics;</code> بالای <code>Branch.cs</code>.)',
      errors: [
        '<code>Vector3</code> شناخته نمی‌شود ← <code>using OpenTK.Mathematics;</code> را بالای <code>Branch.cs</code> بگذار. پروژه‌ی Core از قبل <code>OpenTK.Mathematics</code> را دارد.',
        '<code>record</code> و <code>record struct</code> را قاطی نکن: اولی کلاس است (مرجع)، دومی ساختار (مقدار). برای هزاران شاخه‌ی کوچک، ساختار بهتر است.'
      ],
      widgets: ['guess16a']
    },
    {
      title: 'بازگشت و حالت پایه', minutes: 6,
      problem: 'می‌خواهیم «شاخه‌ای بکشد، و در نوکش چند شاخه‌ی کوچک‌تر بزند». شاخه‌های کوچک‌تر دقیقاً همان کار را می‌کنند، فقط با طول کمتر و یک عمق بیشتر.',
      options: [
        '<b>حلقه‌ی تو در توی ثابت (برای عمق ۴ چهار حلقه):</b> عمق را در کد کاشته‌ای؛ اسلایدر عمق ممکن نیست.',
        '<b>بازگشت (متد خودش را صدا می‌زند) با حالت پایه:</b> عمق یک پارامتر می‌شود. شرط توقف می‌گوید «از این عمق بیشتر نرو».',
        '<b>صف یا پشته‌ی دستی به‌جای بازگشت:</b> می‌شود، ولی خواناییِ «هر شاخه همان کار را می‌کند» را از دست می‌دهد؛ عمق ما ≤ ۸ است و پشته‌ی فراخوانی کافی است.'
      ],
      choice: 'گزینه‌ی دوم. <b>حالت پایه</b> (<code>depth &gt;= MaxDepth ← return</code>) همان خط حیاتی است. طبق مستندات Microsoft، <code>StackOverflowException</code> با <code>try/catch</code> گرفته نمی‌شود و فرایند تمام می‌شود؛ توصیه‌شان «شمارنده یا شرط توقف» است، که MaxDepth ما همان است. و چون <code>Children^depth</code> شاخه می‌سازد، <code>MaxDepth ≤ 8</code> را هم در ورودی نگه می‌داریم.',
      code: [
        { file: 'TreeGrower.cs', place: 'فایل تازه: app/TreeMaker.Core/Growth/TreeGrower.cs، متد عمومی', src: dd(`
public static IReadOnlyList<Branch> Grow(GrowthSettings s)
{
    ArgumentOutOfRangeException.ThrowIfLessThan(s.MaxDepth, 0);
    ArgumentOutOfRangeException.ThrowIfGreaterThan(s.MaxDepth, 8); // Children^MaxDepth grows very fast
    ArgumentOutOfRangeException.ThrowIfLessThan(s.Children, 1);
    ArgumentOutOfRangeException.ThrowIfGreaterThan(s.Children, 4);
    var list = new List<Branch>();
    Grow(list, s, Vector3.Zero, Vector3.UnitY, s.TrunkLength, 0);
    return list;
}`),
          why: 'اعتبارسنجی در مرز: ورودی خارجی (اسلایدر) نباید بتواند ۴^۱۰۰ شاخه بخواهد. نتیجه <code>IReadOnlyList</code> است تا بیرون نتواند فهرست را دست‌کاری کند. تنه از مبدأ و رو به بالا (<code>UnitY</code>) شروع می‌شود.' },
        { file: 'TreeGrower.cs', place: 'متد خصوصی بازگشتی', src: dd(`
private static void Grow(List<Branch> list, GrowthSettings s, Vector3 start, Vector3 dir, float length, int depth)
{
    var end = start + dir * length;
    list.Add(new Branch(start, end, depth));
    if (depth >= s.MaxDepth) return; // base case: without it the recursion never stops
    for (int k = 0; k < s.Children; k++)
        Grow(list, s, end, Tilt(dir, s.SpreadDegrees, 360f * k / s.Children + 47f * depth), length * s.LengthFactor, depth + 1);
}`),
          why: 'اول شاخه‌ی خودش را ثبت می‌کند (<b>پیش‌ترتیب</b>)، بعد برای هر فرزند خودش را با <b>طول کوچک‌تر، عمق بیشتر و شروع از نوک</b> صدا می‌زند. <code>360f·k/Children</code> فرزندها را دور شاخه مساوی پخش می‌کند و <code>47f·depth</code> هر نسل را کمی می‌چرخاند تا درخت یک صفحه‌ی تخت نشود.' }
      ],
      see: 'هنوز <code>Tilt</code> ننوشته‌ای، پس کامپایلر آن را می‌خواهد؛ قدم ۳ آن را می‌سازد. در دمو بالا، دکمه‌ی «قدم‌به‌قدم» ترتیب ثبت شاخه‌ها را نشان می‌دهد.',
      errors: [
        '<b>برنامه ناگهان بسته شد، بدون پیام</b> ← حالت پایه را برداشته‌ای (یا <code>depth + 1</code> را فراموش کرده‌ای): <code>StackOverflowException</code> و تمام. قابل گرفتن نیست.',
        'شاخه‌ها همه روی هم‌اند ← <code>depth + 1</code> یا <code>length * LengthFactor</code> را نفرستاده‌ای؛ فرزند باید «کوچک‌تر» باشد.',
        'جای <code>end</code> را با <code>start</code> عوض نکن: فرزند باید از <b>نوک</b> پدر شروع کند.'
      ],
      widgets: ['dfsSim', 'guess16b']
    },
    {
      title: 'جهت فرزندها: چرخش با کواترنیون', minutes: 5,
      problem: 'فرزند باید نسبت به پدر <code>SpreadDegrees</code> درجه کج شود، و «به کدام سو» کج شود به شماره‌ی فرزند بستگی دارد. در سه‌بعدی «کج‌شدن» یعنی چرخش حول یک محور عمود بر جهت پدر.',
      options: [
        '<b>زوایای اویلر (Yaw/Pitch/Roll) روی هر شاخه:</b> برای شاخه‌ی رو به بالا خوب است ولی ترکیب چند چرخش دردسر و تکینگی (gimbal lock) دارد.',
        '<b>ماتریس چرخش دستی با sin/cos:</b> کار می‌کند؛ ولی هر محور دلخواه یک فرمول بلند می‌خواهد.',
        '<b>کواترنیون <code>Quaternion.FromAxisAngle(محور، زاویه)</code>:</b> «حول این محور، این‌قدر بچرخ» را مستقیم بیان می‌کند. نام‌ها در OpenTK این است و جهت را با <code>Vector3.Transform</code> می‌چرخانیم.'
      ],
      choice: 'گزینه‌ی سوم. دو چرخش پشت‌سرهم: اول یک محور عمود (<code>side</code>) را حول جهت پدر به اندازه‌ی «شماره‌ی فرزند» می‌چرخانیم، بعد خود جهت پدر را حول <code>side</code> به اندازه‌ی Spread. نتیجه دقیقاً Spread درجه از پدر فاصله دارد (تست می‌کنیم). امضاها را از XML مستندات بسته‌ی NuGet (۴٫۹٫۴) خواندم؛ واحد زاویه <b>رادیان</b> است و تست زاویه آن را ثابت می‌کند.',
      code: [
        { file: 'TreeGrower.cs', place: 'متد تازه زیر <code>Grow</code>', src: dd(`
private static Vector3 Tilt(Vector3 dir, float spread, float around)
{
    var side = Vector3.Cross(dir, MathF.Abs(dir.Y) < 0.99f ? Vector3.UnitY : Vector3.UnitX).Normalized();
    side = Vector3.Transform(side, Quaternion.FromAxisAngle(dir, MathHelper.DegreesToRadians(around)));
    return Vector3.Transform(dir, Quaternion.FromAxisAngle(side, MathHelper.DegreesToRadians(spread))).Normalized();
}`),
          why: 'خط اول: ضرب خارجی <code>dir</code> با یک محور مرجع، برداری عمود بر <code>dir</code> می‌دهد؛ اگر <code>dir</code> تقریباً عمودی باشد مرجع را عوض می‌کنیم (ضرب خارجی دو بردار موازی صفر است). خط دوم: آن را دور <code>dir</code> می‌چرخاند تا فرزندان دور شاخه پخش شوند. خط سوم: خود <code>dir</code> را حول آن محور کج می‌کند. <code>Normalized()</code> خطای گردکردن را می‌گیرد.' }
      ],
      see: '<code>dotnet build app/TreeMaker.Core/TreeMaker.Core.csproj</code> ← سبز، ۰ هشدار. <b>نقطه‌ی توقف امن.</b>',
      errors: [
        'همه‌ی فرزندها در یک صفحه‌اند ← <code>47f * depth</code> یا <code>360f * k / Children</code> نیست؛ بدون آن‌ها درخت تخت می‌شود.',
        'زاویه‌ها خیلی بزرگ یا کوچک‌اند ← درجه را به رادیان نبرده‌ای: <code>MathHelper.DegreesToRadians</code>.',
        '<code>NaN</code> در مختصات ← <code>Normalized()</code> روی بردار صفر؛ یعنی محور مرجع با <code>dir</code> موازی بوده.'
      ],
      safe: true
    },
    {
      title: 'تست‌ها: شمارش، اتصال و زاویه', minutes: 5,
      problem: 'بازگشت جاهایی خراب می‌شود که چشم نمی‌بیند: یک شاخه‌ی کم، یک فرزند که از جای غلط شروع شده، یک زاویه‌ی دو برابر. هر کدام را با یک تست کوچک می‌گیریم.',
      options: [
        '<b>نگاه کردن به تصویر:</b> شاخه‌ی گم‌شده یا زاویه‌ی ۶۰ به‌جای ۳۰ را با چشم نمی‌شود مطمئن گفت.',
        '<b>ویژگی‌هایی که همیشه باید درست باشند (invariants):</b> تعداد = مجموع هندسی، شروع فرزند = پایان پدر، فاصله‌ی زاویه‌ای فرزند و پدر = Spread، طول هر نسل = طول تنه × ضریب<sup>عمق</sup>.',
        '<b>مقایسه با مختصات از قبل ذخیره‌شده (golden):</b> برای تصادف مفید است (درس ۱۷)؛ برای قانون‌های ریاضی، ویژگی‌ها بهترند.'
      ],
      choice: 'گزینه‌ی دوم. اگر هرکدام از این چهار قانون برقرار باشد، اشتباه‌های رایج غیرممکن می‌شوند. فرمول شمارش: با <code>c</code> فرزند و عمق <code>d</code>، تعداد <code>(c^(d+1) − 1) / (c − 1)</code>؛ برای ۲ فرزند و عمق ۴ می‌شود ۳۱.',
      code: [
        { file: 'TreeGrowerTests.cs', place: 'تست شمارش (app/TreeMaker.Tests/)', src: dd(`
[Theory]
[InlineData(0, 2, 1)]
[InlineData(1, 2, 3)]
[InlineData(4, 2, 31)]
[InlineData(3, 3, 40)]
public void BranchCount_IsTheGeometricSum(int depth, int children, int expected)
    => Assert.Equal(expected, TreeGrower.Grow(new GrowthSettings(MaxDepth: depth, Children: children)).Count);`),
          why: 'چهار ردیف: فقط تنه، یک نسل، و دو حالت با فرزند متفاوت (۲ و ۳). عدد ۴۰ از <code>(3⁴−1)/2</code> است.' },
        { file: 'TreeGrowerTests.cs', place: 'تست اتصال', src: dd(`
var all = TreeGrower.Grow(new GrowthSettings(MaxDepth: 4));
foreach (var b in all.Where(b => b.Depth > 0))
    Assert.Contains(all, p => p.Depth == b.Depth - 1 && p.End == b.Start);`),
          why: 'بدون هیچ مختصاتی: هر شاخه‌ی غیرتنه باید دقیقاً به نوک یک شاخه‌ی یک نسل بالاتر بچسبد. (<code>==</code> روی <code>Vector3</code> مقایسه‌ی دقیق است؛ چون فرزند همان <code>end</code> را می‌گیرد، گرد‌کردنی در کار نیست.)' },
        { file: 'TreeGrowerTests.cs', place: 'تست زاویه', src: dd(`
var all = TreeGrower.Grow(new GrowthSettings(MaxDepth: 1, SpreadDegrees: 30f));
var trunkDir = (all[0].End - all[0].Start).Normalized();
foreach (var child in all.Skip(1))
    Assert.Equal(MathF.Cos(MathHelper.DegreesToRadians(30f)), Vector3.Dot(trunkDir, (child.End - child.Start).Normalized()), 1e-4f);`),
          why: 'ضرب داخلی دو بردار یکه = کسینوس زاویه‌ی بینشان. اگر <code>Tilt</code> زاویه‌ی غلط (یا درجه به‌جای رادیان) بدهد، می‌افتد.' }
      ],
      see: '<code>dotnet test app/TreeMaker.Tests/TreeMaker.Tests.csproj</code> ← ۵۷ تست سبز (۴۴ + ۱۳ تازه؛ شامل دو تست محدوده/اعتبارسنجی و یک تست <code>Skeleton</code>). آزمون جهش: شرط توقف را عوض کردم ← تست شمارش افتاد.',
      errors: [
        'تست شمارش با ۳۲ به‌جای ۳۱ می‌افتد ← <code>depth &gt;= MaxDepth</code> را <code>&gt;</code> کرده‌ای: یک نسل اضافه.',
        '<code>Assert.Equal(float, float, 1e-4f)</code>: آرگومان سوم <code>float</code> یعنی حد خطا (<code>int</code> یعنی تعداد رقم اعشار). مقایسه‌ی مختصات با <code>==</code> فقط وقتی درست است که دو مقدار از یک محاسبه آمده باشند.',
        'تست «همه‌ی شاخه‌ها بالای صفر‌اند» ننویس: با Spread بزرگ شاخه‌ها می‌توانند به زیر مبدأ بروند.'
      ]
    },
    {
      title: 'اسکلت روی صحنه: خط‌ها، ViewModel و پرچم کثیف', minutes: 5,
      problem: 'حالا می‌خواهیم درخت را ببینیم. هنوز لوله‌ی استوانه‌ای برای هر شاخه نداریم؛ ولی هر شاخه یک پاره‌خط است و <code>ColoredMesh</code> درس ۲ با <code>PrimitiveType.Lines</code> دقیقاً همین را می‌کشد (شبکه‌ی گرید هم همین است).',
      options: [
        '<b>برای هر شاخه یک استوانه‌ی نازک:</b> زیباتر ولی نیاز به «استوانه‌ی بین دو نقطه با دو شعاع» دارد؛ موضوعی جدا (⚠ در ROADMAP هنوز درس ندارد).',
        '<b>اسکلت خطی با رنگ بر اساس عمق (قهوه‌ای ← سبز):</b> امروز کافی و بدون وابستگی تازه؛ عمق درخت به چشم دیده می‌شود.',
        '<b>یک مش بزرگ با <code>GL.LineWidth</code> کلفت:</b> ⚠ در پروفایل Core ضخامت بزرگ‌تر از ۱ تضمین‌شده نیست (از منبع رسمی بررسی نشد)؛ روی آن حساب نکن.'
      ],
      choice: 'گزینه‌ی دوم. منطق «شاخه ← خط» یک تابع خالص در Core است (<code>Skeleton.ToLines</code>) تا تست‌پذیر بماند. ViewModel دو عدد می‌دهد (عمق و Spread) و همان الگوی پرچم کثیف درس ۱۵ مش را می‌سازد؛ فقط یک نکته: <b>یک پرچم برای هر دو عدد</b>، چون هر دو «همان یک مش» را بی‌اعتبار می‌کنند.',
      code: [
        { file: 'Skeleton.cs', place: 'فایل تازه: app/TreeMaker.Core/Growth/Skeleton.cs', src: dd(`
public static float[] ToLines(IReadOnlyList<Branch> branches, int maxDepth)
{
    var v = new List<float>(branches.Count * 12);
    foreach (var b in branches)
    {
        float t = maxDepth == 0 ? 0f : (float)b.Depth / maxDepth;
        var c = Vector3.Lerp(new(0.55f, 0.38f, 0.22f), new(0.4f, 0.85f, 0.4f), t); // brown trunk -> green tips
        v.AddRange(new[] { b.Start.X, b.Start.Y, b.Start.Z, c.X, c.Y, c.Z, b.End.X, b.End.Y, b.End.Z, c.X, c.Y, c.Z });
    }
    return v.ToArray();
}`),
          why: 'هر شاخه دو رأس (۶ عدد، همان قرارداد <code>ColoredMesh</code>) = ۱۲ عدد. <code>maxDepth == 0</code> را جدا گرفتیم تا تقسیم بر صفر نشود. همین ۱۲ را تست <code>Skeleton_HasTwoColoredVerticesPerBranch</code> می‌سنجد.' },
        { file: 'SceneViewModel.cs', place: 'کنار <code>TrunkSegments</code>', src: dd(`
[ObservableProperty]
public partial int TreeDepth { get; set; } = 4; // generations of branches; the View rebuilds the skeleton

[ObservableProperty]
public partial double TreeSpread { get; set; } = 30; // degrees between a child and its parent`),
          why: 'ViewModel فقط عدد نگه می‌دارد؛ نه <code>GrowthSettings</code> می‌شناسد نه GL. (روی ویندوز دیده نشد: XAML دو اسلایدر «Tree depth» و «Spread» دارد؛ در <code>/app</code> هست.)' },
        { file: 'MainWindow.xaml.cs', place: 'فیلدها و Observer', src: dd(`
private bool _treeDirty = true;
private readonly Transform _tree = new() { Position = new(-3f, 0f, -2f) };
if (e.PropertyName is nameof(SceneViewModel.TreeDepth) or nameof(SceneViewModel.TreeSpread)) _treeDirty = true;`),
          why: 'همان پرچم، با الگوی <code>is … or …</code> (C# 9) برای چند نام ویژگی. درخت ۳ واحد چپ و ۲ عقب مکعب می‌ایستد.' },
        { file: 'MainWindow.xaml.cs', place: 'متدهای تازه (و <code>if (_treeDirty) RebuildTree();</code> اول <code>OnRender</code>)', src: dd(`
private void RebuildTree()
{
    _treeMesh?.Dispose();
    var settings = new GrowthSettings(MaxDepth: _vm.TreeDepth, SpreadDegrees: (float)_vm.TreeSpread);
    var lines = Skeleton.ToLines(TreeGrower.Grow(settings), settings.MaxDepth);
    _treeMesh = new ColoredMesh(PrimitiveType.Lines, lines);
    _treeDirty = false;
}`),
          why: 'همان سه مرحله‌ی درس ۱۵: قدیمی را آزاد کن، جدید را بساز، پرچم را خاموش کن. <code>ColoredMesh</code> هم <code>IDisposable</code> است (از درس ۲).' }
      ],
      see: 'build سبز (۰ هشدار). روی ویندوز: در سمت چپ یک درخت خطی قهوه‌ای-سبز؛ اسلایدر عمق ۰ فقط تنه است و هر عدد بالاتر، شاخه‌ها دوبرابر می‌شود. (🧪 اجرای ویندوز دیده نشد.)',
      errors: [
        'با عمق ۷ و ۴ فرزند هم برنامه کند می‌شود؟ در UI فرزندها ثابت ۲ است؛ تست‌ها حد ۸ و ۴ را اعمال می‌کنند.',
        'درخت زیر شبکه می‌رود ← <code>Tilt</code> برای Spread بالا؛ در پروژه کافی است Spread ≤ ۶۰ بماند.',
        'خطوط خیلی نازک‌اند ← عمداً؛ ⚠ ضخامت خط در پروفایل Core تضمین نیست، لوله‌ها بعداً می‌آیند.'
      ],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: با Spread = ۰ ارتفاع را از فرمول بگیر',
    task: 'اگر <code>SpreadDegrees = 0</code> باشد همه‌ی شاخه‌ها یک خط راست بالا می‌روند. بنابراین بلندترین نقطه‌ی درخت باید مجموع هندسی طول‌ها باشد: <code>طول‌تنه × (1 − ضریب^(عمق+1)) / (1 − ضریب)</code>. یک تست بنویس که این را بسنجد (حدود ۶ خط).',
    hints: [
      'تنظیمات: <code>new GrowthSettings(MaxDepth: 3, TrunkLength: 2f, LengthFactor: 0.5f, SpreadDegrees: 0f)</code>.',
      'بلندترین نقطه: <code>TreeGrower.Grow(s).Max(b =&gt; b.End.Y)</code>.',
      'مقدار مورد انتظار با عدد: <code>2·(1 − 0.5⁴)/(1 − 0.5) = 3.75</code>. با <code>MathF.Pow</code> هم می‌توانی بنویسی.'
    ],
    answerFile: 'TreeGrowerTests.cs',
    answer: dd(`
[Fact]
public void ZeroSpread_StacksBranchesIntoOneStraightLine()
{
    var s = new GrowthSettings(MaxDepth: 3, TrunkLength: 2f, LengthFactor: 0.5f, SpreadDegrees: 0f);
    float top = TreeGrower.Grow(s).Max(b => b.End.Y);
    Assert.Equal(2f * (1f - MathF.Pow(0.5f, 4)) / (1f - 0.5f), top, 4);
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ موقتاً گذاشته و اجرا شد (سبز). این تست <code>Tilt(…, 0, …)</code> را هم می‌سنجد: چرخش صفر باید جهت را عوض نکند.'
  },
  quiz: [
    { q: 'حالت پایه (<code>if (depth &gt;= s.MaxDepth) return;</code>) چه می‌کند؟', o: ['بازگشت را متوقف می‌کند؛ بدون آن متد تا پر شدن پشته خودش را صدا می‌زند و برنامه با <code>StackOverflowException</code> تمام می‌شود', 'سرعت رسم را بیشتر می‌کند', 'ترتیب شاخه‌ها را عوض می‌کند'], a: 0, e: 'مستندات: StackOverflowException با try/catch گرفته نمی‌شود و فرایند پایان می‌یابد؛ پس شرط توقف باید در خود الگوریتم باشد (شمارنده‌ی عمق).' },
    { q: 'چرا <code>MaxDepth</code> را در <code>Grow</code> به ۸ محدود کردیم، با اینکه پشته‌ی فراخوانی با عمق ۸ مشکلی ندارد؟', o: ['چون تعداد شاخه‌ها نمایی رشد می‌کند (<code>Children^depth</code>) و حافظه و زمان مشکل می‌شود، نه پشته', 'چون OpenGL بیشتر از ۸ خط نمی‌کشد', 'چون <code>int</code> بیشتر از ۸ نمی‌شود'], a: 0, e: 'با ۴ فرزند و عمق ۸ حدود ۸۷ هزار شاخه می‌شود، با عمق ۱۲ بیش از ۱۶ میلیون. حد ورودی از «انفجار» جلوگیری می‌کند، و تست آن را هم می‌پوشاند.' },
    { q: 'چرا در <code>Tilt</code> اول <code>side</code> را حول <code>dir</code> می‌چرخانیم و بعد <code>dir</code> را حول <code>side</code>؟', o: ['تا فرزندها به‌جای یک جهت ثابت، دور شاخه‌ی پدر پخش شوند و هر کدام دقیقاً Spread درجه از پدر فاصله بگیرد', 'چون کواترنیون فقط دوبار قابل استفاده است', 'چون <code>Cross</code> نتیجه‌ی تصادفی می‌دهد'], a: 0, e: '<code>side</code> عمود بر <code>dir</code> است، پس چرخش حول آن، زاویه‌ی بین <code>dir</code> و نتیجه را دقیقاً Spread می‌کند (تست زاویه همین را ثابت می‌کند). چرخاندن <code>side</code> اول، «به کدام سو» را تعیین می‌کند.' }
  ],
  summary: [
    '<b>بازگشت = کار کوچک + «همان کار» روی نسخه‌ی کوچک‌تر + حالت پایه.</b> درخت ما: ثبت شاخه، سپس یک فراخوانی بازگشتی به‌ازای هر فرزند.',
    '<b>داده‌ی تخت:</b> <code>Branch(Start, End, Depth)</code> در یک لیست؛ رابطه‌ی پدر-فرزند در مختصات (شروع فرزند = پایان پدر) و با تست.',
    '<b>کواترنیون:</b> <code>FromAxisAngle</code> + <code>Vector3.Transform</code> (زاویه به رادیان). ۵۷ تست سبز.',
    '<b>همان الگوی درس ۱۵:</b> Observer فقط پرچم می‌گذارد؛ <code>OnRender</code> مش را عوض می‌کند. حد ورودی (≤ ۸ عمق، ۱ تا ۴ فرزند) از انفجار نمایی جلوگیری می‌کند.'
  ],
  next: 'درس ۱۷: تصادفی قابل‌تکرار با seed. الان درخت کاملاً منظم است. کمی بی‌نظمی (Jitter) می‌آوریم، ولی طوری که «همان seed = همان درخت» بماند. چرا <code>System.Random</code> برای این کار کافی نیست، و یک مولد ۱۰ خطی که نتیجه‌اش همیشه ثابت است.',
  commit: 'lesson-16: recursive branch growth (Branch, GrowthSettings, TreeGrower with quaternion Tilt), Skeleton lines, tree sliders, growth tests',
  tag: 'lesson-16-done',
  verify: [['ok', '✅ پشته‌ی فراخوانی (StackOverflowException) از مستندات Microsoft؛ امضای Quaternion/Vector3.Transform از XML بسته‌ی OpenTK.Mathematics 4.9.4 خوانده شد'], ['ok', '✅ build بدون خطا/هشدار؛ ۵۷ تست سبز؛ آزمون جهش (شرط توقف) تست شمارش را شکست داد؛ پاسخ تمرین اجرا شد'], ['warn', '🧪 اجرای WPF/OpenGL روی ویندوز انجام نشد: ظاهر خطوط، ضخامت ۱ پیکسل و رفتار اسلایدرهای عدد صحیح ⚠ دیده نشد. ضخامت خط در پروفایل Core از منبع رسمی بررسی نشد']],
  sources: [
    ['StackOverflowException Class: با try/catch گرفته نمی‌شود، فرایند تمام می‌شود؛ شمارنده‌ی عمق توصیه شده — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.stackoverflowexception', 'ok'],
    ['OpenTK.Mathematics 4.9.4: Quaternion.FromAxisAngle(Vector3, float)، Vector3.Transform(Vector3, Quaternion)، Vector3.Cross/Lerp — فایل XML مستندات بسته‌ی NuGet', 'https://www.nuget.org/packages/OpenTK.Mathematics/4.9.4', 'ok'],
    ['glDrawElements/glDrawArrays و حالت GL_LINES: از درس ۲ (ColoredMesh)؛ ضخامت خط > ۱ در پروفایل Core — بررسی نشد', 'https://docs.gl/gl4/glLineWidth', 'warn'],
    ['L-system: فقط نام برده شد، خوانده نشد', 'https://en.wikipedia.org/wiki/L-system', 'warn']
  ]
}
,
{
  id: 17, title: 'تصادفی قابل‌تکرار: seed، مولد خودمان و تست طلایی', minutes: 25, safeAfter: 3,
  hook: 'درخت واقعی کاملاً قرینه نیست؛ پس کمی بی‌نظمی (Jitter) می‌آوریم. ولی «تصادفی» دشمن تست و دشمن ذخیره‌ی درخت است: فردا باید بتوانی همان درخت را دوباره بسازی. جواب: <b>seed</b>. در دمو ببین: همان seed همیشه همان درخت می‌دهد، و فقط عوض‌کردن <i>ترتیب</i> دو عدد تصادفی کل درخت را عوض می‌کند.',
  hookWidget: 'seedSim',
  recap: 'درس ۱۶ را مرور کن: ۱) <code>TreeGrower.Grow</code> با بازگشت یک لیست <code>Branch</code> می‌دهد و حالت پایه <code>depth &gt;= MaxDepth</code> است. ۲) تعداد شاخه‌ها <code>(c^(d+1)−1)/(c−1)</code> است. ۳) تست‌ها «ویژگی» می‌سنجند (تعداد، اتصال، زاویه). <details><summary>یادآوری کوتاه</summary>امروز به همان حلقه‌ی بازگشتی دو عدد تصادفی اضافه می‌کنیم: یکی برای زاویه، یکی برای طول. با <code>Jitter = 0</code> باید دقیقاً همان درخت درس ۱۶ بیاید (۵۷ تست قدیمی بدون تغییر سبز می‌مانند).</details>',
  steps: [
    {
      title: 'مسئله: تصادفی که تکرار شود، و مولد ۱۰ خطی', minutes: 5,
      problem: 'می‌خواهیم «seed ← همیشه همان دنباله‌ی اعداد» داشته باشیم: برای تست، برای ذخیره‌ی درخت (فقط seed و تنظیمات)، و برای اینکه دو نفر یک درخت ببینند.',
      options: [
        '<b><code>new Random(seed)</code>:</b> مستندات می‌گوید با همان seed دنباله‌ی یکسان می‌دهد، ولی هشدار می‌دهد پیاده‌سازی «در نسخه‌های اصلی .NET ثابت نمی‌ماند» و نباید فرض کرد دنباله بین نسخه‌ها یکی است. فایل ذخیره‌ی امسال ممکن است سال بعد درخت دیگری بدهد.',
        '<b>مولد کوچک خودمان (SplitMix64):</b> ۱۰ خط، الگوریتم عمومی و ثابت، نتیجه برای همیشه همان. خودمان مالک خروجی‌ایم.',
        '<b>بسته‌ی NuGet:</b> ممکن است؛ ولی یک وابستگی تازه برای ۱۰ خط کد، و باید نسخه‌اش هم pin و بررسی شود.'
      ],
      choice: 'گزینه‌ی دوم. SplitMix64 در مرجع رسمی نویسنده (Vigna) با سه ثابت و دو شیفت تعریف شده و از آزمون BigCrush رد می‌شود. <b>حد این مولد:</b> برای «شکل درخت» عالی است، برای رمز یا قمار نه (برای رمز: <code>RandomNumberGenerator</code> خود .NET). <code>NextFloat</code> بیست‌وچهار بیت بالا را برمی‌دارد، چون <code>float</code> دقیقاً ۲۴ بیت مانتیس دارد: نتیجه همیشه در بازه‌ی <code>[0, 1)</code> است.',
      code: [
        { file: 'SeededRandom.cs', place: 'فایل تازه: app/TreeMaker.Core/Growth/SeededRandom.cs (بدنه‌ی کلاس)', src: dd(`
private ulong _state;

public SeededRandom(ulong seed) => _state = seed; // any value is a valid seed, even 0

public ulong NextULong()
{
    ulong z = _state += 0x9E3779B97F4A7C15UL;
    z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9UL;
    z = (z ^ (z >> 27)) * 0x94D049BB133111EBUL;
    return z ^ (z >> 31);
}`),
          why: 'حالت یک عدد ۶۴بیتی است که هر بار با یک ثابت فرد زیاد می‌شود؛ بعد با ضرب‌ها و شیفت‌ها «مخلوط» می‌شود. سرریز <code>ulong</code> در C# پیش‌فرض بی‌صدا دور می‌زند (محیط <code>unchecked</code>)، و الگوریتم همین را می‌خواهد.' },
        { file: 'SeededRandom.cs', place: 'زیر <code>NextULong</code>', src: dd(`
public float NextFloat() => (NextULong() >> 40) * (1f / (1 << 24)); // top 24 bits: exact in a float, range [0, 1)

public float Range(float min, float max) => min + (max - min) * NextFloat();`),
          why: '<code>>> 40</code> فقط ۲۴ بیت بالا را نگه می‌دارد؛ تقسیم بر <code>2²⁴</code> عددی در <code>[0, 1)</code> می‌دهد. <code>Range</code> آن را به بازه‌ی دلخواه می‌کشد.' }
      ],
      see: '<code>dotnet build app/TreeMaker.Core/TreeMaker.Core.csproj</code> ← سبز. هنوز کسی از این کلاس استفاده نمی‌کند. (⚠ بین CPUهای مختلف، توابعی مثل <code>MathF.Sin</code> ممکن است در رقم آخر فرق کنند؛ این برای مولد صحیح‌شمار مشکلی نیست، برای مختصات شاخه‌ها <b>بررسی نشد</b>.)',
      errors: [
        '<code>CS0220: overflow in constant</code> ← ثابت‌ها را <code>UL</code> دار بنویس و ضرب را روی <code>ulong</code> نگه دار (نه <code>int</code>).',
        'همیشه ۰ می‌آید ← <code>_state</code> را در <code>NextULong</code> زیاد نکرده‌ای (<code>+=</code>).',
        '<code>Range</code> گاهی به حد بالا می‌رسد؟ <code>NextFloat</code> «کمتر از ۱» است، پس <code>Range</code> به‌ندرت دقیقاً <code>max</code> می‌شود؛ تست بازه این را می‌پوشاند.'
      ],
      widgets: ['guess17a']
    },
    {
      title: 'تست مولد: بردار مرجع و تکرارپذیری', minutes: 4,
      problem: 'چطور بدانیم مولد ما همان SplitMix64 است و نه یک چیز شبیهش؟ «کار می‌کند و اعداد تصادفی می‌دهد» کافی نیست.',
      options: [
        '<b>نگاه کردن به چند عدد:</b> هر الگوریتمی «تصادفی» به نظر می‌رسد.',
        '<b>بردار مرجع (known-answer test):</b> سه عدد اول برای seed ۰ را با یک پیاده‌سازی <i>مستقل</i> (از کد C مرجع) حساب کن و در تست ثابت کن.',
        '<b>فقط تست آماری (میانگین):</b> یک مولد خراب هم ممکن است میانگین درست بدهد؛ تازه چیزی درباره‌ی «همان الگوریتم بودن» نمی‌گوید.'
      ],
      choice: 'گزینه‌ی دوم، کنار دو تست ساده: «همان seed ← همان دنباله» و «seedهای مختلف ← خروجی مختلف». اعداد مرجع را با پایتون و از روی کد C مرجع (<code>splitmix64.c</code>) حساب کردم، نه از روی کد خودم؛ تا تست مستقل باشد.',
      code: [
        { file: 'SeededRandomTests.cs', place: 'تست بردار مرجع (app/TreeMaker.Tests/)', src: dd(`
var r = new SeededRandom(0);
Assert.Equal(0xE220A8397B1DCDAFUL, r.NextULong());
Assert.Equal(0x6E789E6AA1B965F4UL, r.NextULong());
Assert.Equal(0x06C45D188009454FUL, r.NextULong());`),
          why: 'اگر یکی از ثابت‌ها یا شیفت‌ها را اشتباه بنویسی، همین‌جا می‌افتد. (این سه عدد با کد C مرجع و پایتون حساب شد.)' },
        { file: 'SeededRandomTests.cs', place: 'تست تکرارپذیری', src: dd(`
var (a, b) = (new SeededRandom(42), new SeededRandom(42));
for (int i = 0; i < 100; i++) Assert.Equal(a.NextULong(), b.NextULong());`),
          why: 'دو مولد جدا با یک seed در ۱۰۰ گام یکی‌اند. این همان «قرارداد» ماست.' }
      ],
      see: '<code>dotnet test</code> ← ۶۱ تست سبز (۵۷ + ۴ تست مولد). تست بازه‌ی <code>NextFloat</code> ده‌هزار نمونه را می‌سنجد.',
      errors: [
        'تست بردار مرجع می‌افتد و مولد «درست به نظر می‌رسد» ← یکی از ثابت‌ها/شیفت‌ها غلط تایپ شده؛ ثابت‌ها را کلمه‌به‌کلمه با مرجع مقایسه کن.',
        'در <code>Assert.Equal</code> با <code>ulong</code> یادت نرود پسوند <code>UL</code> را؛ بدون آن عدد بزرگ <code>ulong</code> نیست و کامپایل نمی‌شود.'
      ]
    },
    {
      title: 'Jitter در رشد: ترتیب فراخوانی‌ها بخشی از دستور پخت است', minutes: 6,
      problem: 'حالا هر فرزند زاویه و طولش را کمی تصادفی می‌گیرد. اما نکته‌ی ظریف: مولد یک دنباله است، و «کدام عدد به کدام کار برسد» به ترتیب مصرف بستگی دارد.',
      options: [
        '<b>فقط وقتی <code>Jitter &gt; 0</code> عدد بگیر:</b> ظاهراً بهینه، ولی آن‌وقت درخت با Jitter کوچک و صفر «نسخه‌ی متفاوت دنباله» می‌گیرد و نتیجه‌ی ثابت با تغییر کوچک جابه‌جا می‌شود.',
        '<b>همیشه دو عدد برای هر فرزند، به ترتیب ثابت (اول زاویه، بعد طول):</b> رفتار قابل پیش‌بینی؛ با <code>Jitter = 0</code> هر دو در صفر ضرب می‌شوند و درخت درس ۱۶ بدون تغییر می‌ماند.',
        '<b>هر شاخه مولد خودش را بسازد (seed + شماره‌ی شاخه):</b> ترتیب مهم نیست، ولی طراحی سنگین‌تر است (⚠ برای درس‌های بعد، مثل ذره‌ها، جالب است).'
      ],
      choice: 'گزینه‌ی دوم. یک مولد برای کل درخت، پیمایش پیش‌ترتیب (همان ترتیب بازگشت). <b>قاعده:</b> ترتیب مصرف عددها بخشی از «دستور پخت» است؛ هر که ترتیب را عوض کند، همه‌ی درخت‌های قدیمی را عوض کرده است. به همین دلیل قدم بعد یک تست طلایی (golden) داریم.',
      code: [
        { file: 'GrowthSettings.cs', place: 'دو پارامتر تازه به‌جای <code>SpreadDegrees</code> (آخر لیست)', src: dd(`
float SpreadDegrees = 30f,  // angle between a child and its parent
int Seed = 0,               // same seed + same settings = same tree
float Jitter = 0f);         // 0 = perfectly regular; 1 = spread and length vary by up to 100% / 50%`),
          why: 'پارامترهای تازه آخر آمدند و پیش‌فرض دارند؛ پس همه‌ی کدهای درس ۱۶ بدون تغییر کامپایل می‌شوند.' },
        { file: 'TreeGrower.cs', place: 'در <code>Grow</code> عمومی', src: dd(`
var rng = new SeededRandom(unchecked((ulong)s.Seed)); // one generator for the whole tree
Grow(list, s, rng, Vector3.Zero, Vector3.UnitY, s.TrunkLength, 0);`),
          why: '<code>Seed</code> از نوع <code>int</code> است (برای UI)؛ <code>unchecked</code> سید منفی را هم به یک <code>ulong</code> معتبر می‌برد. مولد یک بار ساخته می‌شود و از طریق پارامتر پایین می‌رود.' },
        { file: 'TreeGrower.cs', place: 'حلقه‌ی فرزندان در متد بازگشتی', src: dd(`
for (int k = 0; k < s.Children; k++)
{
    // Always exactly two draws per child, even when Jitter is 0: the ORDER of draws is part of the recipe.
    float spread = s.SpreadDegrees * (1f + s.Jitter * rng.Range(-1f, 1f));
    float len = length * s.LengthFactor * (1f + s.Jitter * rng.Range(-0.5f, 0.5f));
    Grow(list, s, rng, end, Tilt(dir, spread, 360f * k / s.Children + 47f * depth), len, depth + 1);
}`),
          why: 'زاویه تا ±۱۰۰٪ و طول تا ±۵۰٪ (در Jitter = ۱) تغییر می‌کند. اگر کسی این دو خط را جابه‌جا کند، همان seed درخت دیگری می‌دهد؛ تست طلایی قدم بعد آن را می‌گیرد.' }
      ],
      see: 'build سبز و ۶۱ تست قبلی بدون تغییر سبز (با <code>Jitter = 0</code> هیچ چیز عوض نشده: <code>1f + 0 * x</code> دقیقاً ۱ است).',
      errors: [
        'درخت درس ۱۶ دیگر درست نیست با Jitter صفر ← احتمالاً دو عدد را فقط در شرط <code>Jitter &gt; 0</code> گرفته‌ای یا ضرب را اشتباه نوشته‌ای.',
        'هر فرزند مولد تازه‌ی هم‌seed ساخته ← همه‌ی فرزندها یک عدد می‌گیرند و درخت قرینه می‌شود؛ مولد را از بالا پاس بده.',
        '<code>(ulong)s.Seed</code> بدون <code>unchecked</code> برای عدد منفی در زمینه‌ی checked خطا می‌دهد؛ ما با <code>unchecked</code> امن‌ایم.'
      ],
      widgets: ['guess17b']
    },
    {
      title: 'تست‌ها: همان seed، و تست طلایی', minutes: 5,
      problem: 'سه سؤال: آیا همان seed همان درخت است؟ آیا seed دیگر درخت دیگری می‌دهد؟ و مهم‌تر: اگر کسی ترتیب عددها را عوض کند، چه کسی خبردار می‌شود؟',
      options: [
        '<b>فقط «همان seed = همان درخت»:</b> این تست با هر ترتیبی سبز است (هر ترتیب ثابتی خودش با خودش برابر است)، پس تغییر دستور پخت را نمی‌بیند.',
        '<b>تست طلایی (golden):</b> دو عدد واقعی را از یک اجرای شناخته‌شده می‌خوانیم و در تست ثابت می‌کنیم. تغییر عمدی = به‌روزرسانی آگاهانه‌ی عددها.',
        '<b>ذخیره‌ی کل درخت در فایل و مقایسه:</b> دقیق است ولی سنگین و شکننده؛ دو نقطه‌ی نماینده کافی است.'
      ],
      choice: 'هر دو: گزینه‌ی اول برای قرارداد، گزینه‌ی دوم برای «حفاظت از دستور پخت». عددهای طلایی را از یک اجرای واقعی خواندم (seed 5، عمق ۴، Jitter ۰٫۵): <code>X</code> انتهای اولین فرزند و <code>Y</code> انتهای آخرین شاخه. <b>آزمون جهش:</b> دو خط draw را جابه‌جا کردم؛ فقط تست طلایی افتاد و «همان seed = همان درخت» همچنان سبز ماند.',
      code: [
        { file: 'TreeGrowerTests.cs', place: 'کلاس تازه <code>TreeGrowerSeedTests</code>', src: dd(`
private static GrowthSettings Wild(int seed) => new(MaxDepth: 4, Jitter: 0.5f, Seed: seed);

[Fact]
public void SameSeed_GrowsTheSameTree()
    => Assert.Equal(TreeGrower.Grow(Wild(5)), TreeGrower.Grow(Wild(5)));

[Fact]
public void DifferentSeeds_GrowDifferentTrees()
    => Assert.NotEqual(TreeGrower.Grow(Wild(5)), TreeGrower.Grow(Wild(6)));`),
          why: 'مقایسه‌ی دو لیست از <code>record struct</code> عضو به عضو کار می‌کند؛ نیازی به حلقه نیست. <code>Wild</code> یک «سازنده‌ی تنظیمات» کوچک برای خوانایی است.' },
        { file: 'TreeGrowerTests.cs', place: 'تست طلایی', src: dd(`
var b = TreeGrower.Grow(Wild(5));
Assert.Equal(0.52951384f, b[1].End.X, 1e-4f);
Assert.Equal(3.4859948f, b[^1].End.Y, 1e-4f);`),
          why: '<code>b[^1]</code> یعنی آخرین عضو (عملگر index-from-end). نام تست: «فقط عمداً عوضشان کن». کامنت داخل تست هم می‌گوید این اعداد از یک اجرای واقعی آمده‌اند.' }
      ],
      see: '<code>dotnet test</code> ← ۶۵ تست سبز (۵۷ + ۴ مولد + ۴ seed). ⚠ اعداد طلایی روی لینوکس x64 گرفته شد؛ سازگاری آن‌ها روی ویندوز/ARM اجرا نشد (تحمل ۱e-4 گذاشته‌ایم، ولی تضمینی نیست).',
      errors: [
        'تست طلایی روی ماشین دیگر می‌افتد ← تفاوت رقم آخر <code>MathF.Sin/Cos</code> (⚠ بررسی نشد)؛ ابتدا تحمل را ببین، نه اینکه تست را حذف کنی.',
        '<b>اعداد طلایی را از کد خودت حساب نکن بی‌آنکه بدانی چرا:</b> مقدار از یک اجرای آگاهانه آمده؛ هر تغییر باید در commit توضیح داده شود.',
        '<code>Assert.NotEqual</code> روی دو درخت با seed مختلف تقریباً همیشه سبز است ولی ثابت نمی‌کند «کاملاً مستقل‌اند»؛ فقط می‌گوید یکی نیستند.'
      ],
      safe: true
    },
    {
      title: 'seed در برنامه: ViewModel، دکمه‌ی «New seed» و پرچم کثیف', minutes: 5,
      problem: 'کاربر باید بتواند seed را بنویسد، دکمه‌ای برای «یک درخت تازه» داشته باشد، و اسلایدر Jitter را بکشد.',
      options: [
        '<b>seed را از ساعت در <code>MainWindow</code> بگیر:</b> هر اجرا درخت دیگری می‌شود و هیچ‌کس نمی‌تواند درخت دیروز را دوباره بسازد.',
        '<b>ViewModel دو ویژگی دارد (<code>TreeSeed</code>، <code>TreeJitter</code>) و یک فرمان <code>NewSeed</code>:</b> «انتخاب seed» می‌تواند تصادفی باشد (<code>Random.Shared</code>)، ولی «استفاده از seed» نه.',
        '<b>seed در فایل تنظیمات:</b> برای ذخیره و بارگذاری (درس‌های ۳۵ تا ۳۶) مناسب است، نه الان.'
      ],
      choice: 'گزینه‌ی دوم. <code>Random.Shared</code> طبق مستندات یک نمونه‌ی thread-safe است و برای <i>انتخاب</i> seed کافی است؛ تکرارپذیری فقط در <i>استفاده</i> از seed لازم است. Observer هم همان پرچم کثیف را برای دو ویژگی تازه روشن می‌کند.',
      code: [
        { file: 'SceneViewModel.cs', place: 'ویژگی‌ها و فرمان تازه', src: dd(`
[ObservableProperty]
public partial int TreeSeed { get; set; } = 1; // the recipe number: the same seed always grows the same tree

[ObservableProperty]
public partial double TreeJitter { get; set; } = 0.3; // 0 = regular, 1 = wild

[RelayCommand]
private void NewSeed() => TreeSeed = Random.Shared.Next(1, 100_000); // picking a seed may be random; using it is not`),
          why: 'با <code>[RelayCommand]</code> درس ۱۰ فرمان <code>NewSeedCommand</code> ساخته می‌شود. ViewModel همچنان از OpenGL بی‌خبر است.' },
        { file: 'MainWindow.xaml', place: 'ردیف تازه بالای ردیف‌های قبلی', src: dd(`
<TextBlock Text="Seed" Margin="0,0,8,0" />
<TextBox Width="70" Text="{Binding TreeSeed, UpdateSourceTrigger=PropertyChanged}" />
<Button Margin="8,0,0,0" Content="New seed" Command="{Binding NewSeedCommand}" />
<TextBlock Text="Jitter" Margin="16,0,8,0" />
<Slider Width="120" Minimum="0" Maximum="1" Value="{Binding TreeJitter}" />`),
          why: 'این پنج خط داخل یک <code>StackPanel</code> با <code>Style="{StaticResource PanelRow}"</code> هستند (درس ۱۲). TextBox با <code>UpdateSourceTrigger=PropertyChanged</code> (درس ۷) در هر حرف درخت را عوض می‌کند. ⚠ متن غیرعددی در بایند به <code>int</code> خطای اعتبارسنجی می‌دهد و مقدار را عوض نمی‌کند؛ روی ویندوز دیده نشد.' },
        { file: 'MainWindow.xaml.cs', place: 'در <code>OnViewModelChanged</code> و <code>RebuildTree</code>', src: dd(`
if (e.PropertyName is nameof(SceneViewModel.TreeDepth) or nameof(SceneViewModel.TreeSpread)
    or nameof(SceneViewModel.TreeSeed) or nameof(SceneViewModel.TreeJitter)) _treeDirty = true;
var settings = new GrowthSettings(MaxDepth: _vm.TreeDepth, SpreadDegrees: (float)_vm.TreeSpread,
    Seed: _vm.TreeSeed, Jitter: (float)_vm.TreeJitter);`),
          why: 'هیچ متد تازه‌ای لازم نشد: پرچم همان است و <code>RebuildTree</code> فقط دو آرگومان بیشتر می‌دهد. این نشان می‌دهد الگوی Observer + پرچم کثیف مقیاس‌پذیر است.' }
      ],
      see: 'build سبز (۰ هشدار)؛ ۶۵ تست سبز. روی ویندوز: seed را روی ۵ بگذار و Jitter را روی ۰٫۵؛ دکمه‌ی New seed درخت‌های دیگر می‌دهد؛ برگشتن به ۵ همان درخت قبلی است. Jitter = ۰ هر seed را یک‌شکل می‌کند. (🧪 اجرای ویندوز دیده نشد.)',
      errors: [
        'seed تغییر می‌کند ولی درخت نه ← نام ویژگی را به شرط <code>OnViewModelChanged</code> اضافه نکرده‌ای.',
        'با هر کلید TextBox درخت می‌جهد ← برای seed طبیعی است؛ اگر ناراحت‌کننده بود، <code>LostFocus</code> یا debounce (⚠ بررسی نشده).',
        'دو درخت با seed یکسان ولی Jitter متفاوت یکی نیستند: seed فقط «دنباله» است، شکل از تنظیمات هم می‌آید.'
      ],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: تست آماری که هیچ‌وقت «گاهی می‌افتد» نیست',
    task: 'میانگین ده‌هزار <code>NextFloat</code> باید حدود ۰٫۵ باشد. یک تست بنویس که این را با seed ثابت بسنجد (حدود ۷ خط). سؤال: چرا این تست، برخلاف «تست آماری با <code>Random()</code>»، هرگز بی‌دلیل نمی‌افتد؟',
    hints: [
      'مولد را با یک seed ثابت (مثلاً ۱۲۳) بساز.',
      'حلقه‌ی ده‌هزارتایی را بزن و جمع را در یک <code>double</code> نگه دار (جمع <code>float</code> دقت را می‌خورد).',
      '<code>Assert.InRange(sum / 10_000, 0.48, 0.52)</code>. جواب سؤال: seed ثابت یعنی دنباله ثابت، پس نتیجه هر بار عین همان است؛ یا همیشه می‌گذرد یا همیشه می‌افتد.'
    ],
    answerFile: 'SeededRandomTests.cs',
    answer: dd(`
[Fact]
public void NextFloat_MeanIsAboutOneHalf()
{
    var r = new SeededRandom(123);
    double sum = 0;
    for (int i = 0; i < 10_000; i++) sum += r.NextFloat();
    Assert.InRange(sum / 10_000, 0.48, 0.52);
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ موقتاً گذاشته و اجرا شد (سبز). با مولد بی‌seed، همین تست با احتمال کم ولی غیرصفر می‌افتد؛ «تست‌های گاهی-قرمز» بدترین نوع‌اند.'
  },
  quiz: [
    { q: 'چرا به‌جای <code>new Random(seed)</code> مولد خودمان را نوشتیم؟', o: ['چون مستندات می‌گوید پیاده‌سازی <code>Random</code> بین نسخه‌های اصلی .NET ثابت نمی‌ماند و نباید فرض کرد یک seed همیشه یک دنباله می‌دهد', 'چون <code>Random</code> کند است', 'چون <code>Random</code> seed نمی‌گیرد'], a: 0, e: 'Random(Int32) در همان نسخه دنباله‌ی یکسان می‌دهد، ولی Microsoft صریح می‌گوید بین نسخه‌ها تضمین نیست. فایل ذخیره‌ی درخت باید سال‌ها معتبر بماند، پس خروجی را خودمان مالک می‌شویم.' },
    { q: 'چرا در حلقه‌ی رشد همیشه دو عدد می‌گیریم، حتی وقتی <code>Jitter = 0</code>؟', o: ['تا ترتیب و تعداد مصرف عددها ثابت بماند و با تغییر کوچک Jitter کل دنباله جابه‌جا نشود', 'چون <code>Range</code> بدون مصرف کار نمی‌کند', 'چون <code>Jitter = 0</code> خطا می‌دهد'], a: 0, e: 'اگر فقط وقتی Jitter > 0 عدد می‌گرفتیم، درخت‌های با Jitter صفر و ناصفر دنباله‌ی متفاوتی می‌دیدند و تست‌ها و درخت‌های ذخیره‌شده ناپایدار می‌شدند. 1f + 0 × x دقیقاً 1 است، پس هزینه‌ای ندارد.' },
    { q: 'تست «همان seed = همان درخت» سبز است. آیا یعنی ترتیب draw ها عوض نشده؟', o: ['نه: هر ترتیب ثابتی خودش با خودش برابر است؛ برای تشخیص تغییر ترتیب تست طلایی لازم است', 'بله: اگر ترتیب عوض شود این تست می‌افتد', 'بله، چون seed را مقایسه می‌کند'], a: 0, e: 'در آزمون جهش دو خط را جابه‌جا کردیم: «همان seed» سبز ماند و فقط تست طلایی افتاد. تست‌ها وقتی ارزش دارند که بدانی چه چیزی را می‌گیرند و چه چیزی را نمی‌گیرند.' }
  ],
  summary: [
    '<b>seed = شماره‌ی دستور پخت.</b> «انتخاب» seed می‌تواند تصادفی باشد (<code>Random.Shared</code>)؛ «استفاده» از آن باید قطعی باشد.',
    '<b>خروجی را خودت مالک شو:</b> <code>Random(seed)</code> بین نسخه‌های .NET تضمین ندارد؛ SplitMix64 ده خط است و بردار مرجع دارد.',
    '<b>ترتیب draw ها بخشی از قرارداد است.</b> تست «همان seed» آن را نمی‌بیند، تست طلایی می‌بیند. ۶۵ تست سبز.',
    '<b>Jitter = ۰ باید درخت درس ۱۶ را بدهد:</b> پارامتر تازه با پیش‌فرض بی‌اثر، تا کد و تست‌های قدیمی بدون تغییر بمانند.'
  ],
  next: 'درس ۱۸: برگ‌ها به‌صورت کارت‌های صفحه‌ای (درس‌های ۱۸ تا ۱۹ فاز D). از نوک شاخه‌های آخر، چند کارت (چهارضلعی) می‌گذاریم؛ همان مولد با seed تعیین می‌کند هر کارت کجا و چگونه بایستد. ',
  commit: 'lesson-17: seeded SplitMix64 generator, jitter in TreeGrower, golden test, seed and jitter controls',
  tag: 'lesson-17-done',
  verify: [['ok', '✅ SplitMix64 با کد مرجع نویسنده؛ هشدار نسخه‌ای Random با مستندات Microsoft Learn بررسی شد'], ['ok', '✅ build بدون خطا/هشدار؛ ۶۵ تست سبز؛ بردار مرجع با پایتون مستقل؛ آزمون جهش ترتیب draw فقط تست طلایی را شکست داد؛ پاسخ تمرین اجرا شد'], ['warn', '🧪 اجرای WPF روی ویندوز انجام نشد؛ اعداد طلایی فقط روی لینوکس x64 گرفته شد و سازگاری‌شان بین CPU/سیستم‌عامل ⚠ تأیید نشد']],
  sources: [
    ['Random Class — Remarks: «Notes to Callers»: دنباله‌ی یک seed بین نسخه‌های اصلی .NET تضمین نیست؛ Random.Shared thread-safe است — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.random', 'ok'],
    ['splitmix64.c (Sebastiano Vigna): ثابت‌ها و شیفت‌های مرجع، «سید می‌تواند هر مقداری باشد» — prng.di.unimi.it', 'https://prng.di.unimi.it/splitmix64.c', 'ok'],
    ['RandomNumberGenerator برای مصارف رمزنگاری (ذکر شده در همان صفحه‌ی Random) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.security.cryptography.randomnumbergenerator', 'ok'],
    ['تکرارپذیری ممیز شناور بین CPUها برای MathF.Sin/Cos: بررسی نشد', 'https://learn.microsoft.com/en-us/dotnet/api/system.mathf.sin', 'warn']
  ]
},

{
  id: 18, title: 'برگ‌ها: کارت‌های صفحه‌ای، دو رو و یک خط شیدر', minutes: 24, safeAfter: 3,
  hook: 'درخت بدون برگ مثل اسکلت است. برگ واقعی ده‌ها مثلث دارد، ولی از دور فقط یک لکه‌ی سبز است؛ پس هر برگ را یک <b>کارت</b> (یک چهارضلعی صاف) می‌گیریم. ولی یک کارت صاف «دو رو» دارد و نور ساده‌ی ما فقط نرمال ذخیره‌شده را می‌خواند؛ پس رو و پشت را یکی می‌بیند. در دمو دوربین را زیر برگ ببر: ببین زیرِ برگ چرا مثل رویش روشن می‌شود (انگار نور از آن رد می‌شود) و یک خط در شیدر چطور درستش می‌کند.',
  hookWidget: 'cardSim',
  recap: 'درس ۱۷ را مرور کن: ۱) seed یعنی «شماره‌ی دستور پخت». ۲) ترتیب draw ها بخشی از قرارداد است. ۳) تست طلایی تغییر ترتیب را می‌گیرد. <details><summary>یادآوری کوتاه</summary>امروز برای برگ‌ها یک <i>جریان تصادفی جدا</i> می‌گیریم، تا اضافه‌کردن برگ هیچ شاخه‌ای را جابه‌جا نکند. همان قاعده‌ی «دو draw برای هر کارت، به ترتیب ثابت» را دوباره رعایت می‌کنیم.</details>',
  steps: [
    {
      title: 'یک کارت = ۴ رأس و ۲ مثلث', minutes: 5,
      problem: 'می‌خواهیم صدها برگ داشته باشیم و برنامه سبک بماند. هر برگ را چطور بسازیم؟',
      options: [
        '<b>مش واقعی برگ:</b> زیبا، ولی ده‌ها مثلث برای هر برگ. با هزار برگ می‌شود ده‌ها هزار مثلث برای چیزی که از دور یک لکه است.',
        '<b>کارت (quad):</b> ۴ رأس و ۲ مثلث. بعداً با تکسچر و Cutout (درس‌های ۲۴ و ۲۵) شکل برگ می‌گیرد؛ فعلاً یک مربع سبز است.',
        '<b>Billboard (همیشه رو به دوربین):</b> برای برگ‌ها جهت‌های متفاوت را از بین می‌برد و ماتریس دوربین را وارد شیدر می‌کند (⚠ برای درس‌های بعد).'
      ],
      choice: 'گزینه‌ی دوم. چهار رأس می‌گیرند و شش ایندکس؛ یعنی دو رأس بین دو مثلث <i>مشترک</i> است (همان ایده‌ی درس ۴). کارت دو «محور» دارد، <code>u</code> و <code>w</code>، که هر دو بر نرمال <code>n</code> عمودند. ترتیب گوشه‌ها مهم است: <code>u × w = n</code> یعنی از سمت نرمال که نگاه کنی، گوشه‌ها خلاف جهت عقربه‌ی ساعت می‌آیند (CCW). OpenGL همین را «رو» می‌داند.',
      code: [
        { file: 'Leaves.cs', place: 'فایل تازه: app/TreeMaker.Core/Growth/Leaves.cs (متد خصوصی)', src: dd(`
private static void AddCard(List<float> v, List<uint> i, Vector3 center, Vector3 n, float half)
{
    var u = Vector3.Cross(Vector3.UnitY, n);
    u = u.LengthSquared < 1e-6f ? Vector3.UnitX : u.Normalized(); // tilt = 0: the normal is +Y, pick any side
    var w = Vector3.Cross(n, u); // u x w = n, so the corners below run counter-clockwise seen from the normal side
    uint first = (uint)(v.Count / 6);
    foreach (var (a, b) in new[] { (-1, -1), (1, -1), (1, 1), (-1, 1) })
    {
        var p = center + (a * u + b * w) * half;
        v.AddRange(new[] { p.X, p.Y, p.Z, n.X, n.Y, n.Z });
    }
    i.AddRange(new[] { first, first + 1, first + 2, first, first + 2, first + 3 });
}`),
          why: '<code>Cross(UnitY, n)</code> یک محور افقی عمود بر نرمال می‌دهد؛ اگر نرمال دقیقاً <code>+Y</code> باشد حاصل صفر است و <code>UnitX</code> را برمی‌داریم (حالت مرزی، با <code>1e-6</code> سنجیده می‌شود). <code>w = n × u</code> محور دوم است. چهار گوشه همان «حلقه‌ی ±۱» مکعب درس ۴‌اند.' }
      ],
      see: 'بالای فایل <code>using OpenTK.Mathematics;</code> و <code>using TreeMaker.Rendering;</code> و <code>namespace TreeMaker.Growth;</code> را بگذار، و متد را داخل <code>public static class Leaves</code> بنویس. هنوز <code>Cards</code> (قدم ۲) نیست، پس فقط وقتی build می‌شود که متد خصوصی «بی‌استفاده» هشدار ندهد؛ اگر هشدار دیدی، به قدم ۲ برو و برگرد.',
      errors: [
        'کارت دیده نمی‌شود یا فقط از یک طرف دیده می‌شود ← ترتیب <code>u</code> و <code>w</code> عوض شده؛ <code>w = Cross(n, u)</code> را با <code>Cross(u, n)</code> اشتباه نگیر (تست جهت در قدم ۴ این را می‌گیرد).',
        '<code>NaN</code> در رأس‌ها ← <code>Normalized()</code> روی بردار صفر؛ شرط <code>LengthSquared</code> برای همین است.'
      ],
      widgets: ['guess18a']
    },
    {
      title: 'هر کارت کجا بایستد؟ دو عدد از یک جریان جدا', minutes: 5,
      problem: 'برگ‌ها روی نوک شاخه‌های آخر می‌نشینند و هر کارت جهت تصادفی دارد. این تصادف را از کجا بیاوریم؟',
      options: [
        '<b>همان مولد رشد (از درس ۱۷):</b> اگر ترتیب مصرف عددها تغییر کند یا برگ اضافه شود، بعد از آن همه‌ی شاخه‌ها عوض می‌شوند؛ برگ‌ها به شکل درخت دست می‌زنند.',
        '<b>مولد جدا، ساخته‌شده از همان seed با یک «نمک» ثابت:</b> هر دو درخت و برگ با یک عدد seed ساخته می‌شوند ولی هر کدام دنباله‌ی خودشان را دارند. برگ‌ها شاخه‌ها را جابه‌جا نمی‌کنند.',
        '<b>یک مولد برای هر کارت:</b> دقیق است ولی سنگین‌تر و دردسر seed دادن به هر کارت دارد.'
      ],
      choice: 'گزینه‌ی دوم: <code>seed ^ LeafStream</code>. قاعده‌ی درس ۱۷ همچنان برقرار است: برای هر کارت <b>همیشه دو draw</b>، اول چرخش دور محور عمودی (<code>yaw</code>)، بعد شیب (<code>tilt</code>). «نوک» یعنی شاخه‌ای از آخرین نسل؛ آخرین نسل را از خود لیست می‌خوانیم، نه از تنظیمات، تا درس‌های بعد (الگوریتم‌های دیگر) هم کار کنند.',
      code: [
        { file: 'Leaves.cs', place: 'داخل <code>Cards</code> (بعد از ساختن لیست‌های <code>v</code> و <code>i</code>)', src: dd(`
var rng = new SeededRandom(unchecked((ulong)s.Seed) ^ LeafStream);
int deepest = branches.Max(b => b.Depth); // a tip = a branch of the last generation
foreach (var tip in branches.Where(b => b.Depth == deepest))
    for (int k = 0; k < s.LeavesPerTip; k++)
    {
        float yaw = rng.Range(0f, 360f); // always two draws per card: the order is part of the recipe
        float tilt = rng.Range(0f, 60f);
        AddCard(v, i, tip.End, Facing(yaw, tilt), s.LeafSize / 2f);
    }`),
          why: 'پنج‌خط اصلی برگ‌هاست. <code>tilt</code> تا ۶۰ درجه از قائم می‌ماند، یعنی برگ‌ها «رو به آسمان» اند، نه عمودی.' },
        { file: 'Leaves.cs', place: 'متد خصوصی دیگر، کنار <code>AddCard</code>', src: dd(`
// A unit normal on a cone around +Y: tilt = angle from straight up, yaw = which way it leans.
private static Vector3 Facing(float yawDegrees, float tiltDegrees)
{
    float yaw = MathHelper.DegreesToRadians(yawDegrees), tilt = MathHelper.DegreesToRadians(tiltDegrees);
    return new Vector3(MathF.Sin(tilt) * MathF.Cos(yaw), MathF.Cos(tilt), MathF.Sin(tilt) * MathF.Sin(yaw));
}`),
          why: 'مختصات کروی ساده: <code>tilt = 0</code> یعنی نرمال <code>(0,1,0)</code>. طولش همیشه ۱ است، پس نیازی به <code>Normalized</code> نیست.' },
        { file: 'GrowthSettings.cs', place: 'دو پارامتر تازه، آخر لیست (قاعده‌ی درس ۱۷)', src: dd(`
float Jitter = 0f,          // 0 = perfectly regular; 1 = spread and length vary by up to 100% / 50%
int LeavesPerTip = 3,       // leaf cards on the end of every tip branch; 0 = bare tree
float LeafSize = 0.3f);     // side length of one square card`),
          why: 'پیش‌فرض‌ها طوری‌اند که همه‌ی تست‌های قدیمی بدون تغییر کامپایل شوند. فقط <code>Jitter</code> از قبل بود (آخرین سطر قبلی).' }
      ],
      see: 'build پروژه‌ی Core سبز و تست‌های ۶۵تایی قبلی سبز (برگ فقط با <code>Leaves.Cards</code> ساخته می‌شود؛ <code>TreeGrower</code> دست‌نخورده است).',
      errors: [
        'برگ‌ها دقیقاً روی هم می‌افتند ← هر کارت یک <code>yaw</code> یکسان گرفته؛ <code>Range</code> را داخل حلقه‌ی <code>k</code> صدا بزن، نه بیرونش.',
        '<code>Max</code> روی لیست خالی خطا می‌دهد ← برای همین در <code>Cards</code> شرط <code>branches.Count == 0</code> هست (در فایل کامل).'
      ]
    },
    {
      title: 'پشتِ کارت: یک خط در شیدر', minutes: 5,
      problem: 'نور درس ۴ فقط <code>max(dot(n, L), 0)</code> را می‌خواند و <code>n</code> همان نرمال ذخیره‌شده است. شیدر نمی‌داند جلوی کارت را می‌بینیم یا پشتش را؛ پس زیرِ برگ دقیقاً مثل رویش روشن می‌شود، انگار نور از برگ «رد» می‌شود، و سمتی که نور به آن نمی‌خورد دیده می‌شود.',
      options: [
        '<b>دو کارت هم‌صفحه با نرمال‌های مخالف:</b> هندسه دو برابر می‌شود و دو مثلث هم‌عمق با هم «z-fighting» می‌کنند، مگر Cull Face را روشن کنیم (حالت تازه‌ی GL).',
        '<b>در شیدر: اگر قطعه از پشت مثلث آمده، نرمال را برعکس کن.</b> یک مثلث، یک خط، بدون حالت تازه. OpenGL خودش می‌گوید قطعه از «پشت» آمده (<code>gl_FrontFacing</code>).',
        '<b>برگ را بدون نور بکش (رنگ ثابت):</b> ساده، ولی برگ‌ها تخت و بی‌حجم می‌شوند.'
      ],
      choice: 'گزینه‌ی دوم. طبق مرجع Khronos، <code>gl_FrontFacing</code> وقتی <code>false</code> است که قطعه از پشتِ پریمیتیو آمده باشد؛ پشت و جلو را <b>علامت مساحت مثلث در مختصات پنجره</b> تعیین می‌کند و پیش‌فرض <code>GL_CCW</code> جلو است. یعنی همان ترتیب گوشه‌ها در قدم ۱ تعیین می‌کند «جلوی کارت» کدام طرف است. مکعب و استوانه (بسته‌اند) تغییری نمی‌کنند: پشتشان همیشه پشت یک روی دیگر پنهان است.',
      code: [
        { file: 'Shaders.cs', place: 'در <code>LitFragment</code>، به‌جای خط قدیمی <code>diffuse</code>', src: dd(`
vec3 n = normalize(vNormal);
if (!gl_FrontFacing) n = -n; // seen from behind (a leaf card): flip the normal, so both sides are lit
float diffuse = max(dot(n, uToLight), 0.0);`),
          why: 'اگر از پشت می‌بینیم، نرمالِ ذخیره‌شده از ما دور است؛ برعکسش می‌کنیم تا نرمال همان سمتی باشد که می‌بینیم و نور درست حساب شود (زیرِ برگ می‌شود تیره، یعنی فقط نور محیطی). (⚠ این خط روی GPU و ویندوز اجرا نشد؛ منطقش با مرجع Khronos بررسی شده است.)' }
      ],
      see: 'build سبز (شیدر فقط رشته است و کامپایل آن موقع اجرا انجام می‌شود، پس build خطای شیدر را <b>نمی‌گیرد</b>). روی ویندوز: از بالا برگ‌ها روشن‌اند و وقتی دوربین را پایین می‌بری، زیرِ برگ‌ها تیره‌تر (فقط نور محیطی) باید باشد. 🧪 دیده نشد.',
      errors: [
        'خطای کامپایل شیدر هنگام اجرا (<code>#version 330 core</code>) ← <code>gl_FrontFacing</code> در GLSL 3.30 هست؛ غلط املایی در نامش باعث خطا می‌شود.',
        'برگ‌ها هنوز یک‌طرفه‌اند ← <code>if</code> را بعد از <code>dot</code> گذاشته‌ای؛ باید قبل از آن باشد.'
      ],
      widgets: ['guess18b'],
      safe: true
    },
    {
      title: 'تست‌ها: شمارش، جهت مثلث‌ها، و «برگ شاخه را تکان نمی‌دهد»', minutes: 5,
      problem: 'شیدر را روی لینوکس نمی‌شود اجرا کرد؛ ولی چیزی که شیدر به آن تکیه دارد (ترتیب گوشه‌ها) یک ویژگی <i>هندسی</i> است و تست‌پذیر.',
      options: [
        '<b>فقط با چشم:</b> روی ویندوز باز می‌کنی و می‌بینی. کند است و وقتی هیچ کس ویندوز ندارد کار نمی‌کند.',
        '<b>تست جهت:</b> برای هر مثلث، ضرب خارجی دو ضلع باید با نرمال رأس هم‌جهت باشد (همان تست استوانه‌ی درس ۱۵).',
        '<b>تست پیکسل (اسکرین‌شات):</b> دقیق ولی سنگین و به GPU وابسته؛ برای این کار زیادی است.'
      ],
      choice: 'گزینه‌ی دوم، کنار شمارش و یک تست «استقلال»: تغییر برگ‌ها (حتی بزرگ‌کردن اندازه یا صفر کردن تعدادشان) نباید یک شاخه را جابه‌جا کند.',
      code: [
        { file: 'LeavesTests.cs', place: 'تست شمارش (app/TreeMaker.Tests/)', src: dd(`
[Theory]
[InlineData(0, 2, 3)]  // only the trunk is a tip: 1 tip
[InlineData(3, 2, 2)]  // 2^3 = 8 tips
[InlineData(2, 3, 1)]  // 3^2 = 9 tips
public void CardCounts_FollowTipsTimesLeavesPerTip(int depth, int children, int perTip)
{
    var m = Make(new GrowthSettings(MaxDepth: depth, Children: children, LeavesPerTip: perTip));
    int cards = (int)Math.Pow(children, depth) * perTip;
    Assert.Equal(cards * 4 * 6, m.Vertices.Length);
    Assert.Equal(cards * 6, m.Indices.Length);
}`),
          why: 'نوک‌ها <code>children^depth</code> تا هستند؛ هر کارت ۴ رأس × ۶ عدد (x,y,z,nx,ny,nz) و ۶ ایندکس دارد.' },
        { file: 'LeavesTests.cs', place: 'تست جهت', src: dd(`
[Fact]
public void EveryCardTriangleWindsCounterClockwiseSeenFromItsNormal()
{
    var m = Make(new GrowthSettings(MaxDepth: 3, Seed: 7));
    for (int t = 0; t < m.Indices.Length; t += 3)
    {
        uint a = m.Indices[t], b = m.Indices[t + 1], c = m.Indices[t + 2];
        var geometric = Vector3.Cross(Pos(m, b) - Pos(m, a), Pos(m, c) - Pos(m, a));
        Assert.True(Vector3.Dot(geometric, Normal(m, a)) > 0f, $"triangle {t / 3} faces away from its normal");
    }
}`),
          why: 'اگر جهت برعکس شود، <code>gl_FrontFacing</code> همه‌جا برعکس می‌شود و دو خط شیدر هم نمی‌تواند جلوی خراب‌شدن را بگیرد. این تست از آن جلوگیری می‌کند.' },
        { file: 'LeavesTests.cs', place: 'تست استقلال', src: dd(`
[Fact]
public void Leaves_DoNotMoveBranches()
{
    var s = new GrowthSettings(Seed: 5, Jitter: 0.5f);
    Assert.Equal(TreeGrower.Grow(s), TreeGrower.Grow(s with { LeavesPerTip = 0, LeafSize = 9f }));
}`),
          why: '<code>with</code> یک کپی از رکورد با یک تغییر می‌سازد. دو لیست <code>Branch</code> (رکورد) با <code>Assert.Equal</code> عضو‌به‌عضو مقایسه می‌شوند.' }
      ],
      see: '<code>dotnet test</code> ← ۷۴ تست سبز (۶۵ + ۹). <b>آزمون جهش:</b> جای <code>u</code> و <code>w</code> را عوض کردم (<code>Cross(u, n)</code>) ← فقط تست جهت افتاد. جای دو draw را عوض کردم ← فقط تست طلایی افتاد.',
      errors: [
        '<code>Assert.Equal</code> روی دو لیست می‌افتد با اینکه «یکی‌اند» ← <code>Branch</code> رکورد است و مقایسه‌اش بر اساس مقدار است؛ اگر کلاس بود، مرجع مقایسه می‌شد.',
        'تست طلایی می‌افتد بعد از ویرایش بی‌ربط ← ترتیب draw ها یا <code>LeafStream</code> عوض شده؛ اگر عمدی بود، عددها را آگاهانه به‌روز کن.'
      ]
    },
    {
      title: 'وصل‌کردن به پنجره: همان پرچم کثیف', minutes: 4,
      problem: 'برگ‌ها هم یک مش‌اند و با seed، عمق و فاصله عوض می‌شوند. کجا بسازیم؟',
      options: [
        '<b>پرچم جدا <code>_leavesDirty</code>:</b> دقیق‌تر؛ ولی هر چیزی که شاخه‌ها را عوض کند برگ‌ها را هم عوض می‌کند (نوک‌ها جابه‌جا می‌شوند)، پس دو پرچم تقریباً همیشه با هم روشن می‌شوند.',
        '<b>پرچم مشترک <code>_treeDirty</code>:</b> یک جا، یک <code>RebuildTree</code>. تعداد برگ هم همان‌جا می‌آید.'
      ],
      choice: 'گزینه‌ی دوم (ساده‌تر و بدون خطای فراموش‌شدن). <code>_leafMesh</code> می‌تواند <code>null</code> باشد: با <code>LeavesPerTip = 0</code> مش خالی نمی‌سازیم (بافر خالی ارزشی ندارد).',
      code: [
        { file: 'SceneViewModel.cs', place: 'کنار <code>TreeJitter</code>', src: dd(`
[ObservableProperty]
public partial int LeavesPerTip { get; set; } = 3; // leaf cards on each tip; 0 = bare tree`),
          why: 'همان سبک درس ۱۰. یک عدد صحیح که اسلایدر می‌کشد.' },
        { file: 'MainWindow.xaml.cs', place: 'در <code>RebuildTree</code> (بخش اول متد را عوض می‌کند)', src: dd(`
_treeMesh?.Dispose();
_leafMesh?.Dispose();
var settings = new GrowthSettings(MaxDepth: _vm.TreeDepth, SpreadDegrees: (float)_vm.TreeSpread,
    Seed: _vm.TreeSeed, Jitter: (float)_vm.TreeJitter, LeavesPerTip: _vm.LeavesPerTip);
var branches = TreeGrower.Grow(settings);
_treeMesh = new ColoredMesh(PrimitiveType.Lines, Skeleton.ToLines(branches, settings.MaxDepth));
var cards = Leaves.Cards(branches, settings);
_leafMesh = cards.Indices.Length == 0 ? null : new IndexedMesh(cards); // an empty buffer is not worth a GL object`),
          why: 'درخت یک بار رشد می‌کند و نتیجه‌اش دو بار مصرف می‌شود: اسکلت و برگ‌ها. مش‌های قدیمی <code>Dispose</code> می‌شوند (درس ۱۵).' },
        { file: 'MainWindow.xaml.cs', place: 'در <code>OnViewModelChanged</code> و انتهای <code>OnRender</code>', src: dd(`
or nameof(SceneViewModel.LeavesPerTip)) _treeDirty = true;
if (_leafMesh != null) DrawLit(_leafMesh, _tree.ToMatrix(), viewProj, new(0.3f, 0.8f, 0.3f));`),
          why: 'نام ویژگی به شرط پرچم اضافه شد (آخر <code>or</code> های قبلی) و برگ‌ها با همان <code>DrawLit</code> درس ۱۵ و ماتریس خود درخت کشیده می‌شوند.' },
        { file: 'MainWindow.xaml', place: 'یک ردیف تازه‌ی <code>DockPanel.Dock="Bottom"</code>، پیش از <code>Viewport</code>', src: dd(`
<StackPanel DockPanel.Dock="Bottom" Style="{StaticResource PanelRow}" Margin="8,0,8,0">
    <TextBlock Text="Leaves per tip" Margin="0,0,8,0" />
    <Slider Width="120" Minimum="0" Maximum="8" TickFrequency="1" IsSnapToTickEnabled="True"
            Value="{Binding LeavesPerTip}" />
    <TextBlock Margin="8,0,0,0" Text="{Binding LeavesPerTip}" />
</StackPanel>`),
          why: 'اسلایدر عدد صحیح، دقیقاً مثل <code>Tree depth</code>. حالا شش ردیف پایین پنجره داریم؛ این شلوغی درس ۲۰ را توجیه می‌کند.' }
      ],
      see: 'build سبز (۰ هشدار)؛ ۷۴ تست سبز. روی ویندوز: اسلایدر برگ را روی ۰ ببر ← اسکلت لخت؛ روی ۸ ببر ← درخت پر برگ؛ seed را عوض کن ← برگ‌ها هم عوض می‌شوند ولی «شاخه‌ها» فقط با seed و Jitter خودشان تغییر می‌کنند. (🧪 اجرای ویندوز دیده نشد؛ اندازه‌ی برگ‌ها و رنگ را خودت امتحان کن.)',
      errors: [
        'برگ‌ها بعد از کشیدن اسلایدر عوض نمی‌شوند ← نام ویژگی را به شرط <code>OnViewModelChanged</code> اضافه نکرده‌ای.',
        'با عمق ۷ و ۴ فرزند و ۸ برگ برنامه کند می‌شود ← ۴<sup>۷</sup>×۸ کارت؛ هزینه نمایی است (درس ۱۶). برای همین سقف ۸ برگ و ۷ عمق گذاشته شد.'
      ],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: مساحت کل برگ‌ها',
    task: 'یک تست بنویس که ثابت کند مجموع مساحت همه‌ی مثلث‌های برگ برابر «تعداد کارت × اندازه²» است (حدود ۹ خط). راهنمایی: مساحت مثلث = نصف طول ضرب خارجی دو ضلع.',
    hints: [
      'تنظیمات کوچک بگیر: <code>MaxDepth: 2</code> (۴ نوک)، <code>LeavesPerTip: 2</code>، <code>LeafSize: 0.4f</code> ← ۸ کارت.',
      'روی <code>Indices</code> سه‌تا‌سه برو و <code>Cross(b - a, c - a).Length / 2f</code> را جمع بزن.',
      'انتظار: <code>8 * 0.4f * 0.4f</code> با حد خطای <code>1e-4f</code> (جمع <code>float</code> دقیق نیست).'
    ],
    answerFile: 'LeavesTests.cs',
    answer: dd(`
[Fact]
public void TotalArea_IsCardsTimesSizeSquared()
{
    var s = new GrowthSettings(MaxDepth: 2, LeavesPerTip: 2, LeafSize: 0.4f);
    var m = Make(s);
    float area = 0;
    for (int t = 0; t < m.Indices.Length; t += 3)
        area += Vector3.Cross(Pos(m, m.Indices[t + 1]) - Pos(m, m.Indices[t]), Pos(m, m.Indices[t + 2]) - Pos(m, m.Indices[t])).Length / 2f;
    Assert.Equal(8 * 0.4f * 0.4f, area, 1e-4f);
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ موقتاً گذاشته و اجرا شد (سبز؛ ۷۵ تست). این تست اندازه را می‌سنجد، نه جهت؛ پس مکمل تست جهت است نه جایگزین آن.'
  },
  quiz: [
    { q: 'چرا ترتیب گوشه‌های کارت (<code>u × w = n</code>) فقط یک سلیقه‌ی هندسی نیست؟', o: ['چون OpenGL با علامت مساحت مثلث در مختصات پنجره (و <code>glFrontFace</code>، پیش‌فرض CCW) تعیین می‌کند کدام سمت «جلو» است و <code>gl_FrontFacing</code> همان را می‌خواند', 'چون ترتیب گوشه‌ها رنگ کارت را تعیین می‌کند', 'چون بدون آن مثلث‌ها رسم نمی‌شوند'], a: 0, e: 'جهت گوشه‌ها یعنی «رو». شیدر نرمال را وقتی برمی‌گرداند که قطعه از پشت باشد؛ اگر جهت اشتباه باشد، جلو و پشت جابه‌جا می‌شوند و نور برعکس.' },
    { q: 'چرا برگ‌ها مولد جدا (<code>seed ^ LeafStream</code>) دارند؟', o: ['تا اضافه‌کردن یا عوض‌کردن برگ‌ها هیچ شاخه‌ای را جابه‌جا نکند (و برعکس)', 'چون <code>SeededRandom</code> بیش از یک بار قابل استفاده نیست', 'چون برگ‌ها به seed بزرگ‌تر نیاز دارند'], a: 0, e: 'اگر یک جریان مشترک بود، هر draw اضافه، همه‌ی بعدی‌ها را عوض می‌کرد. تست «برگ شاخه را تکان نمی‌دهد» همین را ثابت می‌کند.' },
    { q: 'خط <code>if (!gl_FrontFacing) n = -n;</code> را به شیدر مشترک اضافه کردیم. مکعب و استوانه چه می‌شوند؟', o: ['ظاهرشان عوض نمی‌شود: پشت یک جسم بسته همیشه پشت روی دیگر پنهان است', 'همه سیاه می‌شوند', 'مکعب از داخل دیده می‌شود'], a: 0, e: 'تست عمق، قطعه‌های پشتی را که پشت رو قرار دارند حذف می‌کند. فقط شکل‌های باز (مثل برگ) پشتشان دیده می‌شود. ⚠ روی GPU آزموده نشد.' }
  ],
  summary: [
    '<b>برگ = کارت:</b> ۴ رأس، ۲ مثلث (۶ ایندکس). ارزان، و بعداً با تکسچر و Cutout شکل برگ می‌گیرد.',
    '<b>ترتیب گوشه‌ها = «رو»:</b> <code>u × w = n</code> و تست جهت. شیدر با <code>gl_FrontFacing</code> نرمال را با سمتِ دیده‌شده هماهنگ می‌کند.',
    '<b>جریان تصادفی جدا</b> برای هر ویژگی: برگ شاخه را تکان نمی‌دهد. دو draw ثابت برای هر کارت، تست طلایی.',
    '<b>پرچم کثیف مشترک:</b> <code>_treeDirty</code> هر دو مش را می‌سازد؛ ۷۴ تست سبز.'
  ],
  next: 'درس ۱۹: الگوی Strategy. الان فقط یک شکل درخت داریم (دوشاخه‌ای). یک <code>IGrowthStrategy</code> می‌سازیم و درخت «کاج» را بدون دست‌زدن به پنجره اضافه می‌کنیم.',
  commit: 'lesson-18: leaf cards (Leaves.Cards), two-sided lighting via gl_FrontFacing, LeavesPerTip slider',
  tag: 'lesson-18-done',
  verify: [['ok', '✅ <code>gl_FrontFacing</code> و <code>glFrontFace</code> با docs.gl (برگرفته از مرجع Khronos) خوانده شد؛ درباره‌ی CCW پیش‌فرض و علامت مساحت صریح است'], ['ok', '✅ build بدون خطا/هشدار؛ ۷۴ تست سبز؛ آزمون جهش (جابه‌جایی u/w و ترتیب draw) فقط تست مربوط را شکست داد؛ پاسخ تمرین اجرا شد'], ['warn', '🧪 اجرای WPF و شیدر روی GPU انجام نشد؛ ظاهر برگ‌ها و اینکه GLWpfControl جهت جلو/پشت را تغییر نمی‌دهد ⚠ تأیید نشد']],
  sources: [
    ['glFrontFace — «CCW پیش‌فرض است؛ جلو/پشت از جهت پیمایش رأس‌ها در مختصات پنجره» — docs.gl (Khronos man pages)', 'https://docs.gl/gl4/glFrontFace', 'ok'],
    ['gl_FrontFacing — «false وقتی قطعه از پشت آمده؛ تعیین با علامت مساحت» — docs.gl (Khronos)', 'https://docs.gl/sl4/gl_FrontFacing', 'ok'],
    ['Fragment Shader (ورودی‌های داخلی، شامل gl_FrontFacing) — Khronos OpenGL Wiki', 'https://www.khronos.org/opengl/wiki/Fragment_Shader', 'ok'],
    ['رفتار GLWpfControl (آیا خروجی برعکس می‌شود و جهت را عوض می‌کند): بررسی نشد', 'https://github.com/opentk/GLWpfControl', 'warn']
  ]
},

{
  id: 19, title: 'الگوی Strategy: یک رابط، چند شکل درخت', minutes: 25, safeAfter: 3,
  hook: 'الان فقط یک الگوریتم رشد داریم. برای «کاج» ساده‌ترین کار یک <code>if (kind == Pine)</code> در پنجره است؛ برای درخت بعدی یکی دیگر، و بعدی... در دمو یک شکل تازه اضافه کن و در دو طراحی بشمار چند فایل باید دست بخورد. (یک صداقت: در طراحی ما هم <i>یک خط</i> ویرایش می‌شود؛ این را در قدم ۴ توضیح می‌دهم.)',
  hookWidget: 'strategySim',
  recap: 'درس ۱۸ را مرور کن: ۱) برگ = کارت با ۴ رأس و ۲ مثلث. ۲) ترتیب گوشه‌ها = «رو». ۳) برگ‌ها جریان تصادفی جدا دارند. <details><summary>یادآوری کوتاه</summary><code>Leaves.Cards</code> نوک‌ها را از خود لیست شاخه‌ها (<code>Depth == آخرین نسل</code>) پیدا می‌کند، نه از <code>MaxDepth</code>. امروز می‌فهمیم چرا این انتخاب خوب بود: الگوریتم دیگری که لیست دیگری بدهد، بدون هیچ تغییری برگ می‌گیرد.</details>',
  steps: [
    {
      title: 'مسئله: «کدام الگوریتم؟» را کجا بنویسیم', minutes: 5,
      problem: 'می‌خواهیم کاربر شکل درخت را از یک لیست انتخاب کند. <code>MainWindow</code> باید فقط بگوید «درخت را بساز»، نه «چطور».',
      options: [
        '<b><code>enum</code> و <code>switch</code> در <code>RebuildTree</code>:</b> سریع‌ترین راه. ولی هر شکل تازه یعنی ویرایش enum، switch، لیست ComboBox و تست‌ها؛ پنجره الگوریتم‌ها را می‌شناسد.',
        '<b>یک <code>Func&lt;GrowthSettings, IReadOnlyList&lt;Branch&gt;&gt;</code>:</b> سبک؛ ولی نام ندارد (برای ComboBox)، و «قرارداد» جایی نوشته نمی‌شود که تست بتواند روی همه‌ی شکل‌ها اجرا شود.',
        '<b>رابط <code>IGrowthStrategy</code> (Strategy):</b> هر شکل یک کلاس با <code>Name</code> و <code>Grow</code> است. پنجره فقط رابط را می‌شناسد.'
      ],
      choice: 'گزینه‌ی سوم. طبق توضیح Refactoring.Guru در الگوی Strategy، «context» (اینجا پنجره) فقط از طریق رابط با الگوریتم‌ها حرف می‌زند و به همین دلیل می‌توان الگوریتم تازه افزود بی‌آنکه context عوض شود. این همان اصل <b>باز برای توسعه، بسته برای ویرایش</b> (OCP) است. نام (<code>Name</code>) هم برای UI لازم است. <code>ForkingGrowth</code> فقط دور <code>TreeGrower</code> پیچیده می‌شود: <b>هیچ ریاضی تازه‌ای</b> و هیچ تست قدیمی لازم نیست عوض شود.',
      code: [
        { file: 'IGrowthStrategy.cs', place: 'فایل تازه: app/TreeMaker.Core/Growth/IGrowthStrategy.cs', src: dd(`
namespace TreeMaker.Growth;

/// <summary>One way to grow a tree. The app talks to this interface only; each shape of tree is a class. Added in lesson 19.</summary>
public interface IGrowthStrategy
{
    string Name { get; } // shown in the UI
    IReadOnlyList<Branch> Grow(GrowthSettings settings);
}`),
          why: 'دو عضو بیشتر نیاز نیست: یک نام برای انسان و یک متد برای ماشین. هر چه بیشتر بشود، هر الگوریتم تازه را سخت‌تر می‌کند.' },
        { file: 'ForkingGrowth.cs', place: 'فایل تازه: app/TreeMaker.Core/Growth/ForkingGrowth.cs', src: dd(`
namespace TreeMaker.Growth;

/// <summary>The recursive tree of lessons 16 and 17, now behind the interface. It adds no new maths. Added in lesson 19.</summary>
public sealed class ForkingGrowth : IGrowthStrategy
{
    public string Name => "Forking";

    public IReadOnlyList<Branch> Grow(GrowthSettings settings) => TreeGrower.Grow(settings);
}`),
          why: '<code>TreeGrower</code> همان‌طور که بود می‌ماند (درس ۱۶ و ۱۷ بازنویسی نمی‌شوند). کلاس جدید فقط یک «آداپتور» نازک است.' }
      ],
      see: '<code>dotnet build app/TreeMaker.Core/TreeMaker.Core.csproj</code> ← سبز. هنوز کسی از رابط استفاده نمی‌کند.',
      errors: [
        '<code>CS0535: does not implement interface member</code> ← <code>Name</code> یا <code>Grow</code> را با نوع یا نام متفاوت نوشته‌ای؛ امضا باید دقیقاً یکی باشد.',
        'نوشتن <code>static</code> برای <code>Grow</code> ← متد رابط باید <b>نمونه‌ای</b> باشد؛ برای همین <code>ForkingGrowth</code> یک کلاس معمولی است و <code>TreeGrower</code> ایستا ماند.'
      ],
      widgets: ['guess19a']
    },
    {
      title: 'یک DRY کوچک: جهت روی مخروط', minutes: 3,
      problem: 'کاج هم به «جهت روی مخروط دور محور Y» نیاز دارد، همان محاسبه‌ی <code>Leaves.Facing</code> که در درس ۱۸ خصوصی بود. حالا دو جا لازم دارد.',
      options: [
        '<b>کپی‌کردن:</b> سریع؛ ولی فرمول ظریف است (سینوس و کسینوس را جابه‌جا کنی، همه‌ی شاخه‌ها کج می‌شوند) و دو نسخه از هم دور می‌افتند.',
        '<b>بیرون‌کشیدن به <code>Cone.Direction</code>:</b> یک تابع خالص و تست‌پذیر؛ هر دو استفاده‌کننده یکی را صدا می‌زنند.'
      ],
      choice: 'گزینه‌ی دوم، <b>زیر چتر تست</b>: تست طلایی برگ‌ها (درس ۱۸) دست‌نخورده می‌ماند. اگر بعد از جابه‌جایی کد همان تست سبز بماند، یعنی رفتار عوض نشده؛ این تعریف عملی «Refactor» است. (قاعده‌ی سه بار نیست: اینجا دو بار است ولی فرمول ظریف است.)',
      code: [
        { file: 'Cone.cs', place: 'فایل تازه: app/TreeMaker.Core/Growth/Cone.cs (بدنه‌ی کلاس)', src: dd(`
// angle = degrees away from straight up (0 = up, 90 = flat); yaw = which way it leans, around Y.
public static Vector3 Direction(float yawDegrees, float angleDegrees)
{
    float yaw = MathHelper.DegreesToRadians(yawDegrees), a = MathHelper.DegreesToRadians(angleDegrees);
    return new Vector3(MathF.Sin(a) * MathF.Cos(yaw), MathF.Cos(a), MathF.Sin(a) * MathF.Sin(yaw));
}`),
          why: 'همان فرمول <code>Facing</code> با نام‌های عمومی‌تر. <code>using OpenTK.Mathematics;</code> بالای فایل است.' },
        { file: 'Leaves.cs', place: 'در حلقه‌ی <code>Cards</code> (و <code>Facing</code> حذف شود)', src: dd(`
AddCard(v, i, tip.End, Cone.Direction(yaw, tilt), s.LeafSize / 2f); // tilt = angle from straight up`),
          why: 'تنها خط تغییرکرده‌ی برگ‌ها؛ متد <code>Facing</code> پاک شد.' }
      ],
      see: '<code>dotnet test</code> ← همان ۷۴ تست سبز، از جمله <code>Seed5_GoldenValues</code> و تست جهت. اگر طلایی افتاد، فرمول <code>Cone</code> را با <code>Facing</code> قدیمی مقایسه کن (<code>snapshots/lesson-18/Leaves.cs.txt</code>).',
      errors: [
        'تست طلایی افتاد ← در جابه‌جایی <code>yaw</code> و <code>a</code> (زاویه) را جابه‌جا کرده‌ای؛ ترتیب پارامترها <code>(yaw, angle)</code> است.',
        'فراموش کردن حذف <code>Facing</code> ← کامپایل می‌شود ولی کد مرده می‌ماند؛ هشدار نمی‌دهد چون خصوصی و صدازده‌نشده است (IDE0051 را روشن کن).'
      ]
    },
    {
      title: 'کاج: یک ساقه و حلقه‌های شاخه', minutes: 7,
      problem: 'کاج بازگشتی نیست: یک ساقه‌ی راست و روی آن حلقه‌هایی از شاخه‌ی کناری که به سمت نوک کوتاه‌تر می‌شوند.',
      options: [
        '<b>L-system:</b> قدرتمند ولی یک زبان و یک تفسیرگر تازه می‌خواهد؛ برای یک شکل زیادی است (⚠ شاید در درس‌های بعد).',
        '<b>همان بازگشت با <code>Children = 1</code>:</b> ساقه‌ی کج می‌دهد، نه حلقه‌های شاخه.',
        '<b>دو حلقه‌ی روشن:</b> حلقه‌ی «طبقه» (از پایین به بالا) و داخلش حلقه‌ی «شاخه‌های هر طبقه». کوتاه، خوانا، قابل تست.'
      ],
      choice: 'گزینه‌ی سوم. دو قاعده را از درس ۱۷ نگه می‌داریم: <b>دو draw برای هر شاخه به ترتیب ثابت</b> (زاویه، بعد طول) و <b>seed تنها منبع تصادف</b>. <code>MaxDepth</code> برای کاج یعنی «تعداد طبقه‌ها ÷ ۳» (<code>0</code> = فقط ساقه، مثل درخت دوشاخه‌ای). زاویه از قائم: <code>۶۰ + Spread</code>؛ با <code>Spread = 30</code> دقیقاً افقی (۹۰ درجه).',
      code: [
        { file: 'PineGrowth.cs', place: 'فایل تازه: app/TreeMaker.Core/Growth/PineGrowth.cs، اول <code>Grow</code> (بعد از <code>ThrowIf...</code> ها)', src: dd(`
float height = s.TrunkLength * 2f;
var list = new List<Branch> { new(Vector3.Zero, new Vector3(0f, height, 0f), 0) }; // the leader
var rng = new SeededRandom(unchecked((ulong)s.Seed));
int tiers = 3 * s.MaxDepth; // MaxDepth 0 = only the leader, like the forking tree`),
          why: '«ساقه» یک <code>Branch</code> با <code>Depth = 0</code> است. شاخه‌های کناری <code>Depth = 1</code> دارند؛ برگ‌ها (درس ۱۸) روی آن‌ها می‌نشینند، چون بیشترین عمق همان است.' },
        { file: 'PineGrowth.cs', place: 'ادامه‌ی <code>Grow</code> (و در پایان <code>return list;</code>)', src: dd(`
for (int t = 0; t < tiers; t++)
{
    float along = 0.25f + 0.75f * t / tiers; // the lowest quarter of the trunk stays bare
    var from = new Vector3(0f, height * along, 0f);
    for (int k = 0; k < s.Children; k++)
    {
        // Two draws per side branch, angle first: the same rule as in lesson 17.
        float angle = MathF.Min(60f + s.SpreadDegrees * (1f + s.Jitter * rng.Range(-1f, 1f)), 150f);
        float len = s.TrunkLength * (1.1f - along) * (1f + s.Jitter * rng.Range(-0.5f, 0.5f));
        var dir = Cone.Direction(360f * k / s.Children + 47f * t, angle); // angle from straight up
        list.Add(new Branch(from, from + dir * len, 1));
    }
}`),
          why: 'شاخه‌ی کناری از <i>وسط</i> ساقه شروع می‌شود، نه از انتهایش (فرق مهم با درخت دوشاخه‌ای). <code>1.1 − along</code> طول را از پایین به بالا کم می‌کند. <code>47f * t</code> هر طبقه را کمی می‌چرخاند تا شاخه‌ها روی هم نیفتند. <code>MathF.Min(…, 150f)</code> نمی‌گذارد شاخه به پایین بخوابد.' }
      ],
      see: '<code>dotnet test</code> ← تست‌های کاج: تعداد شاخه <code>1 + 3·MaxDepth·Children</code>، شروع شاخه‌ها از محور Y، کوتاه‌شدن به سمت بالا، و یک مقدار طلایی. ⚠ شکل واقعی (زیبایی) فقط روی ویندوز دیده می‌شود؛ 🧪 ندیدم.',
      errors: [
        'شاخه‌ها همه روی یک خط‌اند ← <code>k</code> را در زاویه‌ی <code>yaw</code> ننوشته‌ای (<code>360f * k / Children</code>).',
        'نوک ساقه شاخه ندارد ← عمداً: <code>along</code> تا نزدیک ۱ می‌رود ولی دقیقاً ۱ نمی‌شود (<code>t / tiers</code> کمتر از ۱ است).'
      ],
      widgets: ['guess19b']
    },
    {
      title: 'ثبت‌نام و اتصال: ComboBox بدون ویرایش پنجره', minutes: 5,
      problem: 'حالا باید کاربر بتواند بین شکل‌ها انتخاب کند. چه کسی لیست شکل‌ها را می‌داند؟',
      options: [
        '<b>پنجره لیست را می‌سازد:</b> دوباره پنجره الگوریتم‌ها را می‌شناسد.',
        '<b>یک جای واحد (<code>GrowthStrategies.All</code>):</b> ViewModel آن را نشان می‌دهد؛ ComboBox به ViewModel بایند می‌شود.',
        '<b>کشف خودکار با Reflection:</b> نیاز به ویرایش ندارد، ولی جادو است و اشکال‌یابی‌اش سخت‌تر (⚠ در درس DI ۲۲ دوباره می‌بینیمش).'
      ],
      choice: 'گزینه‌ی دوم. <b>صداقت:</b> افزودن یک شکل تازه هنوز یک خط را در <code>GrowthStrategies</code> ویرایش می‌کند، پس OCP «کامل» نیست؛ ولی پنجره، ViewModel و XAML <b>دست‌نخورده</b> می‌مانند، و این همان چیزی است که اهمیت دارد. (DI در درس ۲۲ همان یک خط را هم برمی‌دارد.) سه چیز در XAML: <code>ItemsSource</code> لیست را می‌دهد، <code>DisplayMemberPath="Name"</code> می‌گوید هر آیتم را با ویژگی <code>Name</code> نشان بده (Microsoft Learn: «مسیر ویژگی که نمایش آبجکت است»)، و <code>SelectedItem</code> انتخاب را به ViewModel می‌برد.',
      code: [
        { file: 'GrowthStrategies.cs', place: 'فایل تازه: app/TreeMaker.Core/Growth/GrowthStrategies.cs (بدنه‌ی کلاس)', src: dd(`
public static IReadOnlyList<IGrowthStrategy> All { get; } = new IGrowthStrategy[] { new ForkingGrowth(), new PineGrowth() };`),
          why: 'تنها جایی که فهرست شکل‌ها نوشته می‌شود. شکل اول پیش‌فرض است.' },
        { file: 'SceneViewModel.cs', place: 'کنار <code>TreeJitter</code> (و <code>using TreeMaker.Growth;</code> بالای فایل)', src: dd(`
public IReadOnlyList<IGrowthStrategy> Strategies => GrowthStrategies.All; // the ComboBox lists these

[ObservableProperty]
public partial IGrowthStrategy SelectedStrategy { get; set; } = GrowthStrategies.All[0]; // the View asks it to grow the tree`),
          why: '<code>Strategies</code> فقط‌خواندنی است (تغییر نمی‌کند)، پس <code>[ObservableProperty]</code> نمی‌خواهد. <code>SelectedStrategy</code> تغییر می‌کند و رویداد می‌فرستد.' },
        { file: 'MainWindow.xaml.cs', place: 'در <code>OnViewModelChanged</code> (آخر شرط <code>or</code>) و در <code>RebuildTree</code>', src: dd(`
or nameof(SceneViewModel.LeavesPerTip) or nameof(SceneViewModel.SelectedStrategy)) _treeDirty = true;
var branches = _vm.SelectedStrategy.Grow(settings); // which algorithm? MainWindow does not know or care
_treeMesh = new ColoredMesh(PrimitiveType.Lines, Skeleton.ToLines(branches, branches.Max(b => b.Depth)));`),
          why: 'به‌جای <code>TreeGrower.Grow</code> حالا <code>SelectedStrategy.Grow</code> را صدا می‌زنیم. رنگ خطوط را هم از «بیشترین عمق واقعی لیست» می‌سازیم، نه از <code>MaxDepth</code> (کاج عمق ۱ دارد).' },
        { file: 'MainWindow.xaml', place: 'ردیف تازه‌ی «Shape» (بعد از ردیف Seed و قبل از <code>Viewport</code>)', src: dd(`
<TextBlock Text="Shape" Margin="0,0,8,0" />
<ComboBox Width="100" ItemsSource="{Binding Strategies}" DisplayMemberPath="Name"
          SelectedItem="{Binding SelectedStrategy}" />
<TextBlock Text="Seed" Margin="16,0,8,0" />`),
          why: 'این سه خط در همان <code>StackPanel</code> ردیف Seed، قبل از <code>TextBox</code> آن قرار می‌گیرند. <code>SelectedItem</code> به‌صورت پیش‌فرض دوطرفه (TwoWay) بایند می‌شود. ⚠ پیش‌فرض‌بودن TwoWay برای <code>SelectedItem</code> در صفحه‌ی مستندات خوانده نشد؛ روی ویندوز دیده نشد.' }
      ],
      see: 'build سبز (۰ هشدار). روی ویندوز: ComboBox دو گزینه دارد، «Forking» و «Pine»؛ با انتخاب «Pine» درخت بلافاصله عوض می‌شود. (🧪 دیده نشد.)',
      errors: [
        'ComboBox خالی است ← <code>Strategies</code> را فیلد کرده‌ای؛ باید ویژگی عمومی باشد (Binding فقط ویژگی می‌خواند).',
        'ComboBox پر است ولی متن‌ها «TreeMaker.Growth.ForkingGrowth» اند ← <code>DisplayMemberPath="Name"</code> را فراموش کرده‌ای.',
        'انتخاب عوض می‌شود ولی درخت نه ← نام <code>SelectedStrategy</code> را به شرط <code>OnViewModelChanged</code> اضافه نکرده‌ای.'
      ],
      widgets: ['diag19'],
      safe: true
    },
    {
      title: 'تست قرارداد: یک Theory برای همه‌ی شکل‌ها', minutes: 5,
      problem: 'هر شکل تازه باید چند قرارداد را رعایت کند: از مبدأ شروع شود، شاخه‌ی معلق نداشته باشد، تکرارپذیر باشد. این را برای هر شکل جدا بنویسیم؟',
      options: [
        '<b>تست جدا برای هر کلاس:</b> کسی که شکل تازه می‌نویسد باید یادش بماند تست هم بنویسد.',
        '<b>یک <code>Theory</code> روی <code>GrowthStrategies.All</code>:</b> هر شکل ثبت‌شده <i>خودکار</i> زیر قرارداد می‌رود.'
      ],
      choice: 'گزینه‌ی دوم. «معلق نبودن» یعنی نقطه‌ی شروع هر شاخه روی یکی از شاخه‌های قبلی (روی پاره‌خط، نه فقط انتهایش) باشد؛ پس به تابع «فاصله‌ی نقطه تا پاره‌خط» نیاز داریم. ساقه‌ی کاج هم از این آزمون عبور می‌کند چون شاخه‌ها از وسط ساقه می‌رویند.',
      code: [
        { file: 'StrategyTests.cs', place: 'بالای کلاس تست (app/TreeMaker.Tests/)', src: dd(`
public static IEnumerable<object[]> Every() => GrowthStrategies.All.Select(s => new object[] { s });

private static float DistanceToSegment(Vector3 p, Branch b)
{
    var d = b.End - b.Start;
    float t = Math.Clamp(Vector3.Dot(p - b.Start, d) / d.LengthSquared, 0f, 1f);
    return (b.Start + d * t - p).Length;
}`),
          why: '<code>MemberData</code> فهرست آرگومان‌ها را از یک متد ایستا می‌گیرد؛ هر عضو یک اجرای جدا با نام همان شکل است. <code>Clamp</code> نقطه را روی خود پاره‌خط نگه می‌دارد.' },
        { file: 'StrategyTests.cs', place: 'تست قرارداد', src: dd(`
[Theory]
[MemberData(nameof(Every))]
public void EveryStrategy_StartsAtTheOrigin_AndEveryBranchGrowsOutOfAnEarlierOne(IGrowthStrategy strategy)
{
    var all = strategy.Grow(new GrowthSettings(MaxDepth: 3, Seed: 9, Jitter: 0.4f));
    Assert.Equal(Vector3.Zero, all[0].Start);
    for (int i = 1; i < all.Count; i++)
        Assert.True(all.Take(i).Any(parent => DistanceToSegment(all[i].Start, parent) < 1e-4f), $"branch {i} floats in the air");
}`),
          why: 'اگر شکل تازه‌ای شاخه‌ی معلق بسازد، پیام نام همان شکل و شماره‌ی شاخه را می‌دهد.' }
      ],
      see: '<code>dotnet test</code> ← ۸۶ تست سبز (۷۴ + ۱۲). <b>آزمون جهش ۱:</b> کلاس <code>BrokenGrowth</code> با یک شاخه‌ی معلق ساختم و به فهرست اضافه کردم ← دقیقاً یک اجرای Theory (با نام «Broken») افتاد. <b>آزمون جهش ۲:</b> جابه‌جایی دو draw در کاج ← فقط تست طلایی کاج افتاد.',
      errors: [
        'تست می‌گوید «floats in the air» برای شکل خودت ← شاخه‌ی تازه از انتهای ساقه شروع نشده و روی ساقه هم نیست؛ <code>Start</code> را بررسی کن.',
        '<code>MemberData</code> خطای «must return IEnumerable&lt;object[]&gt;» ← متد باید <code>public static</code> باشد.'
      ]
    }
  ],
  exercise: {
    title: 'تمرین: شکل سوم، «چوب»',
    task: 'کلاس <code>StickGrowth</code> بنویس که فقط یک شاخه‌ی راست به طول <code>TrunkLength</code> می‌دهد، و آن را ثبت کن (حدود ۱۲ خط). سؤال: چند فایل <i>موجود</i> را ویرایش کردی؟ و کدام تست‌ها خودکار برایش اجرا شدند؟',
    hints: [
      'رابط را پیاده کن: <code>Name</code> و <code>Grow</code>. لیست یک‌عضوی کافی است.',
      '<code>new Branch(Vector3.Zero, new Vector3(0f, s.TrunkLength, 0f), 0)</code>',
      'ثبت: یک <code>new StickGrowth()</code> به آرایه‌ی <code>GrowthStrategies.All</code> اضافه کن. جواب سؤال: یک فایل (همان فهرست)؛ تست قرارداد و تکرارپذیری برای «Stick» خودکار اجرا شدند.'
    ],
    answerFile: 'StickGrowth.cs',
    answer: dd(`
using OpenTK.Mathematics;

namespace TreeMaker.Growth;

public sealed class StickGrowth : IGrowthStrategy
{
    public string Name => "Stick";

    public IReadOnlyList<Branch> Grow(GrowthSettings s)
        => new[] { new Branch(Vector3.Zero, new Vector3(0f, s.TrunkLength, 0f), 0) };
}
// GrowthStrategies.cs: ... new PineGrowth(), new StickGrowth() };`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ موقتاً گذاشته و اجرا شد: ۸۸ تست سبز (دو اجرای Theory برای Stick اضافه شد). ComboBox هم خودکار «Stick» را نشان می‌دهد؛ ⚠ روی ویندوز دیده نشد.'
  },
  quiz: [
    { q: 'در الگوی Strategy، <code>MainWindow</code> (context) از چه چیز شکل‌های درخت خبر دارد؟', o: ['فقط از رابط <code>IGrowthStrategy</code> (که از طریق ViewModel می‌آید)', 'از هر کلاس ‌شکل جدا، چون باید بداند کدام را بسازد', 'از <code>enum</code> شکل‌ها'], a: 0, e: 'Context با الگوریتم‌ها فقط از راه رابط حرف می‌زند. به همین دلیل شکل تازه بدون ویرایش پنجره اضافه می‌شود.' },
    { q: 'چرا ثبت یک شکل تازه هنوز «یک خط ویرایش» دارد و این با OCP تناقض ندارد؟', o: ['OCP یعنی کد استفاده‌کننده (پنجره، ViewModel، XAML) بسته بماند؛ یک نقطه‌ی ثبت‌نام واحد پذیرفتنی است و می‌شود بعداً با DI آن را هم برداشت', 'چون OCP فقط درباره‌ی تست‌هاست', 'چون هر ویرایشی OCP را نقض می‌کند'], a: 0, e: 'طراحی باید «محل تغییر» را کوچک و قابل‌پیش‌بینی کند، نه صفر. صفرکردنش هزینه‌ی دیگری دارد (Reflection یا DI).' },
    { q: 'چرا تست قرارداد را روی <code>GrowthStrategies.All</code> نوشتیم و نه روی دو کلاس مشخص؟', o: ['تا هر شکل ثبت‌شده‌ی آینده خودکار زیر همان قرارداد برود', 'چون <code>Theory</code> فقط با دو آرگومان کار می‌کند', 'چون کلاس‌ها را نمی‌شود مستقیم تست کرد'], a: 0, e: 'در آزمون جهش، <code>BrokenGrowth</code> فقط با ثبت‌شدن در فهرست گرفتار شد؛ نویسنده‌ی آن تست تازه‌ای ننوشت.' }
  ],
  summary: [
    '<b>Strategy:</b> الگوریتم‌های قابل‌تعویض پشت یک رابط. Context فقط رابط را می‌شناسد؛ هر الگوریتم یک کلاس است.',
    '<b>OCP عملی:</b> شکل تازه = یک کلاس + یک خط ثبت؛ پنجره، ViewModel و XAML دست‌نخورده. (و صادقانه: یک خط ویرایش می‌شود.)',
    '<b>Refactor زیر چتر تست:</b> <code>Cone.Direction</code> بیرون کشیده شد و تست طلایی برگ‌ها بدون تغییر سبز ماند.',
    '<b>تست قرارداد روی فهرست ثبت‌نام:</b> هر شکل آینده خودکار آزمون می‌شود؛ ۸۶ تست سبز.'
  ],
  next: 'درس ۲۰: UserControl. پایین پنجره الان شش ردیف پارامتر دارد و <code>MainWindow.xaml</code> شلوغ شده. ردیف‌های درخت را به یک کنترل جدا (<code>TreePanel</code>) می‌بریم و یاد می‌گیریم چرا نباید در آن <code>DataContext</code> را دست زد.',
  commit: 'lesson-19: IGrowthStrategy (Strategy), ForkingGrowth, PineGrowth, Cone.Direction, strategy ComboBox, contract tests',
  tag: 'lesson-19-done',
  verify: [['ok', '✅ الگوی Strategy و ارتباط با OCP از Refactoring.Guru خوانده شد؛ <code>ItemsControl.DisplayMemberPath</code> از Microsoft Learn بررسی شد'], ['ok', '✅ build بدون خطا/هشدار؛ ۸۶ تست سبز؛ آزمون جهش (شاخه‌ی معلق ثبت‌شده، جابه‌جایی draw) فقط تست مربوط را شکست داد؛ پاسخ تمرین اجرا شد'], ['warn', '🧪 اجرای WPF روی ویندوز انجام نشد: ظاهر کاج و رفتار ComboBox دیده نشد؛ TwoWay پیش‌فرض بودن <code>SelectedItem</code> در مستندات خوانده نشد ⚠']],
  sources: [
    ['Strategy — الگوی طراحی، «Context فقط با رابط حرف می‌زند» و مزیت OCP — Refactoring.Guru', 'https://refactoring.guru/design-patterns/strategy', 'ok'],
    ['ItemsControl.DisplayMemberPath — «مسیری به مقداری روی آبجکت که نمایش آن است» — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.controls.itemscontrol.displaymemberpath', 'ok'],
    ['ComboBox (WPF) — Items محتوای کنترل است؛ صفحه درباره‌ی SelectedItem و TwoWay ساکت است — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/controls/combobox', 'warn'],
    ['xUnit Theory و MemberData — مستندات xUnit: بررسی نشد (رفتار در اجرای واقعی تأیید شد)', 'https://xunit.net/docs/getting-started/v3/cheat-sheet', 'warn']
  ]
},

{
  id: 20, title: 'UserControl: پنل پارامتر درخت و ارث‌بردن DataContext', minutes: 20, safeAfter: 2,
  hook: 'پایین پنجره الان شش ردیف پارامتر دارد و <code>MainWindow.xaml</code> شلوغ شده. ردیف‌های درخت را در یک کنترل جدا (<code>TreePanel</code>) جمع می‌کنیم. ولی یک خط «به‌ظاهر بی‌گناه» (<code>DataContext = new ...</code> در سازنده‌ی کنترل) باعث می‌شود اسلایدرها حرکت کنند و درخت تکان نخورد. در دمو ببین چرا.',
  hookWidget: 'ctxSim',
  recap: 'درس ۱۹ را مرور کن: ۱) <code>IGrowthStrategy</code> و ثبت‌نام در <code>GrowthStrategies</code>. ۲) ComboBox به ViewModel بایند می‌شود. <details><summary>و از درس ۷</summary><code>DataContext</code> یعنی «از کجا بخوانم». <code>{Binding X}</code> ویژگی <code>X</code> را روی <code>DataContext</code> جستجو می‌کند. امروز ببینیم این «از کجا» به کنترل‌های داخلی چطور می‌رسد.</details>',
  steps: [
    {
      title: 'مسئله و ساخت TreePanel', minutes: 6,
      problem: 'شش ردیف در یک فایل XAML. پیدا کردن «ردیف برگ‌ها» سخت شده و هر ردیف تازه فایل را بزرگ‌تر می‌کند.',
      options: [
        '<b>کامنت و بخش‌بندی:</b> ارزان، ولی فایل همان‌قدر بزرگ است و نمی‌شود بخش را جدا باز کرد یا جای دیگر گذاشت.',
        '<b>Style یا DataTemplate:</b> برای ظاهر یا نمایش یک آیتم‌اند، نه برای جمع‌کردن «چند کنترل با هم».',
        '<b><code>UserControl</code>:</b> مجموعه‌ای از کنترل‌های موجود را در یک واحد با نام می‌گذارد. طبق Microsoft Learn ساده‌ترین راه ساخت کنترل تازه است، به‌شرط اینکه به شخصی‌سازی پیچیده (Template) نیاز نداشته باشی.'
      ],
      choice: 'گزینه‌ی سوم. محدودیتش را بدان: <code>UserControl</code> قالب (<code>ControlTemplate</code>) را پشتیبانی نمی‌کند؛ اگر بعداً کسی بخواهد ظاهرش را عوض کند، باید از <code>Control</code> ارث بری (درس ۲۱). برای یک پنل داخلی خودمان این مشکل نیست. سه ردیف درخت (عمق/زاویه، شکل/seed/Jitter، برگ‌ها) را به یک <code>StackPanel</code> داخل کنترل می‌بریم؛ همان <code>Style="{StaticResource PanelRow}"</code> درس ۱۲ و همان کلیدهای تم (درس ۱۴) همچنان کار می‌کنند، چون منابع سطح برنامه برای همه‌ی عناصر پنجره‌اند.',
      code: [
        { file: 'TreePanel.xaml', place: 'فایل تازه: app/TreeMaker/Controls/TreePanel.xaml (اول فایل)', src: dd(`
<UserControl x:Class="TreeMaker.Controls.TreePanel"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">

    <!-- No DataContext here: it is inherited from the window, so {Binding ...} reads the SceneViewModel. -->
    <StackPanel>
        <StackPanel Style="{StaticResource PanelRow}" Margin="8,0,8,0">
            <TextBlock Text="Tree depth" Margin="0,0,8,0" />
            <Slider Width="120" Minimum="0" Maximum="7" TickFrequency="1" IsSnapToTickEnabled="True"
                    Value="{Binding TreeDepth}" />
            <TextBlock Margin="8,0,0,0" Text="{Binding TreeDepth}" />
        </StackPanel>`),
          why: '<code>x:Class</code> به کلاس code-behind اشاره می‌کند. اولین ردیف همان ردیف قدیمی «Tree depth» است، کلمه به کلمه از <code>MainWindow.xaml</code> برداشته شد. دو ردیف دیگر (Shape/Seed/Jitter و Leaves) همین‌طور منتقل شدند؛ فایل کامل در <code>/app</code> است.' },
        { file: 'TreePanel.xaml.cs', place: 'فایل تازه: app/TreeMaker/Controls/TreePanel.xaml.cs', src: dd(`
using System.Windows.Controls;

namespace TreeMaker.Controls;

public partial class TreePanel : UserControl
{
    public TreePanel() => InitializeComponent(); // nothing else: no DataContext line, on purpose
}`),
          why: '<code>InitializeComponent</code> XAML را می‌خواند و عناصر را می‌سازد. عمداً چیز دیگری در سازنده نیست؛ قدم ۳ دلیلش را می‌گوید.' }
      ],
      see: 'هنوز پنجره از کنترل استفاده نمی‌کند؛ ولی <code>dotnet build app/TreeMaker/TreeMaker.csproj -p:EnableWindowsTargeting=true</code> باید سبز باشد (کامپایلر XAML نام کلاس و فضای نام را می‌سنجد).',
      errors: [
        '<code>The type or namespace name ... does not exist</code> ← <code>x:Class</code> با <code>namespace</code> فایل <code>.cs</code> یکی نیست (<code>TreeMaker.Controls</code>).',
        '<code>InitializeComponent does not exist</code> ← کلاس را <code>partial</code> ننوشته‌ای.',
        '<code>StaticResource PanelRow</code> پیدا نمی‌شود ← منبع در <code>App.xaml</code> ادغام نشده (درس ۱۳)؛ در <code>MainWindow</code> کار می‌کرد چون همان‌جا به برنامه وصل است.'
      ]
    },
    {
      title: 'جای‌گذاری در پنجره', minutes: 3,
      problem: 'سه <code>StackPanel</code> قدیمی را از <code>MainWindow.xaml</code> برداریم و یک خط جایشان بگذاریم.',
      options: [
        '<b>نگه‌داشتن هر دو (برای اطمینان):</b> دو ردیف تکراری با دو اسلایدر همزمان؛ سردرگمی.',
        '<b>حذف کامل سه ردیف و یک خط تازه:</b> پنجره کوتاه می‌شود، و تغییر آینده‌ی پنل فقط یک فایل را عوض می‌کند.'
      ],
      choice: 'گزینه‌ی دوم. دو چیز لازم است: یک <code>xmlns</code> که فضای نام <code>TreeMaker.Controls</code> را به پیشوند <code>controls</code> می‌دهد، و خود عنصر. <code>DockPanel.Dock</code> روی خود کنترل گذاشته می‌شود، نه داخلش: «کجا بنشینم» تصمیم پنجره است، نه کنترل.',
      code: [
        { file: 'MainWindow.xaml', place: 'در تگ <code>&lt;Window&gt;</code>، کنار <code>xmlns:gl</code>', src: dd(`
xmlns:controls="clr-namespace:TreeMaker.Controls"`),
          why: 'همان قالب <code>clr-namespace:</code> که برای <code>gl:</code> (OpenTK) هم هست؛ چون کلاس در همین اسمبلی است، <code>assembly=</code> لازم نیست.' },
        { file: 'MainWindow.xaml', place: 'به‌جای سه ردیف قدیمی (جایی که ردیف «Tree depth» بود)', src: dd(`
<controls:TreePanel DockPanel.Dock="Bottom" /> <!-- depth, spread, shape, seed, jitter, leaves -->`),
          why: 'یک خط. ردیف‌های درخت حالا بالای ردیف «Trunk sides» می‌نشینند، با همان ترتیب پایین‌به‌بالای <code>DockPanel</code>.' }
      ],
      see: 'build سبز (۰ هشدار)، ۸۶ تست سبز. روی ویندوز: ظاهر پنجره باید با قبل یکی باشد، فقط ترتیب سه ردیف درخت کمی گروه‌بندی شده (عمق/زاویه، سپس شکل/seed، سپس برگ). 🧪 دیده نشد.',
      errors: [
        'اسلایدرها دیده می‌شوند ولی هیچ‌کدام کار نمی‌کند ← پنل بدون <code>DataContext</code> ساخته شده؛ یعنی کسی بالای آن (پنجره) <code>DataContext = _vm</code> نگذاشته. اینجا گذاشته است.',
        '<code>Unknown namespace</code> ← فراموش‌کردن <code>xmlns:controls</code> یا غلط املایی <code>Controls</code>/<code>controls</code> (حروف مهم‌اند).'
      ],
      safe: true
    },
    {
      title: 'چرا در TreePanel خط DataContext نمی‌نویسیم', minutes: 6,
      problem: 'اسلایدرهای داخل <code>TreePanel</code> به <code>TreeDepth</code> بایند شده‌اند. این ویژگی را کدام شیء دارد؟ پنل از کجا ViewModel را می‌گیرد؟',
      options: [
        '<b>در سازنده: <code>DataContext = new SceneViewModel()</code>:</b> کار می‌کند... ولی یک ViewModel <i>دوم</i> می‌سازد. اسلایدر آن را عوض می‌کند، نه همان را که پنجره و صحنه می‌خوانند. درخت تکان نمی‌خورد.',
        '<b>پنجره ViewModel را به پنل بدهد (سازنده یا ویژگی):</b> کار می‌کند ولی پنل را به «ViewModel خاص» قفل می‌کند و در XAML بدون پارامتر نمی‌شود نوشتش.',
        '<b>هیچ‌کاری نکن:</b> <code>DataContext</code> ویژگی «ارثی» است؛ مقدارش از نزدیک‌ترین والد که آن را دارد می‌رسد، پس پنل خودبه‌خود همان <code>_vm</code> پنجره را می‌بیند.'
      ],
      choice: 'گزینه‌ی سوم. Microsoft Learn دقیقاً می‌گوید: <code>DataContext</code> یک dependency property با ارث‌بری است و اگر عنصر فرزند مقدار محلی یا از Style نداشته باشد، سیستم مقدار نزدیک‌ترین والد را می‌گذارد. <b>بهایش:</b> پنل یک وابستگی پنهان دارد («جایی که می‌نشینم باید ViewModel با این ویژگی‌ها داشته باشد»). این برای پنل داخلی خودمان قابل قبول است. برای کنترل قابل استفاده‌ی مجدد، راه درست <i>dependency property</i> است (درس ۲۱).',
      code: [
        { file: 'TreePanel.xaml', place: 'ردیف دوم کنترل (Shape، Seed، Jitter)', src: dd(`
<StackPanel Style="{StaticResource PanelRow}" Margin="8,0,8,0">
    <TextBlock Text="Shape" Margin="0,0,8,0" />
    <ComboBox Width="100" ItemsSource="{Binding Strategies}" DisplayMemberPath="Name"
              SelectedItem="{Binding SelectedStrategy}" />
    <TextBlock Text="Seed" Margin="16,0,8,0" />
    <TextBox Width="70" Text="{Binding TreeSeed, UpdateSourceTrigger=PropertyChanged}" />
    <Button Margin="8,0,0,0" Content="New seed" Command="{Binding NewSeedCommand}" />
    <TextBlock Text="Jitter" Margin="16,0,8,0" />
    <Slider Width="120" Minimum="0" Maximum="1" Value="{Binding TreeJitter}" />
</StackPanel>`),
          why: 'هیچ یک از این بایندها <code>Source</code> یا <code>DataContext</code> ندارد. همه از زنجیره‌ی ارث‌بری به <code>SceneViewModel</code> پنجره می‌رسند؛ حتی <code>ComboBox</code> و <code>Button</code> از همان.' }
      ],
      see: 'روی ویندوز: هر اسلایدر پنل درخت را بکش ← درخت بلافاصله عوض می‌شود. اگر <b>خودت</b> (فقط برای آزمایش) <code>DataContext = new SceneViewModel()</code> را به سازنده‌ی کنترل اضافه کنی، اسلایدرها حرکت می‌کنند ولی درخت نه. 🧪 این آزمایش را روی ویندوز نکردم؛ در تمرین یک تست لینوکسی برای جلوگیری از آن می‌نویسیم.',
      errors: [
        'درخت عوض نمی‌شود ولی اسلایدرها کار می‌کنند ← <code>DataContext</code> در سازنده‌ی کنترل ساخته شده (راه اول).',
        '<code>this.DataContext = this</code> در UserControl ← از آن بدتر: حالا <code>{Binding TreeDepth}</code> روی خود کنترل جستجو می‌شود و چیزی نیست؛ همه‌ی بایندها بی‌صدا شکست می‌خورند.'
      ],
      widgets: ['guess20a']
    },
    {
      title: 'تست: مسیر Binding را چه کسی می‌سنجد؟', minutes: 5,
      problem: 'کامپایلر XAML درستیِ <code>{Binding TreeJiter}</code> (غلط املایی) را نمی‌سنجد؛ برنامه اجرا می‌شود و فقط آن اسلایدر بی‌اثر است. حالا که بایندها بین دو فایل پخش‌اند، پیدا کردنش سخت‌تر شده.',
      options: [
        '<b>با چشم و پنجره‌ی Output:</b> ویژوال‌استودیو خطای مسیر را آنجا می‌نویسد (⚠ دقیق متن پیام در این اجرا بررسی نشد)؛ وقتی کسی نگاه کند.',
        '<b>تست متنی با Reflection:</b> نام اولین بخش هر <code>{Binding X}</code> باید ویژگی عمومی <code>SceneViewModel</code> باشد. روی لینوکس، بدون WPF، در ثانیه.'
      ],
      choice: 'گزینه‌ی دوم، همان فکر <code>XamlResourceTests</code> درس ۱۳. محدودیت‌هایش را بنویسیم: فقط <b>اولین بخش</b> مسیر را می‌سنجد و بایندهای <code>ElementName</code>/<code>Path=</code> را غلط می‌خواند (الان هیچ‌کدام در پروژه نیست؛ وقتی آمدند تست را تغییر بده).',
      code: [
        { file: 'BindingPathTests.cs', place: 'فایل تازه: app/TreeMaker.Tests/BindingPathTests.cs (بدنه‌ی کلاس)', src: dd(`
internal static IEnumerable<string> FirstPaths(string xaml)
    => Regex.Matches(xaml, @"\\{Binding\\s+([A-Za-z_]\\w*)").Select(m => m.Groups[1].Value);

[Fact]
public void EveryBindingInTheAppXaml_NamesARealViewModelProperty()
{
    var known = typeof(SceneViewModel).GetProperties().Select(p => p.Name).ToHashSet();
    var missing = XamlResourceTests.AppXaml().SelectMany(FirstPaths).Distinct().Where(p => !known.Contains(p));
    Assert.Empty(missing);
}`),
          why: '<code>AppXaml()</code> همه‌ی فایل‌های <code>.xaml</code> برنامه را می‌دهد (از درس ۱۳)، پس <code>TreePanel.xaml</code> خودکار پوشش داده شد. دستورها (<code>NewSeedCommand</code>) هم ویژگی‌اند و تولید می‌شوند.' },
        { file: 'BindingPathTests.cs', place: 'تست خودِ تست (مثل درس ۱۳)', src: dd(`
[Fact]
public void ATypoInABindingPath_IsReported()
    => Assert.Equal(new[] { "CubeSped" }, FirstPaths("<TextBlock Text=\\"{Binding CubeSped}\\" />"));`),
          why: 'تستی که هیچ‌وقت قرمز نشده، شاید اصلاً چیزی را نمی‌سنجد. این یکی نشان می‌دهد regex غلط املایی را می‌گیرد.' }
      ],
      see: '<code>dotnet test</code> ← ۸۸ تست سبز (۸۶ + ۲). <b>آزمون جهش:</b> در <code>TreePanel.xaml</code> نوشتم <code>{Binding TreeJiter}</code> ← تست افتاد با <code>Collection: ["TreeJiter"]</code>؛ برگرداندم ← سبز.',
      errors: [
        'تست برای <code>{Binding}</code> (بدون مسیر) خطا نمی‌دهد ← عمداً: مسیر خالی یعنی «خود DataContext»، و regex آن را نمی‌بیند.',
        'مسیر درست است ولی تست می‌گوید نیست ← ویژگی خصوصی یا <code>[ObservableProperty]</code> هنوز تولید نشده؛ build را اول بزن.'
      ],
      widgets: ['guess20b']
    }
  ],
  exercise: {
    title: 'تمرین: تستی که جلوی «DataContext در سازنده» را می‌گیرد',
    task: 'یک تست بنویس که شکست بخورد اگر هر فایل <code>*.xaml.cs</code> در پوشه‌ی <code>Controls</code> عبارت «<code>DataContext =</code>» داشته باشد (حدود ۷ خط). سؤال: این تست چه چیزی را <b>نمی‌گیرد</b>؟',
    hints: [
      'مسیر پوشه: <code>Path.Combine(XamlResourceTests.AppDir(), "Controls")</code> و <code>Directory.EnumerateFiles(…, "*.xaml.cs")</code>.',
      '<code>Assert.DoesNotMatch(@"\\bDataContext\\s*=", File.ReadAllText(f))</code>',
      'جواب سؤال: <code>SetBinding</code>، <code>DataContext</code> در XAML (<code>DataContext="{Binding …}"</code>)، و <code>this.DataContext</code> با <code>DataContext ==</code> را نمی‌گیرد؛ تستی ساده و متنی است، نه تحلیل کد.'
    ],
    answerFile: 'BindingPathTests.cs',
    answer: dd(`
[Fact]
public void UserControls_NeverSetTheirOwnDataContext()
{
    var files = Directory.EnumerateFiles(Path.Combine(XamlResourceTests.AppDir(), "Controls"), "*.xaml.cs");
    foreach (var f in files)
        Assert.DoesNotMatch(@"\\bDataContext\\s*=", File.ReadAllText(f));
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ موقتاً گذاشته و اجرا شد. <b>آزمون جهش:</b> سازنده‌ی <code>TreePanel</code> را به <code>{ InitializeComponent(); DataContext = new SceneViewModel(); }</code> عوض کردم ← تست افتاد؛ برگرداندم ← ۸۹ تست سبز.'
  },
  quiz: [
    { q: 'اسلایدر داخل <code>TreePanel</code> بدون هیچ خطی، ViewModel را از کجا می‌خواند؟', o: ['<code>DataContext</code> ویژگی ارثی است؛ از نزدیک‌ترین والد (<code>MainWindow</code>) می‌رسد', 'از یک متغیر سراسری', 'از <code>App.xaml</code>'], a: 0, e: 'Microsoft Learn: اگر فرزند مقدار محلی یا Style نداشته باشد، مقدار نزدیک‌ترین والد گذاشته می‌شود.' },
    { q: 'چرا <code>DataContext = new SceneViewModel()</code> در سازنده‌ی کنترل ظاهراً درست ولی عملاً غلط است؟', o: ['یک ViewModel دوم می‌سازد که پنجره و صحنه آن را نمی‌خوانند؛ اسلایدر حرکت می‌کند و درخت نه', 'چون <code>new</code> در سازنده ممنوع است', 'چون <code>DataContext</code> فقط‌خواندنی است'], a: 0, e: 'دو ViewModel یعنی دو «حقیقت». ارث‌بری یک حقیقت می‌دهد.' },
    { q: 'چه زمانی باید به‌جای <code>UserControl</code> از <code>Control</code> (و Template) استفاده کنیم؟', o: ['وقتی کسی باید بتواند ظاهر کنترل را با <code>ControlTemplate</code> عوض کند (درس ۲۱)', 'وقتی کنترل بیش از سه دکمه دارد', 'هر وقت از ViewModel استفاده می‌کنیم'], a: 0, e: 'UserControl فقط «ترکیب عناصر موجود» است و قالب‌پذیر نیست؛ Microsoft Learn همین را می‌گوید.' }
  ],
  summary: [
    '<b>UserControl = جمع‌کردن عناصر موجود در یک واحد:</b> یک XAML و یک code-behind که فقط <code>InitializeComponent</code> دارد.',
    '<b><code>DataContext</code> ارثی است:</b> کنترل داخلی همان ViewModel والد را می‌بیند؛ خطی ننویس که آن را عوض کند.',
    '<b>بهای پنهان:</b> پنل به «ViewModel با این ویژگی‌ها» وابسته است. راه جدی‌تر: dependency property (درس ۲۱).',
    '<b>تست متنی مسیر Binding:</b> چیزی که کامپایلر نمی‌گیرد، تست ارزان می‌گیرد؛ ۸۸ تست سبز.'
  ],
  next: 'درس ۲۱: CustomControl. یک «اسلایدر برچسب‌دار» می‌سازیم که با <code>ControlTemplate</code> قابل شخصی‌سازی است و به‌جای ارث‌بری DataContext، <i>dependency property</i> دارد. (⚠ این درس در این اجرا شروع نشد.)',
  commit: 'lesson-20: TreePanel UserControl (DataContext inherited), binding-path text tests',
  tag: 'lesson-20-done',
  verify: [['ok', '✅ UserControl و محدودیت Template از Microsoft Learn؛ ارث‌بری DataContext از صفحه‌ی <code>FrameworkElement.DataContext</code> بررسی شد'], ['ok', '✅ build بدون خطا/هشدار (کامپایلر XAML کلاس و فضای نام را می‌سنجد)؛ ۸۸ تست سبز؛ آزمون جهش (غلط املایی Binding) و تمرین اجرا شد'], ['warn', '🧪 اجرای WPF روی ویندوز انجام نشد؛ چینش ردیف‌ها و آزمایش «ViewModel دوم» دیده نشد. متن دقیق پیام خطای Binding در Output بررسی نشد ⚠']],
  sources: [
    ['UserControl Class — «ساده‌ترین راه ساخت کنترل؛ قالب‌پذیر نیست؛ برای Template از Control ارث ببر» — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.controls.usercontrol', 'ok'],
    ['FrameworkElement.DataContext — «dependency property با Inherits؛ مقدار نزدیک‌ترین والد» — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.frameworkelement.datacontext', 'ok'],
    ['Control Authoring Overview (در صفحه‌ی UserControl ارجاع شده): باز نشد', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/controls/control-authoring-overview', 'warn'],
    ['متن پیام خطای Binding در پنجره‌ی Output: بررسی نشد', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/data/', 'warn']
  ]
},

{
  id: 21, title: 'CustomControl: اسلایدر برچسب‌دار با Template و DependencyProperty', minutes: 22, safeAfter: 3,
  hook: 'این دو اسلایدر «یک کنترل» هستند با دو ظاهر. منطق (مقدار، حداقل، حداکثر) یکی است؛ فقط <code>ControlTemplate</code> عوض می‌شود. امروز کنترلی می‌سازیم که ظاهرش جدا از داده‌اش باشد، و ردیف اسلایدرهای <code>TreePanel</code> را از وابستگی پنهان به <code>SceneViewModel</code> آزاد می‌کنیم. در دمو یک تله‌ی معروف را هم ببین: چرا اسلایدر داخل قالب با <code>TemplateBinding</code> «فقط می‌خواند و نمی‌نویسد».',
  hookWidget: 'templateSim',
  recap: 'درس ۲۰ را مرور کن: ۱) <code>UserControl</code> عناصر موجود را جمع می‌کند ولی قالب‌پذیر نیست. ۲) <code>DataContext</code> ارثی است و خطی که آن را در سازنده بنویسد «ViewModel دوم» می‌سازد. <details><summary>و از درس ۱۴</summary>رنگ‌ها فقط با کلید تم (<code>DynamicResource</code>) می‌آیند، نه مستقیم. قالب امروز هم از همین قاعده پیروی می‌کند.</details>',
  steps: [
    {
      title: 'مسئله: کنترل بدون وابستگی به ViewModel', minutes: 5,
      problem: 'در <code>TreePanel</code> هر اسلایدر سه عنصر دارد (برچسب، <code>Slider</code>، عدد) و چهار بار تکرار شده. ما کنترلی می‌خواهیم که <code>Label</code>، <code>Value</code>، <code>Minimum</code> و <code>Maximum</code> داشته باشد و بتوان آن را به هر چیزی بایند کرد، نه فقط به <code>SceneViewModel</code>.',
      options: [
        '<b>کپی و پیست ردیف:</b> سریع؛ ولی چهار نسخه از یک ایده و هر تغییر ظاهر چهار جا.',
        '<b><code>UserControl</code>:</b> ساده است، ولی طبق Microsoft Learn کاربر کنترل نمی‌تواند <code>ControlTemplate</code> بدهد؛ و برای بایندکردن ویژگی‌هایش باید یا <code>DataContext = this</code> بنویسی (که بایند بیرونی را می‌شکند، درس ۲۰) یا از <code>ElementName</code> کمک بگیری.',
        '<b>ارث از <code>Control</code> + <code>DependencyProperty</code>:</b> منطق در یک کلاس، ظاهر در یک قالب. بیشتر کنترل‌های خود WPF همین‌طورند. بهایش: کد بیشتر در شروع.'
      ],
      choice: 'گزینه‌ی سوم. Microsoft Learn دو دلیل می‌دهد: «ظاهر با <code>ControlTemplate</code> قابل شخصی‌سازی باشد» و «از تم‌ها پشتیبانی کند». ویژگی‌ها هم باید <b>dependency property</b> باشند تا بشود آن‌ها را در Style گذاشت، بایند کرد و با <code>DynamicResource</code> پر کرد؛ ویژگی ساده‌ی C# هیچ‌کدام را ندارد. اول اسکلت کلاس و اولین ویژگی (<code>Label</code>).',
      code: [
        { file: 'LabeledSlider.cs', place: 'فایل تازه: app/TreeMaker/Controls/LabeledSlider.cs (اول کلاس)', src: dd(`
public class LabeledSlider : Control
{
    static LabeledSlider()
        => DefaultStyleKeyProperty.OverrideMetadata(typeof(LabeledSlider), new FrameworkPropertyMetadata(typeof(LabeledSlider)));`),
          why: '<code>DefaultStyleKey</code> به WPF می‌گوید «قالب پیش‌فرض این نوع را زیر <code>TargetType=LabeledSlider</code> بجو». بدون این سازنده‌ی ایستا، قالب هیچ‌وقت پیدا نمی‌شود و کنترل نامرئی است. (مستند: بخش «Defining Resources at the Theme Level».)' },
        { file: 'LabeledSlider.cs', place: 'داخل کلاس، بعد از سازنده‌ی ایستا', src: dd(`
public static readonly DependencyProperty LabelProperty = DependencyProperty.Register(
    nameof(Label), typeof(string), typeof(LabeledSlider), new PropertyMetadata(""));

public string Label { get => (string)GetValue(LabelProperty); set => SetValue(LabelProperty, value); }`),
          why: 'الگوی سه‌تکه: فیلد ثبت‌نامِ <code>static readonly</code>، متادیتا (مقدار پیش‌فرض)، و wrapper معمولی که فقط <code>GetValue/SetValue</code> را صدا می‌زند. Microsoft Learn: در wrapper منطق نگذار، چون WPF و Binding آن را دور می‌زنند و مستقیم <code>SetValue</code> می‌کنند.' }
      ],
      see: 'build سبز (۰ هشدار): کلاس هنوز جایی استفاده نشده. <b>نکته:</b> این کنترل قالب ندارد؛ اگر الان آن را در XAML بگذاری، چیزی دیده نمی‌شود. قدم ۳ قالب می‌دهد.',
      errors: [
        '<code>The type or namespace name «Control» could not be found</code> ← <code>using System.Windows.Controls;</code> را ننوشته‌ای.',
        'نام داخل <code>Register</code> با wrapper یکی نیست (مثلاً <code>"Lable"</code>) ← Binding به <code>Label</code> بی‌صدا شکست می‌خورد. <code>nameof(Label)</code> این خطا را می‌گیرد.',
        'wrapper نوشته‌ای ولی فیلد <code>LabelProperty</code> را <code>static</code> نکرده‌ای ← خطای کامپایل یا اجرا هنگام ثبت.'
      ]
    },
    {
      title: 'Value، Minimum، Maximum و «Coercion»', minutes: 7,
      problem: '<code>Value</code> باید همیشه بین <code>Minimum</code> و <code>Maximum</code> بماند. ولی XAML ویژگی‌ها را به هر ترتیبی می‌گذارد: ممکن است <code>Value="4"</code> بیاید پیش از <code>Maximum="7"</code> (پیش‌فرض <code>Maximum</code> یک است). و Binding هم مقدار را می‌گذارد.',
      options: [
        '<b>محدودکردن در <code>set</code> wrapper:</b> ساده به‌نظر می‌رسد؛ ولی Binding و Style اصلاً از wrapper رد نمی‌شوند (مستند). محدودکننده دور زده می‌شود.',
        '<b><code>PropertyChangedCallback</code> که مقدار را دوباره بنویسد:</b> کار می‌کند ولی مقدار غلط یک لحظه دیده می‌شود (و رویداد تغییر دو بار می‌آید).',
        '<b><code>CoerceValueCallback</code>:</b> WPF پیش از انتشار مقدار آن را صدا می‌زند و جواب «مقدار مؤثر» می‌شود. مقدار اصلی هم نگه داشته می‌شود.'
      ],
      choice: 'گزینه‌ی سوم، همان که Microsoft Learn در مثال <code>NumericUpDown</code> می‌آورد. «Coercion» بالاترین اولویت را در فهرست اولویت مقدارها دارد، پس هیچ Style و Binding از آن نمی‌گذرد. <b>تصمیم را بیرون از WPF می‌گذاریم:</b> قاعده‌ی «بین حداقل و حداکثر نگه دار» یک تابع خالص در <code>TreeMaker.Core</code> است (روی لینوکس تست می‌شود)، و <code>LabeledSlider</code> فقط آن را صدا می‌زند: همان فکر «تصمیم در Core، چسب در WPF» (درس ۱۴).',
      code: [
        { file: 'ValueRange.cs', place: 'فایل تازه: app/TreeMaker.Core/ValueRange.cs (داخل کلاس)', src: dd(`
// Upside-down range (max < min): the minimum wins, and nothing throws. NaN counts as "no value": minimum.
public static double Coerce(double value, double min, double max)
    => double.IsNaN(value) ? min : Math.Clamp(value, min, Math.Max(min, max));`),
          why: '<code>Math.Clamp</code> اگر <code>min &gt; max</code> باشد استثنا می‌دهد؛ ورودی کاربر یا XAML نباید برنامه را بیندازد. پس <code>Math.Max(min, max)</code>: بازه‌ی وارونه یعنی «حداقل برنده است».' },
        { file: 'LabeledSlider.cs', place: 'داخل کلاس (کنار ویژگی‌های دیگر)', src: dd(`
public static readonly DependencyProperty ValueProperty = DependencyProperty.Register(
    nameof(Value), typeof(double), typeof(LabeledSlider),
    new FrameworkPropertyMetadata(0.0, FrameworkPropertyMetadataOptions.BindsTwoWayByDefault, null, CoerceValue));`),
          why: '<code>BindsTwoWayByDefault</code>: در XAML بدون <code>Mode</code>، <code>Value="{Binding TreeDepth}"</code> دوطرفه است (مثل <code>Slider.Value</code>). آرگومان چهارم همان <code>CoerceValueCallback</code> است. <code>Minimum</code>/<code>Maximum</code> هم مثل <code>Label</code> ثبت می‌شوند، با <code>OnRangeChanged</code> به‌عنوان callback.' },
        { file: 'LabeledSlider.cs', place: 'داخل کلاس، پایین', src: dd(`
private static object CoerceValue(DependencyObject d, object baseValue)
{
    var s = (LabeledSlider)d;
    return ValueRange.Coerce((double)baseValue, s.Minimum, s.Maximum); // the rule is in Core; this is glue
}

// The limits moved: ask WPF to run CoerceValue again. WPF still remembers the value you originally set.
private static void OnRangeChanged(DependencyObject d, DependencyPropertyChangedEventArgs e)
    => d.CoerceValue(ValueProperty);`),
          why: 'وقتی <code>Maximum</code> از ۱ به ۷ می‌رود، <code>CoerceValue(ValueProperty)</code> را دوباره اجرا می‌کنیم. چون WPF «مقدار پایه» (۴) را نگه داشته، مقدار مؤثر دوباره ۴ می‌شود، نه ۱. (مستند: بخش «Coercion and animation» در اولویت مقدارها؛ 🧪 روی ویندوز اجرا نشد.)' }
      ],
      see: 'build سبز. تست <code>ValueRangeTests</code> روی لینوکس سبز است (قدم ۴). با دموی بالا ببین چه کسی مقدار را تعیین می‌کند؛ بعد حدس «ترتیب XAML» را بزن.',
      errors: [
        '<code>InvalidCastException</code> در <code>CoerceValue</code> ← نوع در <code>Register</code> (<code>double</code>) با نوع مقدار پیش‌فرض فرق دارد (مثلاً <code>0</code> صحیح به‌جای <code>0.0</code>). مقدار پیش‌فرض باید همان نوع باشد.',
        'مقدار پس از عوض‌کردن <code>Maximum</code> درست نمی‌شود ← <code>OnRangeChanged</code> را به متادیتای <code>Minimum</code>/<code>Maximum</code> نداده‌ای.',
        'در <code>CoerceValue</code> مقدار <code>d.SetValue(...)</code> زده‌ای ← حلقه‌ی بی‌پایان. فقط مقدار را <b>برگردان</b>.'
      ],
      widgets: ['dpSim', 'guess21a']
    },
    {
      title: 'قالب پیش‌فرض: Generic.xaml و ThemeInfo', minutes: 6,
      problem: 'کنترل داده دارد ولی چهره ندارد. قالب را کجا بگذاریم و WPF از کجا بفهمد؟',
      options: [
        '<b>قالب را در هر <code>Window</code> یا <code>App.xaml</code> بگذار:</b> کار می‌کند ولی هر مصرف‌کننده باید یادش بماند؛ کنترل بدون آن خالی است.',
        '<b>قالب پیش‌فرض در <code>Themes/Generic.xaml</code> + <code>ThemeInfo</code>:</b> WPF خودش آن را می‌یابد؛ هر کس خواست، قالب خودش را روی <code>Template</code> می‌گذارد.'
      ],
      choice: 'گزینه‌ی دوم. سه قطعه باید با هم جور باشند: ۱) فایل <code>Themes/Generic.xaml</code> (نام پوشه و فایل مهم است)؛ ۲) سازنده‌ی ایستا با <code>DefaultStyleKey</code> (قدم ۱)؛ ۳) <code>ThemeInfo</code> روی اسمبلی. Microsoft Learn برای حالتی که «<code>generic.xaml</code> در همان اسمبلی کنترل است و فایل ویژه‌ی تم نداریم» دقیقاً <code>(None, SourceAssembly)</code> را می‌دهد.',
      code: [
        { file: 'AssemblyInfo.cs', place: 'فایل تازه: app/TreeMaker/AssemblyInfo.cs', src: dd(`
using System.Windows;

// Lesson 21: Themes/Generic.xaml (the default look of our custom controls) lives in this same assembly.
[assembly: ThemeInfo(ResourceDictionaryLocation.None, ResourceDictionaryLocation.SourceAssembly)]`),
          why: 'آرگومان اول: جای فایل‌های ویژه‌ی تم ویندوز (نداریم: <code>None</code>). آرگومان دوم: جای <code>generic.xaml</code> (همین اسمبلی). پروژه‌ی SDK-style این خط را خودش نمی‌سازد.' },
        { file: 'Generic.xaml', place: 'فایل تازه: app/TreeMaker/Themes/Generic.xaml (داخل Style)', src: dd(`
<Style TargetType="{x:Type c:LabeledSlider}">
    <Setter Property="Template">
        <Setter.Value>
            <ControlTemplate TargetType="{x:Type c:LabeledSlider}">
                <StackPanel Orientation="Horizontal">
                    <TextBlock Text="{TemplateBinding Label}" VerticalAlignment="Center" Margin="0,0,8,0" />`),
          why: '<code>TemplateBinding Label</code> یعنی «<code>Text</code> را از ویژگی <code>Label</code> همین کنترل بخوان». کوتاه و سریع است، ولی (کادر بعد) <b>فقط یک‌طرفه</b>.' },
        { file: 'Generic.xaml', place: 'ادامه‌ی همان StackPanel', src: dd(`
<!-- TemplateBinding is always one-way. The slider must also WRITE back, so Value uses a full Binding. -->
<Slider Width="120" VerticalAlignment="Center" IsSnapToTickEnabled="True"
        Minimum="{TemplateBinding Minimum}" Maximum="{TemplateBinding Maximum}"
        TickFrequency="{TemplateBinding Step}"
        Value="{Binding Value, RelativeSource={RelativeSource TemplatedParent}, Mode=TwoWay}" />`),
          why: 'Microsoft Learn: «<code>TemplateBinding</code> همیشه یک‌طرفه است»؛ برای دوطرفه از <code>{Binding RelativeSource={RelativeSource TemplatedParent}, Mode=TwoWay, Path=...}</code> استفاده کن. <code>Step</code> را به <code>TickFrequency</code> و snap می‌دهیم؛ پیش‌فرض ۰٫۰۱ یعنی «تقریباً روان»، و ۱ برای عدد صحیح.' }
      ],
      see: 'build سبز؛ کامپایلر XAML فایل را می‌خواند ولی <b>پیدا شدن قالب در زمان اجرا را نمی‌سنجد</b>. روی ویندوز: اسلایدرها باید ظاهر شوند؛ اگر نامرئی‌اند، سه قطعه‌ی بالا را بررسی کن. 🧪 دیده نشد.',
      errors: [
        'کنترل نامرئی است ← <code>DefaultStyleKey</code> (قدم ۱)، یا نام پوشه/فایل (<code>Themes/Generic.xaml</code>)، یا <code>ThemeInfo</code> را کم داری.',
        'اسلایدر را می‌کشی و درخت عوض نمی‌شود ← <code>Value</code> را با <code>TemplateBinding</code> بسته‌ای (یک‌طرفه).',
        'رنگ متن با تم عوض نمی‌شود ← رنگ را ثابت در قالب نوشته‌ای. قاعده‌ی درس ۱۴ اینجا هم هست: کلید تم + <code>DynamicResource</code>.'
      ],
      safe: true,
      widgets: []
    },
    {
      title: 'استفاده در TreePanel و تست‌ها', minutes: 6,
      problem: 'کنترل آماده است. حالا چهار ردیف اسلایدر را عوض کنیم، و ببینیم چه چیزی را کامپایلر <b>نمی‌گیرد</b> تا تست بگیرد.',
      options: [
        '<b>همه‌ی بایندها را با چشم بررسی کنیم:</b> دو غلط املایی کافی است که یکی را ندید.',
        '<b>تست متنی:</b> (الف) هر <code>{TemplateBinding X}</code> باید یک <code>DependencyProperty</code> با نام <code>X</code> در کلاس باشد؛ (ب) تست درس ۲۰ باید بایندهای <code>RelativeSource</code> را مسیر ViewModel نخواند.'
      ],
      choice: 'گزینه‌ی دوم. در یادداشت‌ها نوشته بودیم: «بایندهای <code>ElementName</code>/<code>Path=</code> را تست غلط می‌خواند؛ وقتی آمدند تست را عوض کن». حالا آمدند (در قالب). یک بایند با <code>RelativeSource</code> کنترل را می‌خواند، نه ViewModel؛ پس regex آن را رد می‌کند. <b>محدودیت (⚠):</b> فقط وقتی <code>{RelativeSource</code> پیش از هر <code>{</code> دیگری بیاید رد می‌شود.',
      code: [
        { file: 'TreePanel.xaml', place: 'ردیف اول کنترل (به‌جای دو TextBlock و دو Slider)', src: dd(`
<controls:LabeledSlider Label="Tree depth" Minimum="0" Maximum="7" Step="1" Value="{Binding TreeDepth}" />
<controls:LabeledSlider Label="Spread" Margin="16,0,0,0" Minimum="10" Maximum="60" Step="1" Value="{Binding TreeSpread}" />`),
          why: 'هر ردیف یک خط شد. پنل همچنان به <code>SceneViewModel</code> بایند است (<code>TreeDepth</code>)، ولی <b>اسلایدر</b> دیگر نمی‌داند ViewModel چیست: هر منبعی که <code>double</code> بدهد به آن می‌خورد. در همین فایل بقیه‌ی ردیف‌ها (Jitter، Leaves) هم همین‌طور عوض شدند.' },
        { file: 'BindingPathTests.cs', place: 'جایگزین <code>FirstPaths</code> در درس ۲۰', src: dd(`
// Lesson 21: a Binding that names {RelativeSource ...} reads a control, not the ViewModel, so it is skipped.
internal static IEnumerable<string> FirstPaths(string xaml)
    => Regex.Matches(xaml, @"\\{Binding\\s+(?![^{}]*\\{RelativeSource)([A-Za-z_]\\w*)").Select(m => m.Groups[1].Value);`),
          why: '<code>(?![^{}]*\\{RelativeSource)</code> یک «نگاه به جلو»ی منفی است: اگر پیش از اولین <code>{</code> داخلی عبارت <code>{RelativeSource</code> بیاید، این بایند را نگیر.' },
        { file: 'ControlTemplateTests.cs', place: 'فایل تازه: app/TreeMaker.Tests/ControlTemplateTests.cs', src: dd(`
internal static IEnumerable<string> TemplateNames(string xaml)
{
    var tb = Regex.Matches(xaml, @"\\{TemplateBinding\\s+(\\w+)\\}").Select(m => m.Groups[1].Value);
    var rs = Regex.Matches(xaml, @"\\{Binding\\s+(\\w+),\\s*RelativeSource=\\{RelativeSource TemplatedParent\\}").Select(m => m.Groups[1].Value);
    return tb.Concat(rs).Distinct();
}`),
          why: 'نام‌هایی که قالب از کنترل می‌خواند. regex دوم همان شکل <code>Binding ... TemplatedParent</code> است که برای دوطرفه لازم شد.' },
        { file: 'ControlTemplateTests.cs', place: 'همان فایل، تست اصلی', src: dd(`
[Fact]
public void EveryTemplateBinding_NamesADependencyPropertyOfLabeledSlider()
{
    var xaml = File.ReadAllText(Path.Combine(XamlResourceTests.AppDir(), "Themes", "Generic.xaml"));
    var cs = File.ReadAllText(Path.Combine(XamlResourceTests.AppDir(), "Controls", "LabeledSlider.cs"));

    Assert.Empty(TemplateNames(xaml).Except(DeclaredDependencyProperties(cs)));
}`),
          why: 'اگر قالب از <code>Lable</code> بخواند، تست با پیام «Collection: ["Lable"]» می‌افتد. (<code>DeclaredDependencyProperties</code> و تست خودِ تست در فایل <code>/app</code> هستند.)' }
      ],
      see: '<code>dotnet test</code> ← ۹۷ تست سبز (۸۸ + ۹). <b>آزمون جهش:</b> ۱) <code>{TemplateBinding Label}</code> را <code>Lable</code> کردم ← تست افتاد (<code>["Lable"]</code>)؛ ۲) شرط <code>RelativeSource</code> را از regex برداشتم ← دو تست افتاد؛ برگرداندم ← سبز. روی ویندوز: اسلایدرها باید مثل قبل کار کنند و درخت را عوض کنند (🧪 دیده نشد).',
      errors: [
        'تست <code>EveryBindingInTheAppXaml…</code> می‌گوید <code>Value</code> مسیر ViewModel نیست ← بایند قالب <code>RelativeSource</code> ندارد، یا بعد از یک <code>{StaticResource ...}</code> نوشته شده (محدودیت regex).',
        'اسلایدر مقدار درست نشان نمی‌دهد و روی ۱ می‌ماند ← <code>Minimum</code>/<code>Maximum</code> را فراموش کردی؛ پیش‌فرض‌ها ۰ تا ۱ هستند و <code>Coerce</code> مقدار را به ۱ می‌بندد.'
      ],
      safe: true,
      widgets: ['guess21b']
    }
  ],
  exercise: {
    title: 'تمرین: گرد کردن به گام (Snap) به‌صورت تابع خالص',
    task: 'در <code>ValueRange</code> تابع <code>Snap(value, min, step)</code> بنویس: عدد را به نزدیک‌ترین <code>min + k·step</code> گرد کند و اگر <code>step ≤ 0</code> بود دست نزند. سه تست بنویس. سؤال: چرا <code>Assert.Equal(0.3, Snap(0.29, 0, 0.1))</code> ممکن است بیفتد؟',
    hints: [
      'فرمول: <code>(value - min) / step</code> را گرد کن، دوباره در <code>step</code> ضرب کن و <code>min</code> را اضافه کن.',
      '<code>Math.Round</code> پیش‌فرض «گرد به زوج» (banker) است؛ برای نیم‌ها <code>MidpointRounding.AwayFromZero</code> را هم بررسی کن.',
      'جواب سؤال: اعداد اعشاری دودویی دقیق نیستند؛ <code>3 × 0.1</code> می‌شود <code>0.30000000000000004</code>. برای اعشار از <code>Assert.Equal(expected, actual, precision: 10)</code> استفاده کن.'
    ],
    answerFile: 'ValueRange.cs',
    answer: dd(`
public static double Snap(double value, double min, double step)
    => step <= 0 ? value : min + Math.Round((value - min) / step) * step;

// tests (ValueRangeTests.cs):
[Theory]
[InlineData(2.4, 0, 1, 2)]
[InlineData(2.6, 0, 1, 3)]
[InlineData(7.2, 5, 2, 7)]
public void Snap_RoundsToTheNearestStep(double v, double min, double step, double expected)
    => Assert.Equal(expected, ValueRange.Snap(v, min, step), 10);`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود. (بررسی «کد = /app» برای بلوک تمرین اعمال نمی‌شود.)'
  },
  quiz: [
    { q: 'چرا محدودکردن <code>Value</code> داخل <code>set</code> wrapper کافی نیست؟', o: ['Binding و Style مستقیم <code>SetValue</code> را صدا می‌زنند و wrapper را دور می‌زنند', 'چون <code>set</code> در کنترل‌ها ممنوع است', 'چون <code>double</code> نمی‌تواند محدود شود'], a: 0, e: 'Microsoft Learn: در wrapper منطق نگذار؛ از Coerce/Validate/PropertyChanged callback استفاده کن.' },
    { q: 'داخل قالب، <code>Value="{TemplateBinding Value}"</code> روی <code>Slider</code> بگذاریم، کشیدن اسلایدر چه می‌کند؟', o: ['مقدار <code>LabeledSlider.Value</code> را عوض نمی‌کند؛ چون <code>TemplateBinding</code> همیشه یک‌طرفه است', 'دوطرفه کار می‌کند چون <code>Value</code> به‌طور پیش‌فرض دوطرفه است', 'برنامه هنگام ساخت قالب می‌افتد'], a: 0, e: 'Microsoft Learn: «A TemplateBinding is always a one-way binding, even if properties involved default to two-way». راه‌حل: <code>{Binding Value, RelativeSource={RelativeSource TemplatedParent}, Mode=TwoWay}</code>.' },
    { q: 'یک Style از طریق Setter می‌گوید <code>Maximum=100</code> و در XAML روی همان کنترل <code>Maximum="7"</code> نوشته‌ای. کدام برنده است؟', o: ['۷: مقدار محلی از Setter‌ی Style قوی‌تر است', '۱۰۰: Style همیشه از XAML بالاتر است', 'هر کدام که آخرتر نوشته شود'], a: 0, e: 'در فهرست اولویت مقدارها، «Local values» بالاتر از «Style setter values» است. Binding هم در همان رده‌ی مقدار محلی است.' }
  ],
  summary: [
    '<b>Control + DependencyProperty = داده؛ ControlTemplate = چهره.</b> منطق یک‌جا، ظاهر قابل‌تعویض.',
    '<b>سه قطعه‌ی پیدا‌شدن قالب:</b> <code>DefaultStyleKey</code>، <code>Themes/Generic.xaml</code>، <code>ThemeInfo</code>. کامپایلر هیچ‌کدام را نمی‌سنجد.',
    '<b>Coercion بالاترین اولویت را دارد و مقدار پایه را نگه می‌دارد.</b> قاعده‌ی محدودکردن را در Core بگذار تا تست‌پذیر باشد.',
    '<b>TemplateBinding یک‌طرفه است؛</b> برای نوشتن به کنترل از <code>Binding ... TemplatedParent, Mode=TwoWay</code>.'
  ],
  next: 'درس ۲۲: Dependency Injection. حالا <code>SceneViewModel</code> را با <code>new</code> می‌سازیم و فهرست شکل‌ها یک آرایه‌ی ایستاست. یک «ریشه‌ی ترکیب» می‌سازیم که همه‌ی اتصال‌ها را در یک جا انجام دهد، و ببینیم DI چه چیزی را واقعاً ساده می‌کند و چه چیزی را فقط جابه‌جا.',
  commit: 'lesson-21: LabeledSlider custom control (dependency properties, coercion, Generic.xaml template), ValueRange in Core, template-binding tests',
  tag: 'lesson-21-done',
  verify: [['ok', '✅ Control Authoring Overview، Dependency property value precedence، TemplateBinding Markup Extension و ThemeInfoAttribute از Microsoft Learn خوانده شد'], ['ok', '✅ build بدون خطا/هشدار؛ ۹۷ تست سبز؛ دو آزمون جهش (غلط املایی <code>TemplateBinding</code> و حذف شرط <code>RelativeSource</code>) فقط تست‌های مربوط را شکست؛ پاسخ تمرین اجرا شد'], ['warn', '🧪 اجرای WPF روی ویندوز انجام نشد: پیدا شدن <code>Generic.xaml</code> در زمان اجرا، ظاهر اسلایدر، snap با <code>Step=0.01</code> و ترتیب Coerce با Binding دیده نشد. <code>BindsTwoWayByDefault</code> و رفتار استایل ضمنی <code>TextBlock</code> داخل قالب در مستندات این اجرا باز نشد ⚠']],
  sources: [
    ['Control Authoring Overview — «از Control ارث ببر اگر قالب‌پذیری می‌خواهی»، نمونه‌ی Register/Coerce، Themes/generic.xaml، DefaultStyleKey، ThemeInfo — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/controls/control-authoring-overview', 'ok'],
    ['Dependency property value precedence — Coercion بالاترین؛ مقدار محلی (Binding هم) بالاتر از Style setter؛ مقدار پایه نگه داشته می‌شود — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/properties/dependency-property-value-precedence', 'ok'],
    ['TemplateBinding Markup Extension — «همیشه یک‌طرفه»؛ برای دوطرفه Binding با TemplatedParent — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/advanced/templatebinding-markup-extension', 'ok'],
    ['ThemeInfoAttribute — (None, SourceAssembly) برای generic.xaml در همان اسمبلی — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.themeinfoattribute', 'ok'],
    ['FrameworkPropertyMetadataOptions.BindsTwoWayByDefault: باز نشد', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.frameworkpropertymetadataoptions', 'warn']
  ]
},

{
  id: 22, title: 'Dependency Injection: ریشه‌ی ترکیب و طول عمر سرویس‌ها', minutes: 22, safeAfter: 3,
  hook: 'تا امروز <code>MainWindow</code> خودش <code>new SceneViewModel()</code> می‌زد و ViewModel فهرست شکل‌ها را از یک آرایه‌ی ایستا می‌خواند؛ پس یک تست نمی‌توانست شکل جعلی بدهد و هر وابستگی تازه (مثلاً لاگ در درس ۲۳) باید دستی تا همه‌جا رد می‌شد. امروز «چه چیزی به چه چیزی وصل است» را در <b>یک جا</b> می‌نویسیم. در دمو ببین «طول عمر» (Singleton، Transient، Scoped) یعنی چه و چرا یک تنظیم غلط تا اولین کلیک پنهان می‌ماند.',
  hookWidget: 'diSim',
  recap: 'درس ۲۱ را مرور کن: ۱) تصمیم‌ها (مثل <code>ValueRange</code>) در Core و تست‌پذیرند؛ WPF فقط چسب است. ۲) چیزی که کامپایلر نمی‌گیرد (نام <code>TemplateBinding</code>) را تست متنی می‌گیرد. <details><summary>و از درس ۱۹</summary><code>IGrowthStrategy</code> و فهرست <code>GrowthStrategies</code>. در یادداشت آن درس نوشتم: «افزودن شکل هنوز یک خط را ویرایش می‌کند؛ DI در ۲۲». امروز می‌بینیم این یک خط کجا می‌رود.</details>',
  steps: [
    {
      title: 'مسئله: چه کسی چه چیزی را می‌سازد؟', minutes: 5,
      problem: '<code>SceneViewModel</code> فهرست شکل‌ها را از <code>GrowthStrategies.All</code> (ایستا) می‌گرفت و <code>MainWindow</code> آن را با <code>new</code> می‌ساخت. هر دو «جای دیگری را به‌طور پنهان می‌شناسند». چطور وابستگی‌ها را آشکار کنیم؟',
      options: [
        '<b>ایستا و <code>new</code> مستقیم (وضع فعلی):</b> کوتاه؛ ولی تست نمی‌تواند شکل جعلی بدهد و وابستگی‌ها از امضای کلاس دیده نمی‌شوند. Microsoft Learn: از حالت ایستا و ساخت مستقیم وابستگی‌ها پرهیز کن.',
        '<b>Service Locator (<code>Services.Get&lt;T&gt;()</code> همه‌جا):</b> کوتاه به‌نظر می‌رسد؛ ولی وابستگی باز هم پنهان است (فقط به‌جای <code>new</code> یک جستجو داری). مستندات صریحاً آن را «الگوی نامطلوب» می‌داند.',
        '<b>تزریق از سازنده:</b> کلاس در سازنده می‌گوید چه لازم دارد؛ کسی بیرون آن را می‌دهد. <b>این خودِ ایده‌ی DI است و نیاز به هیچ کتابخانه‌ای ندارد.</b> یک «container» فقط ابزاری است که این ساخت‌وساز را خودکار می‌کند.'
      ],
      choice: 'گزینه‌ی سوم. نکته‌ی صادقانه: با دو سرویس می‌شد در <code>App</code> دستی نوشت <code>new MainWindow(new SceneViewModel(new IGrowthStrategy[] { new ForkingGrowth(), new PineGrowth() }))</code> و container لازم نبود. container را می‌آوریم چون درس ۲۳ <code>ILogger</code> را به همه‌جا می‌رساند، و چون سه چیز می‌دهد: طول عمر، ساخت خودکار گراف، و اعتبارسنجی هنگام شروع (قدم ۴). اول تغییر خود کلاس‌ها (هنوز بدون container).',
      code: [
        { file: 'SceneViewModel.cs', place: 'جایگزین ویژگی‌های <code>Strategies</code> و <code>SelectedStrategy</code>', src: dd(`
public IReadOnlyList<IGrowthStrategy> Strategies { get; } // the ComboBox lists these; the container hands them in

[ObservableProperty]
public partial IGrowthStrategy SelectedStrategy { get; set; } // the View asks it to grow the tree`),
          why: 'دیگر مقدار اولیه‌ی ایستا (<code>= GrowthStrategies.All[0]</code>) نداریم. فهرست از بیرون می‌آید و فقط خواندنی است.' },
        { file: 'SceneViewModel.cs', place: 'سازنده‌ی تازه، بالای <code>PauseLabel</code>', src: dd(`
public SceneViewModel(IEnumerable<IGrowthStrategy> strategies)
{
    Strategies = strategies.ToList();
    if (Strategies.Count == 0) throw new ArgumentException("At least one growth strategy is required.", nameof(strategies));
    SelectedStrategy = Strategies[0];
}`),
          why: '<code>ToList()</code> یک کپی می‌گیرد تا بیرون نتواند فهرست را زیر پای ما عوض کند. «بدون شکل» یک وضعیت غیرمعتبر است؛ همان‌جا که ساخته می‌شود رد می‌شود، نه بعداً با یک <code>NullReferenceException</code> مبهم.' }
      ],
      see: 'تا اینجا Core کامپایل نمی‌شود؛ <code>MainWindow</code> و تست‌ها هنوز <code>new SceneViewModel()</code> می‌زنند. این خطا درست و مفید است: کامپایلر همه‌ی جاهایی را که بی‌اطلاع وابستگی می‌ساختند نشان می‌دهد.',
      errors: [
        '<code>There is no argument given that corresponds to the required parameter «strategies»</code> ← هر جا <code>new SceneViewModel()</code> مانده؛ قدم‌های ۲ تا ۴ آن‌ها را درست می‌کنند.',
        '<code>CS8618: Non-nullable property «SelectedStrategy»...</code> ← اگر مقدار اولیه را پاک کردی ولی در سازنده مقدار ندادی.'
      ]
    },
    {
      title: 'ثبت سرویس‌ها: طول عمر و «ریشه‌ی ترکیب»', minutes: 6,
      problem: 'حالا کسی باید بگوید «<code>IGrowthStrategy</code> یعنی <code>ForkingGrowth</code> و <code>PineGrowth</code>»، «ViewModel فقط یکی است» و «کی ساخته می‌شود». این فهرست کجا باشد؟',
      options: [
        '<b>پخش در کل برنامه:</b> هر کلاس خودش ثبت کند؛ پیدا کردن تصویر کلی سخت می‌شود.',
        '<b>یک «ریشه‌ی ترکیب» (Composition Root):</b> یک نقطه نزدیک ورود برنامه که کل گراف را می‌نویسد؛ بقیه‌ی کد فقط سازنده دارد.'
      ],
      choice: 'گزینه‌ی دوم. طول عمر را از مستندات بخوان: <b>Singleton</b> یک نمونه تا پایان برنامه، <b>Transient</b> هر بار یک نمونه‌ی تازه، <b>Scoped</b> یک نمونه برای هر scope (در برنامه‌ی دسکتاپ scope خودکار نداریم). مستندات می‌گوید Singleton را برای سرویس‌هایی بگذار که <i>حالت</i> دارند یا ساختنشان گران است؛ پس: <code>SceneViewModel</code> حالت دارد ← Singleton؛ شکل‌های رشد بی‌حالت‌اند و ارزان ← Transient. <b>صادقانه:</b> ViewModel یک‌بار فهرست را می‌گیرد و نگه می‌دارد، یعنی در عمل آن Transientها «اسیر» می‌شوند؛ چون بی‌حالت‌اند ضرری ندارد. ولی «افزودن شکل» از «یک خط در فهرست» نشد «صفر خط»: فقط خط جابه‌جا شد.',
      code: [
        { file: 'GrowthStrategies.cs', place: 'جایگزین کل کلاس (در Core)', src: dd(`
public static class GrowthStrategies
{
    public static IServiceCollection AddGrowthStrategies(this IServiceCollection services) => services
        .AddTransient<IGrowthStrategy, ForkingGrowth>()
        .AddTransient<IGrowthStrategy, PineGrowth>();
}`),
          why: 'هنوز «تنها جایی که شکل‌ها ثبت می‌شوند». دو ثبت با یک نوع سرویس مجازند؛ <code>IEnumerable&lt;IGrowthStrategy&gt;</code> در سازنده همه را می‌گیرد. (با اجرا دیدم: <code>GetRequiredService&lt;IGrowthStrategy&gt;()</code> تنها <b>آخرین</b> ثبت را برمی‌گرداند؛ ما فقط فهرست کامل می‌خواهیم.)' },
        { file: 'CompositionRoot.cs', place: 'فایل تازه: app/TreeMaker.Core/CompositionRoot.cs', src: dd(`
public static IServiceCollection AddTreeMakerCore(this IServiceCollection services)
    => services.AddGrowthStrategies().AddSingleton<SceneViewModel>();

// ValidateOnBuild: a missing or mis-wired service fails HERE, at start-up, not at the first click.
public static ServiceProvider Build(Action<IServiceCollection>? configure = null)
{
    var services = new ServiceCollection().AddTreeMakerCore();
    configure?.Invoke(services);
    return services.BuildServiceProvider(new ServiceProviderOptions { ValidateScopes = true, ValidateOnBuild = true });
}`),
          why: '<code>AddTreeMakerCore</code> بخش بدون-WPF گراف است و تست‌ها هم از آن استفاده می‌کنند. <code>configure</code> اجازه می‌دهد پروژه‌ی WPF (<code>MainWindow</code>) یا یک تست چیز اضافه کند. پکیج: <code>Microsoft.Extensions.DependencyInjection</code> نسخه‌ی <b>11.0.1</b> (pin‌شده؛ nuspec آن <code>net11.0</code> را پشتیبانی می‌کند).' }
      ],
      see: 'Core کامپایل می‌شود. <code>MainWindow</code> هنوز نه. دموی بالا را با «Scoped» و تیک <code>ValidateScopes</code> امتحان کن.',
      errors: [
        '<code>Unable to resolve service for type «X» while attempting to activate «Y»</code> ← <code>X</code> ثبت نشده (یا نام رابط و کلاس را جابه‌جا ثبت کرده‌ای).',
        'ViewModel دو نمونه شده (دو پنجره، دو حالت) ← <code>AddTransient</code> به‌جای <code>AddSingleton</code> برای سرویسی که حالت دارد.'
      ],
      widgets: ['guess22b']
    },
    {
      title: 'اتصال به WPF: App.xaml.cs و سازنده‌ی MainWindow', minutes: 5,
      problem: 'WPF با <code>StartupUri="MainWindow.xaml"</code> پنجره را خودش و با سازنده‌ی بدون پارامتر می‌سازد. حالا پنجره پارامتر می‌خواهد؛ چه کسی آن را می‌سازد؟',
      options: [
        '<b>نگه‌داشتن <code>StartupUri</code> و یک سازنده‌ی بدون پارامتر که از یک متغیر ایستا می‌خواند:</b> دقیقاً همان Service Locator/ایستا که تازه از آن گذشتیم.',
        '<b>برداشتن <code>StartupUri</code> و ساخت پنجره در <code>OnStartup</code> از container:</b> یک جا (ریشه‌ی ترکیب) از container می‌خواهیم؛ جای دیگری هیچ‌وقت.'
      ],
      choice: 'گزینه‌ی دوم. در ریشه‌ی ترکیب یک‌بار <code>GetRequiredService</code> زدن «Service Locator» نیست؛ آن الگو وقتی است که کلاس‌های میانی container را صدا بزنند. پنجره‌ی اصلی دیگر چیزی نمی‌داند جز اینکه <code>SceneViewModel</code> لازم دارد. و container را هنگام خروج <code>Dispose</code> می‌کنیم؛ مستندات: container سرویس‌هایی را که خودش ساخته (و <code>IDisposable</code>اند) <code>Dispose</code> می‌کند.',
      code: [
        { file: 'App.xaml.cs', place: 'داخل کلاس <code>App</code>؛ و خط <code>StartupUri</code> را از <code>App.xaml</code> بردار', src: dd(`
protected override void OnStartup(StartupEventArgs e)
{
    base.OnStartup(e);
    _services = CompositionRoot.Build(s => s.AddSingleton<MainWindow>()); // the one place that knows every piece
    _services.GetRequiredService<MainWindow>().Show(); // resolved once, here: not a service locator
}

protected override void OnExit(ExitEventArgs e)
{
    _services?.Dispose(); // the container disposes the IDisposable singletons it created
    base.OnExit(e);
}`),
          why: '<code>MainWindow</code> در لایه‌ی WPF ثبت می‌شود (Core آن را نمی‌شناسد). اگر <code>StartupUri</code> بماند، دو پنجره باز می‌شود (یکی را WPF بدون پارامتر نمی‌تواند بسازد و خطا می‌دهد).' },
        { file: 'MainWindow.xaml.cs', place: 'سازنده‌ی پنجره (فیلد و سازنده)', src: dd(`
private readonly SceneViewModel _vm; // handed in by the container (lesson 22)

public MainWindow(SceneViewModel vm)
{
    _vm = vm;
    InitializeComponent();
    DataContext = _vm; // XAML bindings look here`),
          why: 'تنها تغییر پنجره: ViewModel از بیرون می‌آید. بقیه‌ی کد پنجره دست نخورد. <code>_vm</code> دیگر <code>= new()</code> ندارد.' }
      ],
      see: 'build سبز (۰ هشدار) و تست‌ها بعد از قدم ۴. روی ویندوز: پنجره مثل قبل باز شود. 🧪 دیده نشد؛ اگر خطای <code>XamlParseException</code> به‌خاطر نبودن سازنده‌ی بدون پارامتر دیدی، <code>StartupUri</code> هنوز در <code>App.xaml</code> است.',
      errors: [
        'دو پنجره باز می‌شود یا خطای «No parameterless constructor» ← <code>StartupUri</code> هنوز هست.',
        '<code>The name «GetRequiredService» does not exist</code> ← <code>using Microsoft.Extensions.DependencyInjection;</code> را ننوشته‌ای.',
        'برنامه پس از بستن پنجره در Task Manager می‌ماند ← پنجره دیگری باز مانده یا <code>ShutdownMode</code> را عوض کرده‌ای (⚠ بررسی نشد).'
      ],
      safe: true,
      widgets: ['diag22']
    },
    {
      title: 'تست: همان container، و خطا هنگام شروع', minutes: 6,
      problem: 'تست‌های قدیمی <code>new SceneViewModel()</code> می‌زدند. حالا باید فهرست بدهیم. و می‌خواهیم اشتباه در wiring (یک ثبت فراموش‌شده) هنگام <b>شروع</b> دیده شود، نه وسط کار کاربر.',
      options: [
        '<b>در هر تست دستی فهرست بسازیم:</b> ساده، ولی اگر ثبت در برنامه فراموش شد هیچ تستی نمی‌فهمد.',
        '<b>تست‌ها از همان <code>CompositionRoot.Build()</code> استفاده کنند:</b> ثبت فراموش‌شده در تست هم دیده می‌شود. و تست‌های «گراف» (<code>ValidateOnBuild</code> و <code>ValidateScopes</code>) هم بنویسیم.'
      ],
      choice: 'گزینه‌ی دوم، ولی هر تست ViewModel تازه می‌گیرد (singleton container بین تست‌ها حالت مشترک می‌دهد و تست‌ها به هم وابسته می‌شوند). <b>یادآوری از مستندات:</b> اگر یک Singleton یک Scoped را نگه دارد («captive dependency») با <code>ValidateScopes</code> خطای «Cannot consume scoped service…» می‌گیری. ⚠ ثبت با lambda (<code>AddSingleton(sp =&gt; ...)</code>) را <code>ValidateOnBuild</code> تحلیل نمی‌کند؛ این را اجرا کردم (خطایی هنگام Build نیامد).',
      code: [
        { file: 'TestHost.cs', place: 'فایل تازه: app/TreeMaker.Tests/TestHost.cs (داخل کلاس)', src: dd(`
private static readonly ServiceProvider Provider = CompositionRoot.Build();

public static IReadOnlyList<IGrowthStrategy> Strategies { get; } = Provider.GetServices<IGrowthStrategy>().ToList();

public static SceneViewModel NewVm() => new(Strategies); // a fresh one per test: the container's is a singleton`),
          why: '<code>NewVm()</code> هنوز از شکل‌های ثبت‌شده در container استفاده می‌کند. در <code>SceneViewModelTests</code> و <code>StrategyTests</code> فقط <code>new SceneViewModel()</code> به <code>TestHost.NewVm()</code> و <code>GrowthStrategies.All</code> به <code>TestHost.Strategies</code> عوض شد.' },
        { file: 'DependencyInjectionTests.cs', place: 'فایل تازه: app/TreeMaker.Tests/DependencyInjectionTests.cs', src: dd(`
[Fact]
public void ATestCanHandInAFakeStrategy_WithoutTheContainer()
{
    var fake = new PineGrowth(); // any IGrowthStrategy will do; the ViewModel only knows the interface
    var vm = new SceneViewModel(new[] { fake });

    Assert.Same(fake, vm.SelectedStrategy);
}`),
          why: 'سود اصلی DI: وابستگی را می‌توان عوض کرد، بدون container.' },
        { file: 'DependencyInjectionTests.cs', place: 'همان فایل', src: dd(`
[Fact]
public void ScopeValidation_ReportsACaptiveDependency()
{
    var ex = Assert.Throws<AggregateException>(() => CompositionRoot.Build(s => s.AddScoped<Scoped>().AddSingleton<Captor>()));

    Assert.Contains("scoped", ex.ToString(), StringComparison.OrdinalIgnoreCase);
}`),
          why: '<code>Scoped</code> و <code>Captor(Scoped captured)</code> دو کلاس کوچک داخل همین فایل‌اند. <code>Build</code> همین الان می‌افتد، قبل از اینکه کسی چیزی را کلیک کند. (در <code>/app</code> سه تست دیگر هم هست: ثبت کامل، فهرست خالی، وابستگی گم‌شده.)' }
      ],
      see: '<code>dotnet test</code> ← ۱۰۲ تست سبز (۹۷ قبلی + ۵ تست DI). <b>آزمون جهش:</b> ۱) <code>ValidateOnBuild = false</code> ← دو تست DI افتادند؛ ۲) ثبت <code>PineGrowth</code> را پاک کردم ← دو تست Strategy افتادند؛ برگرداندم ← سبز.',
      errors: [
        'تست‌ها به هم وابسته شده‌اند (یکی عمق را عوض می‌کند و دیگری انتظار پیش‌فرض دارد) ← از ViewModel مشترک container استفاده کرده‌ای؛ <code>NewVm()</code>.',
        '<code>Assert.Throws&lt;InvalidOperationException&gt;</code> نمی‌گیرد ← با <code>ValidateOnBuild</code> استثنای اصلی داخل <code>AggregateException</code> می‌آید.'
      ],
      safe: true,
      widgets: ['guess22a']
    }
  ],
  exercise: {
    title: 'تمرین: تستی که ثبت فراموش‌شده‌ی یک شکل را می‌گیرد',
    task: 'فرض کن یک همکار <code>StickGrowth : IGrowthStrategy</code> می‌نویسد ولی ثبتش را در <code>AddGrowthStrategies</code> فراموش می‌کند. تستی (حدود ۴ خط) بنویس که هر کلاس غیرانتزاعی از <code>IGrowthStrategy</code> در اسمبلی Core را بیابد و بشکند اگر ثبت نشده. سؤال: این تست چه چیزی را <b>نمی‌گیرد</b>؟',
    hints: [
      '<code>typeof(IGrowthStrategy).Assembly.GetTypes()</code> همه‌ی نوع‌های Core را می‌دهد.',
      'شرط: <code>t is { IsClass: true, IsAbstract: false } &amp;&amp; t.IsAssignableTo(typeof(IGrowthStrategy))</code>.',
      'جواب سؤال: شکل‌هایی که در اسمبلی دیگری هستند، و کلاسی که عمداً ثبت نمی‌شود (مثلاً نمونه‌ی آزمایشی)؛ آن‌ها باید با یک ویژگی (attribute) یا فهرست استثنا مشخص شوند.'
    ],
    answerFile: 'DependencyInjectionTests.cs',
    answer: dd(`
[Fact]
public void EveryStrategyClass_IsRegistered()
{
    var all = typeof(IGrowthStrategy).Assembly.GetTypes()
        .Where(t => t is { IsClass: true, IsAbstract: false } && t.IsAssignableTo(typeof(IGrowthStrategy)));

    Assert.Empty(all.Except(TestHost.Strategies.Select(s => s.GetType())));
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست. <b>آزمون جهش:</b> یک <code>StickGrowth</code> ثبت‌نشده ساختم ← تست افتاد؛ پاکش کردم ← سبز.'
  },
  quiz: [
    { q: 'کدام جمله درست است؟', o: ['تزریق از سازنده بدون هیچ container هم DI است؛ container فقط ساخت را خودکار می‌کند', 'DI بدون container ممکن نیست', 'DI یعنی همه‌چیز Singleton باشد'], a: 0, e: 'ایده: کلاس وابستگی‌اش را در سازنده می‌خواهد و بیرون می‌دهد. container ابزار است، نه شرط.' },
    { q: 'چرا <code>SceneViewModel</code> را Singleton و شکل‌های رشد را Transient ثبت کردیم؟', o: ['ViewModel حالت دارد و باید یکی باشد؛ شکل‌ها بی‌حالت و ارزان‌اند (توصیه‌ی مستندات)', 'چون Transient سریع‌تر از Singleton است', 'چون Singleton فقط برای رابط‌هاست'], a: 0, e: 'مستندات: Singleton برای سرویس‌های دارای حالت یا گران؛ برای بی‌حالت‌ها پیش‌فرض Transient است.' },
    { q: 'کدام یک «Service Locator» (الگوی نامطلوب) است؟', o: ['صدا زدن <code>GetRequiredService&lt;SceneViewModel&gt;()</code> داخل <code>MainWindow</code>', 'صدا زدن آن یک بار در <code>App.OnStartup</code> برای ساخت پنجره‌ی اصلی', 'نوشتن <code>public MainWindow(SceneViewModel vm)</code>'], a: 0, e: 'وقتی کلاس‌های میانی container را صدا می‌زنند وابستگی پنهان می‌شود. ریشه‌ی ترکیب استثنا است.' }
  ],
  summary: [
    '<b>DI = وابستگی را از سازنده بخواه، بیرون بده.</b> container فقط ساخت را خودکار و طول عمر را مدیریت می‌کند.',
    '<b>ریشه‌ی ترکیب یک جاست</b> (<code>CompositionRoot</code> + <code>App.OnStartup</code>). افزودن شکل = کلاس + یک خط ثبت؛ خط جابه‌جا شد، نه حذف.',
    '<b>طول عمر:</b> ViewModel حالت‌دار ← Singleton؛ شکل‌های بی‌حالت ← Transient؛ Scoped فقط وقتی scope بسازی.',
    '<b>خطا زودتر:</b> <code>ValidateOnBuild</code> و <code>ValidateScopes</code> اشتباه wiring را هنگام شروع می‌گیرند؛ تست‌ها از همان container استفاده می‌کنند.'
  ],
  next: 'درس ۲۳: لاگ با <code>Microsoft.Extensions.Logging</code>. <code>ILogger&lt;T&gt;</code> را از همین container می‌گیریم، ساخت درخت را از <code>MainWindow</code> بیرون می‌کشیم (<code>TreeBuilder</code>)، و ببینیم چه چیزی را (و چه چیزی را هرگز) باید لاگ کرد.',
  commit: 'lesson-22: dependency injection (CompositionRoot, constructor injection, ValidateOnBuild/ValidateScopes), SceneViewModel takes strategies, DI tests',
  tag: 'lesson-22-done',
  verify: [['ok', '✅ «Dependency injection guidelines» از Microsoft Learn خوانده شد (طول عمر، Dispose، captive dependency، Service Locator)؛ نسخه‌ی ۱۱٫۰٫۱ پکیج و پشتیبانی <code>net11.0</code> از nuspec بررسی شد'], ['ok', '✅ build بدون خطا/هشدار؛ ۱۰۲ تست سبز؛ دو آزمون جهش و تمرین اجرا شد؛ رفتار «آخرین ثبت برنده است»، Transient و پیام «Cannot resolve scoped service … from root provider» با اجرا تأیید شد'], ['warn', '🧪 اجرای WPF روی ویندوز انجام نشد: باز شدن پنجره بدون <code>StartupUri</code>، رفتار <code>ShutdownMode</code> و ترتیب <code>OnExit</code> دیده نشد. صفحه‌ی «Dependency injection in .NET» (طول عمر) باز نشد؛ طول عمرها از صفحه‌ی guidelines و اجرا گرفته شد ⚠']],
  sources: [
    ['Dependency injection guidelines — Dispose توسط container، captive dependency، پرهیز از Service Locator و ایستا، Singleton فقط برای سرویس‌های حالت‌دار — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/guidelines', 'ok'],
    ['ServiceProviderOptions — ValidateOnBuild و ValidateScopes — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.dependencyinjection.serviceprovideroptions', 'ok'],
    ['Microsoft.Extensions.DependencyInjection 11.0.1 — NuGet (nuspec: net11.0 در فهرست TFMها)', 'https://www.nuget.org/packages/Microsoft.Extensions.DependencyInjection/11.0.1', 'ok'],
    ['Dependency injection in .NET (مفاهیم و طول عمر): باز نشد', 'https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/overview', 'warn']
  ]
},

{
  id: 23, title: 'لاگ با Microsoft.Extensions.Logging: سطح، قالب پیام و ساخت درخت بدون GL', minutes: 22, safeAfter: 3,
  hook: 'برنامه یک بار درخت را می‌سازد و هیچ نمی‌گوید چقدر طول کشید یا چرا خالی بود. با <code>Console.WriteLine</code> هم نمی‌شود: برنامه‌ی WPF کنسول ندارد، و بعداً نمی‌توانی چاپ‌ها را خاموش یا فیلتر کنی. امروز <code>ILogger&lt;T&gt;</code> را از همان container درس ۲۲ می‌گیریم. در دمو یک جلسه‌ی کار را با «حداقل سطح» مختلف ببین.',
  hookWidget: 'logSim',
  recap: 'درس ۲۲ را مرور کن: ۱) وابستگی از سازنده می‌آید، container در یک جا (<code>CompositionRoot</code>) می‌سازد. ۲) <code>ValidateOnBuild</code> اشتباه wiring را هنگام شروع می‌گیرد. <details><summary>و از درس ۱۱ و ۱۵</summary>کار GL فقط داخل <code>OnRender</code> است؛ پس هر کاری که GL نمی‌خواهد (رشد شاخه‌ها، ساخت رأس‌ها) می‌تواند بیرون برود و تست و لاگ بگیرد.</details>',
  steps: [
    {
      title: 'مسئله: لاگ کجا بنشیند؟ ساخت درخت را از پنجره بیرون ببر', minutes: 6,
      problem: '<code>MainWindow.RebuildTree</code> هم شاخه‌ها را می‌سازد (کار CPU) و هم mesh و GL می‌سازد. نمی‌شود آن را تست کرد و لاگ هم باید «داخل پنجره» برود. می‌خواهیم بدانیم هر بازسازی چه بود و چقدر طول کشید.',
      options: [
        '<b><code>Debug.WriteLine</code> / <code>Console.WriteLine</code> داخل <code>MainWindow</code>:</b> فوری؛ ولی سطح ندارد، فیلتر نمی‌شود، تست‌پذیر نیست، و اپ WPF کنسول ندارد.',
        '<b>یک کلاس ایستای <code>Log</code>:</b> همان وابستگی پنهان درس ۲۲ با نام دیگر.',
        '<b><code>ILogger&lt;T&gt;</code> از سازنده:</b> سطح، دسته (category) و فیلتر دارد؛ مقصد (provider) را بیرون تعیین می‌کنند؛ در تست یک لاگر جعلی می‌دهی. و کاری که لاگ می‌خواهد (رشد درخت) را به کلاس بدون GL منتقل می‌کنیم.'
      ],
      choice: 'گزینه‌ی سوم. Microsoft Learn: در برنامه‌ی دارای DI، <code>ILogger</code> را از container بگیر و دسته را نام کامل کلاس بگذار؛ <code>ILogger&lt;T&gt;</code> همین را می‌کند. <b>طراحی:</b> کلاس تازه‌ی <code>TreeBuilder</code> در Core: ورودی: شکل و تنظیمات؛ خروجی: داده‌ی رأس‌ها (<code>BuiltTree</code>). پنجره فقط آن را به GL می‌دهد. اینجا SRP هم کمک می‌کند: «ساختن داده» و «رسم» دو دلیل تغییرِ جدا بودند.',
      code: [
        { file: 'TreeBuilder.cs', place: 'فایل تازه: app/TreeMaker.Core/Growth/TreeBuilder.cs (اول کلاس)', src: dd(`
public sealed partial class TreeBuilder
{
    private readonly ILogger<TreeBuilder> _logger;

    public TreeBuilder(ILogger<TreeBuilder> logger) => _logger = logger;`),
          why: '<code>partial</code> لازم است چون مولد کد لاگ (قدم ۲) بدنه‌ی متدها را می‌نویسد. <code>ILogger&lt;TreeBuilder&gt;</code> یعنی «دسته‌ی لاگ‌ها = نام کامل این کلاس».' },
        { file: 'TreeBuilder.cs', place: 'پایین فایل، بیرون کلاس', src: dd(`
public sealed record BuiltTree(IReadOnlyList<Branch> Branches, float[] Skeleton, MeshData Leaves);`),
          why: 'خروجی یک بازسازی: شاخه‌ها (برای تست و ابزار)، خطوط اسکلت و کارت‌های برگ. فقط داده؛ هیچ GL.' }
      ],
      see: 'build سبز. پکیج <code>Microsoft.Extensions.Logging</code> نسخه‌ی <b>11.0.1</b> به Core اضافه شد (pin‌شده). هنوز کسی <code>TreeBuilder</code> را صدا نمی‌زند.',
      errors: [
        '<code>The type or namespace name «ILogger&lt;&gt;» could not be found</code> ← <code>using Microsoft.Extensions.Logging;</code> یا پکیج را نداری.',
        'کلاس را <code>partial</code> نکرده‌ای ← مولد کد در قدم ۲ خطا می‌دهد.'
      ]
    },
    {
      title: 'پیام ساختارمند و سطح‌ها', minutes: 7,
      problem: 'چه چیزی، با چه سطحی و با چه قالبی لاگ شود؟',
      options: [
        '<b>رشته‌ی درونیابی‌شده: <code>$"seed {seed}"</code>:</b> خوانا؛ ولی مقدار از همان لحظه داخل متن «پخته» می‌شود، فیلد قابل‌فیلتر ندارد و حتی وقتی سطح خاموش است هزینه‌ی ساخت رشته را می‌دهی. مستندات: «از رشته‌ی درونیابی پرهیز کن؛ مشکل کارایی می‌آورد» (و قاعده‌ی CA2254).',
        '<b>قالب با جای‌نگهدار نام‌دار: <code>"seed {Seed}"</code> و آرگومان:</b> آرگومان‌ها جدا به provider می‌رسند (فیلد <code>Seed</code>)، و هزینه‌ی قالب‌بندی فقط وقتی پرداخت می‌شود که سطح روشن باشد.',
        '<b>قالب + مولد کد <code>[LoggerMessage]</code>:</b> همان قالب نام‌دار، ولی متد تایپ‌دار و سریع؛ مستندات آن را «معمولاً بهتر» می‌نامد، به بهای کمی کد بیشتر.'
      ],
      choice: 'گزینه‌ی سوم. <b>نکته‌ی تله‌دار از مستندات:</b> جای‌نگهدارها <i>با ترتیب</i> پر می‌شوند، نه با نام: <code>"{Second} then {First}", a, b</code> می‌شود «a then b». (تستش را نوشتم.) <b>سطح‌ها:</b> Information = جریان عادی برنامه؛ Warning = رویداد غیرعادی که برنامه ادامه می‌دهد؛ Error = شکست یک عملیات. درخت خالی «غیرعادی ولی غیرکشنده» است: Warning و نه استثنا. <b>هرگز لاگ نکن:</b> رمز و توکن. مستندات می‌گوید پیام‌های Trace «ممکن است داده‌ی حساس برنامه داشته باشند» و در تولید روشن نشوند؛ قاعده‌ی RULES §۲ هم همین را می‌خواهد.',
      code: [
        { file: 'TreeBuilder.cs', place: 'پایین کلاس <code>TreeBuilder</code>', src: dd(`
[LoggerMessage(Level = LogLevel.Information, Message = "Grew a {Strategy} tree: seed {Seed}, depth {Depth}, {Branches} branches, {Cards} leaf cards in {Ms:F1} ms")]
private static partial void LogBuilt(ILogger logger, string strategy, int seed, int depth, int branches, int cards, double ms);

[LoggerMessage(Level = LogLevel.Warning, Message = "Strategy {Strategy} returned no branches for seed {Seed}; drawing nothing")]
private static partial void LogNoBranches(ILogger logger, string strategy, int seed);`),
          why: 'فقط اعلان متد را می‌نویسی؛ کامپایلر بدنه را می‌سازد. نام جای‌نگهدار (<code>{Seed}</code>) نام فیلد می‌شود و <code>{Ms:F1}</code> یعنی «یک رقم اعشار». ترتیب پارامترهای متد باید با ترتیب جای‌نگهدارها یکی باشد. شکل اعلان از نمونه‌ی مستندات (<code>static partial</code> با <code>ILogger logger</code>) گرفته شد.' },
        { file: 'TreeBuilder.cs', place: 'داخل <code>Build</code> (شروع)', src: dd(`
long start = Stopwatch.GetTimestamp();
var branches = strategy.Grow(settings);
if (branches.Count == 0)
{
    LogNoBranches(_logger, strategy.Name, settings.Seed); // unusual, but the app can go on: warn, do not throw
    return new BuiltTree(branches, [], new MeshData([], []));
}`),
          why: 'قبلاً <code>branches.Max(...)</code> روی فهرست خالی <code>InvalidOperationException</code> می‌داد و پنجره می‌افتاد. حالا Warning و یک درخت خالی؛ شکل قراردادی تست‌شده است.' },
        { file: 'TreeBuilder.cs', place: 'داخل <code>Build</code> (پایان)', src: dd(`
var skeleton = Skeleton.ToLines(branches, branches.Max(b => b.Depth));
var leaves = Leaves.Cards(branches, settings);
LogBuilt(_logger, strategy.Name, settings.Seed, settings.MaxDepth, branches.Count, leaves.Indices.Length / 6, Stopwatch.GetElapsedTime(start).TotalMilliseconds);
return new BuiltTree(branches, skeleton, leaves);`),
          why: 'یک خط لاگ در هر بازسازی (نه یکی برای هر شاخه: صدها خط برای هر بار کشیدن اسلایدر، خود مشکل می‌شود). <code>/ 6</code>: هر کارت ۶ ایندکس دارد.' }
      ],
      see: 'build سبز (۰ هشدار). اگر قالب و پارامترها جور نباشند، تحلیل‌گر مولد کد هشدار/خطا می‌دهد (⚠ متن دقیق در این اجرا دیده نشد). حالا دموی بالا را با حداقل سطح Warning اجرا کن.',
      errors: [
        '<code>LogBuilt</code> پیام را ننوشته ← قالب را اشتباه در <code>Message</code> گذاشته‌ای یا متد <code>static partial</code> نیست.',
        'Seed و Depth جابه‌جا چاپ می‌شوند ← ترتیب آرگومان‌ها با ترتیب جای‌نگهدارها یکی نیست (هر دو <code>int</code> هستند و کامپایلر نمی‌فهمد؛ آزمون جهش آن را گرفت).',
        'هزار خط در ثانیه لاگ می‌شود ← لاگ داخل حلقه یا <code>OnRender</code> گذاشته‌ای.'
      ],
      widgets: ['guess23a']
    },
    {
      title: 'اتصال: AddLogging، AddDebug و MainWindow', minutes: 5,
      problem: 'چه کسی provider را انتخاب می‌کند؟ و <code>MainWindow</code> چطور <code>TreeBuilder</code> را می‌گیرد؟',
      options: [
        '<b>Core خودش مقصد را انتخاب کند (مثلاً <code>AddDebug()</code> یا فایل):</b> Core به یک مقصد قفل می‌شود و تست‌ها هم آن را چاپ می‌کنند.',
        '<b>Core فقط <code>AddLogging()</code> را ثبت کند (بدون provider)، و App مقصد را بگذارد:</b> تست‌ها ساکت‌اند یا لاگر جعلی می‌دهند.'
      ],
      choice: 'گزینه‌ی دوم. در WPF کنسول نداریم؛ <code>AddDebug()</code> (پکیج <code>Microsoft.Extensions.Logging.Debug</code> ۱۱٫۰٫۱، pin‌شده) خروجی را به <code>System.Diagnostics.Debug</code> می‌فرستد و در پنجره‌ی Output ویژوال‌استودیو دیده می‌شود (⚠ فقط وقتی دیباگر وصل است؛ صفحه‌ی providers در این اجرا باز نشد). حداقل سطح را در <code>App</code> (نه در Core) می‌گذاریم: «چقدر ببینم» تصمیم برنامه است. <code>TreeBuilder</code> بی‌حالت است ← Transient؛ پنجره آن را در سازنده می‌گیرد.',
      code: [
        { file: 'CompositionRoot.cs', place: 'جایگزین <code>AddTreeMakerCore</code> (Core)', src: dd(`
=> services.AddLogging().AddGrowthStrategies().AddTransient<TreeBuilder>().AddSingleton<SceneViewModel>();`),
          why: '<code>AddLogging()</code> بدون provider: لاگ‌ها هیچ‌جا نمی‌روند، ولی <code>ILogger&lt;T&gt;</code> قابل‌ساخت است (تست‌ها و <code>ValidateOnBuild</code> راضی‌اند).' },
        { file: 'App.xaml.cs', place: 'داخل <code>OnStartup</code>؛ بالای فایل <code>using Microsoft.Extensions.Logging;</code>', src: dd(`
_services = CompositionRoot.Build(s =>
{
    s.AddSingleton<MainWindow>();
    s.AddLogging(b => b.AddDebug().SetMinimumLevel(LogLevel.Debug)); // lines appear in the Visual Studio Output window
}); // the one place that knows every piece`),
          why: '<code>AddLogging</code> دوباره صدا زده می‌شود تا provider اضافه شود؛ آنچه در Core ثبت شد دست نمی‌خورد.' },
        { file: 'MainWindow.xaml.cs', place: 'فیلد و سازنده‌ی پنجره', src: dd(`
private readonly TreeBuilder _builder; // grows the tree and logs; no GL inside (lesson 23)

public MainWindow(SceneViewModel vm, TreeBuilder builder)
{
    _vm = vm;
    _builder = builder;`),
          why: 'پنجره دو وابستگی می‌خواهد و container هر دو را می‌دهد؛ <code>App</code> عوض نشد، چون <code>ValidateOnBuild</code> و container سازنده را خودشان می‌خوانند.' },
        { file: 'MainWindow.xaml.cs', place: 'داخل <code>RebuildTree</code> (به‌جای سه خط قدیمی)', src: dd(`
var tree = _builder.Build(_vm.SelectedStrategy, settings); // which algorithm? MainWindow does not know or care
_treeMesh = new ColoredMesh(PrimitiveType.Lines, tree.Skeleton);
_leafMesh = tree.Leaves.Indices.Length == 0 ? null : new IndexedMesh(tree.Leaves); // an empty buffer is not worth a GL object`),
          why: 'پنجره فقط داده را به GL می‌دهد. قبل از این، چهار خط شامل <code>Skeleton</code> و <code>Leaves</code> و <code>Max</code> اینجا بود.' }
      ],
      see: 'build سبز، ۱۰۸ تست سبز. روی ویندوز و با دیباگر وصل: با کشیدن اسلایدر عمق، در Output یک خط <code>Grew a Forking tree: seed 1, depth 5, …</code> ببین (🧪 دیده نشد). یک نکته‌ی تازه: اگر درخت خالی شود، دیگر پنجره نمی‌افتد؛ ولی رفتار GL با بافر خالی (<code>ColoredMesh</code> با ۰ رأس) هم اجرا نشد ⚠.',
      errors: [
        'هیچ خطی در Output نیست ← دیباگر وصل نیست، یا <code>AddDebug</code> را ننوشته‌ای، یا حداقل سطح بالاتر از Information است.',
        '<code>Unable to resolve service for type «TreeBuilder»</code> ← <code>AddTransient&lt;TreeBuilder&gt;()</code> را از <code>AddTreeMakerCore</code> جا انداخته‌ای.'
      ],
      safe: true,
      widgets: ['guess23b']
    },
    {
      title: 'تست: لاگر جعلی و حداقل سطح', minutes: 5,
      problem: 'لاگ هم رفتار برنامه است: اگر «چیزی لاگ شد» را کسی بشکند، فقط وقتی مشکل پیش آمد می‌فهمیم. چطور بی‌دردسر تست کنیم؟',
      options: [
        '<b>خواندن Output با چشم:</b> هیچ‌وقت خودکار نمی‌شود.',
        '<b>یک <code>ILogger</code> جعلی که ورودی‌ها را نگه دارد:</b> <code>ILogger</code> فقط یک رابط است (سه متد). و برای سطح، از container و <code>AddProvider</code> با <code>SetMinimumLevel</code> استفاده کن تا فیلتر واقعی را آزمایش کنی.'
      ],
      choice: 'گزینه‌ی دوم. لاگر جعلی فقط <code>Log</code> را پیاده می‌کند؛ مقدار <code>state</code> دنباله‌ای از جفت‌های کلید/مقدار است، پس <b>فیلدها</b> را (نه فقط جمله را) می‌توان سنجید. <code>NullLogger&lt;T&gt;.Instance</code> برای جاهایی است که لاگ مهم نیست. و یک تست مهم: «لاگ رفتار را عوض نمی‌کند».',
      code: [
        { file: 'CapturingLogger.cs', place: 'فایل تازه: app/TreeMaker.Tests/CapturingLogger.cs (متد <code>Log</code>)', src: dd(`
public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception, Func<TState, Exception?, string> formatter)
{
    Dictionary<string, object?> values = state is IEnumerable<KeyValuePair<string, object?>> pairs
        ? pairs.ToDictionary(p => p.Key, p => p.Value) : new();
    Entries.Add(new Entry(logLevel, formatter(state, exception), values));
}`),
          why: '<code>formatter</code> همان جمله‌ی نهایی است؛ <code>values</code> فیلدهای ساختارمند. (کلاس کامل با <code>IsEnabled</code> و <code>BeginScope</code> و یک <code>ILoggerProvider</code> کوچک در <code>/app</code> است.)' },
        { file: 'TreeBuilderTests.cs', place: 'فایل تازه: app/TreeMaker.Tests/TreeBuilderTests.cs', src: dd(`
[Fact]
public void Build_LogsOneInformationLine_WithTheValuesAsFields()
{
    var log = new CapturingLogger<TreeBuilder>();

    new TreeBuilder(log).Build(new ForkingGrowth(), Settings);

    var entry = Assert.Single(log.Entries);
    Assert.Equal(LogLevel.Information, entry.Level);
    Assert.Equal(7, entry.Values["Seed"]);          // a field a log viewer can filter on...
    Assert.Contains("seed 7", entry.Message);       // ...and the sentence a human reads
}`),
          why: 'هم فیلد (<code>Seed</code>) را می‌سنجد هم جمله را. اگر کسی ترتیب آرگومان‌ها را جابه‌جا کند یا سطح را عوض کند، این تست می‌افتد.' },
        { file: 'TreeBuilderTests.cs', place: 'همان فایل', src: dd(`
[Theory]
[InlineData(LogLevel.Warning, 0)]  // Information is below the minimum: the provider never hears about it
[InlineData(LogLevel.Information, 1)]
public void TheMinimumLevel_DecidesWhatReachesTheProvider(LogLevel minimum, int expected)
{
    var sink = new CapturingLogger();
    using var provider = CompositionRoot.Build(s => s.AddLogging(b => b.AddProvider(new CapturingProvider(sink)).SetMinimumLevel(minimum)));`),
          why: 'این از container واقعی (درس ۲۲) و فیلتر واقعی رد می‌شود؛ جمله‌ی بعدی تست (<code>GetRequiredService&lt;TreeBuilder&gt;().Build(...)</code> و <code>Assert.Equal</code>) در فایل <code>/app</code> است. همین تست ثابت می‌کند <code>TreeBuilder</code> از container ساخته می‌شود.' }
      ],
      see: '<code>dotnet test</code> ← ۱۰۸ تست سبز (۱۰۲ + ۶). <b>آزمون جهش:</b> ۱) سطح <code>Information</code> را <code>Debug</code> کردم ← دو تست افتاد؛ ۲) شرط «بدون شاخه» را برداشتم ← تست Warning افتاد؛ ۳) ترتیب <code>Seed</code>/<code>Depth</code> را جابه‌جا کردم ← تست فیلد افتاد. برگرداندم ← سبز.',
      errors: [
        '<code>Assert.Equal(7, entry.Values["Seed"])</code> می‌افتد با «Int32 / Int64» ← نوع مقدار با نوع پارامتر متد یکی نیست.',
        'تست فقط وقتی <code>IsEnabled</code> درست برگرداند کار می‌کند؟ ← لاگر مستقیم همه را می‌پذیرد؛ فیلتر در <code>LoggerFactory</code> است، پس تست سطح از container می‌گذرد.'
      ],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: ثابت کن قالب هزینه ندارد و درونیابی دارد',
    task: 'تستی بنویس که با یک کلاس <code>Probe</code> (که <code>ToString()</code> آن یک شمارنده را زیاد می‌کند) نشان دهد: وقتی حداقل سطح Warning است، <code>LogInformation("value {Probe}", probe)</code> هرگز <code>ToString</code> را صدا نمی‌زند، ولی <code>LogInformation($"value {probe}")</code> یک‌بار صدا می‌زند. (حدود ۱۰ خط.)',
    hints: [
      'لاگر را از <code>LoggerFactory.Create(b =&gt; b.SetMinimumLevel(LogLevel.Warning))</code> و <code>CreateLogger("t")</code> بگیر (بدون provider).',
      'پس از هر فراخوانی <code>probe.Calls</code> را بسنج: ۰ و بعد ۱.',
      'چرا؟ درونیابی پیش از رسیدن به لاگر، همان‌جا رشته را می‌سازد؛ قالب، آرگومان‌ها را جدا نگه می‌دارد و فقط در صورت لزوم قالب‌بندی می‌کند.'
    ],
    answerFile: 'TreeBuilderTests.cs',
    answer: dd(`
private sealed class Probe { public int Calls; public override string ToString() { Calls++; return "x"; } }

[Fact]
public void ATemplate_FormatsNothing_WhenTheLevelIsOff()
{
    using var factory = LoggerFactory.Create(b => b.SetMinimumLevel(LogLevel.Warning));
    var log = factory.CreateLogger("t");
    var probe = new Probe();
    log.LogInformation("value {Probe}", probe);
    Assert.Equal(0, probe.Calls);
    log.LogInformation($"value {probe}");
    Assert.Equal(1, probe.Calls);
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود (۱۰۹ تست).'
  },
  quiz: [
    { q: 'چرا <code>logger.LogInformation("seed {Seed}", seed)</code> بهتر از <code>LogInformation($"seed {seed}")</code> است؟', o: ['آرگومان جدا به provider می‌رسد (فیلد قابل‌فیلتر) و اگر سطح خاموش باشد قالب‌بندی انجام نمی‌شود', 'چون کوتاه‌تر است', 'چون درونیابی در C# ممنوع است'], a: 0, e: 'مستندات: «در بیشتر موارد از قالب پیام استفاده کن؛ رشته‌ی درونیابی ممکن است مشکل کارایی بسازد» و ساختار را از بین می‌برد.' },
    { q: 'حداقل سطح <code>Warning</code> است. کدام پیام‌ها دیده می‌شوند؟', o: ['Warning، Error و Critical', 'فقط Warning', 'Trace تا Warning'], a: 0, e: 'سطح مشخص‌شده «و بالاتر» را فعال می‌کند. ترتیب: Trace 0، Debug 1، Information 2، Warning 3، Error 4، Critical 5، None 6.' },
    { q: 'کدام را هرگز نباید لاگ کرد؟', o: ['توکن دسترسی گیت‌هاب یا رمز', 'مدت ساخت درخت', 'نام شکل رشد'], a: 0, e: 'RULES §۲: توکن هیچ‌جا نیاید. مستندات هم هشدار می‌دهد Trace ممکن است داده‌ی حساس داشته باشد و در تولید روشن نشود.' }
  ],
  summary: [
    '<b><code>ILogger&lt;T&gt;</code> از سازنده (container):</b> دسته = نام کلاس؛ مقصد را App انتخاب می‌کند، نه Core.',
    '<b>قالب با جای‌نگهدارِ نام‌دار، نه درونیابی.</b> جای‌نگهدارها با <b>ترتیب</b> پر می‌شوند. مولد <code>[LoggerMessage]</code> تایپ‌دار و سریع است.',
    '<b>سطح = اهمیت:</b> Information جریان عادی، Warning غیرعادی ولی ادامه‌پذیر، Error شکست. حداقل سطح تصمیم برنامه است.',
    '<b>کار بدون GL را بیرون بکش</b> (<code>TreeBuilder</code>) تا هم تست‌پذیر باشد هم لاگ‌پذیر؛ لاگر جعلی هم فیلد و هم جمله را می‌سنجد. هرگز رمز و توکن را لاگ نکن.'
  ],
  next: 'درس ۲۴: تکسچر: بارگذاری و UV. تا اینجا رنگ‌ها یکنواخت بودند؛ مختصات بافت را به رأس‌ها اضافه می‌کنیم. ⚠ این درس در این اجرا شروع نشد؛ قبل از نوشتن: Khronos (<code>glTexImage2D</code>، <code>glGenerateMipmap</code>) و جهت محور Y در تصویر را بررسی کن، و اینکه چیدمان رأس شش‌عددی (<code>MeshData</code>) به هشت‌عددی عوض می‌شود و <code>Cylinder</code>، <code>Cube</code>، <code>Leaves</code> و تست‌هایشان با آن.',
  commit: 'lesson-23: ILogger via DI (AddLogging, AddDebug), TreeBuilder extracted from MainWindow, [LoggerMessage], capturing-logger tests',
  tag: 'lesson-23-done',
  verify: [['ok', '✅ «Logging in C#» از Microsoft Learn خوانده شد (سطح‌ها، قالب پیام و ترتیب جای‌نگهدارها، درونیابی، مولد کد، AddLogging با DI)؛ نسخه‌ی ۱۱٫۰٫۱ پکیج‌های Logging و Logging.Debug در NuGet دیده شد'], ['ok', '✅ build بدون خطا/هشدار؛ ۱۰۸ تست سبز؛ سه آزمون جهش (سطح، شرط خالی، جابه‌جایی آرگومان) هر کدام فقط تست مربوط را شکست؛ تمرین اجرا شد'], ['warn', '🧪 اجرای WPF و GL روی ویندوز انجام نشد: خروجی <code>AddDebug</code> در Output، و رفتار <code>ColoredMesh</code> با آرایه‌ی خالی دیده نشد. صفحه‌ی «Logging providers» و «High-performance logging» باز نشد؛ شکل <code>[LoggerMessage]</code> از نمونه‌ی صفحه‌ی Overview است ⚠']],
  sources: [
    ['Logging in C# (.NET) — سطح‌ها، قالب پیام و ترتیب جای‌نگهدارها، CA2254، <code>[LoggerMessage]</code>، AddLogging با DI، Trace و داده‌ی حساس — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/core/extensions/logging/overview', 'ok'],
    ['Microsoft.Extensions.Logging 11.0.1 و Microsoft.Extensions.Logging.Debug 11.0.1 — NuGet (فهرست نسخه‌ها)', 'https://www.nuget.org/packages/Microsoft.Extensions.Logging/11.0.1', 'ok'],
    ['Logging providers in .NET (Debug provider): باز نشد', 'https://learn.microsoft.com/en-us/dotnet/core/extensions/logging-providers', 'warn'],
    ['High-performance logging / compile-time source generation: باز نشد', 'https://learn.microsoft.com/en-us/dotnet/core/extensions/logger-message-generator', 'warn']
  ]
},
{
  id: 24, title: 'UV: به هر رأس یک «نشانی روی عکس» بده (رأس هشت‌عددی و درز استوانه)', minutes: 24, safeAfter: 3,
  hook: 'تا حالا هر شکل یک رنگ یکنواخت داشت. برای چوب و برگ باید عکس روی شکل بچسبد؛ ولی GPU نمی‌داند «کدام نقطه‌ی عکس» مال کدام نقطه‌ی شکل است. جوابش <b>UV</b> است: دو عدد روی هر رأس. امروز فقط UV را می‌سازیم و با رنگ <i>می‌بینیم</i>؛ خودِ عکس درس ۲۵ است. اول با ماوس ببین UV چیست.',
  hookWidget: 'uvProbe',
  recap: 'درس ۲۳ را مرور کن: ۱) کار بدون GL (<code>TreeBuilder</code>) را از پنجره بیرون کشیدیم تا تست‌پذیر و لاگ‌پذیر شود. ۲) داده‌ی هر رأس یک آرایه‌ی <code>float</code> است و ترتیبش قرارداد است (درس ۴: <code>x,y,z,nx,ny,nz</code>). <details><summary>و از درس ۱۵ و ۱۸</summary>استوانه‌ی تنه را با حلقه‌ی رأس و ایندکس ساختیم؛ برگ‌ها کارت‌های چهاررأسی‌اند. هر دو امروز UV می‌گیرند.</details>',
  steps: [
    {
      title: 'مسئله: عدد «۶» در همه‌جا. اول جای چیدمان را یکی کن', minutes: 5,
      problem: 'می‌خواهیم دو عدد (<code>u</code> و <code>v</code>) به هر رأس اضافه کنیم؛ یعنی از ۶ <code>float</code> به ۸ <code>float</code>. ولی «۶» در <code>Primitives</code>، <code>Leaves</code>، <code>IndexedMesh</code> و چند تست پخش است (<code>grep -rn "\\b6\\b"</code> را بزن). اگر یکی را فراموش کنیم، خطای کامپایل نمی‌بینیم؛ فقط مش خراب می‌شود.',
      options: [
        '<b>همه‌ی ۶ها را دستی به ۸ عوض کنیم:</b> سریع؛ ولی ۶ در <code>6 faces</code> و ایندکس‌های هر کارت (شش ایندکس) معنای دیگری دارد و با جست‌وجو قاطی می‌شود.',
        '<b>اول یک ثابت با نام بسازیم، با همان مقدار ۶، و فقط «۶ی چیدمان» را به آن وصل کنیم؛ بعد مقدار را عوض کنیم:</b> تست‌ها بین دو قدم سبزند، پس هر خطا از همان قدم دوم است.',
        '<b>اندازه را از طول آرایه حدس بزنیم:</b> نمی‌شود؛ طول آرایه «تعداد رأس × اندازه‌ی رأس» است و ما همان اندازه را نداریم.'
      ],
      choice: 'گزینه‌ی دوم. اسمش «اول تغییر را آسان کن، بعد تغییر را بده» است (<i>refactor</i> جدا از <i>رفتار</i>). ثابت را در <code>MeshData</code> می‌گذاریم، چون خودِ مش مالک چیدمان خودش است. هر جا <code>v.Count / 6</code> بود، <code>v.Count / MeshData.FloatsPerVertex</code> می‌شود. توجه: <code>cards * 6</code> در تست برگ (شش ایندکس برای هر کارت) <b>ربطی ندارد</b> و دست نمی‌خورد.',
      code: [
        { file: 'Primitives.cs', place: 'داخل <code>Cube</code> و <code>AddCap</code> (هر جا <code>v.Count / 6</code> بود)', src: dd(`
uint first = (uint)(v.Count / MeshData.FloatsPerVertex);`),
          why: 'اول‌رأسِ وجه تازه = «چند رأس تا حالا داریم». قبلاً <code>/ 6</code> بود. پرانتز مهم است: بدون آن <code>uint / int</code> می‌شود <code>long</code> و کامپایل نمی‌شود (در همین اجرا دیدم).' },
        { file: 'CylinderTests.cs', place: 'بالای کلاس تست؛ همین‌طور در <code>PrimitivesTests</code> و <code>LeavesTests</code>', src: dd(`
private const int F = MeshData.FloatsPerVertex;
private static Vector3 Pos(MeshData m, uint i) => new(m.Vertices[i * F], m.Vertices[i * F + 1], m.Vertices[i * F + 2]);`),
          why: 'تست‌ها هم باید از یک ثابت بخوانند؛ وگرنه با عوض‌شدن چیدمان بی‌صدا غلط می‌شوند. نام کوتاه <code>F</code> فقط داخل تست است تا خطوط خوانا بمانند.' }
      ],
      see: 'ثابت <code>FloatsPerVertex = 6</code> (فعلاً) را در <code>MeshData</code> بگذار و بقیه را وصل کن. <code>dotnet test</code> ← همان ۱۰۸ تست سبز. هیچ رفتاری عوض نشده؛ فقط عدد اسم گرفته. (در پایان درس همین ثابت ۸ است.)',
      errors: [
        '<code>Cannot implicitly convert type «long» to «uint»</code> ← پرانتز دور <code>v.Count / MeshData.FloatsPerVertex</code> را جا انداخته‌ای.',
        '<code>cards * 6</code> را هم عوض کرده‌ای و تست برگ می‌افتد ← آن ۶ تعداد <i>ایندکس</i> است، نه تعداد <i>float</i>.'
      ],
      widgets: []
    },
    {
      title: 'رأس هشت‌عددی: UV روی مکعب و برگ', minutes: 6,
      problem: 'مقدار UV هر رأس چه باشد؟ UV یعنی «این رأس روی عکس کجاست». عکس هر اندازه‌ای که باشد، مختصاتش را از ۰ تا ۱ می‌گیریم: گوشه‌ی پایین‌چپ (۰،۰)، بالا‌راست (۱،۱).',
      options: [
        '<b>UV به پیکسل:</b> مثلاً (۱۲۸، ۴۰). با عوض‌شدن اندازه‌ی عکس همه‌ی مش‌ها باید عوض شوند.',
        '<b>UV نرمال‌شده ۰ تا ۱ روی هر رأس:</b> مستقل از اندازه‌ی عکس؛ GPU بین سه رأس هر مثلث درون‌یابی می‌کند.',
        '<b>UV را در شیدر از موقعیت حساب کنیم:</b> برای یک سطح تخت جواب می‌دهد، ولی استوانه و برگ هر کدام فرمول جدا می‌خواهند.'
      ],
      choice: 'گزینه‌ی دوم: UV <b>داده‌ی رأس</b> است و GPU آن را مثل رنگ بین رأس‌ها درون‌یابی می‌کند. برای مکعب و برگ هر وجه «همه‌ی عکس» را می‌گیرد: گوشه‌ی <code>(a, b)</code> با <code>a, b ∈ {-1, 1}</code> به <code>((a+1)/2, (b+1)/2)</code> می‌رود. در OpenGL ردیف اولِ داده‌ی عکس همان <code>v = 0</code> است؛ پس اگر فایل عکس بارگذاری کنی باید حواست به وارونگی باشد (ما عکس را با کد می‌سازیم، درس ۲۵).',
      code: [
        { file: 'MeshData.cs', place: 'جایگزین رکورد قدیمی', src: dd(`
public sealed record MeshData(float[] Vertices, uint[] Indices)
{
    public const int FloatsPerVertex = 8; // the one place that knows the layout
    public int VertexCount => Vertices.Length / FloatsPerVertex;
}`),
          why: 'حالا ۸ است: <code>x,y,z, nx,ny,nz, u,v</code>. <code>VertexCount</code> تعداد رأس را می‌دهد تا کسی دوباره تقسیم ننویسد.' },
        { file: 'Primitives.cs', place: 'جایگزین <code>Add</code>', src: dd(`
private static void Add(List<float> v, Vector3 p, Vector3 n, Vector2 uv) => v.AddRange(new[] { p.X, p.Y, p.Z, n.X, n.Y, n.Z, uv.X, uv.Y });`),
          why: 'یک راه برای نوشتن رأس. پارامتر تازه <code>uv</code> دارد، پس هر جای قدیمی که ۳ آرگومان می‌داد، کامپایلر نشانمان می‌دهد.' },
        { file: 'Primitives.cs', place: 'داخل حلقه‌ی گوشه‌های <code>Cube</code>', src: dd(`
var p = (n + a * u + b * w) * h;
Add(v, p, n, new Vector2((a + 1) / 2f, (b + 1) / 2f)); // corner -1..1 becomes texture 0..1: every face shows the whole picture`),
          why: 'هر وجه همه‌ی عکس را می‌گیرد. اگر <code>/ 2f</code> را <code>/ 4f</code> کنی، وجه فقط بخشی از عکس را نشان می‌دهد (آزمون جهش: تست افتاد).' },
        { file: 'Leaves.cs', place: 'داخل <code>AddCard</code>', src: dd(`
v.AddRange(new[] { p.X, p.Y, p.Z, n.X, n.Y, n.Z, (a + 1) / 2f, (b + 1) / 2f }); // each card shows the whole picture`),
          why: 'کارت برگ هم همین‌طور: درس ۲۶ شکل برگ را «از داخل عکس» می‌بُرد، نه از هندسه.' }
      ],
      see: 'build قرمز می‌شود تا استوانه را هم درست کنی (قدم بعد): <code>Add</code> در <code>AddSide</code> و <code>AddCap</code> هنوز ۳ آرگومان می‌دهد. این قرمزی عمدی است: کامپایلر همه‌ی جاهای فراموش‌شده را نشان می‌دهد.',
      errors: [
        'تست قدیمی <code>Cube_Has24Vertices_And36Indices</code> می‌افتد ← عدد <code>24 * 6</code> را به <code>24 * F</code> عوض نکرده‌ای.',
        'تست طلایی برگ می‌افتد (<code>m.Vertices[^1]</code>) ← آخرین عدد آرایه حالا <code>v</code> است، نه نرمال Z. نرمال Z حالا <code>[^3]</code> است.'
      ],
      widgets: ['guess24a']
    },
    {
      title: 'استوانه: درز (seam) و کلاه‌ها', minutes: 7,
      problem: 'دور تنه، <code>u</code> باید از ۰ تا ۱ برود. ولی حلقه‌ی آخر، قبلاً به حلقه‌ی اول <i>برمی‌گشت</i> (<code>% segments</code>). روی آن حلقه UV چه باشد؟ حلقه‌ی اول u=۰ دارد؛ پس آخرین قطعه از u≈۰٫۹ به ۰ می‌رود، یعنی کل عکس را در یک قطعه‌ی باریک و وارونه می‌کشد.',
      options: [
        '<b>همان حلقه‌ی اول با u=۰:</b> رأس کم نمی‌شود؛ ولی یک نوار وارونه‌ی عکس روی تنه می‌افتد (بدترین ظاهر).',
        '<b>یک حلقه‌ی اضافه، هم‌مکان با حلقه‌ی اول، ولی با u=۱ (درز):</b> دو رأس بیشتر؛ ولی اتصال عکس به خودش درست است.',
        '<b>شیدر <code>fract(u)</code> بگیرد:</b> درز را درست نمی‌کند؛ مقدار درون‌یابی‌شده پیش از آن اشتباه است.'
      ],
      choice: 'گزینه‌ی دوم. یک موقعیت می‌تواند دو UV داشته باشد؛ برای همین هر رأس «بسته‌ی کامل» (موقعیت+نرمال+UV) است و رأس فقط وقتی قابل‌اشتراک است که هر سه یکی باشند (همان دلیل ۲۴ رأس مکعب، درس ۴). تعداد رأس استوانه از <code>4s+2</code> به <code>4s+4</code> می‌رسد. <b>کلاه‌ها:</b> UV کلاه، دایره‌ی محاطی عکس است: مرکز (۰٫۵،۰٫۵) و لبه <code>0.5 + 0.5·cos/sin</code>.',
      code: [
        { file: 'Primitives.cs', place: 'داخل <code>AddSide</code> (حلقه‌ی جدید)', src: dd(`
for (int k = 0; k <= segments; k++) // <= : one extra ring, the seam: same place as ring 0, but u = 1 instead of 0
{
    float a = MathHelper.TwoPi * k / segments;
    var n = new Vector3(MathF.Cos(a), 0f, MathF.Sin(a)); // outward and horizontal
    float u = (float)k / segments;                       // 0 at the start of the wrap, 1 at the end
    Add(v, n * radius, n, new Vector2(u, 0f));                               // vertex 2k: bottom ring
    Add(v, n * radius + new Vector3(0f, height, 0f), n, new Vector2(u, 1f)); // vertex 2k+1: top ring
    if (k == segments) continue; // the seam ring closes the last quad; it starts none
    uint b0 = (uint)(2 * k), b1 = b0 + 2;
    i.AddRange(new[] { b0, b1 + 1, b1, b0, b0 + 1, b1 + 1 });
}`),
          why: '<code>&lt;=</code> یک حلقه‌ی اضافه می‌سازد. چون <code>% segments</code> دیگر لازم نیست، <code>b1 = b0 + 2</code> ساده شد. حلقه‌ی درز قطعه‌ی خودش را شروع نمی‌کند (<code>continue</code>).' },
        { file: 'Primitives.cs', place: 'داخل <code>AddCap</code> (دو خط؛ خط دوم ادامه‌ی فراخوانی <code>Add</code> برای لبه است)', src: dd(`
Add(v, new Vector3(0f, y, 0f), new Vector3(0f, ny, 0f), new Vector2(0.5f, 0.5f)); // the middle of the picture
new Vector2(0.5f + 0.5f * MathF.Cos(a), 0.5f + 0.5f * MathF.Sin(a))); // the picture's inscribed circle`),
          why: 'مرکز کلاه وسط عکس، لبه روی دایره‌ی محاطی.' },
        { file: 'UvTests.cs', place: 'فایل تازه: app/TreeMaker.Tests/UvTests.cs (داخل تست درز)', src: dd(`
const int s = 12;
var m = Primitives.Cylinder(s, 0.3f, 2f);
int seam = 2 * s;                              // the extra ring: vertices 2s (bottom) and 2s + 1 (top)
Assert.Equal(X(m, 0), X(m, seam), 1e-5f);      // same place in space...
Assert.Equal(Z(m, 0), Z(m, seam), 1e-5f);
Assert.Equal(0f, Uv(m, 0).U);                  // ...but a different place in the picture
Assert.Equal(1f, Uv(m, seam).U);`),
          why: 'درز را به‌صورت قرارداد می‌سنجد: همان جا در فضا، دو جای مختلف روی عکس. (بدنه‌ی <code>[Fact]</code> و تابع‌های کمکی <code>X</code>، <code>Z</code>، <code>Uv</code> در فایل <code>/app</code> است.)' }
      ],
      see: 'build سبز و <b>۱۱۳ تست سبز</b> (۱۰۸ + ۵). تست‌های <code>CylinderTests</code> حالا <code>(4 * s + 4) * F</code> رأس انتظار دارند. <b>آزمون جهش:</b> <code>(float)k / segments</code> را به <code>(float)(k % segments) / segments</code> بردم (درز گم شد) ← دو تست افتاد.',
      errors: [
        'تنه یک نوار وارونه‌ی عکس دارد (بعد از درس ۲۵ دیده می‌شود) ← حلقه‌ی درز را نساخته‌ای یا <code>u</code> آن ۰ مانده است.',
        'ایندکس بیرون از آرایه ← <code>b1</code> هنوز با <code>% segments</code> حساب می‌شود، ولی حلقه‌ی درز اضافه شده است.'
      ],
      widgets: ['seamSim'],
      safe: true
    },
    {
      title: 'به GPU برسان: stride، attribute شماره‌ی ۲ و «دیدن» UV', minutes: 6,
      problem: 'داده‌ی هشت‌عددی روی CPU آماده است. GPU فقط یک آرایه‌ی بایت می‌بیند و باید بداند هر رأس چند بایت است (<i>stride</i>) و هر ویژگی از کجای رأس شروع می‌شود (<i>offset</i>). و چطور بفهمیم UV درست است، وقتی هنوز عکسی نداریم؟',
      options: [
        '<b>عدد ثابت ۸ در <code>IndexedMesh</code>:</b> دوباره همان تله‌ی «عدد پخش‌شده».',
        '<b>stride از <code>MeshData.FloatsPerVertex</code>:</b> یک منبع حقیقت.',
        '<b>برای دیدن UV: خروجی موقتی که u را قرمز و v را سبز کند.</b> بدون عکس، همین بهترین آینه است؛ اگر گوشه‌ی (۱،۱) زرد نبود، UV اشتباه است.'
      ],
      choice: 'دوم و سوم با هم. بعداً (درس ۲۷) این سوئیچ موقت به یک <code>enum</code> بزرگ‌تر تبدیل می‌شود؛ فعلاً یک <code>CheckBox</code> «Show UV» به <code>ViewModel</code> اضافه می‌کنیم تا همین‌حالا ببینی.',
      code: [
        { file: 'IndexedMesh.cs', place: 'ثابت بالای کلاس و داخل سازنده', src: dd(`
private const int Stride = MeshData.FloatsPerVertex * sizeof(float);
GL.VertexAttribPointer(2, 2, VertexAttribPointerType.Float, false, Stride, 6 * sizeof(float)); // uv
GL.EnableVertexAttribArray(2);`),
          why: 'attribute شماره‌ی ۲: دو <code>float</code> که بعد از ۶ <code>float</code> قبلی شروع می‌شود. اگر <code>EnableVertexAttribArray(2)</code> را فراموش کنی، شیدر همیشه مقدار پیش‌فرض (۰،۰) را می‌بیند.' },
        { file: 'Shaders.cs', place: 'شیدر رأس: ورودی و خروجی تازه', src: dd(`
layout(location = 2) in vec2 aUv;
out vec2 vUv;
vUv = aUv; // the GPU interpolates it across each triangle`),
          why: 'شیدر رأس UV را عبور می‌دهد؛ <code>vUv</code> بین سه رأس هر مثلث درون‌یابی و به شیدر فراگمنت داده می‌شود.' },
        { file: 'Shaders.cs', place: 'شیدر فراگمنت (آن زمان)', src: dd(`
uniform int uShowUv; // 1: paint u as red and v as green, to SEE the coordinates
vec3 baseColor = uShowUv == 1 ? vec3(vUv, 0.0) : uColor;`),
          why: 'اگر u قرمز و v سبز باشد: پایین‌چپ سیاه، راست قرمز، بالا سبز، بالا‌راست زرد. این آینه‌ی ما بدون عکس است. وقتی کلید خاموش است، همان <code>uColor</code> قبلی.' },
        { file: 'SceneViewModel.cs', place: 'کنار <code>ShowGrid</code> (درس ۲۷ جایش را <code>RenderMode</code> می‌گیرد)', src: dd(`
[ObservableProperty]
public partial bool ShowUv { get; set; } // paint the UV coordinates as colour (lesson 24); read every frame`),
          why: 'مثل <code>ShowGrid</code>: View هر فریم می‌خواند؛ رویداد لازم نیست. یک <code>CheckBox</code> در <code>MainWindow.xaml</code> و یک <code>SetInt("uShowUv", …)</code> در <code>DrawLit</code> آن را وصل می‌کنند.' }
      ],
      see: 'build سبز، ۱۱۳ تست سبز. روی ویندوز: «Show UV» را روشن کن؛ مکعب باید در هر وجه از سیاه تا زرد برود، و استوانه‌ی تنه یک شیب قرمز دور خودش و سبز از پایین به بالا. (🧪 دیده نشد؛ روی لینوکس OpenGL/WPF اجرا نمی‌شود ⚠.)',
      errors: [
        'همه‌چیز سیاه است ← <code>EnableVertexAttribArray(2)</code> یا <code>location = 2</code> را ننوشته‌ای.',
        'شکل‌ها شکسته و پراکنده‌اند ← <code>Stride</code> هنوز ۶ است (یا <code>FloatsPerVertex</code> را جا انداخته‌ای).',
        'استوانه یک خط تیز دارد ← حلقه‌ی درز (قدم ۳) نیست.'
      ],
      widgets: [],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: یک تست برای همه‌ی مش‌ها: هیچ ایندکسی بیرون از آرایه نیست',
    task: 'در <code>UvTests.cs</code> تستی بنویس که برای مکعب، استوانه و کارت‌های برگ ثابت کند هر ایندکس <b>کوچک‌تر از <code>VertexCount</code></b> است و تعداد ایندکس‌ها بر ۳ بخش‌پذیر است.',
    hints: [
      'یک متد کمکی <code>AllMeshes()</code> در همین فایل هست که سه مش را برمی‌گرداند.',
      '<code>Assert.All(m.Indices, ...)</code> را روی هر مش صدا بزن.',
      'مقایسه با <code>m.VertexCount</code> است، نه <code>m.Vertices.Length</code>.'
    ],
    answerFile: 'UvTests.cs',
    answer: dd(`
[Fact]
public void EveryIndex_PointsInsideTheVertexArray()
{
    foreach (var m in AllMeshes())
    {
        Assert.Equal(0, m.Indices.Length % 3); // whole triangles only
        Assert.All(m.Indices, i => Assert.True(i < m.VertexCount));
    }
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.'
  },
  quiz: [
    { q: 'چرا استوانه یک حلقه‌ی اضافه (درز) با موقعیتِ یکسان ولی <code>u = 1</code> می‌گیرد؟', o: ['چون یک رأس فقط یک UV دارد و حلقه‌ی آخر باید به u=۱ برسد، نه ۰', 'برای اینکه GPU سریع‌تر شود', 'چون <code>% segments</code> در C# کار نمی‌کند'], a: 0, e: 'رأس = موقعیت + نرمال + UV. یک مکان با دو UV یعنی دو رأس. بدون آن، آخرین قطعه کل عکس را وارونه فشرده می‌کند.' },
    { q: 'UV رأس <code>(0.5, 0.5)</code> روی عکس ۶۴×۶۴ کجاست؟', o: ['وسط عکس (حدود پیکسل ۳۲،۳۲)', 'پیکسل (۰٫۵،۰٫۵)', 'گوشه‌ی بالا‌راست'], a: 0, e: 'UV نرمال‌شده است: ۰ تا ۱ مستقل از اندازه‌ی عکس. پیکسل = UV × اندازه.' },
    { q: 'چرا <code>FloatsPerVertex</code> را اول با مقدار ۶ ساختیم؟', o: ['تا تست‌ها بین «نام‌دادن» و «تغییر چیدمان» سبز بمانند و هر خطا از یک قدم باشد', 'چون ۸ مجاز نبود', 'چون OpenGL فقط ۶ را می‌پذیرد'], a: 0, e: 'refactor و تغییر رفتار را جدا نگه دار؛ هر قدم کوچک و قابل‌بازگشت می‌ماند.' }
  ],
  summary: [
    '<b>UV = نشانی رأس روی عکس، ۰ تا ۱</b>؛ GPU آن را بین رأس‌ها درون‌یابی می‌کند.',
    '<b>رأس یک بسته است</b> (موقعیت + نرمال + UV). همان موقعیت با دو UV یعنی دو رأس: درز استوانه.',
    '<b>چیدمان یک منبع حقیقت دارد:</b> <code>MeshData.FloatsPerVertex</code>؛ stride و تست‌ها از آن می‌خوانند.',
    '<b>اگر عکس نداری، UV را به رنگ تبدیل کن</b> تا ببینی. این سوئیچ موقت، در درس ۲۷ حالت رندر می‌شود.'
  ],
  next: 'درس ۲۵: عکس واقعی. یک <code>TextureData</code> بدون GL در Core می‌سازیم (پوست درخت با seed)، آن را با <code>glTexImage2D</code> به GPU می‌بریم، و wrap، filter و mipmap را با دمو می‌فهمیم.',
  commit: 'lesson-24: UV on every vertex (8-float layout), cylinder seam ring, FloatsPerVertex, Show UV switch, 113 tests',
  tag: 'lesson-24-done',
  verify: [['ok', '✅ build ۰ خطا/۰ هشدار؛ ۱۱۳ تست سبز؛ دو آزمون جهش روی UV (درز، نیم‌شدن UV مکعب) گرفته شد'], ['ok', '✅ «glTexParameter» و «glTexImage2D» از docs.gl خوانده شد'], ['warn', '⚠ <code>glVertexAttribPointer</code> در این اجرا باز نشد (از درس ۴ و کد قبلی)؛ اجرای WPF/OpenGL روی ویندوز دیده نشد']],
  sources: [
    ['glTexParameter — OpenGL 4 Reference (docs.gl)', 'https://docs.gl/gl4/glTexParameter', 'ok'],
    ['glTexImage2D — OpenGL 4 Reference (docs.gl)', 'https://docs.gl/gl4/glTexImage2D', 'ok'],
    ['glVertexAttribPointer (stride و offset): در این اجرا باز نشد', 'https://docs.gl/gl4/glVertexAttribPointer', 'warn'],
    ['OpenGL Wiki: Texture (صفحه در این اجرا با محافظ ربات بسته بود)', 'https://www.khronos.org/opengl/wiki/Texture', 'warn']
  ]
},
{
  id: 25, title: 'تکسچر: عکسِ ساخته‌شده با کد، بارگذاری روی GPU، wrap، filter و mipmap', minutes: 25, safeAfter: 1,
  hook: 'با UV درس ۲۴ می‌دانیم «کجای عکس». امروز خودِ عکس را می‌سازیم و روی تنه می‌چسبانیم: پوست درخت. عکس را <b>با کد</b> می‌سازیم (بدون فایل)، چون هم روی هر دستگاهی یکی درمی‌آید هم روی لینوکس تست‌پذیر است. سه تصمیم هم باید بگیری: وقتی UV از ۱ بیشتر شد چه شود (wrap)؟ وقتی عکس بزرگ‌نمایی یا کوچک‌نمایی شد چه شود (filter)؟ دمو را بازی کن.',
  hookWidget: 'texSim',
  recap: 'درس ۲۴ را مرور کن: ۱) UV نشانی رأس روی عکس است، ۰ تا ۱، و GPU بین رأس‌ها درون‌یابی می‌کند. ۲) رأس هشت‌عددی است و <code>MeshData.FloatsPerVertex</code> تنها منبع حقیقت چیدمان است. <details><summary>و از درس ۱۷</summary><code>SeededRandom</code> با seed یکسان همیشه همان دنباله را می‌دهد؛ پوست درخت را هم با همان می‌سازیم تا عکس تکرارپذیر باشد.</details>',
  steps: [
    {
      title: 'مسئله: عکس از کجا بیاید؟ <code>TextureData</code> بدون GL', minutes: 8,
      problem: 'برای تنه یک عکس پوست می‌خواهیم. عکس را از کجا بیاوریم و در کجای کد نگه داریم؟',
      options: [
        '<b>فایل PNG و رمزگشایی با WPF (<code>BitmapDecoder</code>):</b> واقعی‌ترین؛ ولی به WPF بسته است (روی لینوکس تست نمی‌شود)، فایل باید کنار برنامه کپی شود و جهت ردیف‌ها (v=۰ پایین) را باید خودت بچرخانی.',
        '<b>آرایه‌ی بایت داخل کد:</b> بدون فایل؛ ولی نخواندنی و ویرایش‌نشدنی.',
        '<b>ساختن با کد در Core (<code>TextureData</code> = عرض، ارتفاع، بایت‌های RGBA):</b> قابل‌تست، تکرارپذیر با seed، بدون GL و بدون فایل. بعداً می‌شود یک بارگذار فایل کنارش گذاشت؛ کسی که <code>TextureData</code> می‌گیرد فرقی حس نمی‌کند.'
      ],
      choice: 'گزینه‌ی سوم. <code>TextureData</code> فقط داده است (مثل <code>MeshData</code>)؛ بعداً هر منبعی (کد، PNG) آن را می‌سازد و <code>Texture2D</code> (قدم ۲) آن را به GPU می‌برد. <b>طرح پوست:</b> شیارهای عمودی = برای هر ستون یک روشنایی تصادفی، با میانگین سه ستون همسایه نرم می‌شود و <b>ستون‌ها دور می‌زنند</b> (<code>%</code>)، تا لبه‌ی چپ به لبه‌ی راست بخورد؛ چون عکس با <code>Repeat</code> کنار خودش می‌نشیند. به‌علاوه دانه‌ی ریز برای هر پیکسل.',
      code: [
        { file: 'TextureData.cs', place: 'فایل تازه: app/TreeMaker.Core/Rendering/TextureData.cs', src: dd(`
public sealed record TextureData(int Width, int Height, byte[] Rgba)
{
    public int Offset(int x, int y) => (y * Width + x) * 4; // index of the red byte of pixel (x, y)
}`),
          why: 'چهار بایت برای هر پیکسل: قرمز، سبز، آبی، آلفا؛ ردیف صفر اول (در OpenGL ردیف صفر همان <code>v = 0</code> است). <code>Offset</code> تنها جای فرمول ایندکس است.' },
        { file: 'ProceduralTextures.cs', place: 'فایل تازه: app/TreeMaker.Core/Rendering/ProceduralTextures.cs', src: dd(`
public static float[] Grooves(int size, SeededRandom rng)
{
    var raw = Enumerable.Range(0, size).Select(_ => rng.NextFloat()).ToArray();
    return Enumerable.Range(0, size).Select(x => (raw[(x + size - 1) % size] + raw[x] + raw[(x + 1) % size]) / 3f).ToArray();
}`),
          why: '<code>% size</code> دور می‌زند: ستون ۰ از ستون آخر هم می‌گیرد. اگر <code>Math.Max(x - 1, 0)</code> بگذاری، لبه‌ها دیگر به هم نمی‌خورند و درز دیده می‌شود (آزمون جهش: تست افتاد).' },
        { file: 'ProceduralTextures.cs', place: 'داخل حلقه‌ی <code>Bark</code>', src: dd(`
float shade = 0.3f + 0.55f * grooves[x] + 0.1f * rng.NextFloat(); // grooves run up the trunk, grain is per pixel
int o = (y * size + x) * 4;
(rgba[o], rgba[o + 1], rgba[o + 2], rgba[o + 3]) = (Byte(shade), Byte(shade * 0.7f), Byte(shade * 0.45f), 255);`),
          why: 'قهوه‌ای = یک روشنایی با نسبت‌های قرمز:سبز:آبی. شیار فقط به ستون <code>x</code> بستگی دارد، دانه به هر پیکسل. آلفا ۲۵۵ (کدر).' },
        { file: 'TextureTests.cs', place: 'تست دور زدن (داخل <code>Grooves_WrapAround…</code>)', src: dd(`
var g = ProceduralTextures.Grooves(size, new SeededRandom(5));
var rng = new SeededRandom(5);
var raw = Enumerable.Range(0, size).Select(_ => rng.NextFloat()).ToArray(); // the same numbers, drawn again
Assert.Equal((raw[size - 1] + raw[0] + raw[1]) / 3f, g[0], 1e-6f);        // column 0 borrows from the LAST column`),
          why: 'همان seed دوباره همان اعداد را می‌دهد (درس ۱۷)؛ پس می‌توانیم جواب درست را مستقل حساب کنیم و با خروجی مقایسه کنیم.' }
      ],
      see: 'build سبز و <b>۱۱۷ تست سبز</b> (۱۱۳ + ۴: اندازه و کدر بودن، seed، دور زدن، <code>Offset</code>). هنوز چیزی روی صفحه عوض نشده.',
      errors: [
        'عکس کج و کوله‌ی «پله‌ای» ← عرض را با ارتفاع جابه‌جا گرفته‌ای (<code>y * Width + x</code>، نه <code>x * Height + y</code>).',
        'رنگ‌ها ناگهان سیاه می‌شوند ← <code>(byte)</code> بدون <code>Math.Clamp</code>؛ عدد بزرگ‌تر از ۱ دور می‌زند.'
      ],
      widgets: [],
      safe: true
    },
    {
      title: 'به GPU ببر: <code>Texture2D</code>، mipmap و پارامترها', minutes: 9,
      problem: 'یک شیء بافت روی GPU می‌سازیم و پیکسل‌ها را در آن می‌ریزیم. بعد باید سه پارامتر بگذاریم: <b>wrap</b> (UV بیرون از ۰..۱)، <b>mag filter</b> (عکس بزرگ‌نمایی شده) و <b>min filter</b> (عکس کوچک‌نمایی شده).',
      options: [
        '<b>همه‌چیز Nearest، بدون mipmap:</b> ساده و تیز؛ ولی کوچک‌نمایی (تنه‌ی دور) سوسو می‌زند.',
        '<b>Linear برای بزرگ‌نمایی، LinearMipmapLinear برای کوچک‌نمایی (و <code>GenerateMipmap</code>):</b> نرم و بدون سوسو؛ به بهای ۳۳٪ حافظه‌ی بیشتر.',
        '<b>ClampToEdge برای wrap:</b> لبه کشیده می‌شود؛ برای پوستی که باید تکرار شود غلط است.'
      ],
      choice: 'گزینه‌ی دوم و wrap = <code>Repeat</code> (پوست باید دور تنه سه بار تکرار شود). <b>تله‌ی مهم از مستندات:</b> اگر min filter از نوع mipmap باشد ولی سطح‌های mipmap ساخته نشده باشند، بافت «ناقص» (<i>incomplete</i>) است. docs.gl: هر دو حالت (فقدان سطح‌ها) را ناقص می‌نامد؛ نتیجه‌ی نمونه‌برداری از بافت ناقص معمولاً سیاه است (⚠ مقدار دقیق را در این اجرا از منبع رسمی نخواندم). <code>glGenerateMipmap</code> سطح‌ها را از سطح ۰ می‌سازد؛ پس <b>بعد از</b> <code>TexImage2D</code> صدا زده می‌شود.',
      code: [
        { file: 'Texture2D.cs', place: 'فایل تازه: app/TreeMaker/Rendering/Texture2D.cs (داخل سازنده)', src: dd(`
GL.TexImage2D(TextureTarget.Texture2D, 0, PixelInternalFormat.Rgba8, data.Width, data.Height, 0,
    PixelFormat.Rgba, PixelType.UnsignedByte, data.Rgba);
GL.GenerateMipmap(GenerateMipmapTarget.Texture2D); // the smaller copies; required by the min filter below`),
          why: 'سطح ۰ = عکس اصلی؛ فرمت داخلی <code>Rgba8</code> و داده‌ی ما RGBA بایت. بعد کپی‌های نصف‌اندازه ساخته می‌شود.' },
        { file: 'Texture2D.cs', place: 'ادامه‌ی سازنده', src: dd(`
GL.TexParameter(TextureTarget.Texture2D, TextureParameterName.TextureWrapS, (int)TextureWrapMode.Repeat);
GL.TexParameter(TextureTarget.Texture2D, TextureParameterName.TextureWrapT, (int)TextureWrapMode.Repeat);
GL.TexParameter(TextureTarget.Texture2D, TextureParameterName.TextureMinFilter, (int)TextureMinFilter.LinearMipmapLinear);
GL.TexParameter(TextureTarget.Texture2D, TextureParameterName.TextureMagFilter, (int)TextureMagFilter.Linear);`),
          why: 'S و T همان u و v هستند. پارامترها به «بافتِ همین‌الان bind‌شده» اعمال می‌شوند؛ برای همین سازنده اول <code>BindTexture</code> می‌کند.' },
        { file: 'Texture2D.cs', place: 'متد <code>Bind</code>', src: dd(`
GL.ActiveTexture(TextureUnit.Texture0 + unit); // pick the slot, then put the texture in it
GL.BindTexture(TextureTarget.Texture2D, _handle);`),
          why: 'GPU چند «اسلات» (واحد بافت) دارد؛ شیدر از اسلات می‌خواند، نه از خود بافت. اول اسلات را انتخاب کن، بعد بافت را داخلش بگذار.' }
      ],
      see: 'build سبز (کلاس تازه فقط کامپایل می‌شود؛ هنوز کسی صدایش نمی‌زند). با دموی «سوسو» پایین ببین چرا mipmap لازم است.',
      errors: [
        'همه‌چیز سیاه با <code>LinearMipmapLinear</code> ← <code>GenerateMipmap</code> را صدا نزده‌ای (یا قبل از <code>TexImage2D</code> زده‌ای).',
        '<code>GL.TexImage2D</code> بدون bind کردن ← پارامترها به بافت قبلی می‌خورند. اول <code>BindTexture</code>.'
      ],
      widgets: ['mipSim']
    },
    {
      title: 'اتصال: sampler، اسلات صفر و تنه‌ی پوست‌دار', minutes: 8,
      problem: 'شیدر چطور عکس را بخواند، و <code>MainWindow</code> چطور بداند کدام شیء با عکس کشیده شود و کدام فقط رنگ دارد؟',
      options: [
        '<b>شیدر دوم فقط برای شیءهای عکس‌دار:</b> کپی‌کاری؛ نور و UV دو بار نوشته می‌شود.',
        '<b>همان شیدر با یک سوئیچ <code>uUseTex</code>:</b> یک شیدر؛ مکعب و شاخه‌ها همان رنگ ثابت می‌مانند.',
        '<b>بافت سفید ۱×۱ برای شیءهای بی‌عکس:</b> سوئیچ لازم نیست؛ ولی رنگ ثابت را باید در بافت بریزی.'
      ],
      choice: 'گزینه‌ی دوم، ساده‌ترین قدم. در درس ۲۸ این پارامترها (رنگ، عکس، تکرار) را در یک <code>Material</code> جمع می‌کنیم؛ فعلاً چند پارامتر اختیاری. <code>uTex</code> نوع <code>sampler2D</code> است و مقدارش «شماره‌ی اسلات» است، نه شناسه‌ی بافت. <code>uUvScale</code> UV را ضرب می‌کند تا <code>Repeat</code> کار واقعی کند: <code>(3, 1)</code> یعنی سه بار دور تنه.',
      code: [
        { file: 'Shaders.cs', place: 'شیدر فراگمنت (آن زمان)', src: dd(`
uniform sampler2D uTex; // the picture, read from texture unit 0
uniform int uUseTex;    // 1: colour from the picture; 0: the flat uColor
uniform vec2 uUvScale;  // 3 = repeat the picture three times
vec3 baseColor = uUseTex == 1 ? texture(uTex, vUv * uUvScale).rgb : uColor;
if (uShowUv == 1) baseColor = vec3(vUv, 0.0); // the debug view wins`),
          why: '<code>texture(sampler, uv)</code> رنگ را برمی‌گرداند. کلید «Show UV» هنوز برنده است تا UV را همیشه بتوانی ببینی.' },
        { file: 'MainWindow.xaml.cs', place: 'داخل <code>DrawLit</code> (چهار خط جدید؛ <code>texture</code> و <code>uvScale</code> پارامتر اختیاری‌اند)', src: dd(`
_lit.SetInt("uUseTex", texture == null ? 0 : 1);
_lit.SetVector2("uUvScale", uvScale ?? Vector2.One);
texture?.Bind(); // unit 0; the sampler uTex reads unit 0 by default
_lit.SetInt("uTex", 0);`),
          why: 'اول بافت را در اسلات ۰ بگذار، بعد به شیدر بگو sampler از اسلات ۰ بخواند.' },
        { file: 'MainWindow.xaml.cs', place: 'داخل <code>CreateScene</code> و <code>OnRender</code>', src: dd(`
_bark = new Texture2D(ProceduralTextures.Bark()); // GL calls: the context is current inside Render
DrawLit(_trunkMesh!, _trunk.ToMatrix(), viewProj, new(0.55f, 0.38f, 0.22f), _bark, new(3f, 1f)); // bark 3 times around the trunk`),
          why: 'بافت فقط وقتی ساخته می‌شود که context فعال است (درس ۱۵: داخل <code>OnRender</code>). تنه سه بار پوست می‌گیرد.' }
      ],
      see: 'build سبز، ۱۱۷ تست سبز. روی ویندوز: تنه‌ی قهوه‌ای با شیارهای عمودی، سه بار دور تنه تکرار؛ بدون خط تیزِ درز (به لطف درز درس ۲۴ و ستون‌های دورزننده). مکعب و برگ‌ها هنوز رنگ ثابت‌اند. (🧪 دیده نشد ⚠.)',
      errors: [
        'تنه سیاه است ← <code>uTex</code> را ست نکرده‌ای (پیش‌فرض ۰ است ولی صریح نوشتن بهتر)، یا بافت ناقص است (قدم ۲).',
        'تنه یک‌رنگ و بدون پوست ← <code>uUseTex</code> صفر مانده؛ <code>texture</code> را به <code>DrawLit</code> نداده‌ای.',
        'یک خط تیز عمودی روی تنه ← درز استوانه (درس ۲۴) یا <code>Grooves</code> بدون <code>%</code>.'
      ],
      widgets: ['guess25a'],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: ثابت کن شیارها «عمودی»اند',
    task: 'تستی بنویس که برای <code>Bark(32)</code> نشان دهد در هر ستون، اختلاف بیشترین و کمترین مقدار قرمز از اثر <b>دانه</b> بیشتر نیست (دانه حداکثر ۰٫۱ از ۲۵۵ است، پس ≈ ۲۶؛ یک واحد هم برای گرد کردن).',
    hints: [
      'برای هر <code>x</code>، قرمزِ همه‌ی <code>y</code>ها را بگیر: <code>t.Rgba[t.Offset(x, y)]</code>.',
      'شیار فقط به <code>x</code> بستگی دارد؛ پس در یک ستون فقط دانه باقی می‌ماند.',
      '<code>reds.Max() - reds.Min() &lt;= 27</code>.'
    ],
    answerFile: 'TextureTests.cs',
    answer: dd(`
[Fact]
public void Bark_GroovesRunUpTheTrunk_SoAColumnVariesOnlyByGrain()
{
    var t = ProceduralTextures.Bark(32);
    for (int x = 0; x < 32; x++)
    {
        var reds = Enumerable.Range(0, 32).Select(y => (int)t.Rgba[t.Offset(x, y)]).ToList();
        Assert.True(reds.Max() - reds.Min() <= 27); // grain is at most 0.1 of 255, plus rounding
    }
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.'
  },
  quiz: [
    { q: 'اگر <code>TextureMinFilter.LinearMipmapLinear</code> بگذاری و <code>GenerateMipmap</code> را فراموش کنی، چه می‌شود؟', o: ['بافت «ناقص» است و معمولاً سیاه دیده می‌شود (⚠ مقدار دقیق تأییدنشده)', 'عکس بدون نرمی ولی درست دیده می‌شود', 'برنامه استثنا می‌دهد'], a: 0, e: 'docs.gl بافت بدون سطح‌های لازم را ناقص می‌نامد. خطایی پرتاب نمی‌شود؛ فقط سیاه می‌بینی. برای همین «همه‌چیز سیاه» اولین چیزی است که باید چک کنی.' },
    { q: 'مقدار uniform از نوع <code>sampler2D</code> چیست؟', o: ['شماره‌ی اسلات بافت (مثلاً ۰)', 'شناسه‌ی بافت (<code>GenTexture</code>)', 'عرض عکس'], a: 0, e: 'sampler شماره‌ی «واحد بافت» را می‌گیرد؛ با <code>ActiveTexture</code> و <code>BindTexture</code> بافت را در آن اسلات می‌گذاری.' },
    { q: 'چرا ستون‌های پوست «دور می‌زنند» (<code>%</code>)؟', o: ['چون Repeat عکس را کنار خودش می‌گذارد و لبه‌ی چپ باید به لبه‌ی راست بخورد', 'برای اینکه سریع‌تر باشد', 'چون <code>float</code> منفی نمی‌پذیرد'], a: 0, e: 'با wrap=Repeat لبه‌ی راست کنار لبه‌ی چپ می‌نشیند. اگر هماهنگ نباشند، درز دیده می‌شود.' }
  ],
  summary: [
    '<b>TextureData = داده‌ی عکس بدون GL</b>؛ هر منبعی (کد، فایل) می‌تواند آن را بسازد. تست‌پذیر و تکرارپذیر.',
    '<b>سه تصمیم:</b> wrap (بیرون از ۰..۱)، mag filter (بزرگ‌نمایی)، min filter (کوچک‌نمایی)؛ mipmap برای جلوگیری از سوسو.',
    '<b>sampler مقدارش شماره‌ی اسلات است.</b> ActiveTexture + BindTexture، بعد uniform.',
    '<b>بافت ناقص سیاه است و خطا نمی‌دهد:</b> هر وقت همه‌چیز سیاه شد، اول mipmap را چک کن.'
  ],
  next: 'درس ۲۶: Cutout. برگ‌ها را از «مربع سبز» به شکل برگ می‌بُریم: عکس برگ (با آلفا) می‌سازیم و با <code>discard</code> پیکسل‌های شفاف را دور می‌اندازیم.',
  commit: 'lesson-25: procedural bark texture (TextureData, seamless grooves), Texture2D (mipmap, wrap, filter), sampler on the trunk, 117 tests',
  tag: 'lesson-25-done',
  verify: [['ok', '✅ build ۰ خطا/۰ هشدار؛ ۱۱۷ تست سبز؛ آزمون جهش: حذف دور زدن ستون‌ها ← تست افتاد'], ['ok', '✅ «glTexParameter»، «glTexImage2D»، «glGenerateMipmap»، «glActiveTexture» از docs.gl خوانده شد'], ['warn', '⚠ مقدار دقیق نمونه‌برداری از بافت ناقص و اجرای GL روی ویندوز تأییدنشده']],
  sources: [
    ['glTexParameter: wrap، filter و تعریف بافت ناقص — docs.gl', 'https://docs.gl/gl4/glTexParameter', 'ok'],
    ['glTexImage2D — docs.gl', 'https://docs.gl/gl4/glTexImage2D', 'ok'],
    ['glGenerateMipmap — docs.gl', 'https://docs.gl/gl4/glGenerateMipmap', 'ok'],
    ['glActiveTexture (واحدهای بافت، حداقل ۸۰) — docs.gl', 'https://docs.gl/gl4/glActiveTexture', 'ok'],
    ['OpenGL Wiki: Texture (در این اجرا با محافظ ربات بسته بود)', 'https://www.khronos.org/opengl/wiki/Texture', 'warn']
  ]
},
{
  id: 26, title: 'Cutout: برگ را از عکس ببُر (آلفا، discard و مرزِ بافت)', minutes: 22, safeAfter: 1,
  hook: 'برگ‌های ما هنوز مربع‌های سبزند. شکل برگ را می‌شود با هندسه ساخت (مثلث‌های بیشتر)، ولی ارزان‌ترین راه این است که برگ را <b>در عکس</b> بکشیم و بگذاریم پیکسل‌های بیرونِ شکل «دور انداخته شوند». اسمش <b>Cutout</b> است. اول با اسلایدر ببین آستانه چه می‌کند.',
  hookWidget: 'cutSim',
  recap: 'درس ۲۵ را مرور کن: ۱) <code>TextureData</code> داده‌ی عکس بدون GL است و <code>Texture2D</code> آن را به GPU می‌برد. ۲) sampler شماره‌ی اسلات می‌گیرد. ۳) mipmap از سوسو جلوگیری می‌کند. <details><summary>و از درس ۱۸</summary>هر برگ یک کارت دورو است (<code>gl_FrontFacing</code>)؛ شکلش را الان از عکس می‌بُریم، بدون دست‌زدن به هندسه.</details>',
  steps: [
    {
      title: 'مسئله: شکل برگ از کجا بیاید؟ عکسِ برگ با آلفا', minutes: 8,
      problem: 'کارت برگ مربع است. می‌خواهیم فقط داخل شکل برگ دیده شود، و خارج شکل شفاف باشد (پشت‌ش را ببینیم).',
      options: [
        '<b>هندسه‌ی واقعی برگ (چندضلعی):</b> دقیق؛ ولی برای هزاران برگ، مثلث زیاد.',
        '<b>آلفا + blending (اختلاط شفاف):</b> لبه‌ی نرم؛ ولی شفاف‌ها باید از دور به نزدیک مرتب و کشیده شوند، وگرنه ترتیب غلط، لکه می‌اندازد.',
        '<b>Cutout: <code>discard</code> وقتی آلفا کم است:</b> بدون مرتب‌سازی (عمق درست می‌ماند)؛ لبه‌ها پله‌پله‌اند و نیمه‌شفاف ندارند.'
      ],
      choice: 'گزینه‌ی سوم؛ برای برگ و علف، لبه‌ی تیز معمولاً قابل‌قبول است و مرتب‌سازی هزاران کارت لازم نمی‌شود. <b>عکس برگ:</b> برای هر پیکسل، عرض نیم‌برگ در ارتفاع <code>v</code> برابر <code>0.45·sin(π·v)</code> است (نوک در دو سر، پهن در وسط). آلفا ۲۵۵ داخل و ۰ بیرون. <b>نکته‌ی تله‌دار:</b> رنگ پیکسل‌های شفاف را <b>سیاه نمی‌گذاریم</b>، سبز می‌گذاریم؛ چون فیلتر خطی و mipmap رنگ همسایه‌ها را قاطی می‌کنند و لبه‌ی برگ هاله‌ی تیره می‌گیرد (قدم ۳).',
      code: [
        { file: 'ProceduralTextures.cs', place: 'تابع تازه <code>Leaf</code> (داخل حلقه)', src: dd(`
float u = (x + 0.5f) / size, v = (y + 0.5f) / size;       // the middle of the pixel, in 0..1
float halfWidth = 0.45f * MathF.Sin(MathF.PI * v);        // 0 at both tips, widest in the middle
bool inside = MathF.Abs(u - 0.5f) < halfWidth;
float vein = MathF.Abs(u - 0.5f) < 0.02f ? 0.2f : 0f;     // a lighter midrib
int o = (y * size + x) * 4;
(rgba[o], rgba[o + 1], rgba[o + 2], rgba[o + 3]) = (Byte(0.2f + vein), Byte(0.65f + vein), Byte(0.2f + vein), (byte)(inside ? 255 : 0));`),
          why: '<code>+ 0.5f</code> یعنی وسط پیکسل. رنگ همیشه سبز است؛ فقط آلفا بین داخل و بیرون فرق می‌کند. آلفا فقط ۰ یا ۲۵۵ است، پس هر آستانه‌ای بین این دو، همان شکل را می‌دهد.' },
        { file: 'LeafTextureTests.cs', place: 'فایل تازه: app/TreeMaker.Tests/LeafTextureTests.cs (داخل تست)', src: dd(`
Assert.Equal(255, Alpha(16, 16));
Assert.Equal(0, Alpha(0, 0));
Assert.Equal(0, Alpha(31, 0));
Assert.Equal(0, Alpha(0, 31));
Assert.Equal(0, Alpha(31, 31));`),
          why: 'وسط کدر، چهار گوشه شفاف. (<code>Alpha(x, y)</code> یک تابع کمکی کوچک در همان فایل است.)' }
      ],
      see: 'build سبز و <b>۱۲۱ تست سبز</b> (۱۱۷ + ۴). <b>آزمون جهش:</b> بیرونِ برگ را <code>128</code> کردم (نیمه‌شفاف) ← دو تست افتاد.',
      errors: [
        'برگ وارونه (نوک پایین/بالا بد) ← اشکال ندارد؛ <code>sin</code> متقارن است. ولی اگر برگ کج بود، <code>u</code> و <code>v</code> را جابه‌جا گرفته‌ای.',
        'برگ خیلی لاغر/پهن ← ضریب <code>0.45</code>؛ بیشتر از <code>0.5</code> از کارت بیرون می‌زند.'
      ],
      widgets: [],
      safe: true
    },
    {
      title: 'شیدر: <code>discard</code> و آستانه‌ی آلفا', minutes: 7,
      problem: 'فراگمنت‌شیدر باید بگوید «این پیکسل را اصلاً نکش». و آستانه چقدر باشد؟',
      options: [
        '<b>آستانه‌ی ثابت در شیدر (۰٫۵):</b> ساده؛ ولی برای هر ماده نمی‌شود عوضش کرد.',
        '<b>uniform <code>uCutoff</code>:</b> هر ماده آستانه‌ی خودش را بدهد؛ و ۰ یعنی «هیچ‌چیز را دور نینداز» (مکعب و تنه).',
        '<b>آلفا را در CPU فیلتر کنیم:</b> پیکسل‌ها در GPU تولید می‌شوند؛ CPU اصلاً نمی‌بیند.'
      ],
      choice: 'گزینه‌ی دوم. <code>discard</code> فراگمنت را کامل رها می‌کند: نه رنگ می‌نویسد نه عمق؛ برای همین پشتِ برگ، شاخه‌ی پشتش دیده می‌شود، بی‌هیچ مرتب‌سازی (⚠ معنای دقیق <code>discard</code> از مرجع رسمی GLSL در این اجرا باز نشد). اگر <code>uCutoff = 0</code>، شرط <code>a &lt; 0</code> هرگز درست نیست؛ پس سازگار با قبل.',
      code: [
        { file: 'Shaders.cs', place: 'شیدر فراگمنت (آن زمان)', src: dd(`
uniform float uCutoff;  // pixels with alpha below this are not drawn at all (0 = keep everything)
vec4 tex = uUseTex == 1 ? texture(uTex, vUv * uUvScale) : vec4(uColor, 1.0);
if (tex.a < uCutoff) discard; // cutout: no colour and no depth, as if the pixel were not there
vec3 baseColor = tex.rgb;`),
          why: 'حالا <code>vec4</code> می‌گیریم تا آلفا هم داشته باشیم. اگر عکس نبود، <code>vec4(uColor, 1.0)</code> (کدر).' },
        { file: 'MainWindow.xaml.cs', place: 'داخل <code>DrawLit</code> و <code>OnRender</code> (آن زمان)', src: dd(`
_lit.SetFloat("uCutoff", cutoff); // 0 keeps every pixel; 0.5 keeps the opaque half of the leaf picture
if (_leafMesh != null) DrawLit(_leafMesh, _tree.ToMatrix(), viewProj, new(0.3f, 0.8f, 0.3f), _leaf, cutoff: 0.5f);`),
          why: 'فقط برگ آستانه‌ی ۰٫۵ می‌گیرد؛ <code>cutoff: 0.5f</code> آرگومان نام‌دار است تا بدانی این عدد چیست. <code>SetFloat</code> کنار <code>SetInt</code> در <code>ShaderProgram</code> است.' }
      ],
      see: 'build سبز، ۱۲۱ تست سبز. روی ویندوز: برگ‌ها شکل برگ می‌شوند و از بین‌شان شاخه‌ها دیده می‌شود. (🧪 دیده نشد ⚠.)',
      errors: [
        'برگ‌ها هنوز مربع سبز ← <code>uCutoff</code> صفر مانده (<code>cutoff</code> را ندادی) یا <code>uUseTex</code> برای برگ صفر است.',
        'برگ‌ها ناپدید شدند ← آستانه‌ی بالای ۱ یا عکس برگ ساخته نشده (آلفا همه ۰).'
      ],
      widgets: ['guess26a']
    },
    {
      title: 'لبه‌ها: رنگ پیکسل شفاف و کوچک‌نمایی (mipmap)', minutes: 7,
      problem: 'برگ دور می‌شود و mipmap به کار می‌افتد. mipmap میانگین پیکسل‌ها را می‌گیرد. این با لبه‌ی برگ و آلفا چه می‌کند؟',
      options: [
        '<b>نادیده‌اش بگیریم:</b> نزدیک خوب است؛ دور، برگ‌ها لاغر می‌شوند.',
        '<b>رنگ پیکسل‌های شفاف را سبز نگه داریم:</b> هاله‌ی تیره‌ی لبه را می‌گیرد (همان که ساختیم).',
        '<b>برای برگ mipmap نگیریم:</b> سوسو برمی‌گردد (قدم ۲ درس ۲۵).'
      ],
      choice: 'گزینه‌ی دوم را انجام داده‌ایم (تست دارد) و محدودیت اول را صادقانه می‌پذیریم: میانگین آلفا در سطح‌های بالای mipmap، لبه‌های باریک (نوک و رگبرگ) را زیر آستانه می‌برد و برگ دورتر «لاغرتر» دیده می‌شود. روش‌های جبران (آلفا را با سطح mipmap تنظیم کردن، alpha-to-coverage) وجود دارد، ولی این درس آن‌ها را نمی‌سازد (⚠ منبع رسمی‌شان باز نشد). دموی زیر همین را با عدد نشان می‌دهد.',
      code: [
        { file: 'LeafTextureTests.cs', place: 'داخل تست <code>TransparentPixels_KeepTheLeafColour_NotBlack</code>', src: dd(`
int o = Leaf.Offset(0, 0);                       // a transparent corner
Assert.True(Leaf.Rgba[o + 1] > 100);             // green: so mipmap and linear filtering mix green, not black, into the edge`),
          why: 'این تست سیاه‌شدن رنگ شفاف‌ها را (بعداً توسط کسی که «تمیزکاری» می‌کند) می‌گیرد.' }
      ],
      see: 'کد تازه‌ای نیست؛ این قدم فهمیدن است. اسلایدر mip را بالا ببر و ببین نوک برگ و مساحت چه می‌شود.',
      errors: [
        'لبه‌ی برگ هاله‌ی تیره/سیاه دارد ← رنگ پیکسل‌های شفاف سیاه است (<code>new byte[...]</code> پیش‌فرض صفر!).',
        'برگ‌های دور خیلی نازک شدند ← همان اثر mipmap روی آلفا؛ آستانه را کمی پایین‌تر (مثلاً ۰٫۳) امتحان کن.'
      ],
      widgets: ['mipCut'],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: ثابت کن برگ «در وسط پهن‌ترین» و از بالا به پایین «متقارن» است',
    task: 'در <code>LeafTextureTests.cs</code> تستی بنویس: تعداد پیکسل‌های کدر در ردیف وسط از ردیف سوم بیشتر است، و هر ردیف با ردیف قرینه‌اش (<code>31 - y</code>) همان تعداد را دارد.',
    hints: [
      'یک تابع محلی <code>Width(y)</code> که پیکسل‌های ردیف <code>y</code> با آلفای ۲۵۵ را می‌شمرد.',
      '<code>Leaf.Rgba[Leaf.Offset(x, y) + 3]</code> آلفای پیکسل است.',
      'برای قرینه‌گی فقط نیمه‌ی بالا را بچرخان: <code>y &lt; 16</code>.'
    ],
    answerFile: 'LeafTextureTests.cs',
    answer: dd(`
[Fact]
public void TheLeaf_IsWidestInTheMiddle_AndSymmetricTopToBottom()
{
    int Width(int y) => Enumerable.Range(0, 32).Count(x => Leaf.Rgba[Leaf.Offset(x, y) + 3] == 255);
    Assert.True(Width(16) > Width(3));
    for (int y = 0; y < 16; y++) Assert.Equal(Width(y), Width(31 - y));
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.'
  },
  quiz: [
    { q: 'چرا cutout بدون مرتب‌سازی کار می‌کند ولی blending نه؟', o: ['پیکسل دورریخته‌شده عمق هم نمی‌نویسد؛ و پیکسل‌های باقی‌مانده کدرند و عمق درست دارند', 'چون <code>discard</code> سریع‌تر است', 'چون blending فقط روی مکعب کار می‌کند'], a: 0, e: 'شفاف‌ها باید از دور به نزدیک کشیده شوند تا ترکیب درست شود. cutout فقط «هست/نیست» است و از آزمون عمق معمولی می‌گذرد.' },
    { q: 'اگر <code>uCutoff = 0</code> باشد، چه چیزی دور انداخته می‌شود؟', o: ['هیچ‌چیز؛ شرط <code>a &lt; 0</code> هرگز درست نیست', 'همه‌چیز', 'فقط پیکسل‌های با آلفای صفر'], a: 0, e: 'آلفا هرگز منفی نیست؛ پس صفر یعنی خاموش. پیکسل‌های با آلفای ۰ هم می‌مانند (و با رنگ سبز خود می‌آیند: مربع سبز!).' },
    { q: 'چرا رنگ پیکسل‌های شفاف سبز است نه سیاه؟', o: ['چون فیلتر و mipmap رنگ همسایه‌ها را قاطی می‌کنند و سیاه هاله‌ی تیره می‌سازد', 'چون سیاه در OpenGL ممنوع است', 'چون آلفا و رنگ یکی‌اند'], a: 0, e: 'رنگ پیکسل شفاف دیده نمی‌شود ولی در میانگین می‌رود. مقدار آن را هم باید مثل داده‌ی واقعی نگه داری.' }
  ],
  summary: [
    '<b>Cutout = آلفا + <code>discard</code>:</b> بدون مرتب‌سازی، با لبه‌ی پله‌پله؛ مناسب برگ و علف.',
    '<b>عکس برگ را با کد ساختیم:</b> آلفا فقط ۰ یا ۲۵۵؛ هر آستانه‌ی بینِ آن‌ها یک شکل می‌دهد.',
    '<b>رنگ پیکسل شفاف هم مهم است:</b> سبز بگذار، نه سیاه.',
    '<b>mipmap آلفا را میانگین می‌گیرد</b> و برگ دور را لاغر می‌کند؛ این محدودیت را بپذیر یا جبران کن.'
  ],
  next: 'درس ۲۷: حالت‌های رندر. تا حالا برای دیدن UV یک <code>bool</code> داشتیم؛ حالا Lit، Unlit، Normals، UV و Wireframe را در یک <code>enum</code> جمع می‌کنیم و می‌بینیم چرا یک enum از چند bool بهتر است.',
  commit: 'lesson-26: leaf texture with alpha, discard cutout (uCutoff), transparent texels keep the leaf colour, 121 tests',
  tag: 'lesson-26-done',
  verify: [['ok', '✅ build ۰ خطا/۰ هشدار؛ ۱۲۱ تست سبز؛ آزمون جهش (آلفای نیمه‌شفاف) ← دو تست افتاد'], ['warn', '⚠ معنای دقیق <code>discard</code> در GLSL و روش‌های جبران آلفا در mipmap از منبع رسمی خوانده نشد'], ['warn', '⚠ اجرای OpenGL روی ویندوز دیده نشد']],
  sources: [
    ['glTexParameter (فیلتر خطی و mipmap) — docs.gl', 'https://docs.gl/gl4/glTexParameter', 'ok'],
    ['GLSL <code>discard</code> (فراگمنت‌شیدر): در این اجرا از منبع رسمی باز نشد', 'https://www.khronos.org/opengl/wiki/Fragment_Shader', 'warn'],
    ['Alpha-to-coverage و آلفای mipmap: باز نشد', 'https://www.khronos.org/opengl/wiki/Multisampling', 'warn']
  ]
},
{
  id: 27, title: 'حالت‌های رندر: Lit، Unlit، Normals، UV و Wireframe (و چرا enum، نه چند bool)', minutes: 22, safeAfter: 1,
  hook: 'وقتی چیزی روی صفحه غلط دیده می‌شود، اول باید بدانی «کدام داده غلط است»: نور؟ نرمال؟ UV؟ هندسه؟ برای همین هر رندرر جدی چند حالت دیباگ دارد. امروز پنج حالت می‌سازیم. اول با دموی کره حالت‌ها را عوض کن و ببین هر کدام چه چیزی را آشکار می‌کند.',
  hookWidget: 'modeSim',
  recap: 'درس ۲۶ را مرور کن: ۱) cutout با <code>discard</code> و آستانه‌ی <code>uCutoff</code>. ۲) برای دیدن UV یک <code>bool ShowUv</code> گذاشتیم (درس ۲۴) و گفتیم موقت است. <details><summary>و از درس ۱۹</summary>تست قرارداد روی فهرست ثبت‌نام: اگر چیزی اضافه شد و جایش را نداشت، تست بلند می‌افتد. همان فکر را اینجا هم به کار می‌بریم.</details>',
  steps: [
    {
      title: 'مسئله: چند حالت دیباگ دارم. bool یا enum؟', minutes: 7,
      problem: 'می‌خواهیم Unlit، Normals، UV و Wireframe هم اضافه شود. اگر برای هر کدام یک <code>bool</code> بگذاریم، چه می‌شود؟',
      options: [
        '<b>چهار <code>bool</code> (ShowUv، ShowNormals، Unlit، Wireframe):</b> ۱۶ ترکیب؛ «Normals و UV با هم» یعنی چه؟ باید بقیه‌ی کد حدس بزند.',
        '<b>یک <code>int</code> با عددهای جادویی (۰ تا ۴):</b> یک حالت در هر لحظه؛ ولی کسی نمی‌داند ۳ یعنی چه.',
        '<b>یک <code>enum RenderMode</code>:</b> فقط یک مقدار هر لحظه، با نام؛ و کامپایلر و تست می‌توانند «همه‌ی مقدارها» را بشمارند.'
      ],
      choice: 'گزینه‌ی سوم. قاعده: وقتی چند حالت <b>یکدیگر را نفی می‌کنند</b>، enum؛ وقتی مستقل‌اند (مثل <code>ShowGrid</code>)، bool. <b>Wireframe یک استثناست:</b> سایه‌زنی‌اش مثل Lit است؛ فقط «چگونه مثلث را رسترایز کنیم» فرق دارد. پس <code>ShaderCode</code> برای Lit و Wireframe هر دو ۰ می‌دهد و <code>IsWireframe</code> جدا می‌پرسد. و <code>switch</code> بدون حالت پیش‌فرضِ ساکت: یک مقدار تازه بدون عدد، <b>بلند می‌افتد</b>.',
      code: [
        { file: 'RenderMode.cs', place: 'فایل تازه: app/TreeMaker.Core/Rendering/RenderMode.cs', src: dd(`
public enum RenderMode { Lit, Unlit, Normals, Uv, Wireframe }

public static class RenderModes
{
    public static int ShaderCode(RenderMode mode) => mode switch
    {
        RenderMode.Lit or RenderMode.Wireframe => 0,
        RenderMode.Unlit => 1,
        RenderMode.Normals => 2,
        RenderMode.Uv => 3,
        _ => throw new ArgumentOutOfRangeException(nameof(mode), mode, "A new RenderMode needs a shader code."),
    };
}`),
          why: 'عدد همان چیزی است که شیدر <code>uMode</code> با آن <code>if</code> می‌زند. <code>_ =&gt; throw</code> یعنی مقدار تازه‌ی enum بدون عدد، بی‌صدا ۰ نمی‌شود.' },
        { file: 'SceneViewModel.cs', place: 'جایگزین <code>ShowUv</code>', src: dd(`
public partial RenderMode Mode { get; set; } = RenderMode.Lit; // how the scene is shown (lesson 27); read every frame

public IReadOnlyList<RenderMode> RenderModeChoices { get; } = Enum.GetValues<RenderMode>(); // the ComboBox lists these`),
          why: 'ComboBox فهرست را از ViewModel می‌گیرد؛ پس هر مقدار تازه‌ی enum خودکار در منو می‌آید.' },
        { file: 'MainWindow.xaml', place: 'به‌جای <code>CheckBox</code> «Show UV»', src: dd(`
<TextBlock Text="Mode" Margin="16,0,8,0" />
<ComboBox Width="100" ItemsSource="{Binding RenderModeChoices}" SelectedItem="{Binding Mode}" />`),
          why: 'همان الگوی انتخاب شکل رشد (درس ۲۰): <code>ItemsSource</code> و <code>SelectedItem</code>.' }
      ],
      see: 'build سبز. <code>ShowUv</code> حذف شد (snapshot قدیمی در <code>app/snapshots/lesson-26</code>). هنوز شیدر <code>uShowUv</code> دارد؛ قدم بعد.',
      errors: [
        'خطای «not all code paths…» یا مقدار ۰ برای حالت تازه ← شاخه‌ی <code>_ =&gt; throw</code> را برنداشته باش؛ آن شبکه‌ی ایمنی است.',
        'ComboBox خالی است ← <code>RenderModeChoices</code> را به <code>ItemsSource</code> نداده‌ای یا نامش را غلط نوشته‌ای (Binding خطا نمی‌دهد، فقط در Output هشدار می‌نویسد).'
      ],
      widgets: []
    },
    {
      title: 'شیدر: یک <code>uMode</code> و سه تصمیم ساده', minutes: 8,
      problem: 'شیدر باید بر اساس <code>uMode</code> سه چیز را نشان بدهد: بدون نور (رنگِ خود عکس)، نرمال به‌صورت رنگ، UV به‌صورت رنگ.',
      options: [
        '<b>سه شیدر جدا:</b> هر کدام کوتاه؛ ولی هر تغییر مشترک (UV، cutout) سه بار تکرار می‌شود.',
        '<b>یک شیدر، <code>uMode</code> و زودتر برگشتن (<code>return</code>):</b> کنار هم، یک جا برای نگهداری؛ و شاخه‌ی یکنواخت (همه‌ی پیکسل‌ها یک مسیر) برای GPU ارزان است.',
        '<b>یک uniform برای هر حالت (bool):</b> دوباره همان ترکیب‌های بی‌معنا.'
      ],
      choice: 'گزینه‌ی دوم. <b>Normals:</b> نرمال بین −۱ و ۱ است و رنگ بین ۰ و ۱؛ پس <code>n * 0.5 + 0.5</code>. رو به بالا (۰،۱،۰) می‌شود (۰٫۵، ۱، ۰٫۵) = سبز روشن؛ محور x قرمز، y سبز، z آبی. <b>مهم:</b> این «رنگ شیء» نیست؛ جهت سطح است. <b>Unlit:</b> ضریب نور را ۱ می‌کنیم؛ رنگ خودِ عکس بدون سایه. <b>Uv:</b> همان آینه‌ی درس ۲۴.',
      code: [
        { file: 'Shaders.cs', place: 'شیدر فراگمنت (آن زمان؛ وسط <code>main</code>)', src: dd(`
uniform int uMode;   // 0 lit, 1 unlit, 2 normals, 3 uv: see RenderModes.ShaderCode
if (uMode == 2) { FragColor = vec4(n * 0.5 + 0.5, 1.0); return; } // -1..1 becomes 0..1: a colour you can see
if (uMode == 3) { FragColor = vec4(vUv, 0.0, 1.0); return; }     // u red, v green
float light = uMode == 1 ? 1.0 : 0.25 + 0.75 * diffuse; // unlit: the picture's own colour, no shading
FragColor = vec4(baseColor * light, 1.0); // 0.25 = ambient`),
          why: 'نرمال و UV پیش از نور برمی‌گردند؛ بقیه یک ضریب <code>light</code> می‌گیرند. <code>discard</code> درس ۲۶ جلوتر از این‌ها است، پس در همه‌ی حالت‌ها شکل برگ حفظ می‌شود.' },
        { file: 'MainWindow.xaml.cs', place: 'داخل <code>DrawLit</code> (آن زمان)', src: dd(`
_lit.SetInt("uMode", RenderModes.ShaderCode(_vm.Mode)); // pulled every frame, like ShowGrid`),
          why: 'View هر فریم می‌خواند؛ مثل <code>ShowGrid</code>. رویداد و پرچم کثیف لازم نیست، چون چیزی بازسازی نمی‌شود.' },
        { file: 'RenderModeTests.cs', place: 'فایل تازه: app/TreeMaker.Tests/RenderModeTests.cs', src: dd(`
[Fact]
public void ANewModeWithoutAShaderCode_FailsLoudly()
    => Assert.Throws<ArgumentOutOfRangeException>(() => RenderModes.ShaderCode((RenderMode)99));

[Fact]
public void EveryMode_HasAShaderCode_InsideTheRangeTheShaderKnows()
    => Assert.All(Enum.GetValues<RenderMode>(), m => Assert.InRange(RenderModes.ShaderCode(m), 0, 3));`),
          why: 'تست قرارداد (مثل درس ۱۹): شماره‌ای که C# می‌دهد باید در محدوده‌ای باشد که شیدر می‌شناسد. اگر کسی حالت تازه‌ای بیفزاید و شیدر را فراموش کند، این تست قرمز می‌شود.' }
      ],
      see: 'build سبز و <b>۱۲۵ تست سبز</b> (۱۲۱ − ۱ تست <code>ShowUv</code> + ۵ تست حالت). <b>آزمون جهش:</b> کد <code>Unlit</code> را ۰ کردم ← تست «فقط Wireframe کد مشترک دارد» افتاد. روی ویندوز: ComboBox را عوض کن؛ Normals باید بالای شاخه‌ها سبز روشن باشد. (🧪 دیده نشد ⚠.)',
      errors: [
        'همه‌ی حالت‌ها شبیه Lit ← <code>uMode</code> را به شیدر نفرستاده‌ای (<code>SetInt</code> بعد از <code>Use()</code>).',
        'در Normals رنگ‌ها وقتی شیء می‌چرخد تغییر می‌کنند ← درست است؛ نرمال با <code>uModel</code> می‌چرخد، پس رنگ جهت سطح در دنیاست.'
      ],
      widgets: ['guess27a'],
      safe: true
    },
    {
      title: 'Wireframe: «چگونه رسترایز کنیم»، نه «چه رنگی»', minutes: 7,
      problem: 'می‌خواهیم فقط لبه‌ی مثلث‌ها را ببینیم. کجا؟',
      options: [
        '<b>شیدر جدا که خط بکشد:</b> نیاز به داده‌ی اضافه (فاصله تا لبه)؛ کار زیاد.',
        '<b>یک بار <code>GL.PolygonMode(…, Line)</code> در ابتدای فریم:</b> همه‌ی مثلث‌ها بعد از آن فقط لبه می‌کشند؛ شیدر دست‌نخورده.',
        '<b>مش را با <code>PrimitiveType.Lines</code> بسازیم:</b> ایندکس‌ها جدا می‌شوند؛ دو نسخه‌ی مش.'
      ],
      choice: 'گزینه‌ی دوم. docs.gl: <code>glPolygonMode</code> فقط رسترایز را عوض می‌کند و <code>face</code> باید <code>GL_FRONT_AND_BACK</code> باشد. <b>تله‌ی کامپایلر:</b> اولش <code>MaterialFace.FrontAndBack</code> نوشتم و build هشدار <code>CS0618</code> داد: «<code>GL.PolygonMode(MaterialFace, PolygonMode)</code> منسوخ است؛ از نسخه‌ی <code>TriangleFace</code> استفاده کن». <b>تله‌ی منطق:</b> با <code>Wireframe</code>، خط لبه‌ی کارت برگ روی پیکسل‌های با آلفای ۰ می‌افتد و <code>discard</code> آن‌ها را می‌خورد؛ پس در این حالت آستانه را صفر می‌کنیم.',
      code: [
        { file: 'MainWindow.xaml.cs', place: 'داخل <code>OnRender</code>، بعد از <code>Enable(DepthTest)</code>', src: dd(`
GL.PolygonMode(TriangleFace.FrontAndBack, RenderModes.IsWireframe(_vm.Mode) ? PolygonMode.Line : PolygonMode.Fill); // the only face value core profile accepts`),
          why: 'هر فریم صراحتاً <code>Fill</code> یا <code>Line</code> می‌گذاریم تا حالت از فریم قبل «به ارث نرسد».' },
        { file: 'MainWindow.xaml.cs', place: 'داخل <code>DrawLit</code> (آن زمان)', src: dd(`
_lit.SetFloat("uCutoff", RenderModes.IsWireframe(_vm.Mode) ? 0f : cutoff); // else the outline of a transparent card is discarded // 0 keeps every pixel; 0.5 keeps the opaque half of the leaf picture`),
          why: 'تعامل دو ویژگی: Wireframe و Cutout. در درس ۲۸ این قاعده به <code>Material.ForMode</code> می‌رود.' }
      ],
      see: 'build ۰ خطا و <b>۰ هشدار</b> (با <code>TriangleFace</code>). روی ویندوز: Wireframe ← تنه و مکعب و کارت‌های برگ همه فقط لبه. (🧪 دیده نشد ⚠.)',
      errors: [
        'هشدار <code>CS0618</code> ← از <code>MaterialFace</code> به <code>TriangleFace</code> برو.',
        'بعد از برگشتن از Wireframe همه‌چیز لبه می‌ماند ← <code>Fill</code> را صریح نگذاشته‌ای.',
        'در Wireframe برگ‌ها تقریباً ناپدید می‌شوند ← آستانه‌ی cutoff را صفر نکرده‌ای.'
      ],
      widgets: ['guess27b'],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: حالت «Depth» را اضافه کن؛ کدام تست اول می‌افتد؟',
    task: 'مقدار <code>Depth</code> را به enum اضافه کن (بدون دست‌زدن به <code>ShaderCode</code>). <code>dotnet test</code> را اجرا کن و ببین کدام تست‌ها می‌افتند. بعد کد ۴ را به <code>ShaderCode</code> بده و تست محدوده را به‌روز کن.',
    hints: [
      'اول فقط enum را عوض کن و تست را اجرا کن؛ پیام <code>A new RenderMode needs a shader code.</code> را می‌بینی.',
      'بعد یک شاخه به <code>switch</code> اضافه کن.',
      'تست محدوده‌ی <code>InRange(..., 0, 3)</code> باید ۴ را هم قبول کند؛ چون شیدر هنوز نمی‌داند، یک شاخه‌ی <code>uMode == 4</code> در شیدر هم لازم است (اینجا فقط تست‌ها را به‌روز می‌کنیم).'
    ],
    answerFile: 'RenderMode.cs',
    answer: dd(`
public enum RenderMode { Lit, Unlit, Normals, Uv, Wireframe, Depth }

// in ShaderCode:
RenderMode.Depth => 4,

// in RenderModeTests: the shader will learn code 4 too
Assert.InRange(RenderModes.ShaderCode(m), 0, 4)`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد: بدون شاخه، دو تست افتاد؛ با شاخه، یک تست (محدوده) تا ۴ را قبول کرد و بقیه سبز شد.'
  },
  quiz: [
    { q: 'کدام یک برای «Normals و UV با هم»‌ی بی‌معنا مشکل می‌سازد؟', o: ['چند bool مستقل', 'یک enum', 'هیچ‌کدام'], a: 0, e: 'چهار bool = ۱۶ ترکیب که فقط ۵ تایش معنا دارد. enum فقط ترکیب‌های معنادار را قابل‌بیان می‌کند.' },
    { q: 'رنگ پیکسل در حالت Normals، وقتی نرمال <code>(0, 1, 0)</code> است، چیست؟', o: ['(۰٫۵، ۱، ۰٫۵) سبز روشن', '(۰، ۱، ۰) سبز خالص', 'سیاه'], a: 0, e: '<code>n * 0.5 + 0.5</code> = (۰٫۵، ۱، ۰٫۵). برای همین نرمال‌ها هیچ‌وقت سیاه خالص نیستند مگر نرمال (−۱،−۱،−۱).' },
    { q: '<code>PolygonMode.Line</code> دقیقاً چه چیزی را عوض می‌کند؟', o: ['رسترایز مثلث‌ها (به لبه)؛ نه شیدر و نه داده', 'رنگ پیکسل‌ها', 'شمار رأس‌ها'], a: 0, e: 'docs.gl: «polygon mode فقط رسترایز نهایی را تغییر می‌دهد»؛ رأس‌ها قبل از آن روشن/بریده می‌شوند.' }
  ],
  summary: [
    '<b>حالت‌های ناسازگار = enum،</b> نه چند bool. مستقل‌ها (مثل <code>ShowGrid</code>) bool می‌مانند.',
    '<b>یک شیدر، یک <code>uMode</code>؛</b> و <code>ShaderCode</code> تنها پلِ بین C# و GLSL است، با تست قرارداد.',
    '<b>Normals رنگ جهت است،</b> نه رنگ شیء: <code>n * 0.5 + 0.5</code>.',
    '<b>Wireframe رسترایز را عوض می‌کند، نه شیدر،</b> ولی با cutout تعامل دارد؛ هشدار کامپایلر را جدی بگیر.'
  ],
  next: 'درس ۲۸: متریال به‌عنوان داده. <code>DrawLit</code> حالا رنگ، عکس، تکرار و آستانه را جدا جدا می‌گیرد و قاعده‌ی «Wireframe آستانه را صفر کن» در <code>MainWindow</code> مانده. همه را در یک <code>Material</code> (رکورد داده) جمع می‌کنیم.',
  commit: 'lesson-27: RenderMode enum (Lit, Unlit, Normals, Uv, Wireframe) replaces ShowUv, uMode in the shader, PolygonMode wireframe, 125 tests',
  tag: 'lesson-27-done',
  verify: [['ok', '✅ build ۰ خطا/۰ هشدار (پس از رفع هشدار <code>CS0618</code>)؛ ۱۲۵ تست سبز؛ آزمون جهش (Unlit=0) ← تست افتاد'], ['ok', '✅ «glPolygonMode» از docs.gl خوانده شد (face فقط FRONT_AND_BACK؛ فقط رسترایز)'], ['warn', '⚠ اجرای OpenGL/WPF روی ویندوز دیده نشد؛ رفتار Wireframe+Cutout بر پایه‌ی منطق شیدر است، نه مشاهده']],
  sources: [
    ['glPolygonMode — docs.gl', 'https://docs.gl/gl4/glPolygonMode', 'ok'],
    ['هشدار کامپایلر CS0618 برای <code>GL.PolygonMode(MaterialFace, …)</code> (OpenTK 4.9.4) — خروجی build همین اجرا', 'https://github.com/opentk/opentk', 'ok'],
    ['Records (switch expression/with در درس ۲۸) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/record', 'ok']
  ]
},
{
  id: 28, title: 'متریال به‌عنوان داده: <code>Material</code>، رکورد و <code>with</code>', minutes: 21, safeAfter: 1,
  hook: '<code>DrawLit</code> حالا چهار پارامتر جدا دارد (رنگ، عکس، تکرار، آستانه) و هر ویژگی تازه یکی دیگر می‌خواهد. و قاعده‌ی «در Wireframe آستانه را صفر کن» وسط <code>MainWindow</code> مانده. ایده: «ظاهرِ یک سطح» را به‌صورت <b>داده</b> جمع کن، نه کد. دمو را بازی کن و ببین سه متریال از <i>یک</i> شیدر چه می‌گیرند.',
  hookWidget: 'matSim',
  recap: 'درس ۲۷ را مرور کن: ۱) <code>RenderMode</code> یک enum است و <code>ShaderCode</code> تنها پل به GLSL. ۲) Wireframe رسترایز را عوض می‌کند ولی با cutout تعامل دارد. <details><summary>و از درس ۱۹</summary>OCP: ویژگی تازه باید «اضافه» شود، نه اینکه کد قدیمی را سوراخ کند. پارامتر پنجم برای <code>DrawLit</code> دقیقاً همان سوراخ‌کردن است.</details>',
  steps: [
    {
      title: 'مسئله: لیست بلند پارامتر. متریال چه باشد؟', minutes: 7,
      problem: '<code>DrawLit(mesh, model, viewProj, color, texture, uvScale, cutoff)</code>. هر شیء (مکعب، تنه، برگ) ترکیب متفاوتی از این‌ها دارد، و ویژگی بعدی (مثلاً براقیت) پارامتر هشتم می‌شود. متریال را چه‌طور بسازیم؟',
      options: [
        '<b>کلاس پایه <code>Material</code> با متد <code>Apply(shader)</code> و زیرکلاس‌ها:</b> انعطاف‌پذیر؛ ولی داده با GL قاطی می‌شود: دیگر روی لینوکس تست نمی‌شود.',
        '<b>دیکشنری <code>string → object</code>:</b> هر چیزی می‌گنجد؛ ولی غلط تایپی تا اجرا پیدا نمی‌شود و نوع‌ها گم می‌شوند.',
        '<b>رکورد داده‌ی بی‌GL در Core:</b> رنگ، <code>TextureKind</code> (نام، نه handle)، تکرار، آستانه. GPU فقط داخل <code>MainWindow</code> می‌ماند.'
      ],
      choice: 'گزینه‌ی سوم. «متریال = داده» یعنی می‌شود آن را تست کرد، ذخیره کرد (درس ۳۵) و در گراف نود (فاز G) به‌عنوان مقدار جابه‌جا کرد. <b>مهم:</b> متریال به بافت با <i>نام</i> (<code>TextureKind</code>) اشاره می‌کند، نه با <code>Texture2D</code>؛ چون <code>Texture2D</code> منبع GPU است و فقط وقتی context فعال است ساخته می‌شود. <code>record</code> مقایسه‌ی مقداری و <code>with</code> (کپیِ تغییرداده‌شده) را رایگان می‌دهد؛ Microsoft Learn: «مقایسه‌ی مقداری» و «نحو مختصر برای تغییر بدون تخریب».',
      code: [
        { file: 'Material.cs', place: 'فایل تازه: app/TreeMaker.Core/Rendering/Material.cs (بالا)', src: dd(`
public enum TextureKind { None, Bark, Leaf }

public sealed record Material(string Name, Vector3 Color, TextureKind Texture = TextureKind.None, Vector2? UvScale = null, float AlphaCutoff = 0f)
{
    public Vector2 Scale => UvScale ?? Vector2.One;
}`),
          why: 'پارامترهای اختیاری: متریال ساده فقط نام و رنگ می‌گیرد. <code>Vector2?</code> چون «تکرار ندارد» با <code>null</code> بیان می‌شود و <code>Scale</code> آن را به (۱،۱) تبدیل می‌کند. (<code>ForMode</code> در قدم ۲ به همین رکورد افزوده می‌شود.)' },
        { file: 'Material.cs', place: 'پایین فایل', src: dd(`
public static readonly Material Cube = new("Cube", new(0.35f, 0.75f, 0.45f));
public static readonly Material Bark = new("Bark", new(0.55f, 0.38f, 0.22f), TextureKind.Bark, new Vector2(3f, 1f)); // 3 times around the trunk
public static readonly Material Leaf = new("Leaf", new(0.3f, 0.8f, 0.3f), TextureKind.Leaf, AlphaCutoff: 0.5f);`),
          why: 'سه متریال کتاب‌خانه (درون کلاس ایستای <code>Materials</code>). اعداد جادویی که قبلاً در <code>OnRender</code> پخش بودند اینجا اسم گرفته‌اند.' }
      ],
      see: 'build سبز؛ هنوز کسی <code>Materials</code> را به کار نمی‌برد.',
      errors: [
        '<code>Vector2? UvScale = null</code> خطا می‌دهد ← <code>using OpenTK.Mathematics;</code> را نداری.',
        'آرگومان نام‌دار <code>AlphaCutoff: 0.5f</code> کامپایل نمی‌شود ← نام پارامتر رکورد (حرف بزرگ) را غلط نوشته‌ای.'
      ],
      widgets: []
    },
    {
      title: 'قاعده‌ی حالت‌ها را به متریال ببر: <code>ForMode</code> و <code>with</code>', minutes: 7,
      problem: 'قاعده‌ی «در Wireframe آستانه ۰» الان در <code>MainWindow</code> است و فقط با GL قابل‌دیدن. کجا باید باشد؟',
      options: [
        '<b>همان‌جا بماند:</b> کار می‌کند؛ ولی تست نمی‌شود و هر ماده‌ی تازه‌ای که قاعده‌ی خودش را دارد، <code>DrawLit</code> را بزرگ‌تر می‌کند.',
        '<b>یک متد <code>ForMode(mode)</code> روی خود متریال که یک متریال تازه برمی‌گرداند:</b> قاعده کنار داده است، تست‌پذیر؛ و <code>DrawLit</code> فقط <code>material.ForMode(mode)</code> را می‌پرسد.',
        '<b>تغییر دادن خودِ <code>Materials.Leaf</code> (mutable):</b> متریال مشترک است؛ تغییرش همه‌جا اثر می‌گذارد و برنمی‌گردد.'
      ],
      choice: 'گزینه‌ی دوم. <code>this with { AlphaCutoff = 0f }</code> یک <b>کپی</b> می‌سازد و اصل دست‌نخورده می‌ماند؛ و اگر حالت چیزی از متریال نمی‌خواهد، <code>this</code> را برمی‌گردانیم (بدون کپی). برای همین تست از <code>Assert.Same</code> استفاده می‌کند.',
      code: [
        { file: 'Material.cs', place: 'داخل رکورد <code>Material</code>', src: dd(`
public Material ForMode(RenderMode mode) => RenderModes.IsWireframe(mode) ? this with { AlphaCutoff = 0f } : this;`),
          why: 'قاعده‌ی Wireframe دیگر از <code>MainWindow</code> خارج شد؛ اگر روزی حالت دومی هم چیزی خواست، همین‌جا بیاید.' },
        { file: 'MaterialTests.cs', place: 'فایل تازه: app/TreeMaker.Tests/MaterialTests.cs (داخل تست)', src: dd(`
var wire = Materials.Leaf.ForMode(RenderMode.Wireframe);
Assert.Equal(0f, wire.AlphaCutoff);
Assert.Equal(0.5f, Materials.Leaf.AlphaCutoff);          // 'with' made a copy
Assert.Same(Materials.Leaf, Materials.Leaf.ForMode(RenderMode.Lit));`),
          why: 'چهار ادعا: کپی صفر شد؛ اصل ۰٫۵ ماند؛ حالت دیگر همان نمونه را برمی‌گرداند.' }
      ],
      see: 'build سبز. <b>آزمون جهش:</b> بدنه‌ی <code>ForMode</code> را به <code>this</code> برگرداندم ← تست افتاد.',
      errors: [
        '<code>with</code> خطا می‌دهد ← فقط روی <code>record</code> (و struct) کار می‌کند؛ <code>class</code> معمولی نه.',
        'تست <code>Assert.Same</code> می‌افتد ← <code>ForMode</code> برای حالت‌های دیگر هم کپی می‌سازد.'
      ],
      widgets: ['guess28a']
    },
    {
      title: 'اتصال: یک <code>DrawLit(material)</code> و دیکشنری بافت‌ها', minutes: 7,
      problem: '<code>MainWindow</code> باید از <code>TextureKind</code> به <code>Texture2D</code> برسد. و تست باید جلوی «نوع بافتِ بدون عکس» را بگیرد.',
      options: [
        '<b>یک فیلد برای هر بافت (<code>_bark</code>، <code>_leaf</code>…):</b> همین بود؛ با هر نوع تازه یک فیلد و یک جای اتصال.',
        '<b>دیکشنری <code>TextureKind → Texture2D</code> که با حلقه روی enum پر می‌شود و <code>ProceduralTextures.For(kind)</code> عکس می‌دهد:</b> نوع تازه = یک مقدار enum + یک شاخه در <code>For</code>.'
      ],
      choice: 'گزینه‌ی دوم. و تست قرارداد: «هر نوع غیر از None عکس دارد» و «هر متریال عکس‌دار، عکسش وجود دارد». <code>For(None)</code> عمداً استثنا می‌دهد: «بدون عکس» نباید به‌صورت عکس خالی ساخته شود.',
      code: [
        { file: 'MainWindow.xaml.cs', place: 'داخل <code>CreateScene</code>', src: dd(`
foreach (var kind in Enum.GetValues<TextureKind>().Where(k => k != TextureKind.None))
    _textures[kind] = new Texture2D(ProceduralTextures.For(kind)); // GL calls: the context is current inside Render`),
          why: 'فیلدهای <code>_bark</code> و <code>_leaf</code> حذف شدند؛ فقط یک دیکشنری مانده.' },
        { file: 'MainWindow.xaml.cs', place: 'داخل <code>DrawLit(…, Material material)</code> (آن زمان)', src: dd(`
var m = material.ForMode(_vm.Mode); // the render mode may change the material (wireframe keeps every pixel)
_lit.SetVector3("uColor", m.Color);
_lit.SetInt("uUseTex", m.Texture == TextureKind.None ? 0 : 1);
_lit.SetVector2("uUvScale", m.Scale);
_lit.SetFloat("uCutoff", m.AlphaCutoff);
if (m.Texture != TextureKind.None) _textures[m.Texture].Bind(); // unit 0; the sampler uTex reads unit 0`),
          why: 'تمام «چگونه ظاهر شود» یک جا خوانده می‌شود. سه صدازدن <code>DrawLit</code> هم کوتاه شدند: <code>DrawLit(_trunkMesh!, _trunk.ToMatrix(), viewProj, Materials.Bark);</code>.' },
        { file: 'MaterialTests.cs', place: 'همان فایل', src: dd(`
foreach (var kind in Enum.GetValues<TextureKind>().Where(k => k != TextureKind.None))
    Assert.NotEmpty(ProceduralTextures.For(kind).Rgba);
Assert.Throws<ArgumentOutOfRangeException>(() => ProceduralTextures.For(TextureKind.None));`),
          why: 'اگر کسی <code>TextureKind.Moss</code> بیفزاید و <code>For</code> را فراموش کند، این تست می‌افتد (نه اینکه روی ویندوز، صفحه‌ی سیاه ببینی).' }
      ],
      see: 'build ۰ خطا/۰ هشدار، <b>۱۳۰ تست سبز</b> (۱۲۵ + ۵). ظاهر صحنه باید با درس ۲۷ دقیقاً یکی باشد؛ هیچ ویژگی تازه‌ای نیست، فقط ساختار. (🧪 دیده نشد ⚠.)',
      errors: [
        '<code>KeyNotFoundException</code> هنگام کشیدن ← دیکشنری بافت‌ها را در <code>CreateScene</code> پر نکرده‌ای یا نوع جدیدی ساخته‌ای که در حلقه نیست.',
        'همه‌ی متریال‌ها بی‌عکس ← <code>m.Texture</code> را بررسی نکرده‌ای؛ <code>uUseTex</code> صفر ماند.'
      ],
      widgets: [],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: رکورد‌ها با مقدار مقایسه می‌شوند',
    task: 'تستی بنویس که ثابت کند: متریالی که با همان مقدارهای <code>Materials.Leaf</code> ساخته شود با آن <b>برابر</b> است (ولی نمونه‌ی دیگری است)، و با تغییر آستانه برابر نیست.',
    hints: [
      '<code>Assert.Equal(a, b)</code> برای رکورد، <code>Equals</code> مقداری را صدا می‌زند.',
      'نام، رنگ، <code>TextureKind</code> و آستانه را عیناً بنویس: <code>new Material("Leaf", new(0.3f, 0.8f, 0.3f), TextureKind.Leaf, AlphaCutoff: 0.5f)</code>.',
      '<code>Materials.Leaf with { AlphaCutoff = 0.4f }</code> را با <code>Assert.NotEqual</code> بسنج.'
    ],
    answerFile: 'MaterialTests.cs',
    answer: dd(`
[Fact]
public void Records_AreEqualByValue_NotByReference()
{
    var same = new Material("Leaf", new(0.3f, 0.8f, 0.3f), TextureKind.Leaf, AlphaCutoff: 0.5f);
    Assert.Equal(Materials.Leaf, same);
    Assert.NotSame(Materials.Leaf, same);
    Assert.NotEqual(Materials.Leaf, Materials.Leaf with { AlphaCutoff = 0.4f });
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود (مقایسه‌ی <code>Vector3</code> و <code>Vector2?</code> هم مقداری است).'
  },
  quiz: [
    { q: 'چرا متریال به بافت با <code>TextureKind</code> اشاره می‌کند، نه <code>Texture2D</code>؟', o: ['<code>Texture2D</code> منبع GPU است و فقط با context فعال ساخته می‌شود؛ متریال باید بی‌GL و تست‌پذیر بماند', 'چون enum سریع‌تر است', 'چون <code>Texture2D</code> رکورد نیست'], a: 0, e: 'داده را از منبع جدا کن: نام در داده، handle در View.' },
    { q: '<code>var wire = leaf with { AlphaCutoff = 0f };</code> بعد از اجرا مقدار <code>leaf.AlphaCutoff</code> چیست؟', o: ['همان مقدار قبلی (۰٫۵)؛ <code>with</code> کپی می‌سازد', '۰', 'خطا'], a: 0, e: 'Microsoft Learn: <code>with</code> «تغییر بدون تخریب» است: نمونه‌ی تازه می‌دهد و اصل دست‌نخورده می‌ماند.' },
    { q: 'اگر <code>ForMode</code> برای حالت Lit هم کپی بسازد، چه چیزی از دست می‌رود؟', o: ['تست <code>Assert.Same</code> و یک تخصیص حافظه‌ی بی‌دلیل در هر فریم', 'هیچ‌چیز', 'متریال تغییر می‌کند'], a: 0, e: 'برگرداندن <code>this</code> وقتی تغییری لازم نیست، هم کپی نمی‌سازد و هم به تست اجازه می‌دهد هویت را بسنجد.' }
  ],
  summary: [
    '<b>متریال = داده‌ی بی‌GL:</b> رنگ، نوع بافت (نام)، تکرار، آستانه؛ تست‌پذیر و قابل‌ذخیره.',
    '<b>رکورد:</b> مقایسه‌ی مقداری و <code>with</code> برای نسخه‌ی تغییریافته؛ اصل دست‌نخورده.',
    '<b>قاعده کنار داده بنشیند:</b> «Wireframe آستانه را صفر می‌کند» حالا در <code>ForMode</code> است و تست دارد.',
    '<b>نوع تازه = یک مقدار enum + یک شاخه + تست قرارداد،</b> نه ویرایش <code>DrawLit</code>.'
  ],
  next: 'درس ۲۹ (فاز G): مدل گراف نود: <code>Node</code>، <code>Port</code>، <code>Edge</code> (بدون UI). متریال داده است و گراف هم داده می‌شود: همان فکر. ⚠ شماره‌ی درس‌های گراف به بعد در ROADMAP یکی جلو رفت (تکسچر دو درس شد).',
  commit: 'lesson-28: Material as data (record, TextureKind, ForMode with `with`), texture dictionary, DrawLit(material), 130 tests',
  tag: 'lesson-28-done',
  verify: [['ok', '✅ build ۰ خطا/۰ هشدار؛ ۱۳۰ تست سبز؛ آزمون جهش (<code>ForMode</code> بدون قاعده) ← تست افتاد'], ['ok', '✅ «Records» از Microsoft Learn خوانده شد (مقایسه‌ی مقداری، تغییر بدون تخریب با <code>with</code>)'], ['warn', '⚠ اجرای WPF/OpenGL روی ویندوز دیده نشد']],
  sources: [
    ['Records (C# reference): value equality و <code>with</code> — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/record', 'ok'],
    ['with expression: صفحه‌ی جدا باز نشد', 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/with-expression', 'warn']
  ]
},
{
  id: 29, title: 'مدل گراف نود: <code>Node</code>، <code>Port</code>، <code>Edge</code> (هنوز بدون UI)', minutes: 22, safeAfter: 2,
  hook: 'می‌خواهیم عددهای درخت (عمق، زاویه…) را با «جعبه و سیم» بسازیم: <code>۲ + ۳</code> وارد «عمق» شود. اول <b>مدل</b> را می‌سازیم، نه صفحه را: جعبه‌ها، سوکت‌ها و سیم‌ها فقط داده‌اند. در دمو چند سیم وصل کن و ببین کدام‌ها رد می‌شوند و <i>چرا</i>.',
  hookWidget: 'graphRules',
  recap: 'درس ۲۸ را مرور کن: ۱) <code>Material</code> یک <code>record</code> بی‌GL است و <code>with</code> کپی می‌سازد. ۲) قاعده کنار داده می‌نشیند (<code>ForMode</code>) و تست دارد. <details><summary>و از درس ۱۹</summary>OCP: نوع تازه باید «افزوده» شود، نه اینکه کد قدیمی را باز کنیم. نوع نود هم همین‌طور است.</details>',
  steps: [
    {
      title: 'نوع نود چیست؟ داده، نه زیرکلاس', minutes: 7,
      problem: 'نودهای ما: <code>Number</code>، <code>Add</code>، <code>Multiply</code>، <code>Output</code>. هر کدام اسم و فهرست سوکت دارند. این «نوع» را چه‌طور نشان بدهیم؟',
      options: [
        '<b>یک زیرکلاس برای هر نوع (<code>class AddNode : Node</code>):</b> آشناست؛ ولی نوع تازه = کلاس تازه، و برای تست باید کلاس واقعی بسازی.',
        '<b><code>enum</code> + <code>switch</code> در همه‌جا:</b> کوتاه است؛ ولی اطلاعات هر نوع در ده جا پخش می‌شود.',
        '<b>یک <code>record</code> داده‌ای (<code>NodeType</code>: اسم + سوکت‌های ورودی و خروجی):</b> مثل <code>Material</code> در درس ۲۸؛ نوع تازه = یک خط داده.'
      ],
      choice: 'گزینه‌ی سوم. نوع نود «چه شکلی است» را می‌گوید، نه «چه می‌کند» (کار را درس ۳۰ اضافه می‌کند). نتیجه‌ی خوب: در تست می‌توانیم نوعی بسازیم که فقط برای همان تست است (<code>Vec</code> با خروجی <code>Vector3</code>) بدون دست‌زدن به برنامه. <b>دو نوع سوکت</b> داریم (<code>Number</code> و <code>Vector3</code>) تا قاعده‌ی «نوع‌ها باید بخوانند» واقعاً معنی داشته باشد.',
      code: [
        { file: 'NodeType.cs', place: 'فایل تازه: app/TreeMaker.Core/Graph/NodeType.cs (بالا)', src: dd(`
public enum PortType { Number, Vector3 }

public sealed record PortDef(string Name, PortType Type);

/// <summary>What a kind of node looks like: its name and its ports. Data only, like Material. Added in lesson 29.</summary>
public sealed record NodeType(string Name, IReadOnlyList<PortDef> Inputs, IReadOnlyList<PortDef> Outputs);`),
          why: 'سه رکورد کوچک. <code>IReadOnlyList</code> یعنی بیرون نمی‌تواند فهرست سوکت‌ها را عوض کند.' },
        { file: 'NodeType.cs', place: 'پایین فایل: کلاس ایستای <code>NodeTypes</code> (چهار نوع؛ خط آخرش <code>All</code> است)', src: dd(`
private static readonly PortDef[] NoPorts = [];

public static readonly NodeType Number = new("Number", NoPorts, [new("Value", PortType.Number)]);
public static readonly NodeType Add = new("Add", [new("A", PortType.Number), new("B", PortType.Number)], [new("Sum", PortType.Number)]);`),
          why: 'هر نوع یک خط. (در درس ۳۰ هر کدام <code>Compute</code> می‌گیرند.)' }
      ],
      see: 'build سبز؛ هنوز چیزی از این استفاده نمی‌کند. (نام فضای نام: <code>TreeMaker.Graph</code>؛ فایل در Core چون GL یا WPF صدا نمی‌زند.)',
      errors: [
        '<code>[new("Value", PortType.Number)]</code> خطا می‌دهد ← C# نمی‌داند به چه نوعی تبدیل کند؛ پارامتر باید <code>IReadOnlyList&lt;PortDef&gt;</code> باشد.',
        'همه‌ی نودها خروجی دارند ولی <code>Output</code> نه ← درست است: «خروجی درخت» فقط می‌گیرد، چیزی نمی‌دهد (<code>NoPorts</code>).'
      ],
      widgets: []
    },
    {
      title: '<code>Node</code> و <code>Edge</code>: مقدار، نه شیء زنده', minutes: 7,
      problem: 'یک سیم به یک سوکت «اشاره» می‌کند. این اشاره چه باشد؟ و وقتی کاربر عدد یک نود را عوض کند چه چیزی عوض شود؟',
      options: [
        '<b>ارجاع شیء (<code>edge.From = portObject</code>):</b> راحت است؛ ولی ذخیره‌ی JSON (درس ۳۶) و کپی‌گرفتن (Undo) سخت می‌شود، و شیء حذف‌شده زنده می‌ماند.',
        '<b>شناسه: <code>(نود، شماره‌ی سوکت)</code>:</b> اعداد ساده‌اند؛ ذخیره، مقایسه و کپی رایگان است. هزینه: برای دیدن نود باید <code>Find</code> کنی.'
      ],
      choice: 'گزینه‌ی دوم. <code>Node</code> و <code>Edge</code> رکورد هستند؛ تغییر یعنی «جایگزینی»: <code>SetValue</code> رکورد تازه می‌سازد (<code>with</code>) با همان شناسه، پس سیم‌ها هنوز به آن اشاره می‌کنند. شناسه‌ها <b>هرگز دوباره استفاده نمی‌شوند</b>؛ وگرنه سیمِ یک نود حذف‌شده می‌توانست به نود تازه بچسبد.',
      code: [
        { file: 'NodeGraph.cs', place: 'فایل تازه: app/TreeMaker.Core/Graph/NodeGraph.cs (بالا)', src: dd(`
public sealed record Node(int Id, NodeType Type, double Value = 0);

/// <summary>A wire from an output port to an input port. Ports are named by (node id, index), not by object reference.</summary>
public sealed record Edge(int FromNode, int FromPort, int ToNode, int ToPort);`),
          why: 'دو رکورد. <code>Edge</code> فقط چهار عدد است: از (نود، خروجی) به (نود، ورودی).' },
        { file: 'NodeGraph.cs', place: 'داخل کلاس <code>NodeGraph</code> (پیش‌تر در همین فایل: <code>_nodes</code>، <code>_edges</code>، <code>_nextId</code>)', src: dd(`
public Node AddNode(NodeType type, double value = 0)
{
    var node = new Node(_nextId++, type, value); // ids are never reused, even after RemoveNode
    _nodes.Add(node);
    return node;
}

public Node? Find(int id) => _nodes.Find(n => n.Id == id);`),
          why: '<code>_nextId++</code>: شناسه فقط بالا می‌رود.' },
        { file: 'NodeGraph.cs', place: 'همان کلاس', src: dd(`
public void SetValue(int id, double value)
{
    int i = _nodes.FindIndex(n => n.Id == id);
    if (i >= 0) _nodes[i] = _nodes[i] with { Value = value }; // same id, so the edges still point at it
}`),
          why: 'رکورد قدیمی را دست نمی‌زنیم؛ خانه‌ی لیست را با نسخه‌ی تازه عوض می‌کنیم.' }
      ],
      see: 'build سبز. تست <code>SetValue_ReplacesTheRecord_ButKeepsIdAndEdges</code> بعداً همین‌جا را می‌سنجد.',
      errors: [
        '<code>_nodes.Find(...)</code> خطا می‌دهد ← <code>_nodes</code> باید <code>List&lt;Node&gt;</code> باشد (<code>IReadOnlyList</code> متد <code>Find</code> ندارد).',
        'بعد از <code>SetValue</code> سیم‌ها گم شدند ← شناسه را عوض کرده‌ای؛ <code>with</code> فقط <code>Value</code> را عوض می‌کند.'
      ],
      widgets: ['guess29a']
    },
    {
      title: '<code>Connect</code>: تنها نگهبان قاعده‌ها', minutes: 8,
      problem: 'سیم نامعتبر زیاد است: سوکتی که نیست، نود به خودش، نوع‌ها ناجور، دو سیم در یک ورودی. چه کسی و <b>چگونه</b> «نه» می‌گوید؟',
      options: [
        '<b>سازنده‌ی <code>Edge</code> استثنا پرتاب کند:</b> ولی کاربر هر لحظه سیم اشتباه می‌کشد؛ این «خطا» نیست، رویداد عادی است.',
        '<b>فقط UI جلوی خطا را بگیرد:</b> یک جای دیگر (تست، فایل ذخیره، کد آینده) از قلم می‌افتد.',
        '<b><code>NodeGraph.Connect</code> یک <code>enum</code> برگرداند (<code>Ok</code>، <code>UnknownPort</code>، …):</b> یک نگهبان، دلیل مشخص، و UI می‌تواند دلیل را به کاربر بگوید.'
      ],
      choice: 'گزینه‌ی سوم. سیم‌ها فقط از <code>Connect</code> وارد می‌شوند؛ پس «هر سیمِ داخل گراف معتبر است» یک <b>قرارداد</b> است که تست می‌تواند بسنجد. جهت هم در امضا است (<code>from</code> = خروجی، <code>to</code> = ورودی)، پس «سیم وارونه» اصلاً قابل‌نوشتن نیست. یک خروجی می‌تواند چند ورودی را تغذیه کند، ولی هر ورودی فقط یک سیم دارد.',
      code: [
        { file: 'NodeGraph.cs', place: 'بالای کلاس <code>NodeGraph</code>', src: dd(`
public enum ConnectResult { Ok, UnknownPort, SameNode, TypeMismatch, InputTaken }`),
          why: 'پنج نتیجه. (درس ۳۰ ششمی را اضافه می‌کند.)' },
        { file: 'NodeGraph.cs', place: 'داخل <code>NodeGraph</code>', src: dd(`
public ConnectResult Connect(int fromNode, int fromPort, int toNode, int toPort)
{
    var from = Find(fromNode)?.Type.Outputs.ElementAtOrDefault(fromPort); // an OUTPUT port: the direction is in the parameters
    var to = Find(toNode)?.Type.Inputs.ElementAtOrDefault(toPort);        // an INPUT port
    if (from is null || to is null) return ConnectResult.UnknownPort;
    if (fromNode == toNode) return ConnectResult.SameNode;
    if (from.Type != to.Type) return ConnectResult.TypeMismatch;
    if (_edges.Any(e => e.ToNode == toNode && e.ToPort == toPort)) return ConnectResult.InputTaken; // one wire per input; an output may fan out
    _edges.Add(new Edge(fromNode, fromPort, toNode, toPort));
    return ConnectResult.Ok;
}`),
          why: 'ترتیب بررسی‌ها از «سوکت هست؟» تا «ورودی خالی است؟»؛ فقط وقتی همه گذشتند، سیم ثبت می‌شود.' },
        { file: 'GraphTests.cs', place: 'فایل تازه: app/TreeMaker.Tests/GraphTests.cs (داخل تست)', src: dd(`
Assert.Equal(ConnectResult.SameNode, g.Connect(add.Id, 0, add.Id, 0));
Assert.Equal(ConnectResult.TypeMismatch, g.Connect(vec.Id, 0, add.Id, 0));
Assert.Equal(ConnectResult.Ok, g.Connect(n.Id, 0, add.Id, 0));
Assert.Equal(ConnectResult.InputTaken, g.Connect(m.Id, 0, add.Id, 0));
Assert.Single(g.Edges);`),
          why: 'هر قاعده یک ادعا؛ و در پایان فقط یک سیم داریم: ردشدن‌ها گراف را دست‌نخورده گذاشتند.' }
      ],
      see: 'build سبز و <b>۱۴۲ تست</b> (۱۳۰ + ۱۲). از جمله تست «عملیات تصادفی» (با <code>SeededRandom</code> درس ۱۷): ۴۰۰ کار تصادفی، و بعد از هر کدام: دو سر هر سیم وجود دارد و هر ورودی حداکثر یک سیم. <b>آزمون جهش:</b> بررسی <code>InputTaken</code> را برداشتم ← دو تست افتادند.',
      errors: [
        '<code>UnknownPort</code> برای سوکت درست برمی‌گردد ← <code>ElementAtOrDefault</code> با شماره‌ی منفی هم <code>null</code> می‌دهد (تست آن هست)؛ ولی اگر به‌جای آن <code>Outputs[fromPort]</code> بنویسی، استثنا می‌گیری.',
        'تست تصادفی «سبز ولی بی‌اثر» است ← اگر هیچ سیمی وصل نشود هیچ‌چیز را نمی‌سنجد؛ برای همین <code>connected &gt; 5</code> هم در تست هست (اولین نسخه‌ی خودم بی‌اثر بود چون شناسه‌های تصادفی هیچ‌وقت نود واقعی نبودند).'
      ],
      widgets: [],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: حذف نودِ وسط زنجیره',
    task: 'سه نود: <code>a</code> (Number)، <code>b</code> و <code>c</code> (Add). سیم‌ها: a→b، b→c و a→c (ورودی دوم). تستی بنویس که ثابت کند با <code>RemoveNode(b)</code> فقط سیم‌های b می‌روند و سیم a→c می‌ماند.',
    hints: [
      'سه <code>Connect</code> را بنویس (درخواست <code>Assert.Equal(ConnectResult.Ok, …)</code> هم بد نیست).',
      '<code>RemoveNode(b.Id)</code> برمی‌گرداند <code>true</code>.',
      '<code>Assert.Equal(new Edge(a.Id, 0, c.Id, 1), Assert.Single(g.Edges))</code> (رکوردها مقداری مقایسه می‌شوند).'
    ],
    answerFile: 'GraphTests.cs',
    answer: dd(`
[Fact]
public void RemoveNode_InTheMiddle_KeepsTheOtherWires()
{
    var g = new NodeGraph();
    var a = g.AddNode(NodeTypes.Number);
    var b = g.AddNode(NodeTypes.Add);
    var c = g.AddNode(NodeTypes.Add);
    g.Connect(a.Id, 0, b.Id, 0);
    g.Connect(b.Id, 0, c.Id, 0);
    g.Connect(a.Id, 0, c.Id, 1);
    Assert.True(g.RemoveNode(b.Id));
    Assert.Equal(new Edge(a.Id, 0, c.Id, 1), Assert.Single(g.Edges));
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.'
  },
  quiz: [
    { q: 'چرا <code>Edge</code> شناسه‌ی نود و شماره‌ی سوکت را نگه می‌دارد، نه خود شیء سوکت را؟', o: ['ذخیره، مقایسه و کپی ساده می‌شود و شیء حذف‌شده زنده نمی‌ماند', 'چون شیء سوکت وجود ندارد', 'چون عدد کمتر حافظه می‌خورد و فقط همین مهم است'], a: 0, e: 'داده‌ی خالص (اعداد) را می‌شود در JSON نوشت، با <code>==</code> سنجید و برای Undo کپی کرد.' },
    { q: 'کاربر سیم دومی را به ورودی‌ای می‌کشد که از قبل سیم دارد. <code>Connect</code> چه برمی‌گرداند؟', o: ['<code>InputTaken</code> و گراف عوض نمی‌شود', 'استثنا پرتاب می‌کند', 'سیم قدیمی را بی‌صدا عوض می‌کند'], a: 0, e: 'تصمیم ما: Core رد می‌کند و دلیل می‌دهد؛ اینکه UI «جایگزین کن» بگوید یا «ابتدا پاک کن» (درس ۳۲) سیاست رابط است، نه قاعده‌ی مدل.' },
    { q: 'چرا <code>RemoveNode</code> سیم‌های آن نود را هم پاک می‌کند؟', o: ['وگرنه سیمی می‌ماند که به نودِ ناموجود اشاره می‌کند و قرارداد «هر سیم معتبر است» می‌شکند', 'برای اینکه سریع‌تر شود', 'چون <code>List</code> خودش این کار را می‌کند'], a: 0, e: 'نگهبان قاعده بودن یعنی هر عملی که گراف را عوض می‌کند، قرارداد را نگه دارد؛ نه فقط <code>Connect</code>.' }
  ],
  summary: [
    '<b>نوع نود = داده</b> (<code>NodeType</code>)؛ نوع تازه یک خط است و تست می‌تواند نوع ساختگی بسازد.',
    '<b><code>Node</code>/<code>Edge</code> رکورد‌اند و با شناسه به هم اشاره می‌کنند:</b> ذخیره و کپی ساده؛ تغییر = جایگزینی با <code>with</code>.',
    '<b><code>NodeGraph</code> تنها نگهبان است:</b> <code>Connect</code> یک enum با دلیل برمی‌گرداند؛ جهت در امضا است.',
    '<b>خطای کاربر استثنا نیست:</b> نتیجه‌ی عادی است؛ استثنا برای باگ‌هاست.'
  ],
  next: 'درس ۳۰: ارزیابی گراف. ترتیب اجرا (مرتب‌سازی توپولوژیک)، رد کردن چرخه در <code>Connect</code> و مقدار پیش‌فرض ورودی‌های بی‌سیم.',
  commit: 'lesson-29: node graph model (NodeType, Node, Edge, NodeGraph.Connect with ConnectResult), 142 tests',
  tag: 'lesson-29-done',
  verify: [['ok', '✅ build ۰ خطا/۰ هشدار؛ ۱۴۲ تست سبز؛ آزمون جهش (بدون <code>InputTaken</code>) ← دو تست افتاد'], ['ok', '✅ «Records» (Microsoft Learn) از درس ۲۸ و شیوه‌ی <code>with</code> همین‌جا هم به کار رفت'], ['warn', '🧪 UI هنوز نیست؛ چیزی برای اجرا روی ویندوز اضافه نشد']],
  sources: [
    ['Records (C# reference): مقایسه‌ی مقداری و <code>with</code> — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/record', 'ok'],
    ['Collection expressions (<code>[a, b]</code> برای <code>IReadOnlyList</code>): صفحه‌ی جدا باز نشد؛ کد کامپایل شد', 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/collection-expressions', 'warn']
  ]
},

{
  id: 30, title: 'ارزیابی گراف: ترتیب اجرا، چرخه و مقدار پیش‌فرض', minutes: 23, safeAfter: 2,
  hook: 'گراف فقط داده است؛ می‌خواهیم «حساب» شود. ولی اول کدام نود؟ اگر نود ۳ از نود ۷ عدد بگیرد، ۷ باید زودتر اجرا شود. و اگر دو نود <i>از هم</i> عدد بخواهند، هیچ ترتیبی نیست. در دمو الگوریتم را گام‌به‌گام ببین.',
  hookWidget: 'kahnSim',
  recap: 'درس ۲۹ را مرور کن: ۱) سیم‌ها فقط از <code>NodeGraph.Connect</code> وارد می‌شوند و نتیجه‌اش یک <code>ConnectResult</code> است. ۲) <code>Node</code>/<code>Edge</code> رکورد و با شناسه‌اند. <details><summary>و از درس ۱۷</summary>تکرارپذیری: ترتیب ارزیابی باید قطعی باشد، وگرنه تست «گاهی می‌افتد».</details>',
  steps: [
    {
      title: 'ترتیب اجرا: الگوریتم Kahn', minutes: 8,
      problem: 'هر نود باید بعد از همه‌ی نودهایی اجرا شود که به آن سیم داده‌اند. ترتیب را چه‌طور بیابیم؟',
      options: [
        '<b>به ترتیب ساخت (شناسه):</b> ساده؛ ولی کاربر می‌تواند نود شماره‌ی ۱ را از نود ۹ تغذیه کند و ترتیب غلط می‌شود.',
        '<b>از <code>Output</code> به عقب، بازگشتی با حافظه:</b> کار می‌کند؛ ولی چرخه‌ها حلقه‌ی بی‌پایان می‌شوند مگر دستی ردیابی کنیم.',
        '<b>الگوریتم Kahn:</b> نودهایی که ورودیِ منتظر ندارند آماده‌اند؛ یکی را بردار، سیم‌هایش را «انجام‌شده» بشمار و ببین چه کسی تازه آماده شد. اگر نودی ماند، چرخه هست.'
      ],
      choice: 'گزینه‌ی سوم. یک الگوریتم دو جواب می‌دهد: ترتیب، و «هست/نیست» چرخه (اگر در پایان همه‌ی نودها نیامدند، چرخه هست). زمان خطی است: <i>O(V+E)</i> (ویکی‌پدیا، «Topological sorting»). تابع <b>خالص</b> است و فهرست نود و سیم می‌گیرد، نه خود گراف؛ پس بعداً می‌توانیم آن را روی «گراف فرضی» هم بزنیم.',
      code: [
        { file: 'GraphOrder.cs', place: 'فایل تازه: app/TreeMaker.Core/Graph/GraphOrder.cs (داخل کلاس ایستا)', src: dd(`
// Kahn's algorithm: repeatedly take a node whose inputs are all done. Null = a cycle, so no order exists.
public static IReadOnlyList<Node>? Sort(IReadOnlyList<Node> nodes, IEnumerable<Edge> edges)
{
    var wires = edges.ToList();
    var byId = nodes.ToDictionary(n => n.Id);
    var waiting = nodes.ToDictionary(n => n.Id, n => wires.Count(e => e.ToNode == n.Id)); // wires whose source has not run yet
    var ready = new Queue<Node>(nodes.Where(n => waiting[n.Id] == 0));`),
          why: '<code>waiting</code>: برای هر نود، تعداد سیم‌هایی که منبعشان هنوز اجرا نشده. صفرها آماده‌اند.' },
        { file: 'GraphOrder.cs', place: 'ادامه‌ی همان تابع', src: dd(`
    var order = new List<Node>();
    while (ready.TryDequeue(out var node))
    {
        order.Add(node);
        foreach (var e in wires.Where(e => e.FromNode == node.Id))
            if (--waiting[e.ToNode] == 0) ready.Enqueue(byId[e.ToNode]); // its last missing input just arrived
    }
    return order.Count == nodes.Count ? order : null; // someone is still waiting: they wait for each other
}`),
          why: 'هر بار یکی را بردار، به «آماده‌ها» بیفزا. اگر <code>order</code> کوتاه‌تر از <code>nodes</code> ماند، کسی منتظر کسی است: <code>null</code>.' }
      ],
      see: 'build سبز. تست <code>Sort_PutsEveryProducerBeforeItsConsumers</code>: برای هر سیم، مبدأ زودتر از مقصد است. <b>آزمون جهش:</b> <code>return order</code> بدون بررسی ← تست «چرخه ← <code>null</code>» افتاد.',
      errors: [
        '<code>--waiting[...]</code> پیدا نمی‌شود ← نود مقصد در <code>nodes</code> نیست (سیمی به نود ناموجود).',
        'ترتیب هر بار فرق می‌کند ← از <code>HashSet</code> به‌جای <code>Queue</code> استفاده کرده‌ای؛ ترتیب ورود برایمان مهم است (قطعی بودن).'
      ],
      widgets: []
    },
    {
      title: 'چرخه را <code>Connect</code> رد کند', minutes: 8,
      problem: 'A→B→C→A را نمی‌شود حساب کرد. کجا باید جلویش را بگیریم؟',
      options: [
        '<b>موقع ارزیابی (استثنا):</b> کاربر وسط کار نمی‌فهمد چرا همه‌چیز خراب شد؛ و گراف خراب ذخیره می‌شود.',
        '<b>جست‌وجوی مسیر (DFS) از مقصد تا مبدأ، جدا از <code>Sort</code>:</b> درست؛ ولی یک الگوریتم دوم که باید تست و نگه‌داری شود.',
        '<b>سیم را «فرضی» اضافه کن و با همان <code>Sort</code> بپرس «هنوز ترتیب دارد؟»:</b> کد تازه تقریباً صفر؛ اگر <code>null</code> شد، رد کن.'
      ],
      choice: 'گزینه‌ی سوم. <code>Sort</code> فهرست سیم را به‌صورت <code>IEnumerable</code> می‌گیرد، پس سیم نامزد را بدون تغییر گراف به آن می‌دهیم (<code>_edges.Append(edge)</code>). رد شد؟ گراف دست‌نخورده است؛ نیازی به «برگرداندن» نیست. هزینه: <i>O(V+E)</i> در هر اتصال؛ برای گراف‌های ویرایشگر (ده‌ها نود) ناچیز است. <b>⚠ برای هزاران نود</b> باید سنجید.',
      code: [
        { file: 'NodeGraph.cs', place: 'بالای کلاس', src: dd(`
public enum ConnectResult { Ok, UnknownPort, SameNode, TypeMismatch, InputTaken, WouldCreateCycle }`),
          why: 'ششمین نتیجه. (همان‌جا هر <code>switch</code> روی این enum باید بروزرسانی شود؛ درس ۳۲ یک تست قرارداد برایش دارد.)' },
        { file: 'NodeGraph.cs', place: 'انتهای <code>Connect</code> (جای <code>_edges.Add(...)</code> قدیمی)', src: dd(`
var edge = new Edge(fromNode, fromPort, toNode, toPort);
if (GraphOrder.Sort(_nodes, _edges.Append(edge)) is null) return ConnectResult.WouldCreateCycle; // would the graph still have an order?
_edges.Add(edge);
return ConnectResult.Ok;`),
          why: 'اول بپرس، بعد ثبت کن.' },
        { file: 'GraphEvaluationTests.cs', place: 'فایل تازه: app/TreeMaker.Tests/GraphEvaluationTests.cs (داخل تست)', src: dd(`
var a = g.AddNode(NodeTypes.Add);
var b = g.AddNode(NodeTypes.Add);
var c = g.AddNode(NodeTypes.Add);
Assert.Equal(ConnectResult.Ok, g.Connect(a.Id, 0, b.Id, 0));
Assert.Equal(ConnectResult.Ok, g.Connect(b.Id, 0, c.Id, 0));
Assert.Equal(ConnectResult.WouldCreateCycle, g.Connect(c.Id, 0, a.Id, 0));
Assert.Equal(2, g.Edges.Count);`),
          why: 'حلقه‌ی سه‌تایی رد می‌شود، و دو سیم قبلی می‌مانند. (حلقه‌ی دونفره را <code>Sort_OfNothing_IsEmpty_AndOfACycle_IsNull</code> مستقیم می‌سنجد.)' }
      ],
      see: 'build سبز. <b>آزمون جهش:</b> خط <code>WouldCreateCycle</code> را برداشتم ← تست افتاد.',
      errors: [
        'فقط حلقه‌ی دونفره رد می‌شود ← <code>Sort</code> را روی <code>_edges</code> زدی، نه روی <code>_edges.Append(edge)</code> (سیم نامزد دیده نمی‌شود).',
        '<code>SameNode</code> دیگر لازم نیست؟ ← هنوز لازم است: پیام روشن‌تری می‌دهد، و قبل از <code>Sort</code> ارزان‌تر است.'
      ],
      widgets: ['cycleRules']
    },
    {
      title: 'ارزیابی و مقدار پیش‌فرض', minutes: 7,
      problem: 'ورودیِ بی‌سیم چه بخواند؟ <code>Multiply</code> با ورودی خالی نباید همه‌چیز را صفر کند.',
      options: [
        '<b>خطا:</b> ایمن؛ ولی گراف ناقص هیچ‌وقت نتیجه نمی‌دهد و کاربر نمی‌تواند «کم‌کم» بسازد.',
        '<b>صفر برای همه:</b> ساده؛ ولی <code>Multiply</code> با ورودیِ خالی همه‌چیز را صفر می‌کند.',
        '<b>پیش‌فرض هر سوکت (<code>PortDef.Default</code>):</b> Add: ۰، Multiply: ۱، و ورودی‌های <code>Output</code>: همان مقدارهای <code>GrowthSettings</code>.'
      ],
      choice: 'گزینه‌ی سوم. گراف خالی ← همان درخت پیش‌فرض (تست قرارداد: پیش‌فرض‌ها با <code>GrowthSettings</code> می‌خوانند). هر نوع نود فقط یک <code>Compute</code> دارد که ورودی‌ها را می‌گیرد؛ دانستنِ «چه کسی ورودی را می‌دهد» کار <code>InputsOf</code> است. هر نود فعلاً <b>یک</b> خروجی دارد (شماره‌ی ۰)؛ نود چندخروجی بعداً.',
      code: [
        { file: 'NodeType.cs', place: 'اصلاح در همان فایل (نسخه‌ی پایان درس ۳۰)', src: dd(`
public sealed record PortDef(string Name, PortType Type, double Default = 0); // Default: what an unplugged input reads (lesson 30)

/// <summary>What a kind of node looks like: its name, its ports and (lesson 30) how it computes. Added in lesson 29.</summary>
public sealed record NodeType(string Name, IReadOnlyList<PortDef> Inputs, IReadOnlyList<PortDef> Outputs, Func<double, double[], double>? Compute = null);`),
          why: '<code>Default</code> و <code>Compute</code> دو افزوده‌ی اختیاری‌اند؛ تعریف‌های قدیمی دست‌نخورده کامپایل می‌شوند.' },
        { file: 'NodeType.cs', place: 'در <code>NodeTypes</code>', src: dd(`
public static readonly NodeType Multiply = new("Multiply", [new("A", PortType.Number, 1), new("B", PortType.Number, 1)], [new("Product", PortType.Number)], Compute: (_, i) => i[0] * i[1]); // unplugged = 1, so it does not zero the result`),
          why: 'ورودی‌ها ۱، نه ۰.' },
        { file: 'GraphEvaluator.cs', place: 'فایل تازه: app/TreeMaker.Core/Graph/GraphEvaluator.cs', src: dd(`
public static Dictionary<(int Node, int Port), double> Evaluate(NodeGraph graph)
{
    var values = new Dictionary<(int Node, int Port), double>();
    var order = GraphOrder.Sort(graph.Nodes, graph.Edges) ?? throw new InvalidOperationException("The graph has a cycle."); // Connect prevents it
    foreach (var node in order)
        if (node.Type.Compute is { } compute)
            values[(node.Id, 0)] = compute(node.Value, InputsOf(graph, node, values)); // one output per node, for now
    return values;
}`),
          why: 'به ترتیب بدو؛ مقدار هر خروجی را زیر <code>(نود، سوکت)</code> بگذار.' },
        { file: 'GraphEvaluator.cs', place: 'همان کلاس', src: dd(`
public static double[] InputsOf(NodeGraph graph, Node node, Dictionary<(int Node, int Port), double> values)
    => node.Type.Inputs.Select((port, i) =>
        graph.Edges.FirstOrDefault(e => e.ToNode == node.Id && e.ToPort == i) is { } wire
            ? values[(wire.FromNode, wire.FromPort)] // plugged: the producer ran earlier, thanks to the order
            : port.Default).ToArray();                // unplugged: the port's own default`),
          why: 'سیم هست؟ مقدار تولیدکننده (که طبق ترتیب زودتر اجرا شده). نه؟ پیش‌فرض خود سوکت.' }
      ],
      see: 'build سبز و <b>۱۵۰ تست</b>. مثال: (۲+۳)×۴ = ۲۰ از <code>Evaluate</code>. <b>جهش‌ها:</b> پیش‌فرض Multiply را ۰ کردم ← تست افتاد؛ <code>Math.Clamp</code> در <code>ToSettings</code> را برداشتم ← تست افتاد.',
      errors: [
        '<code>KeyNotFoundException</code> در <code>InputsOf</code> ← ترتیب را رعایت نکرده‌ای (نودی زودتر از تولیدکننده‌اش اجرا شد).',
        'گراف خالی درخت عجیبی می‌دهد ← پیش‌فرض‌های <code>Output</code> با <code>GrowthSettings</code> نمی‌خوانند؛ تست «NothingPlugged» همین را می‌گیرد.'
      ],
      widgets: ['guess30a'],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: ترتیب «قطعی»',
    task: 'تستی بنویس که ثابت کند اگر هیچ سیمی نیست، <code>GraphOrder.Sort</code> نودها را به همان ترتیبی برمی‌گرداند که ساخته شده‌اند (هر بار همین).',
    hints: [
      'سه نود با <code>AddNode</code> بساز و <code>Sort(g.Nodes, g.Edges)</code> را صدا بزن.',
      'خروجی <code>IReadOnlyList&lt;Node&gt;?</code> است؛ با <code>!</code> یا <code>Assert.NotNull</code> بازش کن.',
      '<code>Assert.Equal(g.Nodes.Select(n => n.Id), order.Select(n => n.Id))</code>.'
    ],
    answerFile: 'GraphEvaluationTests.cs',
    answer: dd(`
[Fact]
public void Sort_WithoutWires_KeepsTheCreationOrder()
{
    var g = new NodeGraph();
    for (int i = 0; i < 3; i++) g.AddNode(NodeTypes.Add);
    var order = GraphOrder.Sort(g.Nodes, g.Edges)!;
    Assert.Equal(g.Nodes.Select(n => n.Id), order.Select(n => n.Id));
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود (صف FIFO ترتیب ورود را نگه می‌دارد).'
  },
  quiz: [
    { q: 'چرا ترتیب ساخت (شناسه‌ی نود) برای اجرا کافی نیست؟', o: ['کاربر می‌تواند نود قدیمی را از نود تازه تغذیه کند', 'چون شناسه‌ها تصادفی‌اند', 'چون <code>Dictionary</code> ترتیب ندارد'], a: 0, e: 'ترتیب اجرا از <b>سیم‌ها</b> می‌آید، نه از زمان ساخت.' },
    { q: 'در پایان الگوریتم Kahn، <code>order.Count &lt; nodes.Count</code> یعنی چه؟', o: ['چرخه هست: چند نود برای هم منتظرند', 'نودهای بی‌سیم جا افتاده‌اند', 'گراف خالی است'], a: 0, e: 'نودهای بی‌سیم ورودیِ منتظر ندارند و از اول آماده‌اند؛ آن‌هایی که نیامدند در یک حلقه‌اند.' },
    { q: 'چرا پیش‌فرض ورودی‌های <code>Multiply</code> برابر ۱ است؟', o: ['۱ عنصر خنثای ضرب است: ورودیِ خالی چیزی را عوض نکند', 'چون ۰ در C# <code>null</code> است', 'چون <code>Add</code> هم ۱ دارد'], a: 0, e: 'عنصر خنثی: ۰ برای جمع، ۱ برای ضرب. پیش‌فرض باید «بی‌اثر» باشد.' }
  ],
  summary: [
    '<b>Kahn:</b> نودهای آماده را بردار، سیم‌هایشان را بشمار؛ هم ترتیب می‌دهد هم چرخه را نشان می‌دهد.',
    '<b>یک الگوریتم، دو کاربرد:</b> <code>Connect</code> با <code>Sort</code> روی سیم فرضی چرخه را رد می‌کند.',
    '<b>ورودیِ بی‌سیم = پیش‌فرض سوکت</b> (۰ برای جمع، ۱ برای ضرب)؛ گراف ناقص هم نتیجه می‌دهد.',
    '<b><code>ToSettings</code>:</b> خروجی گراف به <code>GrowthSettings</code> تبدیل می‌شود، با همان بازه‌ی اسلایدرها.'
  ],
  next: 'درس ۳۱: نمایش گراف روی صفحه: چیدمان خودکار، مختصات پورت‌ها، منحنی سیم و <code>ItemsControl</code> روی <code>Canvas</code>.',
  commit: 'lesson-30: graph evaluation (Kahn topological sort, WouldCreateCycle, port defaults, ToSettings), 150 tests',
  tag: 'lesson-30-done',
  verify: [['ok', '✅ build ۰ خطا/۰ هشدار؛ ۱۵۰ تست سبز؛ چهار آزمون جهش (Sort، پیش‌فرض ضرب، بررسی چرخه، Clamp) ← هر کدام تست مربوط را انداخت'], ['ok', '✅ توضیح الگوریتم Kahn و <i>O(V+E)</i> از ویکی‌پدیا خوانده شد'], ['warn', '⚠ هزینه‌ی <code>Sort</code> در هر <code>Connect</code> برای گراف‌های بزرگ اندازه‌گیری نشده']],
  sources: [
    ['Topological sorting — Kahn\'s algorithm، <i>O(V+E)</i> و شرط وجود چرخه (Wikipedia)', 'https://en.wikipedia.org/wiki/Topological_sorting', 'ok'],
    ['Records و <code>with</code> (برای <code>PortDef</code>/<code>NodeType</code>) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/record', 'ok']
  ]
},

{
  id: 31, title: 'ویرایشگر ۱: گراف روی صفحه (چیدمان، لنگر پورت، منحنی سیم و <code>ItemsControl</code> روی <code>Canvas</code>)', minutes: 24, safeAfter: 3,
  hook: 'نودها فقط داده‌اند؛ برای دیدن‌شان سه سؤال داریم: هر نود <b>کجا</b> بنشیند؟ سیم دقیقاً از <b>کدام نقطه</b> شروع و تمام شود؟ و <b>چه‌طور</b> WPF هر نود را بکشد؟ در دمو لنگرها را حرکت بده و رشته‌ی مسیر را ببین.',
  hookWidget: 'anchorSim',
  recap: 'درس ۳۰ را مرور کن: ۱) <code>GraphOrder.Sort</code> ترتیب می‌دهد و چرخه را <code>null</code> نشان می‌دهد. ۲) ورودیِ بی‌سیم پیش‌فرض دارد. <details><summary>و از درس ۲۱</summary>هر <code>{TemplateBinding X}</code> یک ویژگی با همان نام می‌خواهد؛ امروز هم هر <code>{Binding X}</code> باید روی یک ViewModel ویژگی‌ای به نام <code>X</code> بیابد (تست آن را می‌گیرد).</details>',
  steps: [
    {
      title: 'چیدمان خودکار: ستون = طولانی‌ترین مسیر', minutes: 6,
      problem: 'وقتی گراف باز می‌شود، نودها باید جایی بنشینند که سیم‌ها از چپ به راست بروند. بر چه اساسی؟',
      options: [
        '<b>همه در یک ردیف به ترتیب شناسه:</b> ساده؛ ولی سیم‌ها به عقب می‌روند و روی هم می‌افتند.',
        '<b>مختصات تصادفی:</b> یکی بدتر: هر بار فرق می‌کند و تکرارناپذیر است.',
        '<b>ستون هر نود = طولانی‌ترین مسیر از یک منبع تا آن:</b> منبع‌ها ستون ۰؛ هر نود یک ستون راست‌تر از همه‌ی تغذیه‌کننده‌هایش. از همان <code>Sort</code> درس ۳۰ استفاده می‌کند.'
      ],
      choice: 'گزینه‌ی سوم. «طولانی‌ترین مسیر»، نه «کوتاه‌ترین»: اگر a→b→c و a→c هم باشد، c باید راستِ b بنشیند، وگرنه سیم b→c به عقب می‌رود. در هر ستون نودها زیر هم می‌نشینند.',
      code: [
        { file: 'GraphLayout.cs', place: 'فایل تازه: app/TreeMaker.Core/Graph/GraphLayout.cs (داخل کلاس ایستا)', src: dd(`
public static Dictionary<int, int> Columns(NodeGraph graph)
{
    var column = new Dictionary<int, int>();
    foreach (var node in GraphOrder.Sort(graph.Nodes, graph.Edges)!) // producers come first, so their columns are already known
        column[node.Id] = graph.Edges.Where(e => e.ToNode == node.Id).Select(e => column[e.FromNode] + 1).DefaultIfEmpty(0).Max();
    return column;
}`),
          why: 'چون ترتیب تولیدکننده‌ها را زودتر می‌دهد، ستون آن‌ها هنگام رسیدن به نود، آماده است. <code>DefaultIfEmpty(0)</code>: منبع = ستون ۰.' },
        { file: 'GraphLayout.cs', place: 'همان کلاس', src: dd(`
public static Dictionary<int, Point2> Place(NodeGraph graph)
{
    var column = Columns(graph);
    var nextY = new Dictionary<int, double>(); // the next free height in each column
    var places = new Dictionary<int, Point2>();
    foreach (var node in graph.Nodes)
    {
        double y = nextY.GetValueOrDefault(column[node.Id]);
        places[node.Id] = new Point2(column[node.Id] * (GraphGeometry.NodeWidth + GraphGeometry.ColumnGap), y);
        nextY[column[node.Id]] = y + GraphGeometry.NodeHeight(node.Type) + GraphGeometry.RowGap;
    }
    return places;
}`),
          why: '<code>nextY</code>: پایین‌ترین جای آزاد هر ستون؛ هر نود زیر قبلی می‌نشیند.' }
      ],
      see: 'build سبز. تست <code>AShortcut_DoesNotPullANodeLeft</code> و تست «هیچ دو نودی روی هم نمی‌افتند» (همه‌ی جفت‌ها). <b>جهش:</b> <code>Max()</code> را <code>Min()</code> کردم ← تست‌ها افتادند.',
      errors: [
        '<code>KeyNotFoundException</code> ← نودی بدون ستون: <code>Sort</code> <code>null</code> داد (چرخه)؛ ولی <code>Connect</code> مانع آن است.',
        'نودها روی هم افتاده‌اند ← <code>nextY</code> را بعد از هر نود بالا نبرده‌ای.'
      ],
      widgets: ['guess31a']
    },
    {
      title: 'هندسه‌ی ثابت: لنگر پورت و منحنی سیم', minutes: 6,
      problem: 'سیم باید از مرکز ردیف پورت شروع شود. این مختصات را از کجا بگیریم؟',
      options: [
        '<b>از درخت بصری بپرس (<code>TransformToAncestor</code>) بعد از اینکه چیده شد:</b> دقیق؛ ولی فقط داخل WPF و بعد از Layout، پس تست‌ناپذیر و پیچیده.',
        '<b>عرض و ارتفاع ردیف‌ها را ثابت کن و با ریاضی حساب کن:</b> لنگر = <code>(x، y + سرایند + ردیف × (شماره + ۰٫۵))</code>. قابل تست و یک جا نوشته می‌شود؛ XAML هم همان ثابت‌ها را می‌خواند (<code>x:Static</code>).'
      ],
      choice: 'گزینه‌ی دوم: <b>یک منبع برای هر عدد.</b> هزینه: نودها ارتفاع پویا ندارند (⚠ اگر روزی متن چندخطی خواستیم، باید برگردیم). سیم هم یک منحنی Bezier مکعبی است: در زبان مسیر WPF <code>M نقطه‌ی‌شروع C کنترل۱ کنترل۲ نقطه‌ی‌پایان</code> (Microsoft Learn، «Path Markup Syntax»). <b>دام:</b> اعداد را باید با <code>InvariantCulture</code> به متن بدهی؛ در بعضی فرهنگ‌ها <code>1.5</code> می‌شود <code>1,5</code> و مسیر خراب می‌شود.',
      code: [
        { file: 'GraphGeometry.cs', place: 'فایل تازه: app/TreeMaker.Core/Graph/GraphGeometry.cs (داخل کلاس ایستا)', src: dd(`
public const double NodeWidth = 150, HeaderHeight = 28, RowHeight = 24, ColumnGap = 70, RowGap = 24;

public static double NodeHeight(NodeType type) => HeaderHeight + RowHeight * Math.Max(type.Inputs.Count, type.Outputs.Count);`),
          why: 'همه‌ی ابعاد یک‌جا. <code>Point2</code> یک <code>record struct</code> کوچک در همین فایل است.' },
        { file: 'GraphGeometry.cs', place: 'ادامه', src: dd(`
// The middle of a port row, on the left edge (inputs) or the right edge (outputs) of the node.
public static Point2 InputAnchor(double x, double y, int index) => new(x, y + HeaderHeight + RowHeight * (index + 0.5));
public static Point2 OutputAnchor(double x, double y, int index) => new(x + NodeWidth, y + HeaderHeight + RowHeight * (index + 0.5));`),
          why: 'ورودی‌ها لبه‌ی چپ، خروجی‌ها لبه‌ی راست.' },
        { file: 'GraphGeometry.cs', place: 'ادامه', src: dd(`
// A Bezier curve in WPF's path mini-language. InvariantCulture: "1,5" in some locales would break the string.
public static string Wire(Point2 a, Point2 b)
{
    double pull = Math.Max(40, Math.Abs(b.X - a.X) / 2); // the handles stick out sideways: the wire leaves and enters horizontally
    return string.Create(CultureInfo.InvariantCulture, $"M {a.X},{a.Y} C {a.X + pull},{a.Y} {b.X - pull},{b.Y} {b.X},{b.Y}");
}`),
          why: '<code>pull</code>: دسته‌ها افقی بیرون می‌آیند؛ سیم افقی خارج و داخل می‌شود. <code>InvariantCulture</code> عمداً.' },
        { file: 'GraphLayoutTests.cs', place: 'فایل تازه: app/TreeMaker.Tests/GraphLayoutTests.cs', src: dd(`
var comma = (CultureInfo)CultureInfo.InvariantCulture.Clone();
comma.NumberFormat.NumberDecimalSeparator = ","; // like de-DE or fa-IR, without needing ICU on the test machine
var old = CultureInfo.CurrentCulture;
try
{
    CultureInfo.CurrentCulture = comma;
    var path = GraphGeometry.Wire(new Point2(1.5, 2.5), new Point2(100.25, 40));
    Assert.StartsWith("M 1.5,2.5 C ", path);
    Assert.EndsWith(" 100.25,40", path);
}
finally { CultureInfo.CurrentCulture = old; }`),
          why: 'فرهنگ ساختگی با ممیز «,» (بدون نیاز به ICU روی ماشین تست) و بعد بازگرداندن.' }
      ],
      see: 'build سبز. <b>جهش:</b> <code>InvariantCulture</code> را به <code>CurrentCulture</code> بدل کردم ← فقط تست فرهنگ افتاد؛ بدون آن تست، این باگ روی لپ‌تاپ من هیچ‌وقت دیده نمی‌شد.',
      errors: [
        'سیم‌ها یک پیکسل از پورت فاصله دارند ← ارتفاع سرایند یا ردیف در XAML با ثابت‌ها فرق دارد؛ باید <code>{x:Static graph:GraphGeometry.RowHeight}</code> باشد، نه عدد ۲۴.',
        'در ویندوز فارسی مسیر کار نمی‌کند ← <code>ToString()</code> بدون فرهنگ استفاده شده.'
      ],
      widgets: []
    },
    {
      title: 'ViewModelهای نود، پورت و سیم', minutes: 6,
      problem: 'View باید برای هر نود X، Y، عنوان و پورت‌ها را ببیند، و وقتی نود حرکت کرد سیم‌هایش تکان بخورند. چه کسی سیم را به‌روز کند؟',
      options: [
        '<b>View در رویداد حرکت، سیم‌ها را پیدا و دستی عوض کند:</b> منطق در code-behind است و تست‌ناپذیر.',
        '<b>هر سیم <code>PathData</code> را از لنگرها محاسبه کند و <code>GraphViewModel</code> به تغییر <code>X</code>/<code>Y</code> گوش دهد:</b> View فقط بایند می‌کند.'
      ],
      choice: 'گزینه‌ی دوم. همان الگوی Push/Observer درس ۱۱: <code>NodeViewModel.X</code> تغییر می‌کند ← <code>GraphViewModel</code> سیم‌های چسبیده به آن نود (و فقط آن‌ها) را <code>Refresh</code> می‌کند. <code>PortViewModel</code> ساده است، چون پورت هیچ‌وقت عوض نمی‌شود؛ فقط جایش (از نود) عوض می‌شود.',
      code: [
        { file: 'GraphViewModels.cs', place: 'فایل تازه: app/TreeMaker.Core/ViewModels/GraphViewModels.cs', src: dd(`
public sealed class PortViewModel(NodeViewModel node, PortDef def, int index, bool isInput)
{
    public NodeViewModel Node { get; } = node;
    public string Name { get; } = def.Name;
    public PortType Type { get; } = def.Type;
    public int Index { get; } = index;
    public bool IsInput { get; } = isInput;

    public Point2 Anchor => IsInput ? GraphGeometry.InputAnchor(Node.X, Node.Y, Index) : GraphGeometry.OutputAnchor(Node.X, Node.Y, Index);
}`),
          why: 'سازنده‌ی اصلی (<code>primary constructor</code>) جای سه ویژگی را می‌گیرد. <code>Anchor</code> هر بار از X و Y نود محاسبه می‌شود: ذخیره‌ی دوباره = هم‌زمان‌نبودن.' },
        { file: 'GraphViewModels.cs', place: 'داخل <code>EdgeViewModel</code> (<code>PathData</code> یک <code>[ObservableProperty]</code> رشته‌ای است)', src: dd(`
public bool Touches(NodeViewModel node) => From.Node == node || To.Node == node;

public void Refresh() => PathData = GraphGeometry.Wire(From.Anchor, To.Anchor);`),
          why: 'سیم خودش می‌داند چه موقع باید دوباره بسازد.' },
        { file: 'GraphViewModels.cs', place: 'داخل <code>GraphViewModel</code>', src: dd(`
private void OnNodePropertyChanged(object? sender, PropertyChangedEventArgs e)
{
    if (e.PropertyName is not (nameof(NodeViewModel.X) or nameof(NodeViewModel.Y))) return;
    foreach (var edge in Edges.Where(x => x.Touches((NodeViewModel)sender!))) edge.Refresh();
}`),
          why: 'فقط <code>X</code> و <code>Y</code> مهم‌اند. <code>nameof</code> یعنی اگر ویژگی را تغییر نام دهی، اینجا هم خطا می‌گیری.' }
      ],
      see: 'build سبز و <b>۱۵۷ تست</b> (۱۵۰ + ۷). تست‌ها: هر نود یک VM و هر سیم یک VM؛ سیم تا لنگر مقصد می‌رسد؛ حرکت یک نود فقط سیم‌های همان را عوض می‌کند. تست <code>BindingPathTests</code> حالا روی چند ViewModel می‌گردد (ضعف: یک مسیر اگر در <i>هر</i> ViewModel باشد قبول است).',
      errors: [
        'سیم‌ها حرکت نمی‌کنند ← <code>vm.PropertyChanged += …</code> را فراموش کرده‌ای (درس ۱۱: <code>-=</code> و <code>+=</code> عادت‌اند).',
        '<code>partial property</code> خطا می‌دهد ← کلاس <code>partial</code> نیست.'
      ],
      widgets: []
    },
    {
      title: 'XAML: <code>ItemsControl</code> با <code>Canvas</code>، یک پنجره و DI', minutes: 6,
      problem: 'N نود و M سیم را چه‌طور در XAML بکشیم، وقتی N و M را فقط ViewModel می‌داند؟',
      options: [
        '<b>در code-behind عنصر بسازیم:</b> کار می‌کند؛ ولی View دوباره منطق می‌شود.',
        '<b><code>ItemsControl</code> با <code>ItemsPanel = Canvas</code> و <code>DataTemplate</code>:</b> هر آیتم یک <code>ContentPresenter</code> می‌گیرد؛ <code>Canvas.Left/Top</code> را روی آن با Binding به X و Y می‌بندیم.'
      ],
      choice: 'گزینه‌ی دوم. لایه‌ی سیم‌ها <b>زیر</b> لایه‌ی نودها است (فرزند بعدی روی قبلی کشیده می‌شود)، و (احتیاطاً) <code>IsHitTestVisible="False"</code> دارد. ⚠ این‌که <code>Data="{Binding PathData}"</code> متن را خودکار به <code>Geometry</code> تبدیل می‌کند و ظاهر نهایی را روی ویندوز ندیدم؛ از الگوی رایج WPF است نه از آزمایش.',
      code: [
        { file: 'GraphView.xaml', place: 'فایل تازه: app/TreeMaker/Controls/GraphView.xaml (لایه‌ی سیم‌ها)', src: dd(`
<ItemsControl ItemsSource="{Binding Edges}" IsHitTestVisible="False">
    <ItemsControl.ItemsPanel>
        <ItemsPanelTemplate><Canvas /></ItemsPanelTemplate>
    </ItemsControl.ItemsPanel>
    <ItemsControl.ItemTemplate>
        <DataTemplate>
            <Path Data="{Binding PathData}" Stroke="{DynamicResource Brush.Wire}" StrokeThickness="2" />
        </DataTemplate>
    </ItemsControl.ItemTemplate>`),
          why: 'هر سیم یک <code>Path</code> است؛ مختصاتش مطلق است، پس به <code>Left/Top</code> نیاز ندارد.' },
        { file: 'GraphView.xaml', place: 'لایه‌ی نودها', src: dd(`
<ItemsControl ItemsSource="{Binding Nodes}">
    <ItemsControl.ItemsPanel>
        <ItemsPanelTemplate><Canvas /></ItemsPanelTemplate>
    </ItemsControl.ItemsPanel>
    <!-- ItemsControl wraps every item in a ContentPresenter; Canvas.Left/Top on it place the node. -->
    <ItemsControl.ItemContainerStyle>
        <Style TargetType="ContentPresenter">
            <Setter Property="Canvas.Left" Value="{Binding X}" />
            <Setter Property="Canvas.Top" Value="{Binding Y}" />
        </Style>
    </ItemsControl.ItemContainerStyle>`),
          why: 'قلب کار: <code>Canvas.Left</code> و <code>Canvas.Top</code> به X و Y بسته شده‌اند.' },
        { file: 'CompositionRoot.cs', place: 'داخل <code>AddTreeMakerCore</code>', src: dd(`
.AddSingleton(_ => GraphSamples.Tree()).AddSingleton<GraphViewModel>(); // the editor's graph and its ViewModel: one of each, they hold state`),
          why: 'گراف و ViewModel آن <b>Singleton</b>اند چون حالت دارند (قاعده‌ی درس ۲۲: بی‌حالت = Transient).' },
        { file: 'App.xaml.cs', place: 'داخل <code>OnStartup</code>', src: dd(`
_services.GetRequiredService<GraphWindow>().Show(); // the node editor, in its own window (lesson 31)`),
          why: 'پنجره‌ی ویرایشگر کنار پنجره‌ی اصلی باز می‌شود؛ <code>GraphWindow</code> فقط <code>DataContext</code> را می‌گذارد.' }
      ],
      see: 'build ۰ خطا/۰ هشدار (<code>-p:EnableWindowsTargeting=true</code>)، ۱۵۷ تست. <b>باید ببینی (🧪 روی ویندوز، دیده نشد ⚠):</b> پنجره‌ی دوم با ۵ نود در سه ستون، و سیم‌های منحنی از لبه‌ی راست خروجی‌ها به لبه‌ی چپ ورودی‌ها. در ابتدا نود ۴۵ زیر ۲ و ۳ و Output در ستون سوم است.',
      errors: [
        'پنجره خالی است ← <code>DataContext</code> نیامده یا <code>GraphViewModel</code> در DI نیست (<code>ValidateOnBuild</code> زودتر خبر می‌دهد).',
        'همه‌ی نودها گوشه‌ی بالا-چپ‌اند ← <code>ItemContainerStyle</code> روی <code>ContentPresenter</code> نیست، یا <code>Canvas.Left</code> با <code>Left</code> ساده نوشته شده.',
        'تست <code>EveryBindingInTheAppXaml…</code> می‌افتد ← یک <code>{Binding Name}</code> نامش در هیچ ViewModelی نیست.'
      ],
      widgets: [],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: سیم از لنگر «خروجی» شروع می‌شود',
    task: 'تستی بنویس که برای <b>هر</b> سیم در <code>GraphViewModel</code> ثابت کند رشته‌ی <code>PathData</code> با <code>M x,y</code> لنگرِ پورت خروجیِ همان سیم شروع می‌شود.',
    hints: [
      '<code>new GraphViewModel(GraphSamples.Tree())</code> و حلقه روی <code>vm.Edges</code>.',
      'لنگر مبدأ: <code>e.From.Anchor</code> (<code>X</code> و <code>Y</code>).',
      '<code>Assert.StartsWith($"M {a.X},{a.Y} C ", e.PathData)</code>.'
    ],
    answerFile: 'GraphLayoutTests.cs',
    answer: dd(`
[Fact]
public void EveryWire_StartsAtItsOutputAnchor()
{
    var vm = new GraphViewModel(GraphSamples.Tree());
    foreach (var e in vm.Edges)
    {
        var a = e.From.Anchor;
        Assert.StartsWith($"M {a.X},{a.Y} C ", e.PathData);
    }
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود. (نکته: اعداد لنگر اینجا صحیح‌اند؛ <code>$"…"</code> با فرهنگ جاری می‌نویسد، پس اگر لنگرها اعشاری شوند این تست به فرهنگ وابسته می‌شود. تمرین بعدی: آن را با <code>InvariantCulture</code> محکم کن.)'
  },
  quiz: [
    { q: 'چرا نودی که هم از b و هم مستقیم از a تغذیه می‌شود، راستِ <b>b</b> می‌نشیند؟', o: ['ستون = طولانی‌ترین مسیر؛ وگرنه سیم b→آن نود به عقب می‌رفت', 'چون b شناسه‌ی بزرگ‌تری دارد', 'چون <code>Min()</code> سریع‌تر است'], a: 0, e: 'طولانی‌ترین مسیر تضمین می‌کند هر سیم از چپ به راست برود.' },
    { q: 'چرا مسیر سیم با <code>InvariantCulture</code> ساخته می‌شود؟', o: ['در بعضی فرهنگ‌ها ممیز «,» است و رشته‌ی مسیر خراب می‌شود', 'چون <code>double</code> بدون آن نمی‌چاپد', 'برای سرعت'], a: 0, e: 'زبان مسیر WPF همیشه نقطه می‌خواهد؛ رشته‌ی «برای ماشین» با فرهنگ ناوردا ساخته می‌شود، رشته‌ی «برای آدم» با فرهنگ جاری.' },
    { q: 'چرا لایه‌ی سیم‌ها <b>پیش از</b> لایه‌ی نودها در <code>Grid</code> آمده؟', o: ['فرزند بعدی روی قبلی کشیده می‌شود: نودها روی سیم‌ها می‌افتند و کلیک را اول می‌گیرند', 'چون <code>Path</code> باید حتماً اول بیاید', 'برای سرعت کشیدن'], a: 0, e: 'ترتیب فرزندان در یک <code>Grid</code> = ترتیب کشیدن (Z). <code>IsHitTestVisible="False"</code> هم احتیاط اضافه است.' }
  ],
  summary: [
    '<b>ستون = طولانی‌ترین مسیر:</b> سیم‌ها از چپ به راست؛ از همان <code>Sort</code>.',
    '<b>هندسه‌ی ثابت = عدد در یک جا:</b> لنگرها با ریاضی، و XAML همان ثابت‌ها را با <code>x:Static</code> می‌خواند؛ تست‌پذیر.',
    '<b>مسیر سیم برای ماشین است:</b> <code>InvariantCulture</code>، و تست با فرهنگ ممیزدار.',
    '<b><code>ItemsControl</code> + <code>Canvas</code> + <code>DataTemplate</code>:</b> ViewModel می‌داند چند نود هست؛ View فقط می‌کشد.'
  ],
  next: 'درس ۳۲: ویرایشگر ۲. جابه‌جایی نودها با <code>Thumb</code>، کشیدن سیم از پورتی به پورت دیگر (<code>CaptureMouse</code> و <code>HitTest</code>) و پیام «چرا نشد».',
  commit: 'lesson-31: node editor view (GraphLayout, GraphGeometry, graph ViewModels, GraphView on a Canvas, GraphWindow), 157 tests',
  tag: 'lesson-31-done',
  verify: [['ok', '✅ build ۰ خطا/۰ هشدار؛ ۱۵۷ تست سبز؛ جهش‌ها (Max→Min، فرهنگ) ← تست مربوط افتاد'], ['ok', '✅ «Path Markup Syntax» (دستورهای <code>M</code> و <code>C</code>) از Microsoft Learn خوانده شد'], ['warn', '⚠ اجرای WPF روی ویندوز دیده نشد: ظاهر نودها، تطبیق دقیق لنگر با دایره‌ی پورت، تبدیل متن به <code>Geometry</code> در Binding'], ['warn', '⚠ <code>ItemsControl</code> با <code>ItemsPanel=Canvas</code>: الگوی رایج WPF؛ صفحه‌ی رسمی جدا باز نشد']],
  sources: [
    ['Path Markup Syntax: <code>M</code> (move) و دستور Bezier مکعبی — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/graphics-multimedia/path-markup-syntax', 'ok'],
    ['Topological sorting (پایه‌ی ستون‌بندی با <code>Sort</code>) — Wikipedia', 'https://en.wikipedia.org/wiki/Topological_sorting', 'ok'],
    ['ItemsControl با Canvas به‌عنوان ItemsPanel: صفحه‌ی رسمی بررسی نشد', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.controls.itemscontrol', 'warn']
  ]
},

{
  id: 32, title: 'ویرایشگر ۲: جابه‌جایی نودها و کشیدن سیم (<code>Thumb</code>، <code>CaptureMouse</code>، <code>HitTest</code>)', minutes: 24, safeAfter: 2,
  hook: 'حالا گراف را می‌بینی؛ می‌خواهیم با موس عوضش کنیم: نود را بکشی و از یک پورت سیمی به پورت دیگر بکشی. سؤال طراحی: «قاعده‌ی ژست» (این ژست یعنی چه؟) کجا باشد؟ جواب: در ViewModel و تست‌پذیر؛ View فقط می‌گوید «موس اینجا بود». دمو را بکش.',
  hookWidget: 'dragSim',
  recap: 'درس ۳۱ را مرور کن: ۱) لنگر پورت با ریاضی حساب می‌شود و سیم یک Bezier است. ۲) <code>GraphViewModel</code> با شنیدن <code>X</code>/<code>Y</code>، سیم‌های همان نود را <code>Refresh</code> می‌کند. <details><summary>و از درس ۲۹</summary><code>Connect</code> یک enum با دلیل برمی‌گرداند؛ امروز آن دلیل به متن می‌رسد.</details>',
  steps: [
    {
      title: 'جابه‌جایی: <code>Thumb</code> و <code>MoveBy</code>', minutes: 7,
      problem: 'سرایند نود را می‌کشیم و نود باید حرکت کند. چه کسی فاصله‌ی موس را می‌شمارد؟',
      options: [
        '<b>خودمان:</b> <code>MouseDown</code> + <code>CaptureMouse</code> + <code>MouseMove</code> + حساب تفاضل + <code>MouseUp</code>. کنترل کامل، کد زیاد.',
        '<b><code>Thumb</code>:</b> کنترل آماده که با فشردن دکمه موس را <i>خودش</i> می‌گیرد (capture) و <code>DragDelta</code> با <code>HorizontalChange</code> و <code>VerticalChange</code> می‌دهد (Microsoft Learn).'
      ],
      choice: 'گزینه‌ی دوم برای حرکت نود. فقط یک سؤال می‌ماند: «از لبه‌ی بوم بیرون نرود». این قاعده در <code>NodeViewModel.MoveBy</code> است، نه در رویداد؛ پس تست می‌شود. رویداد فقط می‌گوید «این‌قدر کشیده شد».',
      code: [
        { file: 'GraphView.xaml', place: 'جای سرایند نود (پیش‌تر یک <code>Border</code> بود)', src: dd(`
<Thumb Height="{x:Static graph:GraphGeometry.HeaderHeight}" Cursor="SizeAll" DragDelta="OnNodeDragDelta">
    <Thumb.Template>
        <ControlTemplate TargetType="Thumb">
            <Border CornerRadius="4,4,0,0" Background="{DynamicResource Brush.NodeHeader}">
                <TextBlock Margin="8,0" FontWeight="SemiBold" Text="{Binding Caption}"
                           Foreground="{DynamicResource Brush.Text}" />
            </Border>
        </ControlTemplate>
    </Thumb.Template>
</Thumb>`),
          why: '<code>Thumb.Template</code> همان ظاهر قبلی را می‌دهد؛ ولی حالا کشیده می‌شود. (<code>{Binding Caption}</code> درون قالب هم <code>DataContext</code> نود را به ارث می‌برد.)' },
        { file: 'GraphView.xaml.cs', place: 'داخل <code>GraphView</code>', src: dd(`
private void OnNodeDragDelta(object sender, DragDeltaEventArgs e)
{
    if (((FrameworkElement)sender).DataContext is NodeViewModel node) node.MoveBy(e.HorizontalChange, e.VerticalChange);
}`),
          why: 'کل کار View: ViewModel را از <code>DataContext</code> پیدا کن و بگو.' },
        { file: 'GraphViewModels.cs', place: 'داخل <code>NodeViewModel</code>', src: dd(`
public void MoveBy(double dx, double dy) // never past the top-left corner of the canvas
{
    X = Math.Max(0, X + dx);
    Y = Math.Max(0, Y + dy);
}`),
          why: 'قاعده‌ی «نه بیرون از بوم» اینجاست. <code>X</code> و <code>Y</code> که عوض شوند، <code>Canvas.Left/Top</code> و سیم‌ها خودکار دنبال می‌آیند (درس ۳۱).' }
      ],
      see: 'build سبز. تست <code>MoveBy_StopsAtTheCorner_AndBendsTheWires</code>. (🧪 روی ویندوز دیده نشد ⚠: کشیدن نرم، نشانگر <code>SizeAll</code>.)',
      errors: [
        'نود بعد از رها کردن می‌پرد ← به‌جای <code>+=</code> (تفاضل)، مختصات مطلق موس را در <code>X</code> گذاشته‌ای؛ <code>DragDelta</code> تفاضل است.',
        '<code>Thumb</code> با قالب خالی دیده نمی‌شود ← بدون <code>Template</code> یا <code>Background</code>، چیزی برای کلیک نمی‌ماند.'
      ],
      widgets: []
    },
    {
      title: 'قاعده‌ی ژست در ViewModel: <code>TryConnect</code> و پیام', minutes: 8,
      problem: 'کاربر از پورتی به پورتی کشید؛ ممکن است از ورودی به خروجی کشیده باشد، یا از خروجی به خروجی. و وقتی <code>Connect</code> «نه» گفت، به کاربر چه بگوییم؟',
      options: [
        '<b>View مستقیم <code>graph.Connect</code> را صدا بزند:</b> View باید جهت را بداند و سیم را هم به <code>Edges</code> بیفزاید؛ دو جا باید هم‌سو بمانند.',
        '<b><code>GraphViewModel.TryConnect(a, b)</code>:</b> جهت را درست می‌کند، از مدل می‌پرسد، متن را می‌نویسد و فقط در صورت <code>Ok</code> سیم می‌افزاید.'
      ],
      choice: 'گزینه‌ی دوم. متن‌ها در <code>ConnectMessages.Describe</code> و با <code>switch</code> بدون راه‌فرار هستند: مقدار تازه‌ی enum بدون پیام، فوراً در یک <b>تست قرارداد</b> می‌افتد (همان فکر درس ۲۷: هر مقدار تازه = یک شاخه + تست). سیاست «ورودی پر است» را مدل نمی‌گیرد؛ ما پیام می‌دهیم و با دوبار کلیک روی ورودی می‌شود سیم را پاک کرد.',
      code: [
        { file: 'ConnectMessages.cs', place: 'فایل تازه: app/TreeMaker.Core/Graph/ConnectMessages.cs', src: dd(`
public static string Describe(ConnectResult result) => result switch
{
    ConnectResult.Ok => "Connected.",
    ConnectResult.UnknownPort => "That port does not exist.",
    ConnectResult.SameNode => "A node cannot feed itself.",
    ConnectResult.TypeMismatch => "These ports carry different kinds of values.",
    ConnectResult.InputTaken => "That input already has a wire. Double-click it to remove the wire.",
    ConnectResult.WouldCreateCycle => "That wire would make a loop.",
    _ => throw new ArgumentOutOfRangeException(nameof(result)), // a new ConnectResult without a message fails a test, not the user
};`),
          why: 'خط آخر (<code>_ =&gt; throw</code>) باعث می‌شود پیام فراموش‌شده یک <i>تست</i> بیندازد، نه کاربر را گیج کند.' },
        { file: 'GraphViewModels.cs', place: 'داخل <code>GraphViewModel</code> (که حالا <code>partial</code> و <code>ObservableObject</code> است و <code>Status</code> دارد)', src: dd(`
public bool TryConnect(PortViewModel a, PortViewModel b)
{
    if (a.IsInput == b.IsInput) { Status = ConnectMessages.SameSide; return false; }
    var (from, to) = a.IsInput ? (b, a) : (a, b); // the user may drag in either direction
    var result = _graph.Connect(from.Node.Id, from.Index, to.Node.Id, to.Index); // the model decides; we only report
    Status = ConnectMessages.Describe(result);
    if (result != ConnectResult.Ok) return false;
    Edges.Add(new EdgeViewModel(from, to));
    return true;
}`),
          why: '<code>(from, to) = a.IsInput ? (b, a) : (a, b)</code>: کاربر از هر طرف می‌کشد؛ مدل جهت را در امضا دارد.' },
        { file: 'GraphViewModels.cs', place: 'همان کلاس', src: dd(`
public bool Disconnect(PortViewModel input)
{
    var wire = Edges.FirstOrDefault(e => e.To == input);
    if (wire is null || !_graph.Disconnect(new Edge(wire.From.Node.Id, wire.From.Index, input.Node.Id, input.Index))) return false;
    Edges.Remove(wire);
    Status = "Wire removed.";
    return true;
}`),
          why: 'مدل را عوض کن، بعد نما را. اگر مدل «نه» گفت، نما را دست نزن.' }
      ],
      see: 'build سبز و <b>۱۶۴ تست</b> (۱۵۷ + ۷). <b>جهش‌ها:</b> جابه‌جایی جهت را برداشتم ← تست «هر دو جهت» افتاد؛ <code>Edges.Remove(wire)</code> را برداشتم ← تست <code>Disconnect</code> افتاد.',
      errors: [
        'سیم در نما هست ولی در مدل نه ← <code>Edges.Add</code> را قبل از بررسی <code>result</code> صدا زده‌ای.',
        '<code>ArgumentOutOfRangeException</code> در <code>Describe</code> ← <code>ConnectResult</code> مقدار تازه گرفته و پیامش را ننوشته‌ای (تست قرارداد همین را می‌گیرد).'
      ],
      widgets: []
    },
    {
      title: 'سیمِ در هوا: <code>BeginWire</code>، <code>CaptureMouse</code> و <code>HitTest</code>', minutes: 9,
      problem: 'کاربر روی پورتی می‌فشارد، موس را می‌کشد و روی پورت دیگری رها می‌کند. ولی رویداد <code>MouseUp</code> به عنصری می‌رسد که <i>زیر موس</i> است، نه آن که فشرده شد. پورت مقصد را چه‌طور بشناسیم؟',
      options: [
        '<b>هر پورت <code>MouseUp</code> را بگیرد:</b> وقتی موس را «گرفته‌ایم» (capture)، رویدادها فقط به گیرنده می‌رسند و پورت مقصد هیچ نمی‌شنود.',
        '<b>یک گیرنده (خود <code>GraphView</code>) موس را بگیرد و موقع رها کردن با <code>VisualTreeHelper.HitTest</code> بپرسد «زیر موس چیست؟»:</b> جواب یک <code>Visual</code> است؛ <code>DataContext</code>اش اگر <code>PortViewModel</code> باشد، همان مقصد است.'
      ],
      choice: 'گزینه‌ی دوم. (Microsoft Learn: <code>CaptureMouse</code> فقط برای عنصر فعال کار می‌کند؛ <code>HitTest(Visual, Point)</code> بالاترین <code>Visual</code> را برمی‌گرداند.) حالت ژست در ViewModel است: <code>BeginWire</code> / <code>MoveWire</code> / <code>EndWire</code> و <code>PendingPath</code> (سیم در هوا). View فقط سه رویداد را ترجمه می‌کند. <b>دام:</b> سیم در هوا زیر لایه‌ی نودهاست و <code>IsHitTestVisible="False"</code> دارد؛ اگر روزی آن را بالای نودها ببری و این را برداری، خودش «بالاترین» می‌شود و رها کردن روی پورت را می‌خورد.',
      code: [
        { file: 'GraphViewModels.cs', place: 'داخل <code>GraphViewModel</code>', src: dd(`
public void BeginWire(PortViewModel start)
{
    _wireStart = start;
    MoveWire(start.Anchor);
}

public void MoveWire(Point2 cursor)
{
    if (_wireStart is not { } s) return;
    PendingPath = s.IsInput ? GraphGeometry.Wire(cursor, s.Anchor) : GraphGeometry.Wire(s.Anchor, cursor); // always drawn left-to-right in meaning
}`),
          why: 'اگر از ورودی شروع شد، منحنی را معکوس می‌کشد تا شکل همیشه «از خروجی به ورودی» باشد.' },
        { file: 'GraphViewModels.cs', place: 'همان کلاس', src: dd(`
public bool EndWire(PortViewModel? target)
{
    var start = _wireStart;
    _wireStart = null;
    PendingPath = GraphGeometry.NoWire;
    if (start is null) return false;
    if (target is null) { Status = ConnectMessages.Dropped; return false; }
    return TryConnect(start, target);
}`),
          why: 'همیشه حالت را پاک می‌کند، حتی اگر رها کردن روی هیچ باشد.' },
        { file: 'GraphView.xaml.cs', place: 'داخل <code>GraphView</code>', src: dd(`
private void OnPortMouseDown(object sender, MouseButtonEventArgs e)
{
    if (((FrameworkElement)sender).DataContext is not PortViewModel port) return;
    e.Handled = true;
    if (e.ClickCount == 2) { if (port.IsInput) Vm.Disconnect(port); return; } // double-click an input: remove its wire
    Vm.BeginWire(port);
    CaptureMouse(); // every mouse event now comes to this control until we release
}
`),
          why: 'فشردن روی پورت: شروع سیم، گرفتن موس. دوبار کلیک روی ورودی: سیمش پاک می‌شود.' },
        { file: 'GraphView.xaml.cs', place: 'همان کلاس', src: dd(`
protected override void OnMouseLeftButtonUp(MouseButtonEventArgs e)
{
    base.OnMouseLeftButtonUp(e);
    if (!IsMouseCaptured) return;
    var hit = VisualTreeHelper.HitTest(Surface, e.GetPosition(Surface))?.VisualHit as FrameworkElement; // what is under the pointer?
    ReleaseMouseCapture();
    Vm.EndWire(hit?.DataContext as PortViewModel); // a port row, or null = dropped on nothing
}
`),
          why: 'اول بپرس زیر موس چیست، بعد رها کن، بعد به ViewModel بگو.' },
        { file: 'GraphView.xaml', place: 'لایه‌ی سیم در هوا (بین سیم‌ها و نودها)', src: dd(`
<Path Data="{Binding PendingPath}" IsHitTestVisible="False" StrokeDashArray="4 3"
      Stroke="{DynamicResource Brush.Accent}" StrokeThickness="2" />
`),
          why: '<code>IsHitTestVisible="False"</code>: برای <code>HitTest</code> نامرئی (و زیر نودها، پس پورت همیشه بالاتر است).' }
      ],
      see: 'build ۰ خطا/۰ هشدار و ۱۶۴ تست. (🧪 <b>دیده نشد ⚠</b>: کشیدن واقعی. باید ببینی: خط‌چینِ آبی که به نشانگر می‌چسبد؛ رها کردن روی پورت ← «Connected.»؛ رها کردن روی دیگری ← پیام دلیل.)',
      errors: [
        'رها کردن روی پورت همیشه «dropped on nothing» می‌دهد ← سیم در هوا بالای نودهاست و <code>IsHitTestVisible="False"</code> ندارد، یا <code>HitTest</code> را روی عنصر اشتباه (نه <code>Surface</code>) زده‌ای.',
        'بعد از رها کردن، موس هنوز گرفته است ← <code>ReleaseMouseCapture()</code> را صدا نزده‌ای.'
      ],
      widgets: ['order32', 'guess32a'],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: پیام چرخه از راه ViewModel',
    task: 'دو نود Add بساز، <code>a→b</code> را با <code>vm.TryConnect</code> وصل کن، و بعد <code>b→a</code> را: ثابت کن نتیجه <code>false</code> است، پیام همان <code>Describe(WouldCreateCycle)</code> است و فقط یک سیم هست.',
    hints: [
      'از الگوی <code>Fresh()</code> استفاده نکن (Number و Add)؛ این بار دو <code>Add</code> لازم داری: <code>new GraphViewModel(g)</code> بعد از ساختن نودها.',
      '<code>vm.Nodes[0].Outputs[0]</code> و <code>vm.Nodes[1].Inputs[0]</code>؛ برای حلقه: <code>vm.Nodes[1].Outputs[0]</code> به <code>vm.Nodes[0].Inputs[0]</code>.',
      '<code>Assert.Equal(ConnectMessages.Describe(ConnectResult.WouldCreateCycle), vm.Status)</code>.'
    ],
    answerFile: 'GraphEditingTests.cs',
    answer: dd(`
[Fact]
public void ALoopThroughTheViewModel_IsRefusedWithItsMessage()
{
    var g = new NodeGraph();
    g.AddNode(NodeTypes.Add);
    g.AddNode(NodeTypes.Add);
    var vm = new GraphViewModel(g);
    Assert.True(vm.TryConnect(vm.Nodes[0].Outputs[0], vm.Nodes[1].Inputs[0]));
    Assert.False(vm.TryConnect(vm.Nodes[1].Outputs[0], vm.Nodes[0].Inputs[0]));
    Assert.Equal(ConnectMessages.Describe(ConnectResult.WouldCreateCycle), vm.Status);
    Assert.Single(vm.Edges);
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.'
  },
  quiz: [
    { q: 'چرا قاعده‌ی «از لبه‌ی بوم بیرون نرو» در <code>MoveBy</code> است و نه در رویداد <code>DragDelta</code>؟', o: ['تا بدون WPF و با تست واحد سنجیده شود', 'چون رویداد مختصات منفی نمی‌دهد', 'چون <code>Thumb</code> آن را ممنوع کرده'], a: 0, e: 'قاعده در ViewModel بماند؛ View فقط خبر بدهد. همان جداسازی نگرانی‌های درس ۶.' },
    { q: 'وقتی <code>CaptureMouse</code> فعال است، چرا پورت مقصد <code>MouseUp</code> نمی‌شنود؟', o: ['رویدادها فقط به عنصر گیرنده می‌رسند؛ مقصد را با <code>HitTest</code> پیدا می‌کنیم', 'چون پورت <code>IsEnabled=False</code> است', 'چون <code>MouseUp</code> فقط روی دکمه‌ها است'], a: 0, e: 'Capture یعنی «همه‌ی رویدادهای موس را به من بده»؛ پس باید خودمان بپرسیم زیر موس چه بود.' },
    { q: 'اگر یک مقدار تازه به <code>ConnectResult</code> اضافه شود و پیامش را ننویسیم، چه چیزی اول خبر می‌دهد؟', o: ['تست قرارداد <code>EveryConnectResult_HasItsOwnMessage</code>', 'کاربر، با پیام خالی', 'کامپایلر، همیشه با خطا'], a: 0, e: 'یک <code>switch</code> با <code>_ =&gt; throw</code> و تست روی همه‌ی مقدارهای enum: «فراموشی» را به تست می‌دهد، نه به کاربر.' }
  ],
  summary: [
    '<b><code>Thumb</code></b> حرکت و capture را خودش انجام می‌دهد؛ ما فقط <code>MoveBy</code> را صدا می‌زنیم.',
    '<b>قاعده‌ی ژست در ViewModel:</b> <code>TryConnect</code> جهت را درست می‌کند، از مدل می‌پرسد، پیام می‌نویسد.',
    '<b>سیم در هوا حالت است:</b> <code>BeginWire</code>/<code>MoveWire</code>/<code>EndWire</code>؛ View فقط رویدادها را ترجمه می‌کند.',
    '<b>Capture + HitTest:</b> گیرنده‌ی واحد، و موقع رها کردن می‌پرسیم زیر موس چیست؛ سیم در هوا نامرئی برای HitTest.'
  ],
  next: 'درس ۳۳: مقدار پورت‌ها. حالا که <code>Number</code> و <code>Vector3</code> داریم، «مقدار» چه باشد: کلاس پایه یا <b>union</b> جدید C# 15؟',
  commit: 'lesson-32: node editor interaction (Thumb drag, TryConnect/Disconnect, ConnectMessages, wire in the air with CaptureMouse and HitTest), 164 tests',
  tag: 'lesson-32-done',
  verify: [['ok', '✅ build ۰ خطا/۰ هشدار؛ ۱۶۴ تست سبز؛ سه جهش (جهت، <code>Edges.Remove</code>، Clamp) ← تست مربوط افتاد'], ['ok', '✅ <code>Thumb.DragDelta</code>، <code>CaptureMouse</code> و <code>VisualTreeHelper.HitTest</code> از Microsoft Learn بررسی شد'], ['warn', '⚠ هیچ‌کدام از ژست‌ها روی ویندوز اجرا نشد (کشیدن، دوبار کلیک، رها کردن روی پورت)'], ['warn', '⚠ دوبار کلیک روی پورت ورودی: کلیک اول یک سیم کوتاه روی خودش می‌سازد و پیام «Connect an output…» می‌دهد؛ بعد دومی سیم را پاک می‌کند (از منطق کد؛ ندیده‌ام)']],
  sources: [
    ['Thumb.DragDelta؛ Thumb هنگام فشردن، capture می‌گیرد — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.controls.primitives.thumb.dragdelta', 'ok'],
    ['UIElement.CaptureMouse: فقط برای عنصر فعال — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.uielement.capturemouse', 'ok'],
    ['VisualTreeHelper.HitTest(Visual, Point) و <code>VisualHit</code> — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/api/system.windows.media.visualtreehelper.hittest', 'ok']
  ]
},

{
  id: 33, title: 'مقدار پورت: <code>union</code> در C# 15 یا کلاس پایه؟ (جدید)', minutes: 22, safeAfter: 2,
  hook: 'تا حالا هر سیم یک <code>double</code> می‌برد. حالا نودی داریم که <b>بردار</b> می‌سازد (<code>Vector</code>) و نودی که طول بردار را می‌دهد (<code>Length</code>)؛ پس مقدارِ یک سیم یا عدد است یا بردار. «یا این یا آن» را در C# چگونه بنویسیم؟ در دمو ببین وقتی نوع سومی بیاید هر طراحی چه می‌گوید.',
  hookWidget: 'caseSim',
  recap: 'درس ۳۲ را مرور کن: ۱) قاعده‌ی ژست در ViewModel است و View فقط ترجمه می‌کند. ۲) <code>switch</code> با <code>_ =&gt; throw</code> و تست روی همه‌ی مقدارهای enum، فراموشی را به تست می‌دهد. <details><summary>و از درس ۲۷</summary>«حالت‌های ناسازگار = enum با switch» همین فکر است؛ امروز نسخه‌ی «مقدارِ داده‌دار» آن را می‌بینیم.</details>',
  steps: [
    {
      title: 'مسئله: مقدارِ «یا این یا آن»', minutes: 7,
      problem: '<code>Compute</code> الان <code>double</code> می‌دهد. نود <code>Vector</code> یک <code>Vector3</code> می‌دهد. مقدار سیم را چه نوعی بگیریم؟',
      options: [
        '<b><code>object</code>:</b> هر چیزی در آن می‌رود؛ ولی هر جا باید <code>is</code>/کست بنویسی و کسی نمی‌گوید «حالت سومی هم هست».',
        '<b>کلاس پایه‌ی <code>PortValue</code> با <code>NumberValue</code> و <code>VectorValue</code>:</b> شناخته‌شده؛ ولی <code>double</code> و <code>Vector3</code> را باید در کلاس بپیچیم، و <i>هر</i> <code>switch</code> مجبور به <code>_ =&gt;</code> است (کلاس‌ها «باز»اند؛ هر کسی می‌تواند زیرکلاس بسازد) که حالت تازه را بی‌صدا می‌بلعد.',
        '<b><code>union PortValue(double, Vector3)</code> (جدید، C# 15):</b> مجموعه‌ی بسته؛ <code>double</code> و <code>Vector3</code> همین‌طور که هستند؛ <code>switch</code> بدون <code>_</code> و با خطای «کدام حالت جا افتاد».'
      ],
      choice: 'گزینه‌ی سوم. <span class="muted">(برچسب «جدید»: C# 15 برای پروژه‌های <code>net11.0</code> پیش‌فرض است؛ نیازی به <code>LangVersion</code> نیست — Microsoft Learn.)</span> هزینه: اعلان <code>union</code> مقدار را در یک فیلد <code>object?</code> نگه می‌دارد؛ پس <code>double</code> <b>boxing</b> می‌شود (یک تخصیص). برای ارزیابی گراف‌های کوچک ناچیز است؛ برای مسیر داغ، Learn نسخه‌ی دستی بدون boxing دارد (⚠ نیازموده‌ام).',
      code: [
        { file: 'PortValue.cs', place: 'فایل تازه: app/TreeMaker.Core/Graph/PortValue.cs', src: dd(`
public union PortValue(double, Vector3)`),
          why: 'یک خط: دو حالت. تبدیل ضمنی از <code>double</code> و از <code>Vector3</code> خودکار ساخته می‌شود.' },
        { file: 'PortValueTests.cs', place: 'فایل تازه: app/TreeMaker.Tests/PortValueTests.cs (داخل تست)', src: dd(`
PortValue a = 2.5;                    // a double converts implicitly
PortValue b = new Vector3(1, 2, 3);   // so does a Vector3
Assert.Equal("number", a switch { double => "number", Vector3 => "vector" });
Assert.Equal("vector", b switch { double => "number", Vector3 => "vector" });`),
          why: 'بدون <code>_</code>: اگر حالت سومی بیاید، این <code>switch</code> هشدار می‌دهد و می‌گوید کدام الگو جا افتاده.' }
      ],
      see: 'build سبز (هنوز کسی <code>PortValue</code> را به کار نمی‌برد). <b>آزمایش خودم:</b> با یک union سه‌حالته (<code>string</code> هم) و <code>switch</code> دوحالته ← هشدار <code>CS8509</code> که می‌گوید «الگوی <code>string</code> پوشش داده نشده». با کلاس پایه‌ی باز، همان <code>switch</code> فقط می‌گفت «<code>_</code>» (چیز مفیدی نمی‌گفت).',
      errors: [
        '<code>union</code> کلیدواژه نیست ← پروژه‌ات به <code>net11.0</code> اشاره نمی‌کند (یا SDK قدیمی است). <code>dotnet --version</code> را ببین.',
        'هشدار <code>CS8509</code> فقط برای <code>string</code> و کلاس باز بود ← برای union با حالت‌های <code>double</code>/<code>Vector3</code> کاملاً ساکت است؛ همین خوب است.'
      ],
      widgets: []
    },
    {
      title: 'قرارداد: <code>Number</code>، <code>Vector</code> و دامِ <code>default</code>', minutes: 8,
      problem: 'نود <code>Add</code> عدد می‌خواهد. اگر یک بردار برسد چه شود؟ و یک <code>struct</code> همیشه یک مقدار <code>default</code> هم دارد…',
      options: [
        '<b>بی‌صدا صفر برگردان:</b> برنامه نمی‌افتد؛ ولی خطا (گرافِ نادرست) پنهان می‌شود.',
        '<b>استثنای واضح:</b> <code>Connect</code> قبلاً نوع‌ها را سنجیده؛ پس رسیدن بردار به ورودی عددی یک <i>باگ</i> است و باید بلند بگوید.'
      ],
      choice: 'گزینه‌ی دوم: ویژگی‌های <code>Number</code> و <code>Vector</code>. <b>دام (در تست خودم دیدم):</b> union یک <code>struct</code> است؛ <code>default(PortValue)</code> هیچ حالتی ندارد (<code>Value</code> برابر <code>null</code>). <code>switch</code> بدون حالت <code>null</code> برای حالت‌های غیرتهی <b>هشدار نمی‌دهد</b>، ولی در اجرا <code>SwitchExpressionException</code> می‌دهد؛ و اگر پیام استثنای ما <code>{this}</code> را چاپ کند، همان <code>ToString</code> دوباره می‌افتد و تست‌ها ساکت می‌ماندند! راه‌حل: یک شاخه‌ی <code>null =&gt;</code> در <code>ToString</code>.',
      code: [
        { file: 'PortValue.cs', place: 'داخل بدنه‌ی <code>union</code>', src: dd(`
// Connect already refused mismatched wires, so asking for the wrong case here is a bug: say so loudly.
public double Number => this is double d ? d : throw new InvalidOperationException($"Expected a Number, but the value is {this}.");
public Vector3 Vector => this is Vector3 v ? v : throw new InvalidOperationException($"Expected a Vector3, but the value is {this}.");`),
          why: '<code>this is double d</code>: الگو روی <i>محتوای</i> union اعمال می‌شود. خطای واضح، نه صفر.' },
        { file: 'PortValue.cs', place: 'همان‌جا', src: dd(`
public override string ToString() => this switch
{
    double d => $"{d:G}",
    Vector3 v => $"({v.X:G}, {v.Y:G}, {v.Z:G})",
    null => "(empty)", // default(PortValue) holds nothing; without this arm ToString throws
};`),
          why: 'شاخه‌ی <code>null</code> فقط برای حالت <code>default</code>.' },
        { file: 'PortValueTests.cs', place: 'همان فایل (داخل تست)', src: dd(`
PortValue none = default;
Assert.Null(none.Value);
Assert.Equal("(empty)", none.ToString());
Assert.Throws<InvalidOperationException>(() => none.Number);`),
          why: 'اولین نسخه‌ی این تست در اجرا ناپدید می‌شد: <code>ToString</code> می‌انداخت، حتی پیام استثنا را هم نمی‌شد ساخت.' }
      ],
      see: 'build سبز. <b>اگر شاخه‌ی <code>null</code> را برداری:</b> <code>default(PortValue).ToString()</code> ← <code>SwitchExpressionException</code> و (با پیام <code>{this}</code>) استثنای دوم. 🧪 در برنامه‌ی کنسول جدا دیدم.',
      errors: [
        '<code>InvalidOperationException: Expected a Number…</code> ← یک بردار به ورودی عددی رسیده: ببین کدام <code>NodeType</code> نوع خروجی‌اش را اشتباه اعلام کرده (تست قرارداد قدم ۳ می‌گیرد).',
        'تستی «پیدا» می‌شود ولی اجرا نمی‌شود ← همان دام <code>default</code>؛ <code>--output Detailed</code> یا اجرای مستقیم برنامه‌ی تست کمک می‌کند.'
      ],
      widgets: ['guess33a']
    },
    {
      title: 'وصل‌کردن به گراف: <code>Compute</code>، <code>DefaultValue</code> و تست قرارداد', minutes: 7,
      problem: '<code>Compute</code> باید <code>PortValue</code> بدهد، و ورودی‌های بی‌سیمِ برداری هم پیش‌فرض می‌خواهند. و چگونه مطمئن شویم هر نود همان نوعی را می‌دهد که روی پورتش ادعا کرده؟',
      options: [
        '<b>پیش‌فرض را از نوع پورت جدا تعریف کن و برای هر پورت برداری بنویس:</b> دقیق؛ ولی همه‌ی تعریف‌های قدیمی عوض می‌شوند.',
        '<b>همان <code>Default</code> عددی، که پورت برداری آن را در x و y و z پخش می‌کند (مثل <code>vec3(x)</code> در GLSL):</b> تعریف‌های قبلی دست‌نخورده می‌مانند.'
      ],
      choice: 'گزینه‌ی دوم، به‌اضافه‌ی یک <b>تست قرارداد روی همه‌ی انواع نود</b>: <code>Compute</code> را با پیش‌فرض‌ها اجرا کن و ببین نوع خروجی با نوع پورت می‌خواند. تست‌های درس ۳۰ فقط یک تغییر کردند: <code>values[…]</code> ← <code>values[…].Number</code>. این چراغ سبز رفاکتور است.',
      code: [
        { file: 'NodeType.cs', place: 'در <code>PortDef</code> (نسخه‌ی پایان درس ۳۳)', src: dd(`
public sealed record PortDef(string Name, PortType Type, double Default = 0) // Default: what an unplugged input reads (lesson 30)
{
    // One number is enough: a Vector3 port fills x, y and z with it (like GLSL's vec3(x)).
    public PortValue DefaultValue => Type == PortType.Vector3 ? new PortValue(new Vector3((float)Default)) : new PortValue(Default);
}`),
          why: '<code>DefaultValue</code>: از نوع پورت، مقدار درست را می‌سازد.' },
        { file: 'NodeType.cs', place: 'در <code>NodeTypes</code> (دو نود تازه؛ <code>All</code> هم فهرست شش‌تایی می‌شود)', src: dd(`
public static readonly NodeType Vector = new("Vector", [new("X", PortType.Number), new("Y", PortType.Number), new("Z", PortType.Number)], [new("Vector", PortType.Vector3)],
    Compute: (_, i) => new Vector3((float)i[0].Number, (float)i[1].Number, (float)i[2].Number));
public static readonly NodeType Length = new("Length", [new("Vector", PortType.Vector3)], [new("Length", PortType.Number)], Compute: (_, i) => i[0].Vector.Length);
`),
          why: '<code>Vector</code>: سه عدد ← یک بردار. <code>Length</code>: یک بردار ← یک عدد. هیچ <code>switch</code>ی عوض نشد: <b>OCP</b>.' },
        { file: 'PortValueTests.cs', place: 'همان فایل', src: dd(`
foreach (var t in NodeTypes.All.Where(t => t.Compute is not null))
{
    var result = t.Compute!(0, t.Inputs.Select(p => p.DefaultValue).ToArray());
    bool isNumber = result is double;
    Assert.Equal(t.Outputs[0].Type == PortType.Number, isNumber);
}`),
          why: 'اگر کسی نوع خروجی را غلط اعلام کند یا <code>Compute</code> نوع دیگری بدهد، اینجا می‌افتد.' }
      ],
      see: 'build ۰ خطا/۰ هشدار و <b>۱۷۲ تست</b> (۱۶۴ + ۸). مثال: بردار (۱، ۲، ۲) ← <code>Length</code> = ۳. اتصال <code>Number→Length</code> ← <code>TypeMismatch</code>. (ویرایشگر WPF از <code>NodeTypes.All</code> هم‌اکنون نودهای تازه را دارد، ولی منوی افزودن نود نداریم؛ ⚠ دیده نشد.) <b>⚠ هنوز نیازموده:</b> ذخیره‌ی <code>PortValue</code> در JSON (درس ۳۶؛ .NET 11 برای union پشتیبانی دارد، طبق اعلام رسمی).',
      errors: [
        'خطای کامپایل در تست‌های درس ۳۰ ← <code>.Number</code> را در انتهای <code>values[…]</code> نگذاشته‌ای.',
        'تست قرارداد می‌افتد برای <code>Length</code> ← <code>i[0].Vector.Length</code> یک <code>float</code> است؛ تبدیل ضمنی به union از <code>float</code> → <code>double</code> کار می‌کند، ولی ببین پورت خروجی <code>Number</code> باشد.'
      ],
      widgets: ['guess33b'],
      safe: true
    }
  ],
  exercise: {
    title: 'تمرین: بردار (۳، ۴، ۰) طولش ۵ است',
    task: 'گرافی با سه <code>Number</code> (۳، ۴، ۰) به نود <code>Vector</code> و آن به <code>Length</code> بساز و ثابت کن خروجی <code>Length</code> برابر ۵ است.',
    hints: [
      'سه نود <code>Number</code> با <code>AddNode(NodeTypes.Number, مقدار)</code>.',
      '<code>g.Connect(number.Id, 0, vector.Id, i)</code> برای i = ۰، ۱، ۲؛ و بعد <code>Vector → Length</code>.',
      '<code>GraphEvaluator.Evaluate(g)[(length.Id, 0)].Number</code> را با <code>Assert.Equal(5, …, 1e-6)</code> بسنج (<code>float</code> در <code>Length</code> است).'
    ],
    answerFile: 'PortValueTests.cs',
    answer: dd(`
[Fact]
public void ThreeFourZero_HasLengthFive()
{
    var g = new NodeGraph();
    var v = g.AddNode(NodeTypes.Vector);
    var len = g.AddNode(NodeTypes.Length);
    double[] parts = [3, 4, 0];
    for (int i = 0; i < 3; i++)
        g.Connect(g.AddNode(NodeTypes.Number, parts[i]).Id, 0, v.Id, i);
    g.Connect(v.Id, 0, len.Id, 0);
    Assert.Equal(5, GraphEvaluator.Evaluate(g)[(len.Id, 0)].Number, 1e-6);
}`),
    answerNote: 'تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.'
  },
  quiz: [
    { q: 'چرا برای <code>PortValue</code> کلاس پایه‌ی معمولی را کنار گذاشتیم؟', o: ['<code>double</code> و <code>Vector3</code> را نمی‌شود از آن ارث داد و هر <code>switch</code> مجبور به <code>_ =&gt;</code> می‌شود که حالت تازه را بی‌صدا می‌بلعد', 'چون کلاس کندتر از union است', 'چون C# اجازه‌ی کلاس پایه نمی‌دهد'], a: 0, e: 'union مجموعه‌ی بسته‌ی «انواع بی‌ارتباط» را مدل می‌کند و <code>switch</code> بدون <code>_</code> می‌گوید چه چیزی جا افتاده.' },
    { q: '<code>PortValue p = default; p.Number</code> در این طراحی چه می‌کند؟', o: ['<code>InvalidOperationException</code> (حالت خالی، ولی پیام می‌سازد چون <code>ToString</code> شاخه‌ی <code>null</code> دارد)', 'صفر برمی‌گرداند', 'خطای کامپایل می‌دهد'], a: 0, e: 'union یک struct است و <code>default</code> دارد؛ هیچ حالتی ندارد (<code>Value == null</code>). بدون شاخه‌ی <code>null</code> حتی ساخت پیام می‌افتاد.' },
    { q: 'چرا تست قرارداد «هر نود همان نوعی را می‌دهد که پورتش ادعا می‌کند» لازم است؟', o: ['<code>Connect</code> فقط به <i>ادعای</i> پورت نگاه می‌کند؛ اگر <code>Compute</code> غیر از آن بدهد، خطا دیرتر و گیج‌کننده می‌رسد', 'چون کامپایلر نوع <code>Compute</code> را نمی‌شناسد', 'برای سرعت اجرا'], a: 0, e: 'اعتماد به اعلان‌ها را با تست تأیید کن؛ هر نوع نود تازه خودکار زیر این تست می‌آید.' }
  ],
  summary: [
    '<b><code>union PortValue(double, Vector3)</code> (جدید، C# 15):</b> مجموعه‌ی بسته؛ <code>switch</code> بدون <code>_</code> و هشدار دقیق.',
    '<b>خطای قرارداد بلند بگوید:</b> <code>Number</code>/<code>Vector</code> استثنا می‌دهند، نه صفر.',
    '<b>union = struct:</b> <code>default</code> هم حالتی «خالی» است؛ <code>ToString</code> باید آن را بشناسد (شاخه‌ی <code>null</code>).',
    '<b>رفاکتور زیر چتر تست:</b> تست‌های درس ۳۰ فقط <code>.Number</code> گرفتند؛ نوع تازه = یک خط داده + تست قرارداد.'
  ],
  next: 'درس ۳۴ (فاز H): Undo/Redo با الگوی Command. ویرایشگر حالا سیم می‌کشد و نود جابه‌جا می‌کند؛ هر کدام باید قابل‌برگشت باشد. ⚠ قبل از نوشتن: درس ۸ (<code>RelayCommand</code>) را به یاد بیاور؛ Command این‌جا معنای دیگری دارد (کار قابل‌برگشت).',
  commit: 'lesson-33: PortValue as a C# 15 union (Number/Vector3), Vector and Length nodes, contract test over NodeTypes, 172 tests',
  tag: 'lesson-33-done',
  verify: [['ok', '✅ build ۰ خطا/۰ هشدار؛ ۱۷۲ تست سبز؛ SDK ‏11.0.101'], ['ok', '✅ «Union types» (مرجع زبان و آموزش) از Microsoft Learn خوانده شد؛ هشدار <code>CS8509</code> و رفتار <code>default</code> را خودم در کد آزمودم'], ['warn', '⚠ ذخیره‌ی union در JSON و نسخه‌ی بدون boxing آزموده نشد'], ['warn', '⚠ اجرای WPF روی ویندوز دیده نشد']],
  sources: [
    ['Union types — C# reference (Microsoft Learn)', 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/union', 'ok'],
    ['Explore union types in C# — آموزش (boxing و نسخه‌ی دستی) — Microsoft Learn', 'https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/tutorials/unions', 'ok'],
    ['What\'s new in .NET 11: C# 15 پیش‌فرض برای net11.0 است؛ پشتیبانی <code>System.Text.Json</code> از union (بررسی نشده) — .NET Blog', 'https://devblogs.microsoft.com/dotnet/announcing-dotnet-11/', 'warn']
  ]
},

{
  id: 34, title: `Undo/Redo با الگوی Command`, minutes: 22, safeAfter: 3,
  hook: `ویرایشگر گراف حالا سیم می‌کشد و پاک می‌کند، و هر اشتباهی یعنی «دوباره از اول». کاربر انتظار Ctrl+Z دارد. امروز یک عمل را به <b>شیء</b> تبدیل می‌کنیم که می‌داند چطور انجام شود و چطور برگردد. در دمو ببین دو پشته چطور کار می‌کنند، و چرا یک عمل تازه «آینده» را پاک می‌کند.`,
  hookWidget: 'undoSim',
  recap: `درس ۳۳ را مرور کن: ۱) <code>PortValue</code> یک union است و <code>default</code> آن «خالی» است. ۲) تست قرارداد روی همه‌ی نوع‌ها، فراموشی را به تست می‌دهد. <details><summary>و از درس ۸ (مهم)</summary>آن‌جا «Command» یعنی <code>RelayCommand</code>: چیزی که دکمه صدا می‌زند. امروز «Command» یعنی <b>یک کار قابل‌برگشت</b>. نام یکی است، نقش دو تا؛ این دو را قاطی نکن.</details>`,
  steps: [
    {
      title: `مسئله: چطور یک کار را برگردانیم؟`, minutes: 6,
      problem: `کاربر سیمی وصل می‌کند. اگر Ctrl+Z بزند باید سیم برود. اگر بعد Ctrl+Y بزند باید برگردد. این را چطور بسازیم؟`,
      options: [
        `<b>عکس از کل وضعیت (Memento):</b> قبل از هر کار یک نسخه از کل گراف نگه دار. ساده است؛ ولی حالت ما دو تکه است (مدل <i>و</i> ViewModel با مختصات) و هر نسخه همه چیز را کپی می‌کند.`,
        `<b>هر عمل، ضدِ خودش را بداند (Command):</b> «سیم را اضافه کن» ↔ «همان سیم را بردار». کم‌حافظه و دقیق؛ ولی باید برای هر عمل دو سمت را درست بنویسی.`,
        `<b>همه‌ی کارها را از اول دوباره اجرا کن:</b> ذخیره‌ی فهرست کارها کافی است؛ ولی کند می‌شود و هر کار باید تکرارپذیر باشد.`
      ],
      choice: `گزینه‌ی دوم. این الگوی <b>Command</b> است. هزینه‌اش: اگر <code>Do</code> و <code>Undo</code> دقیقاً ضدِ هم نباشند، خطا بی‌صدا جمع می‌شود. برای همین تست خواهیم نوشت که «هر کار، Undo شود، به وضعیت قبل برگردد».`,
      code: [
        { file: 'UndoStack.cs', place: `فایل تازه: app/TreeMaker.Core/Undo/UndoStack.cs`, src: dd(`
public interface IUndoable
{
    string Name { get; }
    void Do();
    void Undo();
}`), why: `یک کار قابل‌برگشت: نام (برای «Undone: Connect»)، انجام، و برگرداندن.` },
        { file: 'UndoStack.cs', place: `همان فایل، زیر اینترفیس`, src: dd(`
public sealed class UndoableCommand(string name, Action @do, Action undo) : IUndoable
{
    public string Name { get; } = name;
    public void Do() => @do();
    public void Undo() => undo();
}`), why: `کوچک‌ترین Command: یک نام و دو lambda. برای عمل‌های ساده کافی است؛ در درس ۳۵ کلاس‌های حالت‌دار می‌آیند.` }
      ],
      see: `build سبز؛ هنوز کسی از آن استفاده نمی‌کند.`,
      errors: [`<code>Action @do</code>: <code>do</code> کلیدواژه است و <code>@</code> فقط اجازه‌ی استفاده از آن به‌عنوان نام را می‌دهد.`],
      widgets: []
    },
    {
      title: `دو پشته: Execute، Undo، Redo`, minutes: 6,
      problem: `Undo باید «آخرین کار» را برگرداند و Redo باید «آخرین کارِ برگردانده‌شده» را دوباره انجام دهد. چه ساختاری؟`,
      options: [
        `<b>یک فهرست و یک شماره‌ی «کجا هستیم»:</b> کار می‌کند؛ ولی «برش دادن آینده» موقع عمل تازه را باید خودت یادت بماند.`,
        `<b>دو پشته (<code>Stack</code>):</b> «انجام‌شده‌ها» و «برگردانده‌شده‌ها». آخرین‌وارد = اولین‌خارج، دقیقاً همان رفتاری که می‌خواهیم.`
      ],
      choice: `دو پشته. دو قاعده‌ی مهم: (۱) <code>Do</code> <b>اول</b> اجرا شود؛ اگر استثنا داد پشته‌ها دست نخورده بمانند. (۲) عمل تازه، پشته‌ی Redo را <b>خالی</b> می‌کند (آینده‌ی قبلی دیگر با واقعیت جور نیست).`,
      code: [
        { file: 'UndoStack.cs', place: `فایل: UndoStack.cs، کلاس <code>UndoStack</code>`, src: dd(`
private readonly Stack<IUndoable> _done = new();
private readonly Stack<IUndoable> _undone = new();
public event EventHandler? Changed; // buttons listen to this to enable or disable themselves`),
          why: `<code>Changed</code>: دکمه‌های Undo/Redo باید بدانند چه زمانی فعال یا غیرفعال شوند.` },
        { file: 'UndoStack.cs', place: `همان کلاس`, src: dd(`
public void Execute(IUndoable command)
{
    command.Do();       // first: if Do throws, the stacks have not changed
    _done.Push(command);
    _undone.Clear();    // a new action ends the old "future"
    Changed?.Invoke(this, EventArgs.Empty);
}`), why: `ترتیب خط‌ها معنا دارد؛ در ویجت زیر امتحان کن.` },
        { file: 'UndoStack.cs', place: `همان کلاس`, src: dd(`
public bool Undo()
{
    if (!_done.TryPop(out var command)) return false;
    command.Undo();
    _undone.Push(command);
    Changed?.Invoke(this, EventArgs.Empty);
    return true;
}`), why: `<code>TryPop</code> به‌جای <code>Pop</code>: پشته‌ی خالی استثنا نمی‌دهد، <code>false</code> می‌دهد. <code>Redo</code> قرینه‌ی همین است.` }
      ],
      see: `build سبز. تست‌های <code>UndoStackTests</code>: ۵ تست (ترتیب، پشته‌ی خالی، پایان آینده، استثنای <code>Do</code>، رویداد <code>Changed</code>). 🧪 جهش: خط <code>_undone.Clear()</code> را حذف کردم ← <code>ANewAction_EndsTheOldFuture</code> افتاد؛ <code>Push</code> را پیش از <code>Do</code> بردم ← <code>WhenDoThrows_NothingIsRecorded</code> افتاد.`,
      errors: [
        `<code>InvalidOperationException: Stack empty</code> ← <code>Pop</code> به‌جای <code>TryPop</code> گذاشته‌ای.`,
        `Redo بعد از یک عمل تازه هنوز فعال است ← <code>_undone.Clear()</code> جا افتاده.`
      ],
      widgets: ['order34']
    },
    {
      title: `اولین استفاده: Connect و Disconnect (اول بپرس، بعد اجرا کن)`, minutes: 8,
      problem: `<code>TryConnect</code> الان مستقیم سیم می‌کشد. اگر قرار است Command باشد: سیمِ <i>ردشده</i> (مثلاً چرخه) نباید در تاریخچه بیاید، چون Undoِ آن معنا ندارد. ولی <code>Connect</code> هم می‌پرسد هم اضافه می‌کند. چه کنیم؟`,
      options: [
        `<b>اول <code>Connect</code> را صدا بزن، اگر Ok بود به پشته بده:</b> ولی آن‌وقت <code>Do</code> قبلاً اجرا شده و Redo باید دوباره Connect بزند؛ دو مسیر برای یک کار.`,
        `<b>اگر نشد، استثنا بینداز از <code>Do</code>:</b> «رد شدن سیم» خطای عادی کاربر است، نه استثنا (قاعده‌ی درس ۲۹).`,
        `<b>سؤال را از تغییر جدا کن:</b> <code>Check</code> فقط جواب می‌دهد؛ <code>Connect</code> از <code>Check</code> استفاده می‌کند و اضافه می‌کند. ViewModel اول <code>Check</code> را می‌پرسد.`
      ],
      choice: `گزینه‌ی سوم (جداکردن پرسش از دستور). هزینه: <code>Sort</code> دو بار اجرا می‌شود (یک‌بار در <code>Check</code> و یک‌بار در <code>Connect</code>)؛ برای گراف‌های کوچک ناچیز است (⚠ برای گراف بزرگ اندازه نگرفته‌ام). یک نگهبان هم می‌گذاریم: اگر بازپخش یک سیم شکست خورد، <b>بلند</b> بگوید؛ یعنی تاریخچه و مدل ناهماهنگ شده‌اند.`,
      code: [
        { file: 'NodeGraph.cs', place: `فایل: app/TreeMaker.Core/Graph/NodeGraph.cs، جای <code>Connect</code>`, src: dd(`
public ConnectResult Connect(int fromNode, int fromPort, int toNode, int toPort)
{
    var result = Check(fromNode, fromPort, toNode, toPort);
    if (result == ConnectResult.Ok) _edges.Add(new Edge(fromNode, fromPort, toNode, toPort));
    return result;
}`), why: `بدنه‌ی قبلی <code>Connect</code> (همه‌ی if‌ها) بدون تغییر به متد <code>Check</code> رفت؛ فقط خط آخر (<code>Add</code>) ماند.` },
        { file: 'GraphViewModels.cs', place: `فایل: GraphViewModels.cs، کلاس <code>GraphViewModel</code>، جای <code>TryConnect</code>`, src: dd(`
public bool TryConnect(PortViewModel a, PortViewModel b)
{
    if (a.IsInput == b.IsInput) { Status = ConnectMessages.SameSide; return false; }
    var (from, to) = a.IsInput ? (b, a) : (a, b); // the user may drag in either direction
    var result = _graph.Check(from.Node.Id, from.Index, to.Node.Id, to.Index); // ask first: nothing changes yet
    Status = ConnectMessages.Describe(result);
    if (result != ConnectResult.Ok) return false; // a refused wire is not an action: nothing to undo
    _history.Execute(new UndoableCommand("Connect", () => AddWire(from, to), () => RemoveWire(from, to)));
    return true;
}`), why: `ViewModel اول می‌پرسد؛ فقط وقتی جواب Ok است یک Command می‌سازد. دو lambda: انجام و ضدِ آن.` },
        { file: 'GraphViewModels.cs', place: `همان کلاس، دو متد خصوصی تازه`, src: dd(`
private void AddWire(PortViewModel from, PortViewModel to) // the one place that adds a wire to model AND view
{
    var result = _graph.Connect(from.Node.Id, from.Index, to.Node.Id, to.Index);
    if (result != ConnectResult.Ok) throw new InvalidOperationException($"Replaying a wire failed: {result}."); // history and model disagree: a bug
    Edges.Add(new EdgeViewModel(from, to));
}`), why: `یک جا که هم مدل و هم نما را عوض می‌کند. <code>RemoveWire</code> قرینه‌اش است. <code>Disconnect</code> همین دو را <i>برعکس</i> به Command می‌دهد.` }
      ],
      see: `build سبز و <b>۱۸۲ تست</b> (۱۷۲ + ۱۰). تست تصادفی <code>ManyRandomGestures…</code>: ۶۰ سیم‌کشی و پاک‌کردن با <code>SeededRandom</code>؛ بعد همه Undo می‌شوند و در هر قدم مدل و نما هم‌خوان‌اند؛ بعد همه Redo می‌شوند. (محافظ «<code>done &gt; 5</code>» تا تست بی‌اثر نشود.) 🧪 جهش: شرط <code>if (result != Ok) return false</code> را برداشتم ← سه تست افتاد.`,
      errors: [
        `<code>Replaying a wire failed: InputTaken</code> ← کسی بیرون از Command گراف را عوض کرده؛ تاریخچه دیگر درست نیست.`,
        `Undo یک سیم را از مدل برمی‌دارد ولی در نما می‌ماند ← <code>RemoveWire</code> فقط یکی از دو جا را عوض کرده.`
      ],
      widgets: ['guess34a']
    },
    {
      title: `دکمه‌ها و Ctrl+Z`, minutes: 4,
      problem: `منطق آماده است؛ کاربر باید بتواند آن را صدا بزند و دکمه وقتی کاری نیست خاموش باشد.`,
      options: [
        `<b>دو متد معمولی و کدنویسی دستی فعال/غیرفعال:</b> هر بار که پشته عوض شد یادت باشد دکمه را خاموش کنی.`,
        `<b><code>[RelayCommand(CanExecute = …)]</code> + رویداد <code>Changed</code>:</b> دکمه و <code>KeyBinding</code> هر دو به یک Command وصل‌اند و خودشان خاموش می‌شوند.`
      ],
      choice: `گزینه‌ی دوم؛ همان <code>RelayCommand</code> درس ۸ (نقش «دکمه صدا می‌زند»). <code>Changed</code> به <code>NotifyCanExecuteChanged</code> وصل می‌شود.`,
      code: [
        { file: 'GraphViewModels.cs', place: `کلاس <code>GraphViewModel</code>`, src: dd(`
[RelayCommand(CanExecute = nameof(CanUndo))]
private void Undo()
{
    string? name = _history.UndoName;
    if (_history.Undo()) Status = $"Undone: {name}";
}`), why: `<code>UndoCommand</code> (و قرینه‌اش <code>RedoCommand</code>) تولید می‌شود. نام را پیش از Undo می‌گیریم، چون بعدش دیگر روی پشته نیست.` },
        { file: 'GraphViewModels.cs', place: `سازنده‌ی <code>GraphViewModel</code>`, src: dd(`
_history.Changed += (_, _) => { UndoCommand.NotifyCanExecuteChanged(); RedoCommand.NotifyCanExecuteChanged(); };`),
          why: `هر تغییر پشته ← دکمه‌ها دوباره می‌پرسند «فعال باشم؟».` },
        { file: 'GraphWindow.xaml', place: `داخل <code>Window</code>`, src: dd(`
<Window.InputBindings>
    <KeyBinding Key="Z" Modifiers="Control" Command="{Binding UndoCommand}" />
    <KeyBinding Key="Y" Modifiers="Control" Command="{Binding RedoCommand}" />
</Window.InputBindings>`), why: `Ctrl+Z و Ctrl+Y همان Commandِ دکمه‌ها هستند؛ Command خاموش یعنی میان‌بُر هم خاموش.` }
      ],
      see: `build سبز (<code>dotnet build app/TreeMaker/TreeMaker.csproj -p:EnableWindowsTargeting=true</code> روی لینوکس: ۰ هشدار). ⚠ <b>اجرا روی ویندوز دیده نشد:</b> این‌که <code>KeyBinding</code> در پنجره‌ای که <code>DataContext</code> را در کد می‌گیرد کار کند، و ظاهر دکمه‌ها. اگر Ctrl+Z کار نکرد، اول دکمه را امتحان کن.`,
      errors: [
        `Ctrl+Z هیچ‌کاری نمی‌کند ولی دکمه کار می‌کند ← ⚠ <code>DataContext</code> پنجره هنوز <code>null</code> است هنگام ساخت <code>KeyBinding</code>؛ کنسول Output را برای خطای Binding ببین.`,
        `دکمه همیشه خاموش است ← <code>Changed</code> به <code>NotifyCanExecuteChanged</code> وصل نشده.`
      ],
      widgets: [], safe: true
    }
  ],
  exercise: {
    title: `تمرین: بعد از Undo، ورودی آزاد است`,
    task: `تستی بنویس که ثابت کند: بعد از <code>Connect</code> و <code>Undo</code>، همان ورودی دوباره آزاد است (<code>Check</code> می‌گوید <code>Ok</code>) و بعد از <code>Redo</code> پر است (<code>InputTaken</code>).`,
    hints: [
      `از <code>Fresh</code>-مانند: یک <code>NodeGraph</code> با یک <code>Number</code> و یک <code>Add</code>؛ <code>new GraphViewModel(g)</code>.`,
      `<code>vm.TryConnect(...)</code> بعد <code>vm.UndoCommand.Execute(null)</code> و <code>g.Check(1, 0, 2, 0)</code>.`,
      `بعد <code>vm.RedoCommand.Execute(null)</code> و دوباره <code>Check</code>.`
    ],
    answerFile: 'GraphUndoTests.cs',
    answer: dd(`
[Fact]
public void UndoFreesTheInput_RedoTakesItAgain()
{
    var g = new NodeGraph();
    g.AddNode(NodeTypes.Number, 1);
    g.AddNode(NodeTypes.Add);
    var vm = new GraphViewModel(g);
    vm.TryConnect(vm.Nodes[0].Outputs[0], vm.Nodes[1].Inputs[0]);
    vm.UndoCommand.Execute(null);
    Assert.Equal(ConnectResult.Ok, g.Check(1, 0, 2, 0));
    vm.RedoCommand.Execute(null);
    Assert.Equal(ConnectResult.InputTaken, g.Check(1, 0, 2, 0));
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.`
  },
  quiz: [
    { q: `چرا در <code>Execute</code> اول <code>command.Do()</code> می‌آید و بعد <code>Push</code>؟`, o: [`اگر <code>Do</code> استثنا بدهد، کاری که اجرا نشده در تاریخچه نمی‌ماند`, `چون <code>Push</code> کند است`, `چون پشته باید خالی باشد`], a: 0, e: `ثبتِ کاری که نشده، Undoِ بی‌معنا می‌سازد. تست <code>WhenDoThrows_NothingIsRecorded</code> همین را نگه می‌دارد.` },
    { q: `چرا <code>TryConnect</code> سیمِ ردشده را به <code>Execute</code> نمی‌دهد؟`, o: [`چون ردشدن یک «کار» نیست؛ چیزی عوض نشده که بشود برگرداند`, `چون <code>Execute</code> فقط یک‌بار صدا زده می‌شود`, `چون Command نمی‌تواند <code>false</code> برگرداند`], a: 0, e: `تاریخچه فقط تغییرهای واقعی را نگه می‌دارد. همان وقتی که کاربر اشتباه می‌کند نباید یک Undo بی‌اثر روی پشته بنشیند.` },
    { q: `Undo، Redo را دو بار برگرداند و بعد کاربر یک سیم تازه کشید. Redo چه می‌شود؟`, o: [`خاموش (پشته‌ی Redo خالی شد)`, `همچنان فعال و دو کار را برمی‌گرداند`, `فقط آخرین کار را برمی‌گرداند`], a: 0, e: `آینده‌ی قبلی با وضعیت تازه جور نیست؛ مثل git که بعد از commit روی شاخه‌ی قدیمی، commitهای «جلو» را گم می‌کنی.` }
  ],
  summary: [
    `<b>Command = عملِ قابل‌برگشت:</b> <code>Do</code> و <code>Undo</code> ضدِ هم‌اند، با نام برای پیام.`,
    `<b>دو پشته:</b> <code>Execute</code> (اول <code>Do</code>، بعد ثبت، Redo خالی)، <code>Undo</code>، <code>Redo</code>.`,
    `<b>اول بپرس، بعد اجرا کن:</b> <code>Check</code> جدا از <code>Connect</code>؛ سیم ردشده تاریخچه نمی‌سازد.`,
    `<b>نام تکراری، نقش دیگر:</b> Command درس ۸ دکمه را صدا می‌زند؛ Command امروز کار را برمی‌گرداند. هر دو در Undo می‌آیند.`
  ],
  next: `درس ۳۵: جابه‌جایی نود و اسلایدر. هر <code>DragDelta</code> اگر یک Command شود، یک کشیدن ۲۰۰ مرحله Undo می‌شود! باید حرکت‌های پیاپی یک ژست را در <b>یک</b> Command ادغام کنیم.`,
  commit: `lesson-34: undo/redo with the Command pattern (IUndoable, UndoStack, Check before Connect, UndoCommand/RedoCommand, Ctrl+Z), 182 tests`,
  tag: 'lesson-34-done',
  verify: [['ok', `✅ build ۰ خطا/۰ هشدار (Core، Tests و برنامه‌ی WPF با <code>EnableWindowsTargeting</code>)؛ ۱۸۲ تست سبز؛ SDK ‏11.0.101`], ['ok', `✅ سه جهش (<code>Clear</code>، ترتیب <code>Do</code>/<code>Push</code>، شرط ردشدن) ← تست مربوط افتاد`], ['ok', `✅ <code>[RelayCommand]</code> و <code>CanExecute</code> در مستندات Community Toolkit خوانده شد`], ['warn', `⚠ <code>KeyBinding</code> و دکمه‌ها روی ویندوز اجرا نشد`], ['warn', `⚠ هزینه‌ی دوبار <code>Sort</code> (در <code>Check</code> و <code>Connect</code>) برای گراف بزرگ اندازه‌گیری نشد`]],
  sources: [
    [`RelayCommand attribute، <code>CanExecute</code> و دستور async — Community Toolkits (Microsoft Learn)`, `https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/generators/relaycommand`, 'ok'],
    [`Stack&lt;T&gt;.TryPop / TryPeek — Microsoft Learn (⚠ صفحه در این اجرا باز نشد؛ رفتار را با تست خودم دیدم)`, `https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.stack-1.trypop`, 'warn'],
    [`KeyBinding کلاس — Microsoft Learn (⚠ باز نشد)`, `https://learn.microsoft.com/en-us/dotnet/api/system.windows.input.keybinding`, 'warn']
  ]
},

{
  id: 35, title: `ادغام تغییرهای پیاپی: کشیدن و اسلایدر`, minutes: 22, safeAfter: 3,
  hook: `یک کشیدنِ ساده‌ی نود، چند ده رویداد <code>DragDelta</code> می‌فرستد. اگر هر رویداد یک Command باشد، کاربر برای برگرداندن یک کشیدن باید ۵۰ بار Ctrl+Z بزند. در دمو اسلایدر را بکش و تاریخچه را ببین؛ بعد ادغام را روشن کن.`,
  hookWidget: 'mergeSim',
  recap: `درس ۳۴ را مرور کن: ۱) <code>Execute</code> اول <code>Do</code> را اجرا می‌کند و بعد ثبت. ۲) عمل تازه Redo را خالی می‌کند. ۳) <code>Check</code> پیش از <code>Connect</code>. <details><summary>و از درس ۳۲</summary>ژست ← <code>Thumb</code> رویدادها را می‌فرستد و ViewModel تصمیم می‌گیرد؛ این‌جا هم View فقط «ژست تمام شد» را خبر می‌دهد.</details>`,
  steps: [
    {
      title: `مسئله: یک کشیدن = یک Undo`, minutes: 7,
      problem: `<code>MoveBy</code> برای هر <code>DragDelta</code> صدا زده می‌شود. چه چیزی «یک کار» است؟`,
      options: [
        `<b>هر رویداد یک Command:</b> ساده؛ ولی تاریخچه پر از قدم‌های ریز می‌شود و Undo ناامیدکننده.`,
        `<b>با زمان:</b> رویدادهای نزدیک (مثلاً کمتر از ۰٫۵ ثانیه) ادغام شوند. کار می‌کند؛ ولی به ساعت وابسته است و تست‌اش سخت‌تر (⚠ آزموده نشد).`,
        `<b>با ژست:</b> View می‌گوید «موس رها شد»؛ تا آن موقع رویدادهای هم‌نوع در یک Command جمع می‌شوند.`
      ],
      choice: `گزینه‌ی سوم: ادغام با <b>مرز ژست</b>؛ قطعی و بی‌ساعت. دو چیز لازم است: (۱) هر Command بتواند بگوید «می‌توانم بعدی را در خودم بلعم؟» (<code>TryMerge</code>)؛ (۲) پشته بتواند بگوید «تا این‌جا بود» (<code>Seal</code>). یک نکته‌ی طراحی: بعد از <code>Undo</code> و <code>Redo</code> هم باید «بسته» شود، وگرنه عمل بعدی در Commandی ادغام می‌شود که دیگر انتهای تاریخچه نیست.`,
      code: [
        { file: 'UndoStack.cs', place: `فایل: app/TreeMaker.Core/Undo/UndoStack.cs، داخل <code>IUndoable</code>`, src: dd(`
bool TryMerge(IUndoable next) => false; // lesson 35: "can I absorb the next command?"; most commands say no`),
          why: `<b>متد پیش‌فرض اینترفیس</b> (قابلیت C#): <code>UndoableCommand</code> درس ۳۴ بدون هیچ تغییری همان «نه» را می‌گیرد.` },
        { file: 'UndoStack.cs', place: `کلاس <code>UndoStack</code>`, src: dd(`
private bool _sealed; // true: the newest command is closed, the next one must not merge into it`), why: `پرچم «آخرین Command بسته است».` },
        { file: 'UndoStack.cs', place: `جای <code>Execute</code>`, src: dd(`
command.Do();       // first: if Do throws, the stacks have not changed
bool merged = !_sealed && _done.TryPeek(out var top) && top.TryMerge(command);
if (!merged) _done.Push(command);
_sealed = false;    // the newest command is open: a following step of the same gesture may merge into it
_undone.Clear();    // a new action ends the old "future"`),
          why: `<code>Do</code> همچنان اول می‌آید (نود واقعاً حرکت می‌کند). بعد یا ادغام می‌شود یا ثبت. <code>Seal()</code> فقط <code>_sealed = true</code> می‌گذارد.` }
      ],
      see: `build سبز و تست‌های قبلی سبز. <b>اگر <code>_sealed = true</code> را از <code>Undo</code> برداری:</b> تست <code>AfterAnUndo_TheNextEdit_NeverMergesIntoAnOlderCommand</code> می‌افتد.`,
      errors: [`ادغام بین دو کشیدن جدا ← <code>Seal</code> بعد از رها شدن موس صدا زده نمی‌شود (قدم ۳).`],
      widgets: []
    },
    {
      title: `<code>PropertyEdit&lt;T&gt;</code>: وضعیت را نگه دار، نه تفاضل را`, minutes: 7,
      problem: `Command حرکت چه چیزی را ذخیره کند: «۳ پیکسل به چپ» یا «از (۱۰،۱۰) به (۰،۱۰)»؟ مختصات از <code>MoveBy</code> به دیوار (۰) گیر می‌کند.`,
      options: [
        `<b>تفاضل (dx, dy):</b> کوچک و طبیعی؛ ولی اگر نود به دیوار خورده باشد، Undo آن را <i>بیش از اندازه</i> برمی‌گرداند (در ویجت ببین).`,
        `<b>وضعیت قبل و بعد (مطلق):</b> Undo = «برو به وضعیت قبل»، که همیشه دقیق است. ادغام هم ساده: «شروعِ اولی، پایانِ آخری».`
      ],
      choice: `گزینه‌ی دوم. و چون اسلایدر هم همین شکل را دارد (قبل/بعد)، <b>یک</b> کلاس عمومی برای هر دو می‌نویسیم: <code>PropertyEdit&lt;T&gt;</code>: «چیزی را از مقدار قدیم به جدید ببر».`,
      code: [
        { file: 'PropertyEdit.cs', place: `فایل تازه: app/TreeMaker.Core/Undo/PropertyEdit.cs`, src: dd(`
public sealed class PropertyEdit<T>(string name, object target, Action<T> set, T oldValue, T newValue) : IUndoable
{
    private readonly object _target = target;
    private T _new = newValue; // moves forward with every merge; oldValue never does

    public string Name { get; } = name;
    public void Do() => set(_new);
    public void Undo() => set(oldValue); // the value from BEFORE the whole gesture`),
          why: `<code>set</code> کاری را که واقعاً باید انجام شود (عوض‌کردن مدل و نما) از بیرون می‌گیرد؛ این کلاس فقط «قبل و بعد» را می‌داند.` },
        { file: 'PropertyEdit.cs', place: `همان کلاس`, src: dd(`
public bool TryMerge(IUndoable next)
{
    if (next is not PropertyEdit<T> e || !ReferenceEquals(e._target, _target) || e.Name != Name) return false;
    _new = e._new; // keep the start, take the end
    return true;
}`), why: `ادغام فقط برای <b>همان چیز</b> و <b>همان نوع ویرایش</b>. «شروع را نگه دار، پایان را بگیر».` }
      ],
      see: `build سبز. ۴ تست <code>UndoMergeTests</code> روی پشته: پنجاه ویرایش = یک Undo؛ <code>Seal</code> دو ژست را جدا می‌کند؛ هدف یا نام متفاوت ادغام نمی‌شود؛ ویرایش پس از Undo هرگز در Commandِ قدیمی نمی‌رود. 🧪 جهش: <code>_new = e._new</code> را حذف کردم ← دو تست افتاد؛ <code>Undo</code> را با <code>set(_new)</code> عوض کردم ← شش تست افتاد.`,
      errors: [
        `Undo نود را به جای «شروع ژست» به «یک قدم قبل» می‌برد ← <code>oldValue</code> هر بار عوض می‌شده؛ باید فقط <code>_new</code> جلو برود.`,
        `ویرایش دو چیز متفاوت ادغام می‌شود ← مقایسه‌ی <code>_target</code> را با <code>ReferenceEquals</code> نگه دار، نه با نام.`
      ],
      widgets: ['clampSim']
    },
    {
      title: `وصل‌کردن: <code>MoveNode</code>، <code>SetValue</code> و مرز ژست`, minutes: 8,
      problem: `حالا ViewModel دو دروازه می‌خواهد (حرکت نود و تغییر مقدار) و View باید «ژست تمام شد» را خبر بدهد. نود <code>Number</code> هم باید اسلایدر داشته باشد.`,
      options: [
        `<b>View مستقیم <code>node.MoveBy</code> را صدا بزند:</b> همان که بود؛ تاریخچه از آن خبر ندارد.`,
        `<b>View فقط رویداد را به ViewModel بدهد:</b> <code>MoveNode(node, dx, dy)</code>، <code>SetValue(node, v)</code> و <code>EndGesture()</code>. قاعده‌ها (دیوار، «بی‌تغییر = بی‌Command») در ViewModel می‌مانند و تست‌پذیرند.`
      ],
      choice: `گزینه‌ی دوم. دو تله‌ی واقعی: (۱) <code>Slider</code> هر بار که <b>خودمان</b> مقدارش را با Undo عوض کنیم هم <code>ValueChanged</code> می‌دهد (پژواک) ← <code>SetValue</code> مقدار برابر را نادیده می‌گیرد و View فقط تغییرهای کاربر را می‌فرستد (<code>IsMouseCaptureWithin</code> یا <code>IsKeyboardFocusWithin</code>). (۲) اسلایدر جای ورودیِ خالیِ نود <code>Number</code> می‌نشیند تا ارتفاع نود (و لنگر پورت‌ها) عوض نشود.`,
      code: [
        { file: 'GraphViewModels.cs', place: `کلاس <code>GraphViewModel</code>`, src: dd(`
public void MoveNode(NodeViewModel node, double dx, double dy)
{
    var (from, to) = (new Point2(node.X, node.Y), node.Moved(dx, dy)); // absolute places, not the delta
    if (to == from) return; // pushed against the corner: nothing happened, so nothing to undo
    _history.Execute(new PropertyEdit<Point2>("Move node", node, node.PlaceAt, from, to));
}`), why: `<code>Moved</code> همان قاعده‌ی دیوار است که <code>MoveBy</code> هم از آن استفاده می‌کند؛ یک جا نوشته شده.` },
        { file: 'GraphViewModels.cs', place: `همان کلاس`, src: dd(`
public void SetValue(NodeViewModel node, double value)
{
    if (!node.IsNumber || node.Value == value) return; // the Slider also reports changes WE make (Undo): ignore echoes
    _history.Execute(new PropertyEdit<double>("Change value", node, v => ApplyValue(node, v), node.Value, value));
}`), why: `<code>ApplyValue</code> هم مدل (<code>_graph.SetValue</code>) و هم نما را عوض می‌کند؛ <code>Caption</code> خودش به‌روز می‌شود.` },
        { file: 'GraphView.xaml.cs', place: `کلاس <code>GraphView</code>`, src: dd(`
private void OnGestureCompleted(object sender, RoutedEventArgs e) => Vm.EndGesture(); // mouse released or focus left: close the gesture

private void OnSliderChanged(object sender, RoutedPropertyChangedEventArgs<double> e)
{
    if (sender is not Slider { DataContext: NodeViewModel node } slider) return;
    if (slider.IsMouseCaptureWithin || slider.IsKeyboardFocusWithin) Vm.SetValue(node, e.NewValue); // only the user's own moves, not binding updates
}`), why: `View هیچ قاعده‌ای ندارد؛ فقط ترجمه می‌کند. در XAML: <code>DragCompleted</code> روی <code>Thumb</code> نود، و <code>Thumb.DragCompleted</code> و <code>LostKeyboardFocus</code> روی <code>Slider</code> به همین متد وصل‌اند.` }
      ],
      see: `build سبز و <b>۱۹۱ تست</b> (۱۸۲ + ۹). تست‌های ViewModel: کشیدنِ ۳۰ قدمی به دیوار = یک Undo که دقیقاً به (۱۰،۱۰) برمی‌گردد؛ فشار به گوشه چیزی ثبت نمی‌کند؛ ۲۰ قدم اسلایدر = یک Undo و <code>Caption</code> برمی‌گردد؛ پژواک و نود بدون مقدار نادیده گرفته می‌شوند؛ حرکت و ویرایش دو قدم جدا هستند. ⚠ <b>اسلایدر، <code>Thumb.DragCompleted</code> و پژواک روی ویندوز دیده نشد.</b>`,
      errors: [
        `اسلایدر مقدار مدل را بی‌دلیل عوض می‌کند وقتی فایلی با مقدار بیشتر از ۱۰۰ باز شود ← <code>Slider</code> مقدار را در بازه می‌برد و <code>ValueChanged</code> می‌دهد؛ برای همین فقط تغییر «با موس یا صفحه‌کلید روی خودش» را قبول می‌کنیم.`,
        `Undo اسلایدر هیچ کاری نمی‌کند ← <code>Value="{Binding Value, Mode=OneWay}"</code> را <code>TwoWay</code> نکن؛ آن‌وقت پژواک و ادغام قاطی می‌شوند.`
      ],
      widgets: ['guess35a'], safe: true
    }
  ],
  exercise: {
    title: `تمرین: دو کشیدنِ پشت‌سرهم، دو Undo`,
    task: `تستی بنویس که دو کشیدنِ جدا (با <code>EndGesture</code> بین‌شان) را روی یک نود شبیه‌سازی کند و ثابت کند دو بار Undo لازم است و بعد از اولی نود در انتهای <b>کشیدن اول</b> است.`,
    hints: [
      `نود را با <code>PlaceAt(new Point2(10, 10))</code> بگذار.`,
      `ژست اول: چند بار <code>vm.MoveNode(node, 5, 0)</code>؛ بعد <code>vm.EndGesture()</code>. ژست دوم: چند بار <code>MoveNode(node, 0, 5)</code>.`,
      `<code>UndoCommand.Execute(null)</code> یک‌بار ← <code>X</code> و <code>Y</code> پایان ژست اول؛ دوباره ← (۱۰،۱۰).`
    ],
    answerFile: 'UndoMergeTests.cs',
    answer: dd(`
[Fact]
public void TwoDrags_AreTwoUndoSteps()
{
    var vm = new GraphViewModel(GraphSamples.Tree());
    var node = vm.Nodes[0];
    node.PlaceAt(new Point2(10, 10));
    for (int i = 0; i < 4; i++) vm.MoveNode(node, 5, 0);
    vm.EndGesture();
    for (int i = 0; i < 4; i++) vm.MoveNode(node, 0, 5);
    vm.UndoCommand.Execute(null);
    Assert.Equal((30, 10), (node.X, node.Y));
    vm.UndoCommand.Execute(null);
    Assert.Equal((10, 10), (node.X, node.Y));
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.`
  },
  quiz: [
    { q: `چرا <code>PropertyEdit</code> «قبل و بعد» را نگه می‌دارد و نه تفاضل را؟`, o: [`Undo باید دقیق باشد، حتی وقتی نود به دیوار خورده و واقعاً کمتر از تفاضل حرکت کرده`, `چون تفاضل در <code>double</code> جا نمی‌شود`, `چون ادغام با تفاضل ممکن نیست`], a: 0, e: `«وضعیت» به رفتارِ پیرامونی (دیوار، گرد کردن) وابسته نیست؛ تفاضل است. در تست، کشیدنِ ۳۰ قدمی به دیوار با Undo دقیقاً به (۱۰،۱۰) می‌رسد.` },
    { q: `چرا بعد از <code>Undo</code> هم <code>_sealed = true</code> می‌شود؟`, o: [`تا ویرایش بعدی در Commandی که دیگر انتهای تاریخچه نیست ادغام نشود`, `تا Redo غیرفعال شود`, `برای سرعت`], a: 0, e: `بعد از Undo، «بالای پشته» یک Command قدیمی است. بدون این پرچم، ویرایش تازه در آن ادغام می‌شد و Undoِ بعدی بیش از حد برمی‌گشت.` },
    { q: `اسلایدر را با Undo عقب می‌بریم و <code>ValueChanged</code> دوباره می‌آید. چه چیزی جلوی ثبت یک Command اضافه را می‌گیرد؟`, o: [`<code>SetValue</code> مقدار برابر را نادیده می‌گیرد، و View فقط تغییر کاربر را می‌فرستد`, `خودِ WPF پژواک را حذف می‌کند`, `هیچ‌چیز؛ همیشه یک Command اضافه می‌آید`], a: 0, e: `Binding و اسلایدر یک‌دیگر را صدا می‌زنند؛ دو محافظ (برابری مقدار و «کاربر است؟») حلقه را می‌بُرند.` }
  ],
  summary: [
    `<b>ادغام با مرز ژست:</b> <code>TryMerge</code> در Command و <code>Seal</code> در پشته؛ بدون ساعت و تست‌پذیر.`,
    `<b>وضعیت قبل/بعد، نه تفاضل:</b> Undo دقیق می‌ماند حتی با دیوار.`,
    `<b>یک کلاس عمومی:</b> <code>PropertyEdit&lt;T&gt;</code> برای حرکت و اسلایدر؛ قاعده‌ها در ViewModel، View فقط ترجمه می‌کند.`,
    `<b>پژواک:</b> هر Bindingی که دو طرف را عوض می‌کند، محافظ «برابر است؟» می‌خواهد.`
  ],
  next: `درس ۳۶ (ذخیره): حالا کار کاربر ارزش دارد؛ باید در فایل بماند. <code>System.Text.Json</code>، یک قالب خوانا، و این پرسش که «فایلِ دست‌خورده را چطور بخوانیم بی‌آن‌که قواعد گراف را دور بزنیم؟»`,
  commit: `lesson-35: merge consecutive edits (TryMerge, Seal, PropertyEdit<T>), MoveNode/SetValue, slider on Number nodes, 191 tests`,
  tag: 'lesson-35-done',
  verify: [['ok', `✅ build ۰ خطا/۰ هشدار (Core، Tests و WPF با <code>EnableWindowsTargeting</code>)؛ ۱۹۱ تست سبز`], ['ok', `✅ چهار جهش (<code>Seal</code> بعد از Undo، <code>_new = e._new</code>، شرط گوشه، <code>Undo</code> با <code>_new</code>) ← تست مربوط افتاد`], ['warn', `⚠ اسلایدر، <code>Thumb.DragCompleted</code> روی <code>Slider</code>، <code>LostKeyboardFocus</code> و محافظ «کاربر است؟» روی ویندوز اجرا نشد`], ['warn', `⚠ ادغام با زمان (گزینه‌ی دوم) آزموده نشد؛ فقط ژست پیاده شد`], ['warn', `⚠ کلیک روی ریل اسلایدر و کلیدهای جهت: <code>IsMouseCaptureWithin</code>/<code>IsKeyboardFocusWithin</code> را فرض کرده‌ام، ندیده‌ام`]],
  sources: [
    [`Interfaces — default interface members — C# language reference (Microsoft Learn؛ ⚠ باز نشد؛ کامپایلر را آزمودم)`, `https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/interface`, 'warn'],
    [`Thumb.DragCompleted (رویداد مسیریابی‌شده) — Microsoft Learn (⚠ باز نشد)`, `https://learn.microsoft.com/en-us/dotnet/api/system.windows.controls.primitives.thumb.dragcompleted`, 'warn'],
    [`Slider.ValueChanged و <code>RangeBase.Value</code> (coerce به بازه) — Microsoft Learn (⚠ باز نشد)`, `https://learn.microsoft.com/en-us/dotnet/api/system.windows.controls.primitives.rangebase.valuechanged`, 'warn']
  ]
},

{
  id: 36, title: `ذخیره و بارگذاری با <code>System.Text.Json</code>`, minutes: 24, safeAfter: 3,
  hook: `کاربر نیم ساعت گراف ساخته و برنامه را بسته است. باید همه‌چیز (نودها، مقدارها، <b>جای</b> نودها و سیم‌ها) در یک فایل خوانا بماند. سخت‌ترین بخش نوشتن نیست؛ <b>خواندن</b> است: فایل را هر کسی می‌تواند با دست خراب کند. در دمو یک فایل را خراب کن و ببین هر خطا کجا گرفته می‌شود.`,
  hookWidget: 'jsonSim',
  recap: `درس ۳۵ را مرور کن: ۱) ادغام با مرز ژست. ۲) <code>PropertyEdit&lt;T&gt;</code> وضعیت قبل/بعد را نگه می‌دارد. <details><summary>و از درس ۲۹ و ۳۲</summary>تنها <code>Connect</code> سیم اضافه می‌کند؛ خطای کاربر <code>enum</code> است. امروز همین نگهبان فایل را هم می‌خواند.</details>`,
  steps: [
    {
      title: `چه چیزی ذخیره شود؟ (شکل فایل)`, minutes: 5,
      problem: `<code>Node</code> یک رکورد است ولی <code>NodeType</code> درونش <b>lambda</b> (<code>Compute</code>) دارد. مختصات هم در مدل نیست (فقط در <code>NodeViewModel</code>). فایل چه شکلی باشد؟`,
      options: [
        `<b>مدل را مستقیم سریال کن:</b> کم‌کد؛ ولی lambda سریال نمی‌شود و فایل به نام فیلدهای داخلی گره می‌خورد.`,
        `<b>رکوردهای ساده‌ی «فقط داده» (DTO):</b> نوع نود با <i>نام</i> (<code>"Add"</code>)، مختصات کنار هر نود، شماره‌ی نسخه در ریشه.`
      ],
      choice: `گزینه‌ی دوم. نوع نود را از <code>NodeTypes.All</code> با نام پیدا می‌کنیم. مختصات را کنار هر نود می‌گذاریم و مدل را عوض نمی‌کنیم (تصمیم درس ۳۱: مدل مختصات ندارد). <code>PortValue</code> را اصلاً ذخیره <b>نمی‌کنیم</b>: مقدار خروجی را می‌شود دوباره حساب کرد؛ فقط <code>Value</code> ورودی کاربر می‌ماند. (🧪 آزمودم: <code>JsonSerializer</code> روی union با حالت <code>double</code> می‌نویسد <code>2.5</code> و می‌خواند؛ <code>default</code> می‌شود <code>null</code>؛ ولی حالت <code>Vector3</code> با خطای «cycle» می‌افتد چون ویژگی‌های خودِ <code>Vector3</code> OpenTK به هم برمی‌گردند.)`,
      code: [
        { file: 'GraphFile.cs', place: `فایل تازه: app/TreeMaker.Core/Persistence/GraphFile.cs، بالای فایل`, src: dd(`
public sealed record NodeDto(int Id, string Type, double Value, double X, double Y);
public sealed record EdgeDto(int From, int FromPort, int To, int ToPort);
public sealed record GraphDocument(int Version, List<NodeDto> Nodes, List<EdgeDto> Edges);`),
          why: `سه رکورد، بدون منطق. اسم‌ها همان چیزی است که در فایل می‌بینی. <code>Version</code> از همان روز اول هست (درس ۳۷).` },
        { file: 'NodeGraph.cs', place: `فایل: NodeGraph.cs، متد تازه`, src: dd(`
public bool Restore(Node node)
{
    if (node.Id < 1 || Find(node.Id) is not null) return false;
    _nodes.Add(node);
    _nextId = Math.Max(_nextId, node.Id + 1); // later AddNode calls must not reuse a loaded id
    return true;
}`), why: `<code>AddNode</code> خودش شناسه می‌دهد؛ بارگذاری باید شناسه‌ی فایل را نگه دارد (سیم‌ها به آن اشاره می‌کنند). <code>_nextId</code> جلو می‌رود تا شناسه تکرار نشود.` }
      ],
      see: `build سبز. هنوز نوشتن و خواندن نیست.`,
      errors: [`شناسه‌ی تازه پس از بارگذاری با نود قدیمی یکی می‌شود ← <code>_nextId</code> به‌روز نشده (تست <code>ALoadedGraph_NeverReusesAnId</code>).`],
      widgets: []
    },
    {
      title: `نوشتن: گزینه‌های سخت‌گیر`, minutes: 6,
      problem: `<code>JsonSerializer.Deserialize</code> با تنظیمات پیش‌فرض خیلی بخشنده است: ویژگیِ گم‌شده <code>null</code> یا صفر می‌شود و خطا بعداً، جای دیگر، می‌ترکد. چه تنظیماتی؟`,
      options: [
        `<b>پیش‌فرض:</b> بدون خطا؛ ولی <code>{"version":1}</code> بدون <code>nodes</code> یک <code>NullReferenceException</code> در <code>Build</code> می‌دهد.`,
        `<b>سخت‌گیر:</b> <code>RespectNullableAnnotations</code> (null برای نوع غیرتهی خطاست) و <code>RespectRequiredConstructorParameters</code> (پارامتر سازنده‌ی بدون مقدار پیش‌فرض اجباری است). هر دو در .NET 9 آمدند و مستندات برای برنامه‌ی تازه توصیه می‌کنند.`
      ],
      choice: `گزینه‌ی دوم، به‌اضافه‌ی <code>WriteIndented</code> (تفاوت‌های git خوانا) و پیش‌فرض‌های <code>Web</code> (نام‌های camelCase). <b>دام:</b> من اول <code>RespectRequiredMembers</code> نوشتم (از حافظه) و کامپایلر نپذیرفت؛ نام درست <code>RespectRequiredConstructorParameters</code> است. به همین دلیل RULES §۸ می‌گوید از حافظه ننویس. فرهنگ (culture) هم دخالت ندارد: <code>System.Text.Json</code> همیشه نقطه‌ی اعشار invariant می‌نویسد؛ تست داریم که با فرهنگ «ممیز» هم همان را می‌دهد.`,
      code: [
        { file: 'GraphFile.cs', place: `کلاس <code>GraphFile</code>`, src: dd(`
private static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web)
{
    WriteIndented = true,        // a diff in git stays readable
    RespectNullableAnnotations = true, // "nodes": null is an error, not a surprise later
    RespectRequiredConstructorParameters = true, // a missing constructor argument is an error too
};`), why: `یک شیء تنظیمات، یک بار ساخته می‌شود (ساخت دوباره‌اش گران است و cache می‌شود).` },
        { file: 'GraphFile.cs', place: `همان کلاس`, src: dd(`
public static string Write(NodeGraph graph, IReadOnlyDictionary<int, Point2> places)
{
    var nodes = graph.Nodes.Select(n => new NodeDto(n.Id, n.Type.Name, n.Value, places[n.Id].X, places[n.Id].Y)).ToList();
    var edges = graph.Edges.Select(e => new EdgeDto(e.FromNode, e.FromPort, e.ToNode, e.ToPort)).ToList();
    return JsonSerializer.Serialize(new GraphDocument(CurrentVersion, nodes, edges), Options);
}`), why: `خالص: متن می‌دهد، فایل نمی‌نویسد. پس روی هر سیستم‌عاملی تست می‌شود. جای نودها را از بیرون می‌گیرد (ViewModel).` }
      ],
      see: `build سبز. فایل نمونه شبیه <code>{"version":1,"nodes":[{"id":1,"type":"Number","value":2,"x":0,"y":0}, …],"edges":[{"from":1,"fromPort":0,"to":3,"toPort":0}, …]}</code> است، با تورفتگی.`,
      errors: [
        `<code>JsonSerializerOptions does not contain a definition for 'RespectRequiredMembers'</code> ← نام درست: <code>RespectRequiredConstructorParameters</code>.`,
        `اعشار با ویرگول در فایل ← نباید پیش بیاید؛ اگر آمد، متن را خودت با <code>ToString()</code> ساخته‌ای نه با serializer.`
      ],
      widgets: ['guess36a']
    },
    {
      title: `خواندن: فایل ورودیِ نامطمئن است`, minutes: 8,
      problem: `فایل را کاربر (یا یک ویرایشگر متن) دست‌کاری کرده. چه چیزهایی ممکن است خراب باشد؟ و کجا بررسی شود؟`,
      options: [
        `<b>سازنده‌ی هر کلاس خودش بررسی کند:</b> پراکنده؛ و <code>Connect</code> قاعده‌های خودش را دارد، دوباره نوشتن‌شان خطاست.`,
        `<b>سیم‌ها را مستقیم در لیست بریز:</b> سریع؛ ولی یک فایل دست‌کاری‌شده چرخه یا دو سیم به یک ورودی می‌سازد، و گراف قراردادش را از دست می‌دهد.`,
        `<b>نودها را با <code>Restore</code> و سیم‌ها را با <code>Connect</code> بساز:</b> همان نگهبان ویرایشگر؛ هر قاعده یک بار نوشته شده.`
      ],
      choice: `گزینه‌ی سوم. نتیجه یک <code>LoadResult</code> است (گراف + جاها، یا متن خطا)، نه استثنا: فایل بد <b>رویدادی عادی</b> است. تنها استثنای گرفته‌شده <code>JsonException</code> است و آن هم فقط برای تبدیل به پیام.`,
      code: [
        { file: 'GraphFile.cs', place: `همان کلاس`, src: dd(`
public static LoadResult Read(string json)
{
    GraphDocument? doc;
    try { doc = JsonSerializer.Deserialize<GraphDocument>(json, Options); }
    catch (JsonException e) { return LoadResult.Fail($"Not a graph file: {e.Message}"); } // a bad file is expected, not a crash
    if (doc is null) return LoadResult.Fail("The file is empty.");
    if (doc.Version != CurrentVersion) return LoadResult.Fail($"Unknown file version {doc.Version}.");
    return Build(doc);
}`), why: `سه راه شکست، سه پیام. فقط وقتی همه‌چیز سالم است به <code>Build</code> می‌رسیم.` },
        { file: 'GraphFile.cs', place: `متد خصوصی <code>Build</code>، حلقه‌ی نودها`, src: dd(`
foreach (var n in doc.Nodes)
{
    var type = NodeTypes.All.FirstOrDefault(t => t.Name == n.Type);
    if (type is null) return LoadResult.Fail($"Unknown node type '{n.Type}'.");
    if (!graph.Restore(new Node(n.Id, type, n.Value))) return LoadResult.Fail($"Node id {n.Id} is invalid or repeated.");
    places[n.Id] = new Point2(n.X, n.Y);
}`), why: `نوع را با نام پیدا می‌کنیم؛ نامِ ناشناخته یا شناسه‌ی تکراری ← پیام، نه استثنا.` },
        { file: 'GraphFile.cs', place: `همان متد، حلقه‌ی سیم‌ها`, src: dd(`
foreach (var e in doc.Edges)
{
    var result = graph.Connect(e.From, e.FromPort, e.To, e.ToPort); // the same guardian as the editor: a hand-edited file cannot smuggle in a cycle
    if (result != ConnectResult.Ok) return LoadResult.Fail($"Wire {e.From} -> {e.To}: {ConnectMessages.Describe(result)}");
}`), why: `همان <code>ConnectMessages</code> ویرایشگر؛ پیام خطای فایل و خطای موس یکی است.` }
      ],
      see: `build سبز. تست‌های <code>PersistenceTests</code> (۱۷ مورد با <code>Theory</code>): رفت‌وبرگشت با همان شناسه‌ها و جاها؛ نه فایل خراب (خالی، <code>null</code>، <code>[]</code>، بدون <code>nodes</code>، نسخه‌ی ناشناخته، نوع ناشناخته، شناسه‌ی تکراری) هیچ‌کدام استثنا نمی‌دهند؛ و فایلِ دست‌کاری‌شده با چرخه رد می‌شود. 🧪 جهش: <code>Connect</code> را دور زدم ← «چرخه» از فایل رد نشد و تست افتاد.`,
      errors: [
        `<code>NullReferenceException</code> در <code>Build</code> ← <code>Nodes</code> <code>null</code> است؛ گزینه‌های سخت‌گیر نخوانده یا خاموش شده‌اند.`,
        `<code>JsonException</code> از برنامه بیرون می‌افتد ← <code>try/catch</code> فقط باید دور <code>Deserialize</code> باشد و در <code>Read</code> بماند.`
      ],
      widgets: ['order36']
    },
    {
      title: `وصل‌کردن به ویرایشگر: همه‌چیز را اول بسنج`, minutes: 5,
      problem: `<code>TryLoad</code> نباید ویرایشگر را نیمه‌خراب رها کند. و تاریخچه‌ی Undo به نودهایی اشاره می‌کند که دیگر وجود ندارند.`,
      options: [
        `<b>هر چیز را موقع خواندن جایگزین کن:</b> وسط راه که خطا بیاید، نیمی قدیمی و نیمی تازه.`,
        `<b>اول بخوان و بسنج؛ فقط اگر همه‌چیز خوب بود جایگزین کن، و تاریخچه را خالی کن.</b>`
      ],
      choice: `گزینه‌ی دوم: «همه یا هیچ». تاریخچه را باید پاک کرد؛ هر Command به <code>NodeViewModel</code>های قدیمی اشاره می‌کند و Undo پس از بارگذاری نمای را خراب می‌کرد. (<code>Clear()</code> را به <code>UndoStack</code> اضافه کردیم.) سازنده‌ی ViewModel حالا کارش را به <code>Show(graph, places)</code> سپرده تا همان کد نمای را دوباره بسازد.`,
      code: [
        { file: 'GraphViewModels.cs', place: `کلاس <code>GraphViewModel</code>`, src: dd(`
public string ToJson() => GraphFile.Write(_graph, Nodes.ToDictionary(n => n.Id, n => new Point2(n.X, n.Y)));

public bool TryLoad(string json)
{
    var result = GraphFile.Read(json); // everything is checked BEFORE we touch the editor
    if (result.Graph is null) { Status = result.Error!; return false; }
    (_graph, _wireStart) = (result.Graph, null);
    Show(_graph, result.Places);
    _history.Clear();
    Status = "Loaded.";
    return true;
}`), why: `<code>_wireStart = null</code>: اگر وسط کشیدن سیم فایل باز شود، سیم قدیمی نباید بماند.` }
      ],
      see: `build سبز و <b>۲۰۸ تست</b> (۱۹۱ + ۱۷). تست‌ها: فایل بد ویرایشگر را <b>دقیقاً</b> همان‌طور که بود می‌گذارد (<code>ToJson</code> قبل و بعد یکی)؛ بارگذاری تاریخچه را خالی می‌کند؛ پس از بارگذاری، کار تازه همچنان Undo می‌شود. 🧪 جهش: <code>_history.Clear()</code> را برداشتم ← تست افتاد.`,
      errors: [`Undo پس از Open، نمای را خراب می‌کند ← <code>Clear</code> صدا زده نشده.`, `پیام «Loaded.» با وجود خطا ← <code>return false</code> پیش از آن نیست.`],
      widgets: [], safe: true
    }
  ],
  exercise: {
    title: `تمرین: سیم نوع‌ناسازگار در فایل`,
    task: `فایلی بنویس که یک خروجی <code>Vector</code> را به ورودی عددیِ <code>Add</code> وصل می‌کند، و ثابت کن <code>Read</code> آن را با پیام <code>TypeMismatch</code> رد می‌کند.`,
    hints: [
      `دو نود: <code>{"id":1,"type":"Vector",…}</code> و <code>{"id":2,"type":"Add",…}</code> (هر کدام <code>value</code>، <code>x</code>، <code>y</code> دارند).`,
      `سیم: <code>{"from":1,"fromPort":0,"to":2,"toPort":0}</code>.`,
      `<code>Assert.Null(result.Graph)</code> و <code>Assert.Contains(ConnectMessages.Describe(ConnectResult.TypeMismatch), result.Error)</code>.`
    ],
    answerFile: 'PersistenceTests.cs',
    answer: dd(`
[Fact]
public void AVectorWireIntoANumberInput_IsRefused()
{
    string json = """
        {"version":1,"nodes":[{"id":1,"type":"Vector","value":0,"x":0,"y":0},{"id":2,"type":"Add","value":0,"x":0,"y":0}],
         "edges":[{"from":1,"fromPort":0,"to":2,"toPort":0}]}
        """;
    var result = GraphFile.Read(json);
    Assert.Null(result.Graph);
    Assert.Contains(ConnectMessages.Describe(ConnectResult.TypeMismatch), result.Error);
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود (با خواننده‌ی درس ۳۷ هم می‌خواند، چون نسخه‌ی ۱ هنوز پشتیبانی می‌شود).`
  },
  quiz: [
    { q: `چرا <code>Node</code> را مستقیم سریال نمی‌کنیم و DTO می‌سازیم؟`, o: [`<code>NodeType</code> lambda دارد، و فایل نباید به نام فیلدهای داخلی گره بخورد`, `چون <code>record</code> سریال نمی‌شود`, `چون JSON فقط <code>int</code> می‌پذیرد`], a: 0, e: `فایل یک «قرارداد بیرونی» است؛ مدل داخلی آزاد است عوض شود. DTO مرز بین این دو است.` },
    { q: `چرا سیم‌های فایل از <code>Connect</code> می‌گذرند و مستقیم در لیست ریخته نمی‌شوند؟`, o: [`تا فایل دست‌کاری‌شده نتواند چرخه یا دو سیم به یک ورودی بسازد`, `چون <code>Connect</code> سریع‌تر است`, `چون لیست سیم‌ها فقط‌خواندنی است`], a: 0, e: `هر قاعده یک‌بار و در یک‌جا (SOLID درس ۲۹). تست «چرخه در فایل» همین را نگه می‌دارد.` },
    { q: `چرا <code>TryLoad</code> قبل از تغییر ویرایشگر همه‌چیز را می‌سنجد؟`, o: [`تا فایل بد ویرایشگر را نیمه‌کاره نگذارد (همه یا هیچ)`, `چون Deserialize کند است`, `چون <code>Status</code> نباید خالی باشد`], a: 0, e: `تست <code>ABadFile_LeavesTheEditorExactlyAsItWas</code> متن <code>ToJson</code> را قبل و بعد مقایسه می‌کند.` }
  ],
  summary: [
    `<b>DTO مرز است:</b> فایل = رکوردهای ساده با نام؛ مدل داخلی آزاد می‌ماند. <code>PortValue</code> ذخیره نمی‌شود.`,
    `<b>سخت‌گیر بخوان:</b> <code>RespectNullableAnnotations</code> و <code>RespectRequiredConstructorParameters</code> (.NET 9).`,
    `<b>نگهبان یکی است:</b> سیم‌های فایل از <code>Connect</code> می‌گذرند؛ فایل بد = <code>LoadResult</code> با پیام، نه استثنا.`,
    `<b>همه یا هیچ:</b> اول بسنج، بعد جایگزین کن، و تاریخچه را پاک کن.`
  ],
  next: `درس ۳۷: امروز «نسخه ۱» نوشتیم. ماه دیگر یک پورت جابه‌جا می‌شود و سیم‌های شماره‌دار <b>بی‌صدا</b> به پورت اشتباه می‌روند. چطور فایل‌های قدیمی را زنده نگه داریم؟`,
  commit: `lesson-36: save and load with System.Text.Json (DTOs, strict options, Read through Connect, TryLoad all-or-nothing, UndoStack.Clear), 208 tests`,
  tag: 'lesson-36-done',
  verify: [['ok', `✅ build ۰ خطا/۰ هشدار؛ ۲۰۸ تست سبز؛ چهار جهش (دورزدن <code>Connect</code>، <code>_nextId</code>، <code>Clear</code>، <code>RespectRequiredConstructorParameters</code>) ← تست مربوط افتاد`], ['ok', `✅ نام گزینه‌ها و رفتارشان از «What's new in System.Text.Json in .NET 9» و صفحه‌ی required-properties خوانده شد؛ نام اشتباهِ اول را کامپایلر گرفت`], ['ok', `✅ union در JSON: <code>double</code> رفت‌وبرگشت کرد، <code>default</code> شد <code>null</code> (آزمودم)`], ['warn', `⚠ union با حالت <code>Vector3</code> سریال نشد (cycle در خود <code>Vector3</code>)؛ ادعای .NET Blog درباره‌ی پشتیبانی union را نیازمند بررسی بیشتر می‌دانم`], ['warn', `⚠ اجرای WPF و ذخیره‌ی واقعی روی ویندوز دیده نشد (این درس فقط متن می‌نویسد؛ فایل در درس ۳۸ است)`]],
  sources: [
    [`What's new in System.Text.Json in .NET 9 (RespectNullableAnnotations، RespectRequiredConstructorParameters) — .NET Blog`, `https://devblogs.microsoft.com/dotnet/system-text-json-in-dotnet-9/`, 'ok'],
    [`Required properties — System.Text.Json (Microsoft Learn / dotnet/docs)`, `https://github.com/dotnet/docs/blob/main/docs/standard/serialization/system-text-json/required-properties.md`, 'ok'],
    [`JsonSerializerOptions.RespectNullableAnnotations — Microsoft Learn`, `https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonserializeroptions.respectnullableannotations`, 'ok'],
    [`.NET 11: <code>System.Text.Json</code> و union (⚠ آزموده نشد)`, `https://devblogs.microsoft.com/dotnet/announcing-dotnet-11/`, 'warn']
  ]
},

{
  id: 37, title: `نسخه‌ی فایل و مهاجرت`, minutes: 22, safeAfter: 3,
  hook: `فایل‌های درس ۳۶ سیم‌ها را با <b>شماره‌ی پورت</b> نوشتند: «پورت ۰ از نود ۳». فردا کسی در <code>NodeTypes</code> پورتی را جابه‌جا می‌کند و فایل‌های قدیمی <b>بی‌هیچ خطایی</b> به پورت دیگری وصل می‌شوند. این بدترین نوع خطاست: ساکت. در دمو این اتفاق را ببین و بعد راه‌حل را.`,
  hookWidget: 'verSim',
  recap: `درس ۳۶ را مرور کن: ۱) DTO مرز فایل است. ۲) سیم‌های فایل از <code>Connect</code> می‌گذرند. ۳) <code>Read</code> هرگز استثنا نمی‌دهد؛ <code>LoadResult</code>. <details><summary>و از درس ۲۷ (enum)</summary>«افزودن مقدار وسط enum فایل‌های قدیمی را خراب می‌کند» همین خطر در لباس عدد است؛ امروز برای پورت‌ها حلش می‌کنیم.</details>`,
  steps: [
    {
      title: `مسئله: شماره‌ی پورت، پیمان شکننده`, minutes: 6,
      problem: `فایل نسخه‌ی ۱ می‌گوید <code>"toPort": 0</code>. «صفر» یعنی «اولین ورودی در <code>NodeTypes</code> امروز». اگر فردا ترتیب عوض شود چه؟`,
      options: [
        `<b>هیچ‌وقت ترتیب پورت‌ها را عوض نکن:</b> قانون انسانی؛ اولین ناآگاهی آن را می‌شکند و تست هم ندارد.`,
        `<b>پورت‌ها را با نام بنویس:</b> <code>"toPort": "Depth"</code>. جابه‌جایی پورت‌ها بی‌اثر می‌شود؛ تنها پورتِ حذف‌شده یا تغییرنام‌داده خطا می‌دهد، <b>بلند</b> (<code>UnknownPort</code>)، نه ساکت.`
      ],
      choice: `گزینه‌ی دوم: <b>نسخه ۲</b> = پورت با نام. ولی فایل‌های نسخه‌ی ۱ هم وجود دارند و باید خوانده شوند. پس نسخه‌ی ۱ را نگه می‌داریم و به نسخه‌ی ۲ <b>مهاجرت</b> می‌دهیم. (سیم‌ها هنگام ساخت از نام به شماره برمی‌گردند، چون مدل داخلی با شماره کار می‌کند.)`,
      code: [
        { file: 'GraphFile.cs', place: `فایل: app/TreeMaker.Core/Persistence/GraphFile.cs، جای <code>EdgeDto</code>`, src: dd(`
public sealed record EdgeDto(int From, string FromPort, int To, string ToPort); // version 2: ports by NAME`),
          why: `دو <code>int</code> شد <code>string</code>. <code>CurrentVersion</code> هم می‌شود ۲.` },
        { file: 'GraphFile.cs', place: `داخل <code>Write</code>، جای خط <code>edges</code>`, src: dd(`
var edges = graph.Edges.Select(e => new EdgeDto(e.FromNode, graph.Find(e.FromNode)!.Type.Outputs[e.FromPort].Name,
                                                e.ToNode, graph.Find(e.ToNode)!.Type.Inputs[e.ToPort].Name)).ToList();`),
          why: `نوشتن: شماره ← نام.` },
        { file: 'GraphFile.cs', place: `داخل حلقه‌ی سیم‌های <code>Build</code>`, src: dd(`
int from = IndexOf(graph.Find(e.From)?.Type.Outputs, e.FromPort), to = IndexOf(graph.Find(e.To)?.Type.Inputs, e.ToPort); // names back to positions
var result = from < 0 || to < 0 ? ConnectResult.UnknownPort : graph.Connect(e.From, from, e.To, to); // the same guardian as the editor`),
          why: `خواندن: نام ← شماره؛ نام ناشناخته = <code>UnknownPort</code> با همان پیام همیشگی. (<code>IndexOf</code> یک حلقه‌ی ۳ خطی است.)` }
      ],
      see: `build سبز؛ تست‌های درس ۳۶ که فایل <i>نسخه‌ی ۱</i> دارند (و <code>"fromPort":0</code>) هنوز نباید بیفتند: در قدم بعد خواننده‌ی قدیمی را اضافه می‌کنیم. تا آن موقع چند تست قرمزند؛ این یک «نقطه‌ی توقف امن» نیست، پس قدم ۲ را هم‌نشست انجام بده.`,
      errors: [`<code>CS1503: cannot convert from 'int' to 'string'</code> در <code>Write</code> ← <code>EdgeDto</code> عوض شده و <code>Write</code> هنوز عدد می‌دهد.`],
      widgets: []
    },
    {
      title: `نسخه‌ی ۱ را منجمد کن`, minutes: 7,
      problem: `برای خواندن فایل نسخه‌ی ۱ باید بدانیم «پورت ۰ از <code>Output</code>» آن روز چه بود. آن را از کجا بیاوریم؟`,
      options: [
        `<b>از <code>NodeTypes</code> امروز:</b> همان که امروز خراب می‌کند؛ مهاجرت به کدی بسته که فردا عوض می‌شود.`,
        `<b>یک جدول منجمد داخل خودِ نسخه‌ی ۱:</b> «در نسخه‌ی ۱، Output پورت ۰ = Depth». هیچ‌وقت عوض نمی‌شود، چون گذشته عوض نمی‌شود.`
      ],
      choice: `گزینه‌ی دوم: یک <code>record</code> منجمد، با نوع‌های خودش (<code>GraphDocumentV1</code>) و جدول خودش. هر نسخه‌ی قدیمی = یک نوع کنار گذاشته‌شده با یک متد <code>ToCurrent()</code> که تا <b>سندِ فعلی</b> می‌رود. هزینه: جدول تکراری است. (و همین «تکرارِ عمدی» ارزش دارد؛ کپی است نه ارجاع.) پورتی که اصلاً وجود نداشته به نام <code>"#9"</code> تبدیل می‌شود که با هیچ پورتی نمی‌خواند؛ <code>Build</code> آن را تمیز رد می‌کند.`,
      code: [
        { file: 'GraphFileV1.cs', place: `فایل تازه: app/TreeMaker.Core/Persistence/GraphFileV1.cs`, src: dd(`
public sealed record GraphDocumentV1(int Version, List<NodeDto> Nodes, List<EdgeDtoV1> Edges)
{
    // What "port 0" meant in version 1. A copy on purpose: NodeTypes may change later, this table never.
    private static readonly Dictionary<string, (string[] In, string[] Out)> Ports = new()
    {
        ["Number"] = ([], ["Value"]), ["Add"] = (["A", "B"], ["Sum"]), ["Multiply"] = (["A", "B"], ["Product"]),
        ["Output"] = (["Depth", "Spread"], []), ["Vector"] = (["X", "Y", "Z"], ["Vector"]), ["Length"] = (["Vector"], ["Length"]),
    };`), why: `جدول به‌صورت tuple: (ورودی‌ها، خروجی‌ها). <code>EdgeDtoV1</code> همان چهار عدد صحیح درس ۳۶ است.` },
        { file: 'GraphFileV1.cs', place: `همان رکورد`, src: dd(`
public GraphDocument ToCurrent()
{
    string TypeOf(int id) => Nodes.FirstOrDefault(n => n.Id == id)?.Type ?? "";
    string Name(string[] names, int i) => i >= 0 && i < names.Length ? names[i] : $"#{i}"; // "#5" matches no port: Build refuses it cleanly
    var edges = Edges.Select(e => new EdgeDto(e.From, Name(Ports.GetValueOrDefault(TypeOf(e.From)).Out ?? [], e.FromPort),
                                              e.To, Name(Ports.GetValueOrDefault(TypeOf(e.To)).In ?? [], e.ToPort))).ToList();
    return new GraphDocument(2, Nodes, edges);
}`), why: `شماره ← نام با جدول منجمد؛ نودها همان می‌مانند.` }
      ],
      see: `build سبز. 🧪 جهش: در جدول ترتیب <code>Output</code> را عوض کردم (<code>Spread</code> پیش از <code>Depth</code>) ← سه تست افتاد؛ یعنی جدول واقعاً «حافظه‌ی نسخه‌ی ۱» است.`,
      errors: [`<code>NullReferenceException</code> برای نوع ناشناخته ← <code>GetValueOrDefault</code> یک tuple با <code>null</code> می‌دهد؛ <code>?? []</code> همان را می‌پوشاند.`],
      widgets: ['guess37a']
    },
    {
      title: `انتخاب خواننده با شماره‌ی نسخه`, minutes: 6,
      problem: `<code>Read</code> باید پیش از خواندن بداند فایل کدام نسخه است. اما برای خواندن نسخه به <code>JsonSerializer</code> نیاز دارد، و نوع مناسب به نسخه بستگی دارد. دور تسلسل!`,
      options: [
        `<b>اول با <code>JsonNode</code>/<code>JsonDocument</code> فقط نسخه را بخوان:</b> یک نگاه سبک، بعد خواننده‌ی مناسب.`,
        `<b>نسخه را حدس بزن از شکل فایل:</b> شکننده؛ نسخه‌ی ۳ شاید همان شکل را داشته باشد.`
      ],
      choice: `گزینه‌ی اول، با یک <b>دیکشنری از نسخه به خواننده</b>. هر خواننده‌ی قدیمی در انتها به <code>GraphDocument</code> فعلی می‌رسد، پس <code>Build</code> یکی است. فایلِ «تازه‌تر از برنامه» پیام جدا دارد («برنامه را به‌روز کن»): کاربر باید بداند مشکل از فایل نیست.`,
      code: [
        { file: 'GraphFile.cs', place: `کلاس <code>GraphFile</code>`, src: dd(`
private static readonly Dictionary<int, Func<string, GraphDocument?>> Readers = new()
{
    [1] = json => JsonSerializer.Deserialize<GraphDocumentV1>(json, Options)?.ToCurrent(),
    [2] = json => JsonSerializer.Deserialize<GraphDocument>(json, Options),
};

public static IReadOnlyCollection<int> SupportedVersions => Readers.Keys;`), why: `نسخه‌ی تازه = یک خط در این جدول + یک نوع منجمد. <code>SupportedVersions</code> برای تست قرارداد است.` },
        { file: 'GraphFile.cs', place: `همان کلاس، جای <code>Read</code>`, src: dd(`
int version = PeekVersion(json);
if (!Readers.TryGetValue(version, out var read))
    return LoadResult.Fail(version > CurrentVersion ? $"This file is version {version}, newer than this program ({CurrentVersion}). Update TreeMaker." : $"File version {version} is not supported.");
var doc = read(json);
return doc is null ? LoadResult.Fail("The file is empty.") : Build(doc);`), why: `بقیه‌ی <code>Read</code> (<code>try/catch</code> دور آن) مثل قبل است.` },
        { file: 'GraphFile.cs', place: `همان کلاس`, src: dd(`
private static int PeekVersion(string json) // look at the version only; the real reader is chosen by it
{
    using var doc = JsonDocument.Parse(json);
    if (doc.RootElement is { ValueKind: JsonValueKind.Object } root && root.TryGetProperty("version", out var v) && v.ValueKind == JsonValueKind.Number && v.TryGetInt32(out int version)) return version;
    throw new JsonException("The file has no version number.");
}`), why: `<code>ValueKind == Number</code> لازم است؛ <code>"version":"two"</code> بدون آن <code>InvalidOperationException</code> می‌داد (تست پیدایش کرد).` }
      ],
      see: `build سبز و تست‌های قرمز قدم ۱ دوباره سبز شدند.`,
      errors: [`<code>InvalidOperationException</code> برای <code>"version":"two"</code> ← پیش از <code>TryGetInt32</code> نوع مقدار را بسنج.`, `فایلِ نسخه‌ی ۳ پیام «not supported» می‌گیرد، نه «newer» ← شرط <code>version &gt; CurrentVersion</code> برداشته شده (جهش، تست <code>newer</code> افتاد).`],
      widgets: []
    },
    {
      title: `فایل طلایی و تست قرارداد`, minutes: 5,
      problem: `چطور مطمئن شویم فایل‌های قدیمی همیشه خوانده می‌شوند؟`,
      options: [
        `<b>فقط رفت‌وبرگشت با نوشتنِ خودمان:</b> فایل قدیمی را نمی‌سازد؛ با نسخه‌ی فعلی می‌نویسد.`,
        `<b>«فایل طلایی» برای هر نسخه:</b> متنی که یک‌بار نوشته شده و <b>هرگز ویرایش نمی‌شود</b>؛ تست می‌خواند و می‌گوید همه همان گراف را می‌سازند. به‌علاوه یک تست قرارداد که اگر <code>CurrentVersion</code> بالا برود و خواننده‌ی نسخه‌ی قبل نیامده باشد، بیفتد.`
      ],
      choice: `گزینه‌ی دوم. نکته: فایل طلایی از <b>فایل واقعی همان دوره</b> درآمده (از رفت‌وبرگشت درس ۳۶). اگر کسی «برای تمیزی» آن را ویرایش کند، تست دیگر چیزی را حفاظت نمی‌کند.`,
      code: [
        { file: 'MigrationTests.cs', place: `فایل تازه: app/TreeMaker.Tests/MigrationTests.cs`, src: dd(`
var a = GraphFile.Read(V1);
var b = GraphFile.Read(V2);
Assert.Null(a.Error);
Assert.Null(b.Error);
Assert.Equal(3, a.Graph!.Edges.Count);
Assert.Equal(b.Graph!.Edges, a.Graph.Edges); // port 0 of Add and "A" are the same wire
Assert.Equal(b.Places, a.Places);`), why: `دو فایل (نسخه‌ی ۱ با شماره، نسخه‌ی ۲ با نام) یک گراف می‌سازند.` },
        { file: 'MigrationTests.cs', place: `همان فایل`, src: dd(`
[Fact]
public void EveryVersionUpToTheCurrentOne_HasAReader()
{
    // Bumping CurrentVersion without writing the reader for the old one fails HERE, not on a user's machine.
    Assert.All(Enumerable.Range(1, GraphFile.CurrentVersion), v => Assert.Contains(v, GraphFile.SupportedVersions));
}`), why: `فراموشی را به تست می‌دهد؛ مثل تست قرارداد <code>ConnectResult</code> در درس ۳۲.` }
      ],
      see: `build سبز و <b>۲۱۹ تست</b> (۲۰۸ + ۱۱). موارد: فایل طلایی ۱ و ۲؛ فایل قدیمی با نوشتن دوباره به نسخه‌ی ۲ تبدیل می‌شود؛ نسخه‌های ۰، ۳، «two»، بدون نسخه، آرایه؛ سیم نسخه‌ی ۱ به پورت ۹ رد می‌شود (نه استثنا)؛ معنی نسخه‌ی ۱ در خودش منجمد است.`,
      errors: [`تست قرارداد «قرمز» می‌شود بعد از بالا بردن <code>CurrentVersion</code> ← خوب است! خواننده‌ی نسخه‌ی قدیمی را اضافه کن.`],
      widgets: ['guess37b'], safe: true
    }
  ],
  exercise: {
    title: `تمرین: Multiply ← Output.Spread از فایل نسخه‌ی ۱`,
    task: `فایل نسخه‌ی ۱ که یک <code>Multiply</code> را به ورودی دوم <code>Output</code> (پورت ۱) وصل می‌کند بنویس و ثابت کن به همان سیم (۱،۰ ← ۲،۱) خوانده می‌شود.`,
    hints: [
      `نودها: <code>Multiply</code> با شناسه‌ی ۱ و <code>Output</code> با شناسه‌ی ۲.`,
      `سیم نسخه‌ی ۱: <code>{"from":1,"fromPort":0,"to":2,"toPort":1}</code>.`,
      `<code>Assert.Equal(new Edge(1, 0, 2, 1), Assert.Single(result.Graph!.Edges))</code>.`
    ],
    answerFile: 'MigrationTests.cs',
    answer: dd(`
[Fact]
public void AVersion1Wire_ToSpread_IsReadAsPort1()
{
    string json = """
        {"version":1,"nodes":[{"id":1,"type":"Multiply","value":0,"x":0,"y":0},{"id":2,"type":"Output","value":0,"x":0,"y":0}],
         "edges":[{"from":1,"fromPort":0,"to":2,"toPort":1}]}
        """;
    var result = GraphFile.Read(json);
    Assert.Null(result.Error);
    Assert.Equal(new Edge(1, 0, 2, 1), Assert.Single(result.Graph!.Edges));
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.`
  },
  quiz: [
    { q: `چرا جدول «پورت ۰ یعنی چه» داخل نسخه‌ی ۱ کپی شده و از <code>NodeTypes</code> نمی‌آید؟`, o: [`چون <code>NodeTypes</code> فردا عوض می‌شود و معنی فایل قدیمی نباید عوض شود`, `چون <code>NodeTypes</code> خصوصی است`, `برای کوتاه‌تر شدن کد`], a: 0, e: `مهاجرت «گذشته» را ترجمه می‌کند؛ گذشته ثابت است. وابسته کردنش به کدی که تغییر می‌کند همان باگ را به شکل دیگری برمی‌گرداند.` },
    { q: `فایل نسخه‌ی ۳ را برنامه‌ی نسخه‌ی ۲ باز می‌کند. بهترین رفتار؟`, o: [`رد کردن با پیام «فایل تازه‌تر از برنامه است؛ به‌روز کن»، بدون دست‌زدن به فایل`, `خواندن به‌عنوان نسخه‌ی ۲ و امید به بهترین‌ها`, `پاک کردن فایل و ساختن یک گراف خالی`], a: 0, e: `حدس‌زدن ممکن است داده‌ی کاربر را خراب کند؛ و ذخیره‌ی بعدی آن را با قالب قدیمی روی فایل تازه‌تر می‌نویسد.` },
    { q: `تست قرارداد <code>EveryVersionUpToTheCurrentOne_HasAReader</code> چه چیزی را از آدم می‌گیرد؟`, o: [`فراموش‌کردن نوشتن خواننده‌ی نسخه‌ی قبل هنگام بالا بردن <code>CurrentVersion</code>`, `نوشتن فایل طلایی`, `انتخاب نام پورت‌ها`], a: 0, e: `خطا روی ماشین توسعه‌دهنده می‌افتد، نه روی ماشین کاربری که فایل قدیمی دارد.` }
  ],
  summary: [
    `<b>شماره‌ی پورت پیمان شکننده است:</b> نسخه‌ی ۲ پورت را با نام می‌نویسد؛ جابه‌جایی پورت‌ها بی‌اثر.`,
    `<b>گذشته را منجمد کن:</b> هر نسخه‌ی قدیمی یک رکورد با جدول خودش و <code>ToCurrent()</code>.`,
    `<b>خواننده با نسخه:</b> یک دیکشنری؛ نسخه‌ی تازه = یک خط + یک نوع. فایل تازه‌تر ← پیام «به‌روز کن».`,
    `<b>فایل طلایی + تست قرارداد:</b> فایل قدیمی را هرگز ویرایش نکن؛ فراموشی را به تست بده.`
  ],
  next: `درس ۳۸: تا حالا فقط متن ساختیم. حالا فایل واقعی: <code>async</code> تا پنجره یخ نزند، <code>CancellationToken</code> برای لغو، و ذخیره‌ی امن (فایل کناری + <code>Move</code>) تا خرابیِ وسط نوشتن فایل قبلی را نابود نکند.`,
  commit: `lesson-37: file versions (v2 names ports), frozen v1 reader, version-keyed readers, golden files and a reader-per-version contract test, 219 tests`,
  tag: 'lesson-37-done',
  verify: [['ok', `✅ build ۰ خطا/۰ هشدار؛ ۲۱۹ تست سبز؛ سه جهش (ترتیب جدول، حذف خواننده‌ی ۲، شرط «newer») ← تست مربوط افتاد`], ['ok', `✅ <code>JsonDocument</code>، <code>TryGetInt32</code>: تست خودم یک استثنای واقعی (<code>"version":"two"</code>) پیدا کرد و درست شد`], ['warn', `⚠ صفحه‌ی رسمی <code>JsonDocument.TryGetProperty</code>/<code>JsonElement.TryGetInt32</code> در این اجرا باز نشد؛ رفتار را با تست دیدم`], ['warn', `⚠ مهاجرت برای فایل‌های بزرگ (سرعت/حافظه) اندازه‌گیری نشد`]],
  sources: [
    [`How to use JsonDocument — System.Text.Json (Microsoft Learn؛ ⚠ باز نشد)`, `https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/use-dom`, 'warn'],
    [`System.Text.Json: required properties and constructor parameters (.NET 9) — dotnet/docs`, `https://github.com/dotnet/docs/blob/main/docs/standard/serialization/system-text-json/required-properties.md`, 'ok'],
    [`Versioning و فایل طلایی (golden files) — روش مهندسی عمومی؛ منبع رسمی ندارد، به‌عنوان تصمیم طراحی ثبت شد`, `https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview`, 'warn']
  ]
},

{
  id: 38, title: `فایل واقعی: <code>async</code>، لغو و خطا`, minutes: 24, safeAfter: 3,
  hook: `تا حالا فقط متن ساختیم. فایل واقعی یعنی دیسک: کند، ممکن است پر باشد، قفل باشد، یا وسط نوشتن قطع شود. اگر روی نخ UI بنویسیم پنجره یخ می‌زند؛ اگر وسط نوشتن قطع شود فایل قبلیِ سالم هم می‌رود. در دموها هر دو را ببین.`,
  hookWidget: 'asyncSim',
  recap: `درس ۳۷ را مرور کن: ۱) نسخه‌ی ۲ پورت‌ها را با نام می‌نویسد. ۲) نسخه‌ی ۱ منجمد است. ۳) <code>Read</code> و <code>TryLoad</code> خطا را با پیام می‌دهند. <details><summary>و از درس ۸</summary><code>RelayCommand</code> با <code>async Task</code> هم کار می‌کند؛ امروز با <code>CancellationToken</code>.</details>`,
  steps: [
    {
      title: `مسئله: نخ UI و دیسک`, minutes: 6,
      problem: `<code>File.WriteAllText</code> روی نخ UI صدا زده شود، تا پایان نوشتن پنجره جواب نمی‌دهد. چه کنیم؟`,
      options: [
        `<b>همان همگام، ولی روی نخ دیگر (<code>Task.Run</code>):</b> کار می‌کند؛ ولی یک نخ را الکی می‌بندد تا منتظر دیسک بماند.`,
        `<b>API ناهمگام (<code>File.WriteAllTextAsync</code>) با <code>await</code>:</b> نخی منتظر نمی‌ماند؛ بعد از پایان، ادامه به نخ UI برمی‌گردد (WPF همگام‌سازی را فراهم می‌کند).`
      ],
      choice: `گزینه‌ی دوم. و یک قاعده‌ی مهم: <b>کتابخانه</b> (<code>GraphStorage</code>) <code>ConfigureAwait(false)</code> می‌گذارد (به نخ UI نیازی ندارد)؛ <b>ViewModel</b> نمی‌گذارد (بعد از <code>await</code> باید <code>Status</code> را روی نخ UI عوض کند). منبع: «ConfigureAwait FAQ» در .NET Blog.`,
      code: [
        { file: 'GraphStorage.cs', place: `فایل تازه: app/TreeMaker.Core/Persistence/GraphStorage.cs`, src: dd(`
public sealed class GraphStorage(string path)
{
    private static readonly UTF8Encoding Strict = new(false, throwOnInvalidBytes: true); // no BOM; refuses text it cannot encode

    public string FilePath { get; } = path;

    public async Task<string?> ReadAsync(CancellationToken ct)
        => File.Exists(FilePath) ? await File.ReadAllTextAsync(FilePath, Strict, ct).ConfigureAwait(false) : null; // null = nothing saved yet
}`), why: `فایل نبودن خطا نیست؛ «هنوز چیزی ذخیره نشده» (<code>null</code>). رمزگذاری سخت‌گیر: متنی که نتوان نوشت بی‌صدا به «؟» تبدیل نمی‌شود.` }
      ],
      see: `build سبز. قاعده‌ی لغو: <code>ReadAllTextAsync</code> با توکن لغوشده، استثنای <code>OperationCanceledException</code> را داخل Task می‌گذارد (مستندات Microsoft Learn).`,
      errors: [`پنجره هنگام ذخیره یخ می‌زند ← جایی <code>.Result</code> یا <code>.Wait()</code> روی Task صدا زده‌ای؛ این دو نخ UI را می‌بندند و می‌توانند deadlock بسازند.`],
      widgets: []
    },
    {
      title: `ذخیره‌ی امن: فایل کناری و <code>Move</code>`, minutes: 7,
      problem: `اگر وسط نوشتن برق برود یا خطایی رخ دهد، فایل چه می‌شود؟`,
      options: [
        `<b>مستقیم روی فایل اصلی بنویس:</b> <code>WriteAllText</code> اول فایل را کوتاه می‌کند؛ قطع وسط راه یعنی نصفه‌ی داده، و قبلی هم رفته.`,
        `<b>اول در فایل کناری (<code>.tmp</code>) بنویس، بعد با یک <code>File.Move(..., overwrite: true)</code> جایش بگذار:</b> تا پایان کامل نوشتن، فایل قدیمی دست‌نخورده است.`
      ],
      choice: `گزینه‌ی دوم. <b>و نباید</b> فایل کناری روی دیسک بماند: <code>finally</code> آن را حذف می‌کند (پس از <code>Move</code> موفق چیزی برای حذف نیست؛ مستندات: حذف فایل ناموجود خطا نیست). ⚠ مستندات تضمین «اتمی‌بودن» <code>Move</code> را نمی‌نویسد؛ فقط می‌گوید راهِ <code>Copy+Delete</code> اتمی نیست. من فرض می‌کنم روی همان درایو جابه‌جایی یک عمل است (آزموده نشد).`,
      code: [
        { file: 'GraphStorage.cs', place: `کلاس <code>GraphStorage</code>`, src: dd(`
public async Task SaveAsync(string json, CancellationToken ct)
{
    Directory.CreateDirectory(Path.GetDirectoryName(FilePath)!);
    string temp = FilePath + ".tmp";
    try
    {
        await File.WriteAllTextAsync(temp, json, Strict, ct).ConfigureAwait(false); // all of it goes to a side file first
        File.Move(temp, FilePath, overwrite: true);                                 // then one step swaps it in
    }
    finally { File.Delete(temp); } // after a successful Move there is nothing to delete; after a failure, no half-file stays
}`), why: `<code>CreateDirectory</code> اگر پوشه هست کاری نمی‌کند. <code>overwrite: true</code> از .NET Core 3.0 هست.` }
      ],
      see: `build سبز. تست «خرابی وسط نوشتن»: متنی با نیمه‌جفتِ ناقص (<code>surrogate</code>) رمزگذار سخت‌گیر را وسط نوشتن می‌اندازد؛ <b>فایل قدیمی سالم می‌ماند و فایل کناری نیست.</b> 🧪 جهش: نوشتن مستقیم روی <code>FilePath</code> ← چهار تست افتاد؛ حذف <code>finally</code> ← همان تست افتاد.`,
      errors: [`فایل <code>graph.json.tmp</code> کنار فایل مانده ← <code>finally</code> نیست یا <code>Delete</code> به مسیر دیگری اشاره می‌کند.`, `<code>IOException</code> هنگام <code>Move</code> ← مقصد وجود دارد و <code>overwrite</code> نداده‌ای.`],
      widgets: ['crashSim']
    },
    {
      title: `لغو و خطا در ViewModel`, minutes: 7,
      problem: `کاربر ذخیره را می‌زند و پشیمان می‌شود. یا دیسک پر است. ViewModel باید چه بگوید و چه نکند؟`,
      options: [
        `<b>استثنا را بالا بینداز:</b> برنامه می‌ترکد برای خطایی که کاربر باید فقط بخواند.`,
        `<b>همه‌چیز را بگیر (<code>catch (Exception)</code>):</b> بی‌صدا؛ ولی باگ‌های واقعی (مثلاً <code>NullReference</code>) هم پنهان می‌شوند.`,
        `<b>فقط خطاهایی که انتظار داریم را بگیر:</b> لغو (<code>OperationCanceledException</code>)، <code>IOException</code> و <code>UnauthorizedAccessException</code>؛ بقیه بالا می‌روند.`
      ],
      choice: `گزینه‌ی سوم. <code>[RelayCommand]</code> روی متدی با <code>CancellationToken</code> خودش توکن را به فرمان می‌دهد، و فرمان async تا پایان اجرا <b>غیرفعال</b> می‌شود (دو ذخیره‌ی هم‌زمان نداریم). متن فایل را همین الان (روی نخ UI) می‌سازیم، پس ویرایش‌های هنگام نوشتن وارد فایل نمی‌شوند.`,
      code: [
        { file: 'GraphViewModels.cs', place: `کلاس <code>GraphViewModel</code>`, src: dd(`
[RelayCommand]
private async Task SaveAsync(CancellationToken ct)
{
    if (_storage is null) return;
    try
    {
        Status = "Saving...";
        await _storage.SaveAsync(ToJson(), ct); // the text is made NOW; edits while the disk works do not leak into the file
        Status = "Saved."; // still on the UI thread here: this ViewModel does not use ConfigureAwait(false)
    }
    catch (OperationCanceledException) { Status = "Save cancelled. The old file is untouched."; }
    catch (Exception e) when (e is IOException or UnauthorizedAccessException) { Status = $"Could not save: {e.Message}"; }
}`), why: `<code>SaveCommand</code> تولید می‌شود (پسوند <code>Async</code> حذف می‌شود). <code>OpenAsync</code> مشابه است و به <code>TryLoad</code> می‌رسد.` },
        { file: 'GraphViewModels.cs', place: `همان کلاس`, src: dd(`
[RelayCommand]
private void Cancel()
{
    SaveCommand.Cancel(); // each one only signals ITS token; a command that is not running ignores it
    OpenCommand.Cancel();
}`), why: `یک دکمه‌ی «Cancel» برای هر دو. (<code>IncludeCancelCommand = true</code> هم هست و برای هر فرمان یک Cancel می‌سازد؛ اینجا یکی کافی است.)` }
      ],
      see: `build سبز و <b>۲۲۸ تست</b> (۲۱۹ + ۹). تست‌ها: ذخیره‌ی ویرایشگر و باز کردن در ویرایشگر دیگر (جای نود می‌ماند و تاریخچه خالی است)؛ «هنوز چیزی ذخیره نشده» ویرایشگر را دست‌نخورده می‌گذارد؛ فایل خراب در نوار وضعیت گزارش می‌شود، نه crash؛ ذخیره روی مسیری که یک <b>پوشه</b> است <code>Could not save</code> می‌دهد؛ <code>Cancel</code> بیکار بی‌ضرر است؛ ویرایشگر بدون storage <code>Save</code> را نادیده می‌گیرد. ⚠ <b>لغوِ وسط کار از طریق دکمه تست خودکار ندارد</b> (زمان‌بندی قطعی نیست)؛ جهشِ «catch لغو را عوض کن» جان سالم به در برد. فقط لغو با توکنِ از‌پیش‌لغوشده در تستِ <code>GraphStorage</code> است.`,
      errors: [`دکمه‌ی Save بعد از یک خطا خاموش می‌ماند ← استثنا از متد بیرون افتاده؛ فرمان تا Task تمام نشود فعال نمی‌شود.`, `پیام «Saved.» حتی وقتی لغو شد ← <code>catch (OperationCanceledException)</code> جا مانده.`],
      widgets: ['guess38a']
    },
    {
      title: `وصل به پنجره و DI`, minutes: 4,
      problem: `<code>GraphStorage</code> یک سرویس <b>دارای حالت</b> (مسیر) است. کجا ساخته شود و دکمه‌ها کجا؟`,
      options: [
        `<b>ViewModel خودش <code>new GraphStorage(...)</code> کند:</b> تست‌ها فایل واقعی کاربر را می‌خوانند.`,
        `<b>از ریشه‌ی ترکیب بیاید:</b> ثبت در <code>CompositionRoot</code>؛ تست‌ها مسیر موقت می‌دهند (<code>new GraphViewModel(g, new GraphStorage(temp))</code>).`
      ],
      choice: `گزینه‌ی دوم (درس ۲۲). مسیر پیش‌فرض: <code>%AppData%\\TreeMaker\\graph.json</code> (<code>Environment.SpecialFolder.ApplicationData</code>). پارامتر <code>storage</code> اختیاری است: <code>new GraphViewModel(g)</code> درس‌های قبل بدون تغییر کار می‌کند.`,
      code: [
        { file: 'CompositionRoot.cs', place: `داخل <code>AddTreeMakerCore</code>`, src: dd(`
.AddSingleton(_ => GraphSamples.Tree()).AddSingleton(_ => new GraphStorage(GraphStorage.DefaultPath)).AddSingleton<GraphViewModel>(); // the editor's graph and its ViewModel: one of each, they hold state`),
          why: `یک خط به زنجیره‌ی ثبت‌ها اضافه شد. <code>ValidateOnBuild</code> اگر سازنده‌ی <code>GraphViewModel</code> چیزی بخواهد که ثبت نیست، همین‌جا می‌افتد.` },
        { file: 'GraphWindow.xaml', place: `نوار بالای پنجره، کنار Undo/Redo`, src: dd(`
<Button Content="Save" Command="{Binding SaveCommand}" Padding="10,2" Margin="0,0,6,0" />
<Button Content="Open" Command="{Binding OpenCommand}" Padding="10,2" Margin="0,0,6,0" />
<Button Content="Cancel" Command="{Binding CancelCommand}" Padding="10,2" />`), why: `سه دکمه، سه فرمان. Save و Open تا پایان اجرا خودکار خاموش‌اند.` }
      ],
      see: `build سبز (WPF با <code>EnableWindowsTargeting</code>: ۰ هشدار). ⚠ <b>اجرای واقعی روی ویندوز دیده نشد:</b> ساخت پوشه‌ی <code>%AppData%\\TreeMaker</code>، خاموش‌شدن دکمه‌ها هنگام اجرا، و چرخه‌ی «ذخیره ← بستن ← باز کردن».`,
      errors: [`<code>InvalidOperationException</code> هنگام شروع برنامه (<code>ValidateOnBuild</code>) ← سازنده‌ی ViewModel چیزی می‌خواهد که ثبت نشده.`],
      widgets: [], safe: true
    }
  ],
  exercise: {
    title: `تمرین: دو بار ذخیره، یک فایل`,
    task: `تستی بنویس که دو بار پشت‌سرهم ذخیره کند و ثابت کند آخرین متن ماند و هیچ فایل کناری نیست.`,
    hints: [
      `یک پوشه‌ی موقت: <code>Path.Combine(Path.GetTempPath(), "tm-" + Guid.NewGuid().ToString("N"))</code>.`,
      `<code>await storage.SaveAsync("first", CancellationToken.None)</code> و بعد <code>"second"</code>.`,
      `<code>Directory.GetFiles(dir)</code> باید یک عضو داشته باشد؛ آخر کار پوشه را پاک کن.`
    ],
    answerFile: 'StorageTests.cs',
    answer: dd(`
[Fact]
public async Task SavingTwice_KeepsTheLatest_AndOneFile()
{
    var dir = Path.Combine(Path.GetTempPath(), "tm-" + Guid.NewGuid().ToString("N"));
    var storage = new GraphStorage(Path.Combine(dir, "g.json"));
    await storage.SaveAsync("first", CancellationToken.None);
    await storage.SaveAsync("second", CancellationToken.None);
    Assert.Equal("second", await storage.ReadAsync(CancellationToken.None));
    Assert.Single(Directory.GetFiles(dir));
    Directory.Delete(dir, recursive: true);
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.`
  },
  quiz: [
    { q: `چرا <code>GraphStorage</code> <code>ConfigureAwait(false)</code> دارد ولی <code>GraphViewModel</code> ندارد؟`, o: [`کتابخانه به نخ UI نیاز ندارد؛ ViewModel بعد از <code>await</code> باید <code>Status</code> را روی نخ UI بنویسد`, `چون ViewModel async نیست`, `چون <code>ConfigureAwait</code> فقط در Core کار می‌کند`], a: 0, e: `قاعده‌ی .NET Blog: کدِ عمومی/بی‌خبر از UI ← <code>false</code>؛ کدِ برنامه که به UI دست می‌زند ← پیش‌فرض.` },
    { q: `نوشتن در <code>.tmp</code> و بعد <code>Move</code> چه چیزی را تضمین می‌کند؟`, o: [`تا پایان کامل نوشتن، فایل قدیمی سالم است`, `نوشتن سریع‌تر می‌شود`, `دیگر هرگز خطای IO نداریم`], a: 0, e: `خطا هنوز ممکن است؛ ولی نتیجه‌ی خطا «فایل قبلی سالم» است، نه «نصفه‌ی هیچ‌چیز».` },
    { q: `چرا فقط <code>IOException</code> و <code>UnauthorizedAccessException</code> گرفته می‌شود و نه <code>Exception</code>؟`, o: [`چون باگ‌های واقعی (مثلاً <code>NullReference</code>) نباید پنهان شوند`, `چون Exception را نمی‌شود گرفت`, `چون پیام آن فارسی نیست`], a: 0, e: `خطاهای «محیط» (دیسک، مجوز) را مدیریت می‌کنیم؛ خطای «برنامه» باید بیرون بیفتد تا دیده و درست شود.` }
  ],
  summary: [
    `<b>async برای دیسک:</b> نخ UI منتظر نمی‌ماند؛ کتابخانه <code>ConfigureAwait(false)</code>، ViewModel بدون آن.`,
    `<b>ذخیره‌ی امن:</b> فایل کناری، بعد <code>Move(overwrite: true)</code>، و <code>finally</code> پاکسازی می‌کند.`,
    `<b>لغو و خطا:</b> <code>CancellationToken</code> از <code>[RelayCommand]</code>؛ فقط لغو و خطاهای IO گرفته می‌شوند.`,
    `<b>سرویس دارای حالت از ریشه‌ی ترکیب:</b> مسیر پیش‌فرض در <code>%AppData%</code>، تست‌ها مسیر موقت می‌دهند.`
  ],
  next: `درس ۳۹ (فاز I): نوسان فنر روی شاخه. فاز H تمام شد؛ ویرایشگر حالا Undo، ذخیره و بارگذاری دارد. بعد از این بهتر است <code>GraphEvaluator.ToSettings</code> را به صحنه وصل کنیم (یادداشت درس‌های ۳۰ تا ۳۴ در ROADMAP).`,
  commit: `lesson-38: async GraphStorage (temp file + Move), SaveCommand/OpenCommand/CancelCommand, error handling, DI, 228 tests`,
  tag: 'lesson-38-done',
  verify: [['ok', `✅ build ۰ خطا/۰ هشدار (Core، Tests، WPF با <code>EnableWindowsTargeting</code>)؛ ۲۲۸ تست سبز؛ SDK ‏11.0.101`], ['ok', `✅ <code>File.WriteAllTextAsync</code> (لغو در Task ذخیره می‌شود)، <code>File.Move(overwrite)</code> (از .NET Core 3.0) و «ConfigureAwait FAQ» خوانده شد؛ <code>[RelayCommand]</code> و <code>IncludeCancelCommand</code> از Community Toolkit`], ['ok', `✅ جهش‌ها: نوشتن مستقیم ← ۴ تست افتاد؛ حذف <code>finally</code> ← تست «خرابی وسط نوشتن» افتاد`], ['warn', `⚠ <b>جهش «catch لغو» زنده ماند:</b> لغوِ وسط کار از دکمه تست خودکار ندارد`], ['warn', `⚠ اتمی‌بودن <code>Move</code> در مستندات نیست؛ آزموده نشد`], ['warn', `⚠ <code>UnauthorizedAccessException</code> (ویندوز) و <code>IOException</code> (لینوکس) برای «مقصد پوشه است»؛ فقط لینوکس دیده شد`], ['warn', `⚠ اجرای WPF و %AppData% روی ویندوز دیده نشد`]],
  sources: [
    [`File.WriteAllTextAsync — لغو در Task ذخیره می‌شود — Microsoft Learn`, `https://learn.microsoft.com/en-us/dotnet/api/system.io.file.writealltextasync`, 'ok'],
    [`File.Move(String, String, Boolean) — overwrite از .NET Core 3.0؛ «Copy+Delete اتمی نیست» — Microsoft Learn`, `https://learn.microsoft.com/en-us/dotnet/api/system.io.file.move`, 'ok'],
    [`ConfigureAwait FAQ — Stephen Toub، .NET Blog`, `https://devblogs.microsoft.com/dotnet/configureawait-faq/`, 'ok'],
    [`RelayCommand attribute (IncludeCancelCommand، CancellationToken) — Community Toolkits (Microsoft Learn)`, `https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/generators/relaycommand`, 'ok']
  ]
},

{
  id: 39, title: `قدم کوچک و بعد فنر: <code>Spring</code> و گام ثابت`, minutes: 24, safeAfter: 3,
  hook: `شاخه‌ای که باد می‌خورد، یک‌دفعه جابه‌جا نمی‌شود؛ می‌کشد، رد می‌شود، برمی‌گردد و آرام می‌گیرد. این رفتار یک <b>فنر</b> است. اما فنر یک خطر دارد: اگر گام زمانی را بزرگ بگیری <b>منفجر می‌شود</b>. در دمو خودت امتحان کن.`,
  hookWidget: 'springSim',
  recap: `درس ۳۸ را مرور کن: ۱) <code>GraphStorage</code> فایل کناری می‌نویسد و <code>Move</code> می‌کند. ۲) ViewModel فقط خطاهای انتظاری را می‌گیرد. ۳) سرویس دارای حالت از ریشه‌ی ترکیب می‌آید. <details><summary>و از درس ۳۰</summary><code>GraphEvaluator.ToSettings</code> جواب گراف را به <code>GrowthSettings</code> تبدیل می‌کند؛ هنوز به صحنه وصل نبود.</details>`,
  steps: [
    {
      title: `قدم کوچک: دکمه‌ی <code>Apply</code>`, minutes: 4,
      problem: `<code>ToSettings</code> از درس ۳۰ آماده است ولی هیچ‌جا صدا زده نمی‌شود: گراف می‌سازی و درخت عوض نمی‌شود. چه کسی باید جواب گراف را به صحنه بدهد؟`,
      options: [
        `<b>گراف به‌صورت خودکار با هر تغییر صحنه را عوض کند:</b> زنده است؛ ولی هر کشیدن اسلایدر در ویرایشگر یک بار درخت را از نو می‌سازد و هر دو منبع حقیقت (اسلایدرها و گراف) هم‌زمان می‌جنگند.`,
        `<b>یک فرمان صریح (<code>Apply</code>):</b> کاربر تصمیم می‌گیرد؛ جواب گراف همان مقدارِ اسلایدرها می‌شود (<code>TreeDepth</code> و <code>TreeSpread</code>) و بقیه‌ی راه همان است که بود.`
      ],
      choice: `گزینه‌ی دوم؛ قدم کوچک‌تر و قابل‌فهم‌تر. <code>SceneViewModel.Apply</code> فقط دو مقدار می‌نویسد، و <code>PropertyChanged</code> که از درس ۱۱ داریم درخت را دوباره می‌سازد. <code>GraphViewModel</code> صحنه را <b>اختیاری</b> می‌گیرد (مثل <code>storage</code>)؛ تست‌ها و پیش‌نمایش‌ها بدون صحنه کار می‌کنند.`,
      code: [
        { file: 'SceneViewModel.cs', place: `کلاس <code>SceneViewModel</code>`, src: dd(`public void Apply(GrowthSettings s) // the graph's answer becomes the sliders' values (lesson 39)
{
    TreeDepth = s.MaxDepth;
    TreeSpread = s.SpreadDegrees;
}`), why: `نوشتن در ویژگی‌ها همان اعلان تغییر را می‌فرستد که اسلایدر می‌فرستاد؛ پس <code>MainWindow</code> هیچ تغییری نمی‌خواهد.` },
        { file: 'GraphViewModels.cs', place: `کلاس <code>GraphViewModel</code>`, src: dd(`private void ApplyToScene()
{
    if (_scene is null) return;
    _scene.Apply(GraphEvaluator.ToSettings(_graph)); // the same ranges as the sliders: ToSettings clamps
    Status = "Applied to the scene.";
}`), why: `<code>ToSettings</code> از قبل مقدار را به بازه‌ی اسلایدرها می‌چسباند (درس ۳۰). <code>[RelayCommand]</code> بالای متد <code>ApplyToSceneCommand</code> را می‌سازد.` },
        { file: 'GraphWindow.xaml', place: `نوار بالای پنجره، بعد از Cancel`, src: dd(`<Button Content="Apply to scene" Command="{Binding ApplyToSceneCommand}" Padding="10,2" />`), why: `نام فرمان = نام متد بدون <code>Async</code>، با پسوند <code>Command</code>. <code>BindingPathTests</code> اگر غلط بنویسی می‌گیرد.` }
      ],
      see: `build سبز. <b>۳ تست:</b> <code>Apply</code> عمق ۵ و زاویه‌ی ۴۵ نمونه را به اسلایدرها می‌دهد؛ مقدار ۵۰۰ برای زاویه به ۶۰ می‌رسد (clamp)؛ بدون صحنه، <code>Apply</code> بی‌صدا هیچ نمی‌کند. 🧪 جهش: حذف <code>Apply</code> از فرمان ← ۲ تست افتاد.`,
      errors: [`دکمه کار می‌کند ولی درخت عوض نمی‌شود ← <code>GraphViewModel</code> را با <code>new</code> و بدون صحنه ساخته‌ای؛ از <code>CompositionRoot</code> بگیر (درس ۲۲).`],
      widgets: []
    },
    {
      title: `فنر: قانون هوک و یک گام`, minutes: 7,
      problem: `شاخه باید به‌سمت هدف کشیده شود، ولی نه ناگهانی و نه بی‌پایان. مدل چیست؟`,
      options: [
        `<b>درون‌یابی ساده (<code>lerp</code>) به‌سمت هدف:</b> نرم است، ولی نه رد می‌شود و نه برمی‌گردد؛ «جان» ندارد.`,
        `<b>فنر + میرایی:</b> شتاب = <code>k × (هدف − جا) − c × سرعت</code>. هر دو عدد معنی فیزیکی دارند و با هم رفتار «تاب‌خوردن» می‌دهند.`
      ],
      choice: `گزینه‌ی دوم. جرم را ۱ می‌گیریم (یک عدد کمتر). <b>ترتیب دو خط آخر مهم است</b> (قدم بعد): اول سرعت، بعد جا با سرعتِ <i>تازه</i>. این روش «اویلرِ نیمه‌ضمنی» (semi-implicit Euler، «symplectic Euler») است.`,
      code: [
        { file: 'Spring.cs', place: `فایل تازه: app/TreeMaker.Core/Physics/Spring.cs`, src: dd(`public sealed class Spring(float stiffness, float damping)
{
    public float Stiffness { get; } = stiffness; // k: how hard it pulls back
    public float Damping { get; } = damping;     // c: friction, so it does not swing for ever
    public float Position { get; set; }
    public float Velocity { get; set; }`), why: `کلاس نه struct: struct قابل‌تغییر هنگام کپی‌شدن (مثلاً در <code>foreach</code>) بی‌صدا یک کپی را عوض می‌کند. <code>k</code> و <code>c</code> فقط‌خواندنی‌اند.` },
        { file: 'Spring.cs', place: `کلاس <code>Spring</code>`, src: dd(`public void Step(float target, float dt)
{
    float acceleration = Stiffness * (target - Position) - Damping * Velocity; // Hooke's law + friction
    Velocity += acceleration * dt; // speed first...
    Position += Velocity * dt;     // ...then the place uses the NEW speed: this order keeps it stable
}`), why: `دو خط آخر همه‌ی راز است: <code>Position</code> با <code>Velocity</code> تازه جلو می‌رود.` }
      ],
      see: `build سبز. با <code>k = 60</code>، <code>c = 6</code> و هدف ۱، بعد از ۶ ثانیه فنر روی ۱ ایستاده (تست <code>ADampedSpring_SettlesOnTheTarget</code>). میرایی <b>بحرانی</b> <code>c = 2√k</code> است: کمترین میرایی بدون جهش (تست <code>CriticalDamping_ApproachesWithoutOvershoot</code>).`,
      errors: [`فنر هیچ‌وقت آرام نمی‌گیرد ← <code>Damping</code> صفر است.`, `مقدار <code>NaN</code> می‌شود ← گام بزرگ بوده (قدم بعد)؛ از آن به بعد همه‌چیز <code>NaN</code> می‌ماند.`],
      widgets: []
    },
    {
      title: `چرا اول سرعت؟ پایداری و انفجار`, minutes: 7,
      problem: `دو روش «تقریباً مثل هم» هستند: اول جا و بعد سرعت (اویلر ساده)، یا اول سرعت و بعد جا. چرا اولی خطرناک است؟`,
      options: [
        `<b>اویلر ساده:</b> هر گام انرژی کمی اضافه می‌کند. حتی با گام کوچک، فنرِ بدون اصطکاک کم‌کم بالاتر و بالاتر می‌رود (در دمو ببین).`,
        `<b>نیمه‌ضمنی:</b> انرژی را «تقریباً» نگه می‌دارد و فقط وقتی <code>√k × dt ≥ 2</code> شود ناپایدار است. شرط را در آزمایش نوشتم (بدون منبع رسمی؛ خودم با عدد آزمودم).`
      ],
      choice: `گزینه‌ی دوم، ولی <b>با آزمون</b>. دو تست می‌نویسیم که دو دروغِ رایج را می‌گیرند: «انرژی ثابت می‌ماند» و «با هر گامی کار می‌کند». (آزمایش: <code>ω·dt = 1.99</code> هنوز کراندار؛ <code>2.01</code> ← <code>10⁸⁷</code>.)`,
      code: [
        { file: 'SpringTests.cs', place: `فایل تازه: app/TreeMaker.Tests/SpringTests.cs`, src: dd(`[Fact]
public void WithoutFriction_EnergyStaysNearlyConstant()
{
    var s = new Spring(100f, 0f) { Position = 1f };
    float start = s.Energy(0f);
    for (int i = 0; i < 2000; i++) s.Step(0f, 1f / 120f);
    Assert.InRange(s.Energy(0f), start * 0.9f, start * 1.1f); // semi-implicit Euler wobbles a little, but does not drift
}`), why: `بدون اصطکاک، انرژی (جنبشی + کشش) باید در ±۱۰٪ بماند. اویلر ساده این را رد می‌کند.` },
        { file: 'SpringTests.cs', place: `همان فایل`, src: dd(`[Fact]
public void ATooBigStep_BlowsUp()
{
    var s = new Spring(100f, 0f) { Position = 1f }; // omega = 10, so omega*dt = 5: past the limit of 2
    Run(s, 0f, 0.5f, 10f);
    Assert.True(Math.Abs(s.Position) > 1e6f);
}`), why: `<code>ω = √100 = 10</code> و گام ۰٫۵ ثانیه یعنی <code>ω·dt = 5</code>: از حد ۲ گذشته. این تست <b>انفجار را مستند می‌کند</b>، نه اینکه نادیده بگیرد.` }
      ],
      see: `دو تست سبز. 🧪 جهش: ترتیب دو خط <code>Step</code> عوض شود (اویلر ساده) ← تست انرژی افتاد.`,
      errors: [`تست انرژی گاهی می‌افتد ← <code>float</code> است؛ مرز ±۱۰٪ را برای گام بزرگ‌تر از ۱/۶۰ تنگ نکن.`],
      widgets: ['guess39a']
    },
    {
      title: `گام ثابت: <code>FixedStepper</code>`, minutes: 6,
      problem: `زمان هر فریم فرق می‌کند (۷ تا ۵۰ میلی‌ثانیه). اگر <code>dt</code> را برابر زمان فریم بدهیم، روی کامپیوتر کند فنر ممکن است منفجر شود و روی تند رفتار دیگری دارد.`,
      options: [
        `<b>dt = زمان فریم:</b> ساده؛ ولی نتیجه به سرعت کامپیوتر بستگی دارد و گام بزرگ خطرناک است.`,
        `<b>انباره (accumulator):</b> زمان فریم جمع می‌شود و به تکه‌های <b>هم‌اندازه</b> (۱/۱۲۰ ثانیه) خرج می‌شود؛ باقی‌مانده برای فریم بعد می‌ماند.`
      ],
      choice: `گزینه‌ی دوم (الگوی «Fix Your Timestep»). و یک سقف: زمانِ یک فریم حداکثر ۸ گام. بدون آن، یک پرش طولانی (مثلاً کشیدن پنجره) هزاران گام می‌سازد و برنامه در «مارپیچ مرگ» می‌افتد؛ هزینه: بخشی از زمان دور ریخته می‌شود.`,
      code: [
        { file: 'FixedStepper.cs', place: `فایل تازه: app/TreeMaker.Core/Physics/FixedStepper.cs`, src: dd(`public int Advance(float frameSeconds, Action<float> tick)
{
    _left += Math.Min(frameSeconds, Step * maxStepsPerFrame); // a long freeze must not become a flood of steps
    int steps = 0;
    while (_left >= Step)
    {
        tick(Step); // always the same size, whatever the frame rate
        _left -= Step;
        steps++;
    }
    return steps;
}`), why: `<code>tick</code> همیشه با <code>Step</code> صدا زده می‌شود؛ شمار گام‌ها را برمی‌گرداند تا تست بتواند بشمارد.` },
        { file: 'FixedStepperTests.cs', place: `فایل تازه: app/TreeMaker.Tests/FixedStepperTests.cs`, src: dd(`[Fact]
public void TheResult_DoesNotDependOnTheFrameRate()
    => Assert.Equal(Simulate(30f, 2f), Simulate(144f, 2f), 0.02f); // at most one leftover step of difference`), why: `۳۰ فریم بر ثانیه و ۱۴۴ فریم بر ثانیه به یک جا می‌رسند (تا یک گامِ باقی‌مانده).` }
      ],
      see: `build سبز و <b>۲۳۹ تست</b> (۲۲۸ + ۱۱). تست‌ها: همه‌ی گام‌ها هم‌اندازه‌اند؛ فریم ۵ ثانیه‌ای فقط ۸ گام می‌دهد؛ فریم کوچک اگر گام کامل نشود هیچ نمی‌کند ولی زمانش می‌ماند. 🧪 جهش‌ها: حذف سقف ← تست سقف افتاد؛ گام‌های ناهم‌اندازه (۱٫۳ و ۰٫۷) ← ۲ تست افتاد.`,
      errors: [`شبیه‌سازی کند شده ← سقف ۸ گام را بزرگ کرده‌ای یا هر گام گران است؛ اول گام را اندازه بگیر.`],
      widgets: ['stepSim'], safe: true
    }
  ],
  exercise: {
    title: `تمرین: فنر روی هر هدف می‌ایستد`,
    task: `تستی بنویس که ثابت کند فنری با <code>k = 60</code> و <code>c = 6</code> بعد از ۱۰۰۰ گام روی هدف ۳ می‌ایستد و انرژی‌اش (نسبت به همان هدف) صفر می‌شود.`,
    hints: [
      `فنر را بساز: <code>new Spring(60f, 6f)</code>. <code>Position</code> ابتدا ۰ است.`,
      `حلقه‌ی ۱۰۰۰تایی با <code>s.Step(3f, 1f / 120f)</code>.`,
      `<code>Assert.Equal(3f, s.Position, 1e-3f)</code> و <code>s.Energy(3f)</code> را با ۰ مقایسه کن.`
    ],
    answerFile: 'SpringTests.cs',
    answer: dd(`
[Fact]
public void ASpring_Rests_OnAnyTarget()
{
    var s = new Spring(60f, 6f);
    for (int i = 0; i < 1000; i++) s.Step(3f, 1f / 120f);
    Assert.Equal(3f, s.Position, 1e-3f);
    Assert.Equal(0f, s.Energy(3f), 1e-3f);
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.`
  },
  quiz: [
    { q: `چرا <code>Spring</code> یک <code>class</code> است و نه <code>struct</code>؟`, o: [`struct قابل‌تغییر هنگام کپی‌شدن بی‌صدا یک کپی را عوض می‌کند و خطا را پنهان می‌کند`, `چون struct نمی‌تواند ویژگی داشته باشد`, `چون class سریع‌تر است`], a: 0, e: `<code>foreach (var s in springs) s.Step(...)</code> با struct یک کپی را تغییر می‌داد و اصل دست‌نخورده می‌ماند. (یک تصمیم طراحی است؛ struct هم ممکن است اگر مراقب باشی.)` },
    { q: `در <code>Step</code>، چرا اول <code>Velocity</code> عوض می‌شود و بعد <code>Position</code>؟`, o: [`جا باید با سرعتِ تازه جلو برود؛ این روش انرژی را تقریباً نگه می‌دارد`, `چون سرعت کوچک‌تر از جا است`, `ترتیب فرقی ندارد`], a: 0, e: `برعکسش (اویلر ساده) در هر گام انرژی اضافه می‌کند. تست انرژی همین را می‌سنجد و جهش «ترتیب برعکس» آن را می‌اندازد.` },
    { q: `فریم ۵ ثانیه‌ای (پنجره قفل شد) به <code>FixedStepper</code> می‌رسد. چه می‌شود؟`, o: [`فقط ۸ گام اجرا می‌شود و بقیه‌ی زمان دور ریخته می‌شود`, `۶۰۰ گام اجرا می‌شود تا شبیه‌سازی عقب نماند`, `استثنا پرتاب می‌شود`], a: 0, e: `۶۰۰ گام دوباره فریم را کند می‌کند و مارپیچ مرگ می‌سازد. دور ریختن زمان برای یک باد آرایشی بهتر از یخ‌زدن است.` }
  ],
  summary: [
    `<b>Apply:</b> یک فرمان صریح، نه گوش‌دادن خودکار؛ <code>SceneViewModel.Apply</code> فقط دو ویژگی می‌نویسد.`,
    `<b>فنر:</b> شتاب = <code>k(هدف−جا) − c·سرعت</code>؛ اول سرعت، بعد جا.`,
    `<b>پایداری:</b> نیمه‌ضمنی تا <code>√k·dt &lt; 2</code> کراندار است؛ بیشتر از آن منفجر می‌شود.`,
    `<b>گام ثابت:</b> انباره + سقف؛ نتیجه به سرعت کامپیوتر بستگی ندارد.`
  ],
  next: `درس ۴۰: باد. فنر آماده است؛ باد را به‌صورت یک موج رونده می‌سازیم (تأخیر فاز: گوشه‌ی دورتر بعداً می‌رسد)، و فنر درخت را با آن هدایت می‌کنیم.`,
  commit: `lesson-39: Apply graph to scene, Spring (semi-implicit Euler), FixedStepper (accumulator + cap), 239 tests`,
  tag: 'lesson-39-done',
  verify: [['ok', `✅ build ۰ خطا/۰ هشدار (Core، Tests، WPF با <code>EnableWindowsTargeting</code>)؛ ۲۳۹ تست سبز؛ SDK ‏11.0.101`], ['ok', `✅ چهار جهش (ترتیب <code>Step</code>، حذف سقف، حذف <code>Apply</code>، گام‌های ناهم‌اندازه) ← تست مربوط افتاد`], ['ok', `✅ با اسکریپت عددی: نیمه‌ضمنی <code>ω·dt = 1.99</code> کراندار و <code>2.01</code> منفجر؛ اویلر ساده همیشه رشد می‌کند`], ['ok', `✅ «Fix Your Timestep» (accumulator، «spiral of death») و صفحه‌ی Semi-implicit Euler (symplectic، انرژی را تقریباً حفظ می‌کند) خوانده شد`], ['warn', `⚠ شرط دقیق <code>ω·dt &lt; 2</code> را با آزمایش عددی دیدم، نه از یک منبع رسمی؛ برای فنر با میرایی کمی فرق می‌کند`], ['warn', `⚠ دکمه‌ی Apply در WPF روی ویندوز دیده نشد`]],
  sources: [
    [`Fix Your Timestep! — Glenn Fiedler (Gaffer On Games)`, `https://gafferongames.com/post/fix_your_timestep/`, 'ok'],
    [`Semi-implicit Euler method — Wikipedia (symplectic، انرژی را تقریباً نگه می‌دارد)`, `https://en.wikipedia.org/wiki/Semi-implicit_Euler_method`, 'ok'],
    [`RelayCommand attribute — Community Toolkits (Microsoft Learn)`, `https://learn.microsoft.com/en-us/dotnet/communitytoolkit/mvvm/generators/relaycommand`, 'ok']
  ]
},
{
  id: 40, title: `باد: موج رونده، تأخیر فاز و فنرِ درخت`, minutes: 23, safeAfter: 3,
  hook: `باد همه‌جا هم‌زمان نمی‌وزد؛ یک <b>موج</b> است که می‌آید. درختِ دورتر همان تندباد را چند ثانیه بعد حس می‌کند. در دمو زمان را بکش و ببین موج چطور از درختی به درخت بعدی می‌رسد.`,
  hookWidget: 'waveSim',
  recap: `درس ۳۹ را مرور کن: ۱) <code>Spring.Step</code>: اول سرعت، بعد جا. ۲) پایداری: <code>√k·dt &lt; 2</code>. ۳) <code>FixedStepper</code> گام‌های هم‌اندازه می‌سازد. <details><summary>و از درس ۱۷</summary>تکرارپذیری: همان ورودی ⇒ همان خروجی. امروز هم باد را <b>تابعی از زمان</b> می‌سازیم، نه عددی تصادفی.</details>`,
  steps: [
    {
      title: `باد به‌عنوان تابع: <code>Wind.Force</code>`, minutes: 6,
      problem: `نیروی باد در هر نقطه و هر لحظه چقدر است؟ چیزی می‌خواهیم که زنده به‌نظر برسد <i>و</i> تست‌پذیر باشد.`,
      options: [
        `<b>عدد تصادفی هر فریم:</b> لرزش بی‌معنی؛ تست قطعی ندارد و روی هر کامپیوتر فرق می‌کند.`,
        `<b>موج سینوسی رونده روی نیروی میانگین:</b> <code>جهت × قدرت × (۱ + تندبادی × sin(...))</code>. قطعی، دوره‌ای و تأخیر فاز را رایگان می‌دهد: <code>sin(2πf(t − فاصله/سرعت))</code>.`
      ],
      choice: `گزینه‌ی دوم. <code>۱ + g·sin</code> با <code>g ∈ [0,1]</code> هرگز منفی نمی‌شود: باد <b>هل می‌دهد، نمی‌کشد</b>. (نویز تصادفی/Perlin بعداً می‌تواند جایش بیاید؛ امضای <code>Force(position, time)</code> همان می‌ماند.) ⚠ ایده‌ی تأخیر فاز در GPU Gems 3 فصل ۶ هست؛ فرمول من ساده‌تر است و از آن نیست.`,
      code: [
        { file: 'Wind.cs', place: `فایل تازه: app/TreeMaker.Core/Physics/Wind.cs`, src: dd(`public sealed record Wind(Vector3 Direction, float Strength = 0.3f, float Frequency = 0.4f, float Speed = 5f, float Gustiness = 0.5f)
{
    public Vector3 Heading => Direction.LengthSquared < 1e-8f ? Vector3.Zero : Vector3.Normalize(Direction); // no direction = no wind, not NaN`), why: `<code>Heading</code> بردار یکه است؛ جهت صفر یعنی «بدون باد» نه <code>NaN</code>.` },
        { file: 'Wind.cs', place: `رکورد <code>Wind</code>`, src: dd(`public float Gust(Vector3 position, float time)
{
    float delay = Vector3.Dot(position, Heading) / Speed; // a place further downwind feels the same gust later
    return MathF.Sin(MathHelper.TwoPi * Frequency * (time - delay));
}

// 1 + gust * gustiness never goes below 0 (gustiness is clamped to 0..1): wind pushes, it does not pull.
public Vector3 Force(Vector3 position, float time)
    => Heading * Strength * (1f + Math.Clamp(Gustiness, 0f, 1f) * Gust(position, time));`), why: `<code>delay = فاصله ÷ سرعت</code>: جای دورتر در جهت باد، همان تندباد را دیرتر حس می‌کند. فاصله فقط در <b>جهت باد</b> حساب می‌شود (ضرب داخلی).` }
      ],
      see: `build سبز. <code>Force</code> در جهت باد است و اندازه‌اش با زمان نوسان می‌کند.`,
      errors: [`<code>NaN</code> در نتیجه ← <code>Speed = 0</code> (تقسیم بر صفر). مقدار پیش‌فرض ۵ است.`],
      widgets: []
    },
    {
      title: `تأخیر فاز را آزمون کن`, minutes: 5,
      problem: `«موج می‌رود» یک ادعا است. چه تستی آن را ثابت می‌کند؟`,
      options: [
        `<b>چند مقدار خاص را حدس بزن و ثابت کن:</b> شکننده؛ با عوض‌شدن فرکانس همه می‌ریزد.`,
        `<b>یک خاصیت را بسنج:</b> «هشت متر پایین‌باد، دو ثانیه بعد، همان نیرو را دارد» و «عرض باد، هم‌زمان است». خاصیت از عددها مستقل است.`
      ],
      choice: `گزینه‌ی دوم. همین‌طور خاصیت «دوره‌ای» و «هرگز خلاف باد نیست» (حتی با <code>Gustiness = 5</code> که clamp می‌شود).`,
      code: [
        { file: 'WindTests.cs', place: `فایل تازه: app/TreeMaker.Tests/WindTests.cs`, src: dd(`[Fact]
public void ADownwindPlace_FeelsTheSameGustLater()
{
    var here = new Vector3(2f, 0f, 3f);
    var downwind = here + Vector3.UnitX * 8f; // 8 metres at 4 m/s = 2 seconds later
    Assert.Equal(Breeze.Force(here, 1.3f).X, Breeze.Force(downwind, 1.3f + 2f).X, 1e-4f);
}`), why: `هشت متر ÷ ۴ متر بر ثانیه = ۲ ثانیه. تست خودش نشان می‌دهد «فاصله ÷ سرعت» چه معنی دارد.` },
        { file: 'WindTests.cs', place: `همان فایل`, src: dd(`[Fact]
public void EvenTheWildestGust_NeverPullsAgainstTheWind()
{
    var wild = Breeze with { Gustiness = 5f }; // clamped to 1
    for (float t = 0f; t < 4f; t += 0.01f)
        Assert.True(wild.Force(Vector3.Zero, t).X >= -1e-5f);
}`), why: `به‌جای چند نقطه، ۴۰۰ نقطه‌ی زمان را می‌گردد؛ <code>1e-5</code> فقط خطای <code>float</code> را تحمل می‌کند.` }
      ],
      see: `۵ تست سبز. 🧪 جهش‌ها: حذف تأخیر (<code>delay = 0</code>) ← ۲ تست افتاد؛ حذف <code>Math.Clamp</code> ← ۳ تست افتاد.`,
      errors: [`تست دوره‌ای گاهی می‌افتد ← تحمل را روی <code>1e-3</code> نگه دار؛ <code>float</code> در زمان‌های بزرگ دقتش کم می‌شود.`],
      widgets: ['guess40a']
    },
    {
      title: `فنرِ درخت: <code>TreeSway</code>`, minutes: 7,
      problem: `درخت نباید دقیقاً همان‌جا که باد هل می‌دهد بایستد؛ سنگین است. چه چیزی دیر رسیدن و تاب‌خوردن را می‌دهد؟`,
      options: [
        `<b>خود نیرو را به‌عنوان جابه‌جایی بگیر:</b> درخت بی‌وزن است و دقیقاً با باد می‌لرزد.`,
        `<b>نیرو هدفِ یک فنر باشد:</b> درخت دیر می‌رسد، کمی رد می‌شود، و اگر فرکانس تندباد به فرکانس طبیعی نزدیک باشد تاب‌ها بزرگ‌تر می‌شوند (تشدید).`
      ],
      choice: `گزینه‌ی دوم، با فنر درس ۳۹. ساعتِ شبیه‌سازی (<code>Time</code>) <b>در گام‌های فیزیک</b> جلو می‌رود، نه با ساعت دیواری: روی هر کامپیوتر یکی است و تست‌ها قطعی‌اند. <code>Bend</code> = متر خمیدگی نوک درخت در جهت باد.`,
      code: [
        { file: 'TreeSway.cs', place: `فایل تازه: app/TreeMaker.Core/Physics/TreeSway.cs`, src: dd(`public sealed class TreeSway
{
    private readonly Spring _spring = new(stiffness: 20f, damping: 3f); // slow and a little bouncy
    private readonly FixedStepper _stepper = new();

    public float Time { get; private set; } // seconds of simulated time: the clock runs in physics steps
    public float Bend => _spring.Position;  // metres of lean at the top of the tree, along the wind

    public void Advance(float frameSeconds, Wind wind, Vector3 treePosition)
        => _stepper.Advance(frameSeconds, dt =>
        {
            Time += dt;
            float push = Vector3.Dot(wind.Force(treePosition, Time), wind.Heading); // the wind along its own heading
            _spring.Step(push, dt);
        });`), why: `هدف فنر = مؤلفه‌ی نیروی باد در جهت خودش (ضرب داخلی). <code>stiffness: 20</code> فرکانس طبیعی ≈ ۰٫۷ هرتز می‌دهد: آهسته و کمی جهنده.` }
      ],
      see: `build سبز. <b>۴ تست:</b> در باد ثابت، <code>Bend</code> روی قدرت می‌نشیند؛ در آرامش صفر می‌ماند؛ با تندباد کراندار است (تشدید ممکن است کمی بزرگش کند)؛ و نتیجه با ۳۰ یا ۱۴۴ فریم بر ثانیه یکی است. حدس اولم (فنر نرم‌کننده‌ی تندباد) غلط بود: در دمو ببین فنر نزدیک فرکانس طبیعی تندباد را <i>تقویت</i> می‌کند.`,
      errors: [`درخت هیچ‌وقت نمی‌ایستد ← میرایی خیلی کم است یا باد هنوز می‌وزد؛ <code>WindStrength = 0</code> را امتحان کن.`],
      widgets: ['swaySim']
    },
    {
      title: `وصل به صحنه: اسلایدر و <code>Advance</code>`, minutes: 5,
      problem: `<code>TreeSway</code> دارای حالت است. کجا زندگی کند و چه کسی هر فریم جلویش ببرد؟`,
      options: [
        `<b>در <code>MainWindow</code>:</b> منطق فیزیک در View؛ تست‌پذیر نیست.`,
        `<b>در <code>SceneViewModel</code> (Singleton، درس ۲۲):</b> ViewModel حالت و منطق را نگه می‌دارد؛ View فقط هر فریم <code>Advance</code> را صدا می‌زند.`
      ],
      choice: `گزینه‌ی دوم. قدرت باد یک اسلایدر است (<code>[ObservableProperty]</code>)؛ <code>CurrentWind</code> از آن ساخته می‌شود. ⚠ تا درس ۴۱ <b>هیچ چیز روی صفحه نمی‌لرزد</b>؛ فقط عدد <code>Bend</code> تغییر می‌کند. نشان‌دادن آن کار شیدر است.`,
      code: [
        { file: 'SceneViewModel.cs', place: `کلاس <code>SceneViewModel</code>`, src: dd(`
public partial double WindStrength { get; set; } = 0.3; // metres of lean in a steady wind; 0 = calm
public TreeSway Sway { get; } = new(); // the tree's spring; the View asks it for Bend every frame
public Wind CurrentWind => new(new Vector3(1f, 0f, 0.4f), (float)WindStrength); // blowing mostly towards +X
public void Advance(float frameSeconds, Vector3 treePosition) => Sway.Advance(frameSeconds, CurrentWind, treePosition);`), why: `چهار عضو، در جاهای مختلف کلاس (اولی زیر <code>[ObservableProperty]</code>). <code>MainWindow</code> هر فریم <code>_vm.Advance(...)</code> را صدا می‌زند.` }
      ],
      see: `build سبز و <b>۲۵۰ تست</b> (۲۳۹ + ۱۱؛ دو تست صحنه: <code>Advance</code> درخت را در جهت باد خم می‌کند؛ اسلایدر روی ۰ درخت را صاف نگه می‌دارد). ⚠ اسلایدر <i>Wind</i> در WPF روی ویندوز دیده نشد؛ <code>BindingPathTests</code> مسیر <code>WindStrength</code> را می‌سنجد.`,
      errors: [`<code>Bend</code> همیشه ۰ است ← <code>MainWindow</code> هیچ‌وقت <code>Advance</code> را صدا نزده (درس ۴۱ آن را اضافه می‌کند).`],
      widgets: [], safe: true
    }
  ],
  exercise: {
    title: `تمرین: فقط جهت مهم است`,
    task: `تستی بنویس که ثابت کند <code>Direction = (2,0,0)</code> و <code>(1,0,0)</code> نیروی یکسان می‌دهند (طول جهت اثری ندارد).`,
    hints: [
      `دو باد بساز: <code>new Wind(new Vector3(2f, 0f, 0f))</code> و <code>new Wind(new Vector3(1f, 0f, 0f))</code>.`,
      `یک نقطه و زمان یکسان بده: <code>Vector3.One</code> و <code>1f</code>.`,
      `<code>Assert.Equal</code> روی دو <code>Force</code>.`
    ],
    answerFile: 'WindTests.cs',
    answer: dd(`
[Fact]
public void OnlyTheHeadingMatters_NotTheLengthOfDirection()
{
    var a = new Wind(new Vector3(2f, 0f, 0f));
    var b = new Wind(new Vector3(1f, 0f, 0f));
    Assert.Equal(a.Force(Vector3.One, 1f), b.Force(Vector3.One, 1f));
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.`
  },
  quiz: [
    { q: `درختی ۲۰ متر پایین‌باد است و سرعت موج ۵ متر بر ثانیه. تندباد چه زمانی به او می‌رسد؟`, o: [`۴ ثانیه بعد از رسیدن به درخت اول`, `هم‌زمان با درخت اول`, `۱۰۰ ثانیه بعد`], a: 0, e: `<code>delay = فاصله ÷ سرعت = ۲۰ ÷ ۵ = ۴</code>. فاصله فقط در راستای باد حساب می‌شود.` },
    { q: `چرا نیرو <code>۱ + g·sin</code> است و نه فقط <code>sin</code>؟`, o: [`با <code>g ≤ 1</code> هرگز منفی نمی‌شود؛ باد هل می‌دهد و نمی‌کشد`, `چون sin در C# کند است`, `برای اینکه فرکانس بیشتر شود`], a: 0, e: `خالصِ <code>sin</code> نیمی از زمان درخت را <i>به‌سمت باد</i> می‌کشید. کلمپ <code>Gustiness</code> همین را تضمین می‌کند (تست «هرگز خلاف باد»).` },
    { q: `چرا ساعت <code>TreeSway.Time</code> در گام‌های فیزیک جلو می‌رود و نه با ساعت دیواری؟`, o: [`نتیجه روی هر کامپیوتر یکی و تست‌ها قطعی‌اند`, `چون ساعت دیواری در .NET وجود ندارد`, `چون سریع‌تر است`], a: 0, e: `ساعت دیواری به فریم‌ریت و زمان‌بندی سیستم وابسته است؛ ساعتِ گام‌ها فقط به ورودی‌ها وابسته است.` }
  ],
  summary: [
    `<b>باد = تابع:</b> <code>Force(position, time)</code>، موج رونده، <code>۱ + g·sin</code> تا هرگز نکشد.`,
    `<b>تأخیر فاز:</b> <code>فاصله در جهت باد ÷ سرعت</code>.`,
    `<b>فنر درخت:</b> نیرو هدف است؛ دیر رسیدن، تاب و گاهی تشدید.`,
    `<b>حالت در ViewModel:</b> <code>Sway</code> و <code>Advance</code> در <code>SceneViewModel</code>؛ نمایش در درس بعد.`
  ],
  next: `درس ۴۱: شیدر رأس. <code>Bend</code> را روی صفحه می‌بینیم: هر رأس به‌اندازه‌ی ارتفاعش خم می‌شود، و نرمال‌ها با <b>ماتریس نرمال</b> درست می‌مانند.`,
  commit: `lesson-40: Wind (travelling wave, phase delay), TreeSway (spring-driven lean), WindStrength slider, 250 tests`,
  tag: 'lesson-40-done',
  verify: [['ok', `✅ build ۰ خطا/۰ هشدار؛ ۲۵۰ تست سبز`], ['ok', `✅ جهش‌ها: حذف تأخیر فاز ← ۲ تست افتاد؛ حذف clamp ← ۳ تست افتاد`], ['ok', `✅ صفحه‌ی GPU Gems 3 فصل ۶ در دسترس است (عنوان و ایده‌ی کلی)؛ فرمول من از آن نیست`], ['warn', `⚠ ثابت‌های فنر درخت (<code>k = 20</code>، <code>c = 3</code>) و قدرت ۰٫۳ سلیقه‌ای‌اند؛ روی صفحه دیده نشدند`], ['warn', `⚠ باد رندوم/نویز (Perlin) انجام نشد؛ فقط یک سینوس`]],
  sources: [
    [`GPU Gems 3 — فصل ۶: GPU-Generated Procedural Wind Animations for Trees (NVIDIA؛ ایده‌ی موج و تأخیر فاز؛ صفحه باز شد، متن را کامل نخواندم)`, `https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-6-gpu-generated-procedural-wind-animations-trees`, 'warn'],
    [`Fix Your Timestep! — Glenn Fiedler (ساعت در گام‌های ثابت)`, `https://gafferongames.com/post/fix_your_timestep/`, 'ok'],
    [`Semi-implicit Euler method — Wikipedia`, `https://en.wikipedia.org/wiki/Semi-implicit_Euler_method`, 'ok']
  ]
},
{
  id: 41, title: `شیدر رأس: خمش درخت و ماتریس نرمال`, minutes: 25, safeAfter: 3,
  hook: `عدد <code>Bend</code> حاضر است ولی هنوز چیزی نمی‌لرزد. امروز GPU باید هر رأس را جابه‌جا کند: پایین ثابت، بالا بیشتر. و یک نکته‌ی ظریف: وقتی شکل را ورز می‌دهیم، <b>نرمال‌ها</b> دیگر مثل نقطه‌ها حرکت نمی‌کنند. اول همین را ببین.`,
  hookWidget: 'normalSim',
  recap: `درس ۴۰ را مرور کن: ۱) <code>Wind.Force</code> موج رونده است. ۲) <code>TreeSway.Bend</code> متر خمیدگی نوک است. ۳) <code>SceneViewModel.Advance</code> هر فریم صدا زده می‌شود. <details><summary>و از درس ۴</summary>نرمال برای نور لازم است: <code>max(dot(n, toLight), 0)</code>. نرمالِ غلط یعنی نورِ غلط.</details>`,
  steps: [
    {
      title: `ماتریس نرمال`, minutes: 7,
      problem: `تا حالا <code>aNormal * mat3(uModel)</code> می‌نوشتیم. اگر مقیاس روی محورها یکی نباشد (مثلاً <code>Scale = (1, 3, 1)</code>)، نرمال دیگر بر سطح عمود نیست. چه کنیم؟`,
      options: [
        `<b>همان <code>mat3(uModel)</code> و <code>normalize</code>:</b> طول درست می‌شود، ولی <i>جهت</i> غلط می‌ماند.`,
        `<b>ماتریس نرمال = وارون، سپس ترانهاده‌ی بخش ۳×۳ مدل:</b> عمود‌بودن را برای هر مقیاس حفظ می‌کند (برای چرخش خالص همان خود ماتریس است).`
      ],
      choice: `گزینه‌ی دوم. ⚠ <b>اشتباه خودم:</b> اول با ریاضی‌ام فقط «وارون» نوشتم (بردار سطری). تست عمود‌بودن افتاد (۰٫۵− به‌جای ۰) و فهمیدم ترانهاده را جا انداخته‌ام. تست دو جهش را می‌گیرد: «بدون ترانهاده» و «بدون وارون». ماتریس را روی CPU یک بار می‌سازیم و به شیدر می‌دهیم (وارون‌گیری در هر رأس هدر است). ⚠ مدل تکین (مقیاس ۰) استثنا می‌دهد؛ اسلایدر ما حداقل ۰٫۵ است.`,
      code: [
        { file: 'Transform.cs', place: `کلاس <code>Transform</code>`, src: dd(`public static Matrix3 NormalMatrixOf(Matrix4 model) => Matrix3.Transpose(Matrix3.Invert(new Matrix3(model))); // right even when Scale is not the same on every axis

public Matrix3 NormalMatrix() => NormalMatrixOf(ToMatrix());`), why: `<code>static</code> تا <code>DrawLit</code> که فقط یک <code>Matrix4</code> دارد هم بتواند صدا بزند.` },
        { file: 'BendingTests.cs', place: `فایل تازه: app/TreeMaker.Tests/BendingTests.cs`, src: dd(`[Fact]
public void ANormal_StaysPerpendicularToTheSurface_WhenScaleIsNotUniform()
{
    var t = Squashed();
    var tangent = new Vector3(1f, 1f, 0f);  // lies in the surface
    var normal = new Vector3(1f, -1f, 0f);  // perpendicular to it
    var movedTangent = tangent * new Matrix3(t.ToMatrix());
    var movedNormal = normal * t.NormalMatrix();
    Assert.Equal(0f, Vector3.Dot(movedTangent, movedNormal), 1e-4f);
}`), why: `مماس روی سطح و نرمال عمود بر آن؛ بعد از تبدیل باید هنوز عمود باشند. با <code>n × مدل</code> ساده حاصل‌ضرب داخلی ≈ −۸ می‌شود.` }
      ],
      see: `build سبز. ۳ تست ماتریس نرمال سبز. 🧪 جهش‌ها: «بدون ترانهاده» ← ۲ تست افتاد؛ «بدون وارون» ← ۲ تست افتاد.`,
      errors: [`نور روی سطح کشیده‌شده تیره یا روشن می‌شود ← هنوز <code>mat3(uModel)</code> در شیدر مانده.`, `<code>InvalidOperationException</code> هنگام <code>Invert</code> ← مقیاس صفر.`],
      widgets: []
    },
    {
      title: `وزن خمش: بالا بیشتر از پایین`, minutes: 5,
      problem: `همه‌ی رأس‌ها به یک اندازه جابه‌جا شوند یا نه؟ ریشه‌ی درخت زمین‌گیر است.`,
      options: [
        `<b>وزن خطی (<code>y / قد</code>):</b> تنه از همان پایین مثل چوب صاف کج می‌شود.`,
        `<b>وزن مربعی (<code>(y / قد)²</code>):</b> پایین تقریباً ثابت، نوک بیشترین؛ شبیه خمش تیر. آن را از ۰ تا ۱ می‌چسبانیم تا بالای نوک بیرون نزند.`
      ],
      choice: `گزینه‌ی دوم. ⚠ توان ۲ سلیقه‌ای است (تقریب خمش، نه معادله‌ی تیر). فرمول را در <b>C#</b> (تست‌پذیر) و در GLSL (اجرا) می‌نویسیم و تست‌ها C# را می‌سنجند؛ ⚠ هم‌ارزی آن‌ها را تست خودکار نمی‌سنجد.`,
      code: [
        { file: 'Bending.cs', place: `فایل تازه: app/TreeMaker.Core/Physics/Bending.cs`, src: dd(`public static float Weight(float y, float height)
    => height > 0f ? MathF.Pow(Math.Clamp(y / height, 0f, 1f), 2f) : 0f; // 0 at the ground, 1 at the top; height 0 = does not sway

public static Vector3 Offset(Vector3 position, Vector3 bend, float height) => bend * Weight(position.Y, height);`), why: `ارتفاع صفر یعنی «این شیء نمی‌لرزد» (مکعب، شبکه). همین قاعده در شیدر هم هست.` }
      ],
      see: `۸ تست (۵ نقطه‌ی <code>Theory</code> + «بدون قد» + «نوک تمام خمش را می‌گیرد، زمین هیچ» + «بردار خمشِ صحنه در جهت باد است»). 🧪 جهش: وزن خطی ← ۳ تست افتاد.`,
      errors: [`کل درخت از زمین کنده می‌شود ← وزن بدون توان یا قدِ غلط (<code>_treeHeight</code> صفر).`],
      widgets: ['bendSim']
    },
    {
      title: `شیدر: <code>sway</code> و تاب برگ`, minutes: 7,
      problem: `فرمول وزن را در دو شیدر رأس لازم داریم (اسکلت خطی و کارت‌های روشن‌شده). کپی‌کردن یعنی دو جا برای اشتباه.`,
      options: [
        `<b>کپی در هر شیدر:</b> ساده؛ ولی تغییر فرمول باید دو بار انجام شود.`,
        `<b>یک رشته‌ی ثابت (<code>WindGlsl</code>) که در هر دو درج می‌شود:</b> با رشته‌ی خام درون‌یابی‌شده <code>$$"""</code> و <code>{{...}}</code> (C# 11). آکولاد تکی GLSL دست‌نخورده می‌ماند.`
      ],
      choice: `گزینه‌ی دوم. تاب برگ: هر رأس روی <b>نرمال</b> خودش <code>sin(زمان·۷ + dot(مکان, بردار))</code> جابه‌جا می‌شود. فاز از <i>مکان</i> می‌آید، پس رأس‌های همسایه فاز متفاوت دارند (همان تأخیر فاز درس ۴۰، این‌بار در شیدر). شیدرها را با <b>glslangValidator</b> (ابزار مرجع Khronos) کامپایل‌چک کردم؛ نه روی GPU.`,
      code: [
        { file: 'Shaders.cs', place: `کلاس <code>Shaders</code> (بالای <code>ColoredVertex</code>)`, src: dd(`private const string WindGlsl = """
    uniform vec3 uBend;    // how far the TOP of the tree leans (model space); (0,0,0) = straight
    uniform float uHeight; // height of the tree; 0 = this object does not sway
    vec3 sway(vec3 p)
    {
        float t = uHeight > 0.0 ? clamp(p.y / uHeight, 0.0, 1.0) : 0.0;
        return p + uBend * (t * t); // the same formula as Bending.Weight
    }
    """;`), why: `اگر <code>uHeight</code> صفر باشد، وزن صفر است: جلوگیری از تقسیم بر صفر و «این شیء نمی‌لرزد».` },
        { file: 'Shaders.cs', place: `<code>LitVertex</code>`, src: dd(`uniform mat3 uNormalMatrix; // lesson 41: inverse + transpose of the model's 3x3; right for any scale
uniform float uTime;        // seconds of simulated time
uniform float uFlutter;     // size of the leaf flutter; 0 = none
{{WindGlsl}}
out vec3 vNormal;
out vec2 vUv;
void main()
{
    vUv = aUv; // the GPU interpolates it across each triangle
    vNormal = aNormal * uNormalMatrix; // the normal stays perpendicular to the surface
    vec3 flap = aNormal * sin(uTime * 7.0 + dot(aPos, vec3(1.7, 2.3, 1.1))) * uFlutter; // the phase comes from the place: neighbours differ
    gl_Position = vec4(sway(aPos) + flap, 1.0) * uMvp;
}`), why: `<code>{{WindGlsl}}</code> یک «سوراخ» C# است. <code>sway(aPos)</code> خمش درخت و <code>flap</code> تاب برگ است.` }
      ],
      see: `هر چهار شیدر (با درج <code>WindGlsl</code>) با glslangValidator بدون خطا کامپایل شد؛ یک شیدر عمداً خراب (<code>aPosX</code>) رد شد (کنترل منفی). ⚠ GPU/OpenGL واقعی و ظاهر آن دیده نشد.`,
      errors: [`شیدر کامپایل نمی‌شود: <code>unexpected {</code> ← رشته‌ی خام را با <code>$</code> (نه <code>$$</code>) ساخته‌ای؛ آکولادهای GLSL سوراخ حساب می‌شوند.`, `همه‌چیز می‌لرزد (شبکه هم) ← <code>uHeight</code> را برای آن شیء صفر نکرده‌ای؛ uniform بین رسم‌ها می‌ماند.`],
      widgets: ['order41']
    },
    {
      title: `فرستادن uniformها هر فریم`, minutes: 6,
      problem: `شیدر جدید پنج چیز می‌خواهد: ماتریس نرمال، خمش، قد، زمان، دامنه‌ی تاب. فقط درخت باید بلرزد.`,
      options: [
        `<b>uniformها را یک بار بفرست:</b> uniform بین رسم‌ها می‌ماند؛ مکعب هم می‌لرزد.`,
        `<b>هر رسم همه را بفرستد، با پارامتر <code>windy</code>:</b> برای غیردرخت صفر می‌فرستد. ارزان است و جای اشتباه ندارد.`
      ],
      choice: `گزینه‌ی دوم. اسکلت (<code>_shader</code>) هم باید با برگ‌ها بلرزد؛ بعد از رسمش <code>uHeight</code> را صفر می‌کنیم تا شبکه و مثلث‌ها وراثت نبرند. قد درخت = بالاترین <code>End.Y</code> شاخه‌ها (در <code>RebuildTree</code>).`,
      code: [
        { file: 'ShaderProgram.cs', place: `کلاس <code>ShaderProgram</code>`, src: dd(`public void SetMatrix3(string name, Matrix3 value)
    => GL.UniformMatrix3(GL.GetUniformLocation(_handle, name), true, ref value);`), why: `<code>transpose: true</code> مثل <code>SetMatrix</code>: OpenTK سطری است و GLSL ستونی.` },
        { file: 'MainWindow.xaml.cs', place: `متد <code>DrawLit</code>`, src: dd(`_lit.SetMatrix3("uNormalMatrix", Transform.NormalMatrixOf(model)); // not "model": see lesson 41
_lit.SetVector3("uBend", windy ? _vm.BendVector : Vector3.Zero); // only the tree sways
_lit.SetFloat("uHeight", windy ? _treeHeight : 0f);
_lit.SetFloat("uTime", _vm.Sway.Time);
_lit.SetFloat("uFlutter", windy ? 0.03f * (float)_vm.WindStrength : 0f); // metres along the leaf's normal`), why: `فقط وقتی <code>windy</code> است خمش و قد می‌رود؛ وگرنه صفر.` },
        { file: 'MainWindow.xaml.cs', place: `متد <code>DrawTree</code>`, src: dd(`private void DrawTree(Matrix4 viewProj)
{
    _shader.Use();
    _shader.SetMatrix("uMvp", _tree.ToMatrix() * viewProj);
    _shader.SetVector3("uBend", _vm.BendVector); // the skeleton leans with the leaves
    _shader.SetFloat("uHeight", _treeHeight);
    _treeMesh!.Draw();
    _shader.SetFloat("uHeight", 0f); // the next object must not inherit it
}`), why: `اسکلتِ خطی همان <code>BendVector</code> را می‌گیرد؛ بعد <code>uHeight</code> صفر می‌شود.` }
      ],
      see: `build سبز (WPF با <code>EnableWindowsTargeting</code>: ۰ هشدار) و <b>۲۶۱ تست</b> (۲۵۰ + ۱۱). ⚠ <b>اجرای واقعی دیده نشد:</b> خمش درخت، تاب برگ و اینکه اسکلت و برگ هم‌جهت‌اند؛ مقیاس‌ها (۰٫۰۳ برای تاب) حدسی‌اند.`,
      errors: [`<code>GL_INVALID_OPERATION</code> یا uniform نادیده ← <code>Use()</code> را پیش از <code>Set…</code> صدا نزده‌ای.`],
      widgets: [], safe: true
    }
  ],
  exercise: {
    title: `تمرین: مقیاس یکنواخت`,
    task: `تستی بنویس که ثابت کند با <code>Scale = (2,2,2)</code> ماتریس نرمال <i>جهت</i> نرمال را عوض نمی‌کند، فقط طولش را نصف می‌کند.`,
    hints: [
      `<code>var t = new Transform { Scale = new Vector3(2f) };</code>`,
      `<code>var n = Vector3.UnitY * t.NormalMatrix();</code>`,
      `<code>n.Normalized()</code> برابر <code>UnitY</code> و <code>n.Length</code> برابر <code>0.5</code>.`
    ],
    answerFile: 'BendingTests.cs',
    answer: dd(`
[Fact]
public void AUniformScale_ChangesTheLengthOfANormal_NotItsDirection()
{
    var t = new Transform { Scale = new Vector3(2f) };
    var n = Vector3.UnitY * t.NormalMatrix();
    Assert.Equal(Vector3.UnitY, n.Normalized());
    Assert.Equal(0.5f, n.Length, 1e-5f);
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود. نتیجه: برای همین <code>normalize(vNormal)</code> در شیدر فراگمنت لازم است.`
  },
  quiz: [
    { q: `برای چه مدل‌هایی <code>n × mat3(مدل)</code> هنوز درست است؟`, o: [`چرخش + انتقال + مقیاس یکنواخت (جهت درست می‌ماند؛ طول با normalize درست می‌شود)`, `هر مدلی`, `فقط وقتی هیچ تبدیلی نیست`], a: 0, e: `با مقیاس ناهمسان جهت غلط می‌شود. ماتریس نرمال در حالت چرخش خالص با مدل برابر است (تست «ForARotationOnly»).` },
    { q: `چرا وزن خمش <code>(y/قد)²</code> است و نه <code>y/قد</code>؟`, o: [`پایین تقریباً ثابت می‌ماند و نوک بیشترین را می‌گیرد؛ شبیه خمش تیر (تقریب)`, `چون توان دو سریع‌تر است`, `چون GLSL فقط توان را می‌شناسد`], a: 0, e: `نمونه‌ی حداکثر: وسط درخت فقط یک‌چهارم خمیدگی نوک را می‌گیرد (تست <code>InlineData(1f, 0.25f)</code>).` },
    { q: `چرا <code>uHeight</code> بعد از رسم اسکلت دوباره ۰ می‌شود؟`, o: [`uniform بین رسم‌ها می‌ماند؛ شبکه‌ی بعدی نباید بلرزد`, `چون GL آن را خودش پاک می‌کند`, `برای صرفه‌جویی در حافظه`], a: 0, e: `uniform بخشی از وضعیت برنامه‌ی شیدر است، نه یک رسم. هر کس بعد از ما همان مقدار را می‌بیند.` }
  ],
  summary: [
    `<b>ماتریس نرمال:</b> وارون و سپس ترانهاده‌ی ۳×۳ مدل؛ روی CPU یک بار ساخته می‌شود.`,
    `<b>وزن خمش:</b> <code>(y/قد)²</code>، با قدِ صفر = «نمی‌لرزد»؛ فرمول در C# تست می‌شود و در GLSL اجرا.`,
    `<b>یک تکه‌ی GLSL مشترک</b> با رشته‌ی خام <code>$$"""</code>؛ تاب برگ با فاز از مکان.`,
    `<b>uniform ماندگار است:</b> هر رسم همه را بفرستد؛ اسکلت و برگ با هم می‌لرزند.`
  ],
  next: `درس ۴۲ (فاز J): فایل مدل. اول خواندنِ <b>OBJ</b> با Parser خودمان: خط‌به‌خط، با خطای دارای شماره‌ی خط.`,
  commit: `lesson-41: normal matrix (inverse-transpose), bend weight, shared WindGlsl in both vertex shaders, per-draw wind uniforms, 261 tests`,
  tag: 'lesson-41-done',
  verify: [['ok', `✅ build ۰ خطا/۰ هشدار (Core، Tests، WPF)؛ ۲۶۱ تست سبز`], ['ok', `✅ هر چهار شیدر با glslangValidator (Khronos) کامپایل‌چک شد؛ کنترل منفی رد شد`], ['ok', `✅ جهش‌های ماتریس نرمال و وزن خطی ← تست افتاد؛ اشتباه ریاضی خودم را تست گرفت`], ['warn', `⚠ <b>GPU و اجرای WPF دیده نشد:</b> خمش، تاب، هم‌جهتی اسکلت و برگ`], ['warn', `⚠ هم‌ارزی فرمول C# (<code>Bending</code>) و GLSL (<code>sway</code>) تست خودکار ندارد`], ['warn', `⚠ نرمال بعد از خمش دوباره حساب نمی‌شود (برای خمش کم قابل‌چشم‌پوشی است؛ بزرگ‌ترش کنی نور کمی غلط می‌شود)`], ['warn', `⚠ صفحه‌ی Khronos برای محاسبه‌ی نرمال (curl: ۴۰۳) باز نشد`]],
  sources: [
    [`glUniform (پارامتر transpose برای ماتریس‌ها) — docs.gl`, `https://docs.gl/gl4/glUniform`, 'ok'],
    [`glslang — ابزار مرجع Khronos برای اعتبارسنجی GLSL`, `https://github.com/KhronosGroup/glslang`, 'ok'],
    [`Matrix3 (Invert، Transpose) — OpenTK API`, `https://opentk.net/api/OpenTK.Mathematics.Matrix3.html`, 'ok'],
    [`GPU Gems 3، فصل ۶: خمش درخت با شیدر رأس — NVIDIA (صفحه باز شد، کامل نخواندم)`, `https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-6-gpu-generated-procedural-wind-animations-trees`, 'warn']
  ]
},
{
  id: 42, title: `خواندن فایل مدل: Parser ساده‌ی OBJ`, minutes: 24, safeAfter: 3,
  hook: `یک فایل <code>.obj</code> فقط متن است: «<code>v</code>» یعنی نقطه، «<code>f</code>» یعنی سطح. ولی همین متن ساده چند تله دارد: ممیز فارسی، شماره‌ی منفی، خط ادامه‌دار. در دمو متن را ویرایش کن و ببین parser با هر خطا چه می‌گوید.`,
  hookWidget: 'objSim',
  recap: `درس ۴۱ را مرور کن: ۱) ماتریس نرمال = وارون + ترانهاده. ۲) وزن خمش مربعی است. ۳) uniform بین رسم‌ها می‌ماند. <details><summary>و از درس ۳۶</summary>فایل بد = <b>نتیجه</b> با پیام (<code>LoadResult</code>)، نه استثنا. امروز هم همین الگو را برای OBJ می‌خواهیم، این‌بار با <b>شماره‌ی خط</b>.</details>`,
  steps: [
    {
      title: `شکل داده: چه می‌خوانیم و چه برمی‌گردانیم`, minutes: 5,
      problem: `Parser چه چیزی برگرداند؟ فایل OBJ نقطه، مختصات بافت و نرمال را در <b>سه فهرست جدا</b> نگه می‌دارد و هر سطح با شماره به آن‌ها اشاره می‌کند.`,
      options: [
        `<b>مستقیم <code>MeshData</code> (آرایه‌ی ۸عددی GPU):</b> یک قدم کمتر؛ ولی همه‌چیز در هم می‌ریزد: خواندن متن + مثلث‌کردن + ساخت رأس در یک تابع غیرقابل‌آزمون.`,
        `<b>اول «آنچه فایل گفت» (<code>ObjData</code>)، بعد (درس ۴۳) تبدیل به <code>MeshData</code>:</b> دو کار جدا و دو دسته تست.`
      ],
      choice: `گزینه‌ی دوم (جداسازی نگرانی‌ها). گوشه‌ی هر سطح (<code>ObjCorner</code>) سه شماره‌ی <b>صفرمبنا</b> است؛ <code>-1</code> یعنی «فایل نگفت». نتیجه یا داده است یا پیام؛ استثنا برای فایلِ بد نمی‌اندازیم.`,
      code: [
        { file: 'ObjParser.cs', place: `فایل تازه: app/TreeMaker.Core/Models/ObjParser.cs`, src: dd(`public readonly record struct ObjCorner(int Position, int Uv, int Normal);

public sealed record ObjData(IReadOnlyList<Vector3> Positions, IReadOnlyList<Vector2> Uvs, IReadOnlyList<Vector3> Normals, IReadOnlyList<ObjCorner[]> Faces);

/// <summary>Data or a message that names the line. A bad file is a result, not an exception (like LoadResult, lesson 36).</summary>
public sealed record ObjResult(ObjData? Data, string? Error)
{
    public static ObjResult Fail(int line, string message) => new(null, $"Line {line}: {message}");`), why: `فایل OBJ از ۱ شماره می‌گذارد؛ ما فوراً صفرمبنا می‌کنیم تا بقیه‌ی برنامه با آرایه‌های C# هماهنگ باشد.` }
      ],
      see: `build سبز. هنوز چیزی اجرا نمی‌شود؛ فقط شکل داده.`,
      errors: [`خطای <code>ArgumentOutOfRange</code> بعداً ← شماره‌ی ۱‌مبنا را صفرمبنا نکرده‌ای.`],
      widgets: []
    },
    {
      title: `اعداد: ممیز، <code>NaN</code> و فرهنگ`, minutes: 5,
      problem: `<code>v 1.5 0 0</code> را باید <code>1.5</code> بخوانیم، چه کاربر ویندوز فارسی یا آلمانی باشد (ممیز «٫» یا «,») چه انگلیسی.`,
      options: [
        `<b><code>float.Parse(s)</code> ساده:</b> از فرهنگ جاری استفاده می‌کند. روی یک سیستم، <code>1.5</code> خطا یا ۱۵ می‌شود.`,
        `<b><code>CultureInfo.InvariantCulture</code>:</b> فرمت «متن برای ماشین». و <code>float.IsFinite</code> تا <code>NaN</code>/<code>Infinity</code> (که <code>TryParse</code> می‌پذیرد) نیایند.`
      ],
      choice: `گزینه‌ی دوم؛ همان قاعده‌ی «متن برای ماشین» از درس ۳۱ (آزمون با فرهنگ ساختگی که ممیز «,» دارد؛ وابسته به ICU نیست). ⚠ <code>TryParse</code> مقدار <code>NaN</code> را با فرهنگ ثابت می‌پذیرد؛ این را با آزمون دیدم، نه از صفحه‌ی Learn.`,
      code: [
        { file: 'ObjParser.cs', place: `کلاس <code>ObjParser</code>`, src: dd(`private static bool Floats(string[] t, int min, out float[] values)
{
    values = new float[Math.Max(0, t.Length - 1)];
    for (int i = 1; i < t.Length; i++)
        if (!float.TryParse(t[i], NumberStyles.Float, CultureInfo.InvariantCulture, out values[i - 1]) || !float.IsFinite(values[i - 1])) return false; // "1,5" and "NaN" are not numbers
    return values.Length >= min;
}`), why: `حداقل تعداد عدد را می‌گیرد: <code>v</code> سه تا (چهارمی، <code>w</code>، نادیده)، <code>vt</code> یکی (<code>v</code> پیش‌فرض ۰).` }
      ],
      see: `build سبز. تست «ممیز»: در فرهنگ ساختگی با ممیز «,»، <code>1.5</code> درست خوانده می‌شود و <code>1,5</code> خطای «Line 1» می‌دهد. 🧪 جهش: <code>CurrentCulture</code> به‌جای <code>InvariantCulture</code> ← تست افتاد.`,
      errors: [`روی سیستم من درست است و روی سیستم او نه ← جایی <code>Parse</code> بدون فرهنگ مانده.`],
      widgets: ['guess42a']
    },
    {
      title: `سطح‌ها: <code>f</code>، چهار شکل و شماره‌ی منفی`, minutes: 8,
      problem: `<code>f</code> چهار شکل دارد: <code>1</code>، <code>1/2</code>، <code>1//3</code>، <code>1/2/3</code>. شماره‌ی منفی هم مجاز است. چطور همه را یکجا درست بخوانیم؟`,
      options: [
        `<b>چهار regex:</b> هر کدام جدا اشتباه می‌شود و شماره‌ی منفی را باز باید جدا حل کرد.`,
        `<b>شکستن روی <code>/</code> و یک تابع <code>Index</code>:</b> بخش خالی = «نگفته»، صفر = خطا، مثبت = <code>i − 1</code>، منفی = <b>از همین لحظه به عقب</b> (<code>count + i</code>).`
      ],
      choice: `گزینه‌ی دوم. نکته‌ی ظریف: «−۱» یعنی <i>آخرین نقطه‌ی تا اینجای فایل</i>، پس باید <b>هنگام خواندن همان خط</b> حل شود، نه بعد از پایان فایل (جهش «از انتهای فایل» تست را انداخت). شماره‌ی مثبت اما ممکن است جلو اشاره کند؛ آن را بعد از خواندن کل فایل می‌سنجیم. ⚠ «جلو اشاره‌کردن» را مجاز گذاشتم؛ در متن مشخصاتِ خوانده‌شده صریح نبود.`,
      code: [
        { file: 'ObjParser.cs', place: `کلاس <code>ObjParser</code>`, src: dd(`private static bool Corner(string token, int pCount, int uvCount, int nCount, out ObjCorner corner)
{
    corner = default;
    var parts = token.Split('/');
    if (parts.Length > 3 || !Index(parts[0], pCount, out int p) || p < 0) return false; // the position is required
    int uv = -1, n = -1;
    if (parts.Length > 1 && parts[1].Length > 0 && !Index(parts[1], uvCount, out uv)) return false;
    if (parts.Length > 2 && parts[2].Length > 0 && !Index(parts[2], nCount, out n)) return false;
    corner = new ObjCorner(p, uv, n);
    return true;
}`), why: `بخش اول (نقطه) اجباری است؛ بخش‌های ۲ و ۳ اگر خالی باشند <code>-1</code> می‌مانند (<code>1//3</code>).` },
        { file: 'ObjParser.cs', place: `کلاس <code>ObjParser</code>`, src: dd(`private static bool Index(string s, int count, out int index)
{
    index = -1;
    if (!int.TryParse(s, NumberStyles.AllowLeadingSign, CultureInfo.InvariantCulture, out int i) || i == 0) return false;
    index = i > 0 ? i - 1 : count + i;
    return index >= 0;
}`), why: `صفر نامعتبر است چون فایل از ۱ شروع می‌کند. <code>index ≥ 0</code> منفیِ بیش‌ازحد را رد می‌کند.` }
      ],
      see: `build سبز. تست‌ها: چهار شکل <code>f</code> (<code>Theory</code>)، شماره‌ی منفی، <code>0</code> ← «bad face corner '0'»، اشاره‌ی جلو. 🧪 جهش‌ها: «صفر مجاز» ← تست افتاد؛ «منفی از انتهای فایل» ← تست افتاد.`,
      errors: [`مدل یک تکه‌ی کج دارد ← شماره‌ی سطح را صفرمبنا نکرده یا ترتیب <code>v/vt/vn</code> را جابه‌جا خوانده‌ای (اول نقطه، بعد بافت، بعد نرمال).`],
      widgets: []
    },
    {
      title: `خط ادامه‌دار، توضیح و پیام با شماره‌ی خط`, minutes: 6,
      problem: `فایل می‌تواند <code>#</code> توضیح داشته باشد، خط را با <code>\\</code> ادامه دهد، کلیدواژه‌ی ناشناس (<code>o</code>, <code>g</code>, <code>usemtl</code>) بیاورد، و با <code>\\r\\n</code> ویندوز تمام شود. خطا باید به <b>اولین خط فیزیکی</b> اشاره کند.`,
      options: [
        `<b>اول کل متن را پاک‌سازی کن، بعد parse:</b> شماره‌ی خط‌ها از بین می‌رود.`,
        `<b>یک «تولیدکننده‌ی خط» (<code>yield</code>) که خط منطقی و شماره‌ی خط اول را می‌دهد:</b> parse با آن راحت است و پیام درست می‌شود. کلیدواژه‌ی ناشناس: <b>نادیده</b> (نه خطا): فایل‌های واقعی پر از آن‌هاست.`
      ],
      choice: `گزینه‌ی دوم. ⚠ ادامه‌ی خط با <code>\\</code> در مثال‌های مشخصات (برای <code>bmat</code>، <code>surf</code>) دیده شد؛ آن را برای همه‌ی خطوط به‌کار برده‌ام و روی <code>f</code> مثال رسمی ندیدم.`,
      code: [
        { file: 'ObjParser.cs', place: `متد <code>Lines</code>`, src: dd(`foreach (var raw in text.Split('\\n'))
{
    number++;
    if (buffer.Length == 0) first = number;
    int hash = raw.IndexOf('#');
    var line = (hash >= 0 ? raw[..hash] : raw).TrimEnd('\\r', ' ', '\\t');
    if (line.EndsWith('\\\\')) { buffer.Append(line.AsSpan(0, line.Length - 1)).Append(' '); continue; }
    yield return (first, buffer.Append(line).ToString());
    buffer.Clear();`), why: `<code>first</code> شماره‌ی اولین خط یک دستور ادامه‌دار است؛ پیام خطا همان را می‌گوید. <code>TrimEnd('\\r')</code> مشکل ویندوز را حل می‌کند.` },
        { file: 'ObjParser.cs', place: `پایان <code>Parse</code>`, src: dd(`for (int f = 0; f < faces.Count; f++) // positive numbers may point forward, so they are checked when the whole file is known
    foreach (var c in faces[f])
        if (c.Position >= positions.Count || c.Uv >= uvs.Count || c.Normal >= normals.Count)
            return ObjResult.Fail(faceLines[f], "a face points past the end of a list.");`), why: `شماره‌ی خطِ هر سطح را نگه داشتیم تا حتی خطای «بعد از پایان فایل» بگوید کدام خط.` }
      ],
      see: `build سبز و <b>۲۸۰ تست</b> (۲۶۱ + ۱۹). تست‌ها: توضیح، خط خالی، <code>\\r\\n</code> و کلیدواژه‌ی ناشناس؛ ادامه‌ی خط؛ هفت فایل خراب (<code>Theory</code>) با «Line N»؛ <code>NaN</code>؛ اشاره‌ی جلو. ⚠ فایل‌های واقعی بزرگ (چندصد هزار خط) و سرعت <code>Split</code> اندازه‌گیری نشد.`,
      errors: [`شماره‌ی خط در پیام یکی کم/زیاد است ← <code>number</code> را جدا از <code>first</code> نگه نداشته‌ای.`],
      widgets: ['order42'], safe: true
    }
  ],
  exercise: {
    title: `تمرین: <code>vt</code> بیرون از فهرست`,
    task: `تستی بنویس که ثابت کند سطحی که به یک <code>vt</code> ناموجود اشاره می‌کند، خطای «Line 5» می‌دهد.`,
    hints: [
      `فایل: سه <code>v</code>، یک <code>vt</code>، و سطح <code>f 1/1 2/2 3/1</code> در خط ۵.`,
      `<code>ObjParser.Parse(...)</code> را صدا بزن و <code>Error</code> را بخوان.`,
      `پیام کامل: <code>Line 5: a face points past the end of a list.</code>`
    ],
    answerFile: 'ObjParserTests.cs',
    answer: dd(`
[Fact]
public void AUvPastTheEnd_NamesTheLineOfTheFace()
{
    var r = ObjParser.Parse("v 0 0 0\\nv 1 0 0\\nv 0 1 0\\nvt 0 0\\nf 1/1 2/2 3/1");
    Assert.Equal("Line 5: a face points past the end of a list.", r.Error);
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.`
  },
  quiz: [
    { q: `بعد از چهار <code>v</code>، سطح <code>f -4 -3 -2</code> به کدام نقطه‌ها (صفرمبنا) اشاره می‌کند؟`, o: [`۰، ۱، ۲`, `۳، ۲، ۱`, `خطا: منفی مجاز نیست`], a: 0, e: `−۱ = آخرین نقطه‌ی تا اینجا (شماره ۳)، پس −۴ = ۰ و −۳ = ۱ و −۲ = ۲. شمارش از <b>تعدادِ فعلی</b> است.` },
    { q: `چرا <code>float.Parse</code> بدون فرهنگ برای فایل مدل خطرناک است؟`, o: [`در یک فرهنگ «,» ممیز است و <code>1.5</code> را درست نمی‌خواند؛ نتیجه به سیستم بستگی دارد`, `چون کند است`, `چون <code>float</code> دقت ندارد`], a: 0, e: `فایل مدل «متن برای ماشین» است؛ همیشه <code>InvariantCulture</code>.` },
    { q: `کلیدواژه‌ی <code>usemtl</code> که نمی‌شناسیم باید چه شود؟`, o: [`نادیده گرفته شود؛ فایل‌های واقعی پر از دستورهای دیگر است`, `خطا با شماره‌ی خط`, `استثنا`], a: 0, e: `خطا برای چیزی که نمی‌فهمیم ولی لازم نداریم فایل‌های سالم را رد می‌کند. (ولی <code>v</code> با دو عدد خطا است: آنچه می‌فهمیم باید درست باشد.)` }
  ],
  summary: [
    `<b>دو مرحله:</b> متن ← <code>ObjData</code> (آنچه فایل گفت) ← (درس ۴۳) <code>MeshData</code>.`,
    `<b>اعداد:</b> <code>InvariantCulture</code> و <code>IsFinite</code>.`,
    `<b>سطح‌ها:</b> چهار شکل، ۱‌مبنا ← صفرمبنا، منفی از همین لحظه، مثبتِ جلو بعداً سنجیده می‌شود.`,
    `<b>خطا = نتیجه با شماره‌ی خط؛</b> کلیدواژه‌ی ناشناس نادیده.`
  ],
  next: `درس ۴۳: از <code>ObjData</code> به <code>MeshData</code>: مثلث‌کردن (fan)، جوش‌دادن رأس‌های یکسان، نرمالِ گم‌شده، جاگذاری روی شبکه، و دکمه‌ی «Open model...».`,
  commit: `lesson-42: ObjParser (v, vt, vn, f; negative and forward indices, continuation lines, invariant culture, line-numbered errors), 280 tests`,
  tag: 'lesson-42-done',
  verify: [['ok', `✅ build ۰ خطا/۰ هشدار؛ ۲۸۰ تست سبز`], ['ok', `✅ مشخصات OBJ (Paul Bourke، نسخه‌ی متنی مشخصات Wavefront): ۱‌مبنا، شماره‌ی منفی نسبی، <code>w</code> پیش‌فرض ۱، <code>vt</code>: <code>v</code> پیش‌فرض ۰، توضیح با <code>#</code>`], ['ok', `✅ جهش‌ها: فرهنگ جاری، صفر مجاز، منفی از انتها، حذف بررسی پایان ← تست مربوط افتاد (یک جهش اول زنده ماند؛ تست پیام اضافه شد)`], ['warn', `⚠ ادامه‌ی خط با <code>\\</code> برای همه‌ی دستورها و شماره‌ی مثبتِ جلو را از مشخصات صریحاً نخواندم`], ['warn', `⚠ فایل واقعی بزرگ و سرعت اندازه‌گیری نشد؛ دستورهای <code>o</code>، <code>g</code>، <code>s</code>، <code>usemtl</code>، <code>mtllib</code> نادیده‌اند`]],
  sources: [
    [`Object Files (.obj) — Paul Bourke (متن مشخصات Wavefront)`, `https://paulbourke.net/dataformats/obj/`, 'ok'],
    [`Single.TryParse و CultureInfo.InvariantCulture — Microsoft Learn (صفحه‌ی Single.TryParse باز شد؛ رفتار NaN را با آزمون دیدم)`, `https://learn.microsoft.com/en-us/dotnet/api/system.single.tryparse`, 'warn'],
    [`CultureInfo.InvariantCulture — Microsoft Learn`, `https://learn.microsoft.com/en-us/dotnet/api/system.globalization.cultureinfo.invariantculture`, 'ok']
  ]
},

{
  id: 43, title: `از OBJ به صحنه: مثلث، جوش رأس، نرمال و «Open model»`, minutes: 25, safeAfter: 3,
  hook: `Parser <code>ObjData</code> داد، ولی GPU فقط مثلث می‌فهمد و هر رأسش یک مکان + نرمال + بافت دارد. امروز سطح‌های چندضلعی را مثلث می‌کنیم، رأس‌های یکسان را یکی می‌کنیم، و مدل را روی شبکه می‌گذاریم. اول ببین یک چندضلعی چطور از گوشه‌ی صفر «بادبزن» می‌شود.`,
  hookWidget: 'fanSim',
  recap: `درس ۴۲ را مرور کن: ۱) <code>ObjParser.Parse</code> نتیجه یا پیام با شماره‌ی خط است. ۲) شماره‌ها صفرمبنا شدند. ۳) کلیدواژه‌ی ناشناس نادیده است. <details><summary>و از درس ۲۴</summary>یک رأس = ۸ عدد (<code>MeshData.FloatsPerVertex</code>): مکان، نرمال، بافت.</details>`,
  steps: [
    {
      title: `مثلث‌کردن: بادبزن (fan)`, minutes: 6,
      problem: `یک سطح ۵ گوشه دارد. GPU فقط مثلث می‌کشد. چطور؟`,
      options: [
        `<b>Ear clipping (گوش‌بُری):</b> برای هر چندضلعی ساده (حتی مقعر) درست است؛ پیاده‌سازی طولانی و پر از حالت‌های مرزی.`,
        `<b>Fan از گوشه‌ی صفر:</b> مثلث‌های <code>(0,1,2) (0,2,3) …</code>. ده خط؛ ولی فقط برای چندضلعی <b>محدب</b> درست است.`
      ],
      choice: `گزینه‌ی دوم برای شروع (بیشتر مدل‌های OBJ مثلث یا چهارضلعی محدب‌اند). ⚠ برای سطح مقعر مثلث‌ها بیرون از شکل می‌افتند؛ این را در دمو ببین. اگر لازم شد، ear clipping جایگزین همین یک خط می‌شود.`,
      code: [
        { file: 'ObjMesh.cs', place: `فایل تازه: app/TreeMaker.Core/Models/ObjMesh.cs، داخل <code>Build</code>`, src: dd(`var ids = new uint[face.Length];
for (int k = 0; k < face.Length; k++)
{
    var key = (face[k], face[k].Normal >= 0 ? -1 : f); // no normal of its own: this corner belongs to THIS face only
    if (!welded.TryGetValue(key, out ids[k])) welded[key] = ids[k] = AddVertex(vertices, d, face[k], flat);
}
for (int i = 1; i < ids.Length - 1; i++) indices.AddRange([ids[0], ids[i], ids[i + 1]]); // a fan from corner 0: right for convex faces`), why: `<code>ids</code> شماره‌ی رأس هر گوشه است. خط آخر همان بادبزن است؛ یک چهارضلعی دو مثلث، پنج‌ضلعی سه مثلث می‌شود.` }
      ],
      see: `تست‌ها: چهارضلعی ← <code>[0,1,2, 0,2,3]</code>؛ پنج‌ضلعی ← سه مثلث. 🧪 جهش: <code>ids[0]</code> به‌جای <code>ids[i]</code> ← ۲ تست افتاد.`,
      errors: [`مدل «بی‌روی» دیده می‌شود ← ترتیب گوشه‌ها ساعت‌گرد است؛ OBJ پادساعتگرد می‌خواهد (برای روی بیرونی).`],
      widgets: []
    },
    {
      title: `جوش رأس‌ها و نرمالِ گم‌شده`, minutes: 8,
      problem: `گوشه‌ی <code>(نقطه 1، بافت 1، نرمال 1)</code> در سه سطح تکرار می‌شود. و گاهی فایل اصلاً نرمال ندارد.`,
      options: [
        `<b>برای هر گوشه یک رأس:</b> ساده؛ مدل بزرگ دو تا شش برابر رأس اضافه دارد و GPU همه را اجرا می‌کند.`,
        `<b>دیکشنری کلید ← رأس (جوش):</b> گوشه‌ی یکسان = یک رأس. و برای گوشه‌ی <b>بدون نرمال</b>: نرمال سطح (Newell)؛ پس کلید شماره‌ی سطح را هم دارد تا دو سطح یک رأس ندهند.`
      ],
      choice: `گزینه‌ی دوم. بدون نرمال، هر سطح رأس‌های خودش را می‌خواهد (سایه‌ی تخت): مکعب بدون نرمال ۲۴ رأس می‌شود، نه ۸. ⚠ نرمالِ «نرم» (میانگین سطوح همسایه) انجام نشد؛ تصمیم عمدی برای ساده‌ماندن. اشتباه اولم: کلید را دو جا نوشته بودم؛ جهش نشان داد یکی عوض شود بی‌خبر می‌ماند؛ حالا یک <code>key</code> است.`,
      code: [
        { file: 'ObjMesh.cs', place: `کلاس <code>ObjMesh</code>`, src: dd(`private static uint AddVertex(List<float> v, ObjData d, ObjCorner c, Vector3 flat)
{
    var p = d.Positions[c.Position];
    var n = c.Normal >= 0 ? d.Normals[c.Normal] : flat;
    var uv = c.Uv >= 0 ? d.Uvs[c.Uv] : Vector2.Zero; // no uv: the corner of the picture, not a crash
    v.AddRange([p.X, p.Y, p.Z, n.X, n.Y, n.Z, uv.X, uv.Y]);
    return (uint)(v.Count / MeshData.FloatsPerVertex - 1);
}`), why: `بدون بافت: گوشه‌ی (۰،۰) نه خطا. شماره‌ی رأس = تعداد رأس‌های تا اینجا منهای ۱.` },
        { file: 'ObjMesh.cs', place: `کلاس <code>ObjMesh</code>`, src: dd(`private static Vector3 FaceNormal(ObjData d, ObjCorner[] face)
{
    Vector3 n = Vector3.Zero;
    for (int i = 0; i < face.Length; i++)
    {
        Vector3 a = d.Positions[face[i].Position], b = d.Positions[face[(i + 1) % face.Length].Position];
        n += new Vector3((a.Y - b.Y) * (a.Z + b.Z), (a.Z - b.Z) * (a.X + b.X), (a.X - b.X) * (a.Y + b.Y));
    }
    return n.LengthSquared < 1e-12f ? Vector3.UnitY : n.Normalized(); // a collapsed face still gets SOME normal
}`), why: `روش Newell برای هر چندضلعی کار می‌کند و جهتش همان جهتی است که گوشه‌های پادساعتگرد به آن نگاه می‌کنند. سطح تباه‌شده <code>UnitY</code> می‌گیرد، نه <code>NaN</code>.` }
      ],
      see: `تست‌ها: چهارضلعی بدون نرمال ← نرمال <code>(0,0,1)</code>؛ دو سطح بدون نرمال که نقطه‌ی مشترک دارند ← ۶ رأس؛ با نرمال یکسان ← ۴ رأس (جوش). 🧪 جهش: جوش بین سطح‌ها ← ۲ تست افتاد.`,
      errors: [`نور روی مدل «سیاه» می‌شود ← نرمال‌ها صفرند (فایل بدون <code>vn</code> و کدِ نرمال‌گذاری نیست).`],
      widgets: ['weldSim']
    },
    {
      title: `جاگذاری: روی شبکه و به قد معین`, minutes: 5,
      problem: `یک مدل ممکن است ۰٫۰۱ یا ۱۰۰۰ واحد باشد و جایش دور از مبدأ. اگر همان را بکشیم، کاربر چیزی نمی‌بیند.`,
      options: [
        `<b>دوربین را با مدل تنظیم کن:</b> مدل بزرگ هم‌اندازه‌ی صحنه (درخت) نیست.`,
        `<b>مدل را عوض کن:</b> وسطِ <code>X/Z</code>، کفِ مدل روی <code>y=0</code> و قد دقیقاً مقدار داده‌شده. نسبت‌ها حفظ می‌شود (مقیاس یکنواخت)، پس نرمال‌ها دست‌نخورده می‌مانند.`
      ],
      choice: `گزینه‌ی دوم. ورودی <b>تغییر نمی‌کند</b> (کپی). مدل تخت (قد ≈ ۰) تقسیم بر صفر نمی‌شود. ⚠ مقیاس به قد است؛ مدل خیلی پهن ولی کوتاه بزرگ‌تر از انتظار می‌شود.`,
      code: [
        { file: 'ObjMesh.cs', place: `متد <code>FitToHeight</code>`, src: dd(`float scale = max.Y - min.Y > 1e-6f ? height / (max.Y - min.Y) : 1f; // a flat model keeps its size
var copy = (float[])mesh.Vertices.Clone();
for (int i = 0; i < mesh.VertexCount; i++)
{
    copy[i * 8] = (copy[i * 8] - (min.X + max.X) / 2f) * scale;
    copy[i * 8 + 1] = (copy[i * 8 + 1] - min.Y) * scale;
    copy[i * 8 + 2] = (copy[i * 8 + 2] - (min.Z + max.Z) / 2f) * scale; // normals stay: a uniform scale and a move do not turn them
}
return new MeshData(copy, mesh.Indices);`), why: `ایندکس‌ها همان می‌مانند (همان مثلث‌ها)؛ فقط مکان رأس‌ها نو می‌شود.` }
      ],
      see: `تست‌ها: کف روی ۰، قد دقیقاً ۲، میانه‌ی X روی محور؛ ورودی و نرمال‌ها تغییر نمی‌کنند؛ مدل تخت <code>NaN</code> نمی‌دهد. 🧪 جهش: حذف <code>- min.Y</code> ← تست افتاد.`,
      errors: [`مدل زیر شبکه فرو رفته ← <code>min.Y</code> کم نشده.`],
      widgets: ['guess43a']
    },
    {
      title: `به صحنه: <code>LoadModelAsync</code> و «Open model...»`, minutes: 6,
      problem: `دیالوگ انتخاب فایل کجا باشد؟ و فایل بد چه کند؟`,
      options: [
        `<b>دیالوگ در ViewModel:</b> ViewModel به <code>Microsoft.Win32</code> وابسته می‌شود و دیگر در تست بدون ویندوز اجرا نمی‌شود.`,
        `<b>دیالوگ در View (کار نما)، خواندن و ساخت در ViewModel:</b> <code>LoadModelAsync(path)</code> تست‌پذیر است؛ دکمه فقط مسیر را می‌دهد.`
      ],
      choice: `گزینه‌ی دوم. «همه یا هیچ»: فایل بد مدل قبلی را نگه می‌دارد و پیام می‌دهد (مثل <code>TryLoad</code>، درس ۳۶). <code>async void</code> فقط برای رویداد کلیک روا است. (سرویس دیالوگ جداگانه برای درس‌های بعد می‌ماند.)`,
      code: [
        { file: 'SceneViewModel.cs', place: `کلاس <code>SceneViewModel</code>`, src: dd(`public async Task LoadModelAsync(string path, CancellationToken ct = default)
{
    try
    {
        var result = ObjMesh.FromText(await File.ReadAllTextAsync(path, ct), height: 2f); // a ViewModel: no ConfigureAwait(false) (lesson 38)
        if (result.Mesh is null) { ModelStatus = result.Error!; return; } // all or nothing: the old model stays
        Model = result.Mesh;
        ModelStatus = $"Opened {Path.GetFileName(path)}: {result.Mesh.VertexCount} vertices, {result.Mesh.Indices.Length / 3} triangles.";
    }
    catch (OperationCanceledException) { ModelStatus = "Open cancelled."; }
    catch (Exception e) when (e is IOException or UnauthorizedAccessException) { ModelStatus = $"Could not open: {e.Message}"; }
}`), why: `<code>Model</code> تغییر می‌کند ← <code>PropertyChanged</code> ← <code>MainWindow</code> پرچم می‌گذارد و روی نخ رسم بافر را می‌سازد (همان الگوی درس ۱۱).` },
        { file: 'MainWindow.xaml.cs', place: `کلاس <code>MainWindow</code>`, src: dd(`private async void OnOpenModel(object sender, RoutedEventArgs e) // an event handler: the one place async void is right
{
    var dialog = new Microsoft.Win32.OpenFileDialog { Filter = "OBJ models (*.obj)|*.obj" }; // a dialog is View business
    if (dialog.ShowDialog(this) == true) await _vm.LoadModelAsync(dialog.FileName);
}`), why: `دیالوگ کار View است؛ ViewModel فقط مسیر را می‌گیرد.` }
      ],
      see: `build سبز (WPF: ۰ هشدار) و <b>۲۹۴ تست</b> (۲۸۰ + ۱۴). تست‌های ViewModel: فایل خوب مدل را جایگزین می‌کند؛ فایل بد مدل قبلی را نگه می‌دارد («Line 2»)؛ فایل ناموجود پیام می‌دهد؛ لغو پیام «Open cancelled.». ⚠ <b>دیالوگ و رسم مدل روی ویندوز دیده نشد.</b>`,
      errors: [`برنامه هنگام بستن دیالوگ می‌ترکد ← استثنا در <code>async void</code> بیرون می‌افتد؛ <code>LoadModelAsync</code> خطاهای انتظاری را می‌گیرد.`],
      widgets: [], safe: true
    }
  ],
  exercise: {
    title: `تمرین: نسبت‌ها حفظ می‌شود`,
    task: `تستی بنویس که ثابت کند مثلثی به عرض ۴ و قد ۲، بعد از <code>FitToHeight(m, 10f)</code> عرض ۲۰ دارد.`,
    hints: [
      `<code>ObjMesh.Build(ObjParser.Parse("v 0 0 0\\nv 4 0 0\\nv 0 2 0\\nf 1 2 3").Data!)</code>`,
      `مقیاس = ۱۰ ÷ ۲ = ۵.`,
      `X هر رأس: <code>f.Vertices[i * 8]</code>؛ عرض = بیشینه − کمینه.`
    ],
    answerFile: 'ObjMeshTests.cs',
    answer: dd(`
[Fact]
public void Fit_KeepsTheProportions()
{
    var m = ObjMesh.Build(ObjParser.Parse("v 0 0 0\\nv 4 0 0\\nv 0 2 0\\nf 1 2 3").Data!);
    var f = ObjMesh.FitToHeight(m, 10f);
    var xs = Enumerable.Range(0, 3).Select(i => f.Vertices[i * 8]).ToArray();
    Assert.Equal(20f, xs.Max() - xs.Min(), 1e-4f);
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.`
  },
  quiz: [
    { q: `سطح مقعر (مثلاً شکل L) با بادبزن از گوشه‌ی ۰ چه می‌شود؟`, o: [`بعضی مثلث‌ها بیرون از شکل می‌افتند`, `درست مثلث می‌شود`, `استثنا`], a: 0, e: `بادبزن فرض می‌کند هر گوشه از گوشه‌ی ۰ «دیده می‌شود»؛ در شکل مقعر نه. راه‌حل کلی: ear clipping.` },
    { q: `مکعب OBJ بدون <code>vn</code> چند رأس GPU دارد؟`, o: [`۲۴ (هر سطح رأس‌های خودش را دارد تا نرمالش تخت باشد)`, `۸`, `۱۲`], a: 0, e: `۸ نقطه، ولی هر نقطه در ۳ سطح با ۳ نرمال متفاوت است؛ پس جوش بین سطوح ممنوع است (کلید شماره‌ی سطح را دارد).` },
    { q: `چرا <code>FitToHeight</code> نرمال‌ها را دست نمی‌زند؟`, o: [`جابه‌جایی و مقیاس یکنواخت جهت نرمال را عوض نمی‌کنند (طول با normalize درست می‌شود)`, `چون نرمال‌ها در آرایه نیستند`, `چون فراموش شده`], a: 0, e: `همان قاعده‌ی درس ۴۱: فقط مقیاس ناهمسان جهت نرمال را عوض می‌کند.` }
  ],
  summary: [
    `<b>بادبزن:</b> <code>(0,i,i+1)</code>؛ ساده و برای چندضلعی محدب.`,
    `<b>جوش:</b> کلید = گوشه (و شماره‌ی سطح وقتی نرمال نیست)؛ <b>نرمال گم‌شده:</b> Newell.`,
    `<b>Fit:</b> کف روی صفر، وسط روی محور، قد معین؛ ورودی دست‌نخورده.`,
    `<b>دیالوگ در View، بار کردن در ViewModel؛</b> فایل بد مدل قبلی را نگه می‌دارد.`
  ],
  next: `درس ۴۴ (بسته به ROADMAP): glTF با کتابخانه‌ی آماده؛ انتخاب کتابخانه با بررسی نسخه و مجوز (⚠) و مقایسه با OBJ خودمان.`,
  commit: `lesson-43: ObjMesh (fan triangulation, vertex welding, Newell normals, FitToHeight), SceneViewModel.LoadModelAsync, Open model button, 294 tests`,
  tag: 'lesson-43-done',
  verify: [['ok', `✅ build ۰ خطا/۰ هشدار؛ ۲۹۴ تست سبز`], ['ok', `✅ جهش‌ها: بادبزن غلط، جوش بین سطوح، حذف <code>- min.Y</code>، حذف catch لغو ← تست افتاد`], ['warn', `⚠ <b>دیالوگ، رسم مدل و جهت روی‌ها (winding) روی ویندوز دیده نشد</b>`], ['warn', `⚠ سطح مقعر درست مثلث نمی‌شود (عمدی)؛ نرمال نرم و مدل بزرگ (سرعت/حافظه) انجام یا اندازه‌گیری نشد`], ['warn', `⚠ صفحه‌ی Khronos برای محاسبه‌ی نرمال (روش Newell) در این اجرا باز نشد (۴۰۳)؛ روش را با تست خودم سنجیدم`], ['warn', `⚠ <code>ObjMesh</code> مواد (<code>.mtl</code>) و گروه‌ها را نمی‌خواند`]],
  sources: [
    [`Object Files (.obj) — Paul Bourke (سطح‌ها، شماره‌ها)`, `https://paulbourke.net/dataformats/obj/`, 'ok'],
    [`Polygon triangulation — Wikipedia (fan و ear clipping)`, `https://en.wikipedia.org/wiki/Polygon_triangulation`, 'ok'],
    [`Calculating a Surface Normal (Newell) — Khronos OpenGL Wiki (⚠ باز نشد)`, `https://www.khronos.org/opengl/wiki/Calculating_a_Surface_Normal`, 'warn'],
    [`OpenFileDialog — Microsoft Learn`, `https://learn.microsoft.com/en-us/dotnet/api/microsoft.win32.openfiledialog`, 'ok']
  ]
},
{
  id: 44, title: `glTF (۱): بسته‌ی GLB، accessor و ساخت MeshData با SharpGLTF`, minutes: 25, safeAfter: 3,
  hook: `OBJ متن ساده بود و خودمان خواندیمش. glTF فایل «صحنه» است: یک JSON که می‌گوید داده کجاست، و یک تکه‌ی باینری که خودِ عددها را دارد. امروز <code>.glb</code> (همه‌چیز در یک فایل) را با کتابخانه می‌خوانیم و به همان <code>MeshData</code> هشت‌عددی می‌رسانیم. اول ببین یک GLB از چه بایت‌هایی ساخته شده.`,
  hookWidget: 'glbSim',
  recap: `درس ۴۳ را مرور کن: ۱) <code>ObjMesh.FitToHeight</code> مدل را روی شبکه می‌گذارد و قد می‌دهد. ۲) <code>ModelResult</code> یا مش دارد یا پیام. ۳) فایل بد مدل قبلی را نگه می‌دارد. <details><summary>و از درس ۲۴</summary>یک رأس = ۸ عدد: مکان، نرمال، بافت (<code>MeshData.FloatsPerVertex</code>).</details>`,
  steps: [
    {
      title: `کتابخانه یا parser خودمان؟ و ساختار GLB`, minutes: 6,
      problem: `OBJ را خودمان نوشتیم (۱۰۰ خط). glTF هم همین‌قدر ساده است؟`,
      options: [
        `<b>Parser خودمان:</b> هدر GLB و JSON آسان است؛ ولی accessorها (فاصله‌ی بین عنصرها، عددهای نرمال‌شده، sparse، ایندکس‌های ۸/۱۶/۳۲ بیتی) و اعتبارسنجی، چند صد خط و ده‌ها حالت مرزی دارند.`,
        `<b>SharpGLTF.Core:</b> مجوز MIT، نگهداری‌شده (آخرین push ۲۰۲۶)، فقط خواندن و نوشتن glTF بدون وابستگی به رندر. نسخه‌ی <b>۱٫۰٫۷</b> پوشه‌ی <code>net10.0</code> دارد که روی net11 هم نصب می‌شود.`
      ],
      choice: `گزینه‌ی دوم. OBJ را خودمان نوشتیم چون برای یاد گرفتن «فرمت متنی» خوب بود؛ glTF باینری و پر از جزئیات است و کتابخانه‌ی خوب هست. نسخه pin می‌شود (قاعده‌ی RULES §۴) و در <code>SOURCES.md</code> ثبت شده. ⚠ فهرست وابستگی nuspec برای TFM دقیق <code>net11.0</code> ندارد؛ NuGet خودش <code>net10.0</code> را برمی‌دارد و build سبز شد، ولی اجرا روی کاربر واقعی تأیید نشده.`,
      code: [
        { file: 'TreeMaker.Core.csproj', place: `فایل: app/TreeMaker.Core/TreeMaker.Core.csproj، داخل <code>ItemGroup</code> بسته‌ها`, src: dd(`<PackageReference Include="SharpGLTF.Core" Version="1.0.7" />`), why: `فقط <code>Core</code> بسته‌ی خواندن/نوشتن است؛ Toolkit و Runtime را لازم نداریم. کتابخانه در <code>TreeMaker.Core</code> می‌ماند (بدون WPF) تا روی هر سیستم تست شود.` },
        { file: 'GlbBuilder.cs', place: `فایل تازه: app/TreeMaker.Tests/GlbBuilder.cs (ساخت یک GLB کوچک در حافظه برای تست‌ها)`, src: dd(`w.Write(0x46546C67u); w.Write(2u); w.Write((uint)(12 + 8 + jsonBytes.Length + 8 + binBytes.Length)); // "glTF", version, total length
w.Write((uint)jsonBytes.Length); w.Write(0x4E4F534Au); w.Write(jsonBytes);                           // chunk 0: "JSON"
w.Write((uint)binBytes.Length); w.Write(0x004E4942u); w.Write(binBytes);                             // chunk 1: "BIN\\0"`), why: `همین سه خط ساختار GLB است: سرآغاز ۱۲ بایتی، یک تکه‌ی JSON، یک تکه‌ی BIN. هر تکه = طول + نوع + داده. تست‌ها فایلی روی دیسک نمی‌خواهند.` }
      ],
      see: `build سبز. ⚠ متن تازه‌ی مشخصات Khronos «سرآغاز» را فقط magic و version (۸ بایت) می‌نامد و طول را جدا می‌آورد؛ در عمل ۱۲ بایت اول (magic، version، length) است و SharpGLTF با همین ساختار فایل‌های ما را خواند. JSON با فاصله و BIN با صفر تا مضرب ۴ پر می‌شود (مشخصات: «می‌تواند با هر بایت پر شود»).`,
      errors: [`<code>Unexpected magic number</code> ← فایل GLB نیست (مثلاً <code>.gltf</code> متنی یا فایل خراب).`, `طول تکه مضرب ۴ نیست ← پر کردن (padding) فراموش شده.`],
      widgets: []
    },
    {
      title: `Accessor: بایت‌ها چطور رأس می‌شوند`, minutes: 8,
      problem: `داخل BIN فقط بایت است. مکان رأس ۱۷ دقیقاً کجاست؟ و اگر مکان و نرمال «درهم» (interleaved) ذخیره شده باشند؟`,
      options: [
        `<b>خودمان بایت‌ها را بخوانیم:</b> <code>offset + i * 12</code>. برای فایل‌های درهم (stride ۲۴) یا عددهای ۱۶ بیتی نرمال‌شده غلط می‌شود.`,
        `<b>accessor:</b> هر ویژگی رأس یک accessor دارد (نوع، تعداد، offset)، و bufferView فاصله‌ی بین عنصرها (<code>byteStride</code>) را می‌دهد. کتابخانه همه‌ی این‌ها را یک‌جا حل می‌کند: <code>AsVector3Array()</code>.`
      ],
      choice: `گزینه‌ی دوم. ما فقط «کدام ویژگی» را می‌گوییم: <code>POSITION</code>، <code>NORMAL</code>، <code>TEXCOORD_0</code>. ویژگی اختیاری ممکن است نباشد؛ <code>null</code> یعنی «فایل نگفته». ⚠ <b>مختصات بافت:</b> در glTF نقطه‌ی (۰،۰) گوشه‌ی بالا-چپ تصویر است (مشخصات Khronos)، ولی بافت‌های ما از پایین شروع می‌شوند؛ پس <code>v</code> را <code>1 − v</code> می‌کنیم.`,
      code: [
        { file: 'GltfMesh.cs', place: `فایل تازه: app/TreeMaker.Core/Models/GltfMesh.cs، ابتدای <code>AddPrimitive</code>`, src: dd(`if (primitive.GetVertexAccessor("POSITION") is not { } positionAccessor) return; // no positions, nothing to draw
var pos = positionAccessor.AsVector3Array();
var nor = primitive.GetVertexAccessor("NORMAL")?.AsVector3Array(); // null: the file did not say
var uv = primitive.GetVertexAccessor("TEXCOORD_0")?.AsVector2Array();
uint first = (uint)(v.Count / MeshData.FloatsPerVertex); // other primitives came before: our indices start here`), why: `<code>first</code> برای وقتی است که چند primitive یک فهرست رأس مشترک بسازند: ایندکس‌های دومی باید از «اولین رأس خودش» شروع شوند.` },
        { file: 'GltfMesh.cs', place: `داخل <code>AddPrimitive</code>، تابع محلی`, src: dd(`uint Add(int k, Vector3 n) // one GPU vertex: position, normal, uv
{
    var t = uv is null ? Vector2.Zero : uv[k];
    v.AddRange([pos[k].X, pos[k].Y, pos[k].Z, n.X, n.Y, n.Z, t.X, 1f - t.Y]); // glTF puts uv (0,0) at the TOP left; our textures start at the bottom
    return (uint)(v.Count / MeshData.FloatsPerVertex - 1);
}`), why: `همان ۸ عدد درس ۲۴. شماره‌ی رأس = تعداد رأس‌ها تا اینجا منهای ۱ (مثل <code>ObjMesh.AddVertex</code>).` }
      ],
      see: `تست‌ها: مثلث کامل ← ۳ رأس و ۸ عدد؛ <code>v</code> برعکس می‌شود؛ بافر درهم (stride ۲۴) نرمال رأس دوم را درست می‌خواند؛ UV نرمال‌شده‌ی <code>UNSIGNED_SHORT</code> (۶۵۵۳۵ ← ۱). 🧪 جهش: حذف <code>1f -</code> ← ۲ تست افتاد.`,
      errors: [`بافت وارونه می‌افتد ← <code>1 − v</code> فراموش شده.`, `<code>NullReferenceException</code> روی نرمال ← ویژگی اختیاری را بدون <code>?.</code> گرفته‌ای.`],
      widgets: ['accessorSim', 'guess44a']
    },
    {
      title: `ایندکس، نوع primitive و نرمالِ گم‌شده`, minutes: 7,
      problem: `primitive می‌تواند مثلث، نوار مثلث (strip)، بادبزن، خط یا نقطه باشد؛ ایندکس هم می‌تواند نباشد. و گاهی نرمال هم نیست.`,
      options: [
        `<b>خودمان برای هر نوع کد بنویسیم</b> (strip هر مثلث دوم وارونه است!).`,
        `<b><code>GetTriangleIndices()</code>:</b> ایندکس نبودن، strip و fan را به مثلث تبدیل می‌کند (جهت‌ها را درست می‌کند)؛ برای خط و نقطه چیزی نمی‌دهد. و بدون نرمال، مشخصات «نرمال تخت» می‌خواهد: هر مثلث رأس‌های خودش.`
      ],
      choice: `گزینه‌ی دوم. نرمال تخت یعنی هر مثلث ۳ رأس مستقل (مثل مکعب ۲۴ رأسی درس ۴۳). ⚠ ما نرمال نرم نمی‌سازیم؛ مشخصات صریحاً تخت می‌خواهد. تباهیده‌ها (مثلث با مساحت صفر) <code>UnitY</code> می‌گیرند، نه <code>NaN</code>.`,
      code: [
        { file: 'GltfMesh.cs', place: `ادامه‌ی <code>AddPrimitive</code>`, src: dd(`if (nor is not null)
{
    for (int k = 0; k < pos.Count; k++) Add(k, nor[k]);
    foreach (var (a, b, c) in primitive.GetTriangleIndices()) indices.AddRange([first + (uint)a, first + (uint)b, first + (uint)c]);
}
else
    foreach (var (a, b, c) in primitive.GetTriangleIndices()) // no normals: the spec asks for flat ones, so each triangle owns its 3 vertices
    {
        var n = Vector3.Cross(pos[b] - pos[a], pos[c] - pos[a]);
        n = n.LengthSquared() < 1e-12f ? Vector3.UnitY : Vector3.Normalize(n);
        indices.AddRange([Add(a, n), Add(b, n), Add(c, n)]);
    }`), why: `با نرمال: رأس‌ها یک‌بار ساخته و ایندکس‌ها فقط جابه‌جا می‌شوند (جوش). بدون نرمال: ضرب خارجی دو ضلع. ترتیب ضرب مهم است (پادساعتگرد ← بیرون).` }
      ],
      see: `تست‌ها: بدون ایندکس ← <code>[0,1,2]</code>؛ strip چهار رأسی ← هر دو مثلث رو به +Z؛ بدون نرمال ← ۶ رأس برای دو مثلث؛ حالت نقطه (<code>mode:0</code>) ← «The file has no triangles.». 🧪 جهش: جای ضرب خارجی عوض ← ۲ تست افتاد؛ حذف <code>first +</code> ← فقط تست «دو primitive با نرمال» افتاد (اولین تست دو primitive بدون نرمال این را نمی‌گرفت؛ تست دوم را به همین دلیل نوشتم).`,
      errors: [`مدل «بی‌روی» دیده می‌شود ← ترتیب ضرب خارجی برعکس است.`, `رأس‌های primitive دوم به مدل اول می‌چسبند ← <code>first</code> جمع نشده.`],
      widgets: ['guess44b']
    },
    {
      title: `فایل بد: اعتبارسنجی سخت‌گیر و «همه یا هیچ»`, minutes: 4,
      problem: `GLB از اینترنت می‌آید. اگر خراب یا نیمه‌کاره باشد برنامه نباید بترکد.`,
      options: [
        `<b>هر استثنا را بگیر</b> (<code>catch (Exception)</code>): کار می‌کند ولی باگ برنامه‌ی خودمان را هم قورت می‌دهد.`,
        `<b>فقط خانواده‌ی خطای کتابخانه و I/O:</b> <code>ModelException</code> (ریشه‌ی <code>SchemaException</code> و هم‌خانواده‌ها) و <code>IOException</code>. حالت <code>Strict</code> هر قاعده‌ی شکسته را استثنا می‌کند.`
      ],
      choice: `گزینه‌ی دوم؛ حالت پیش‌فرض هم <code>Strict</code> است ولی نوشتنش صریح می‌کند «چه می‌خواهیم». اشتباه اولم: <code>catch</code> را حدس زدم (ArgumentException و…) و آزمون دیدم کتابخانه <code>SchemaException</code> می‌اندازد؛ نوع‌ها را با اجرای واقعی پیدا کردم، نه از حافظه.`,
      code: [
        { file: 'GltfMesh.cs', place: `متد <code>FromGlb</code>`, src: dd(`try
{
    var model = ModelRoot.ReadGLB(glb, new ReadSettings { Validation = ValidationMode.Strict }); // any rule broken in the file throws
    var vertices = new List<float>();
    var indices = new List<uint>();
    foreach (var mesh in model.LogicalMeshes)
        foreach (var primitive in mesh.Primitives) AddPrimitive(primitive, vertices, indices);
    if (indices.Count == 0) return new ModelResult(null, "The file has no triangles.");
    return new ModelResult(ObjMesh.FitToHeight(new MeshData(vertices.ToArray(), indices.ToArray()), height), null);
}
catch (Exception e) when (e is ModelException or IOException)
{
    return new ModelResult(null, $"Not a valid .glb file: {e.Message}"); // all or nothing, like ObjParser
}`), why: `همان <code>ModelResult</code> و <code>FitToHeight</code> درس ۴۳. خروجی: مش یا پیام، هرگز استثنا.` }
      ],
      see: `build سبز و <b>۳۰۹ تست</b> (۲۹۴ + ۱۵). فایل ۴ بایتی، فایل خالی، فایل نیمه، و ایندکس بیرون از دامنه (<code>7</code> برای ۳ رأس) همه پیام می‌دهند و مش <code>null</code> است. 🧪 جهش: حذف <code>ModelException</code> از فیلتر ← ۴ تست افتاد. ⚠ فقط GLBهای دست‌ساز تست شد؛ فایل واقعی Blender/Sketchfab نه.`,
      errors: [`استثنای <code>SchemaException</code> بیرون می‌افتد ← فیلتر <code>catch</code> ناقص است.`],
      widgets: [], safe: true
    }
  ],
  exercise: {
    title: `تمرین: بدون UV چه می‌شود؟`,
    task: `قبل از نوشتن تست حدس بزن: اگر فایل <code>TEXCOORD_0</code> نداشته باشد، <code>u</code> و <code>v</code> رأس اول چند است؟ بعد تست بنویس و حدس خودت را با آن بسنج.`,
    hints: [
      `برای primitive بدون UV خط <code>t = Vector2.Zero</code> اجرا می‌شود.`,
      `بعد از آن <code>1f - t.Y</code> هم اجرا می‌شود.`,
      `رأس اول: <code>Vertices[6]</code> = u و <code>Vertices[7]</code> = v.`
    ],
    answerFile: 'GltfMeshTests.cs',
    answer: dd(`
[Fact]
public void E44_NoUv_GivesZeroU()
{
    var glb = GlbBuilder.OneMesh("""{"bufferView":0,"componentType":5126,"count":3,"type":"VEC3","min":[0,0,0],"max":[1,1,0]}""", """{"buffer":0,"byteOffset":0,"byteLength":36}""", """{"attributes":{"POSITION":0}}""", GlbBuilder.Floats(Tri));
    var m = GltfMesh.FromGlb(new MemoryStream(glb), 1f).Mesh!;
    Assert.Equal(0f, m.Vertices[6]);
    Assert.Equal(1f, m.Vertices[7]);
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود. نکته: v برابر ۱ است، نه ۰ (برعکس‌کردن روی پیش‌فرض هم اجرا می‌شود). بی‌ضرر است چون بافتی نیست، ولی با <code>ObjMesh</code> (که (۰،۰) می‌دهد) یکی نیست؛ ⚠ عمداً دست نزدم تا در درس دیده شود.`
  },
  quiz: [
    { q: `مختصات بافت (۰،۰) در glTF کجاست؟`, o: [`گوشه‌ی بالا-چپ تصویر؛ پس برای OpenGL <code>v</code> را <code>1 − v</code> می‌کنیم`, `گوشه‌ی پایین-چپ، مثل OpenGL`, `وسط تصویر`], a: 0, e: `مشخصات glTF: مبدأ بالا-چپ. OpenGL ردیف اول داده را پایین تصویر می‌گذارد؛ بدون برعکس‌کردن، بافت وارونه است.` },
    { q: `چرا <code>AsVector3Array()</code> بهتر از <code>BitConverter</code> با <code>offset + i * 12</code> است؟`, o: [`فاصله‌ی عنصرها (<code>byteStride</code>)، نرمال‌سازی و نوع عدد را رعایت می‌کند`, `چون سریع‌تر است`, `چون BitConverter در net11 نیست`], a: 0, e: `در بافر درهم هر رأس ۲۴ بایت است، نه ۱۲؛ همین خطا را تست «InterleavedBuffer» می‌گیرد.` },
    { q: `فایل بدون <code>NORMAL</code> را مشخصات glTF چه می‌خواهد؟`, o: [`نرمال تخت: هر مثلث نرمال خودش (پس رأس‌ها مستقل)`, `نرمال نرم (میانگین سطوح)`, `خطا و رد فایل`], a: 0, e: `«When normals are not specified, the mesh primitive has implicit flat normals.» پس دو مثلث = ۶ رأس.` }
  ],
  summary: [
    `<b>GLB:</b> سرآغاز + تکه‌ی JSON + تکه‌ی BIN؛ همه مضرب ۴. JSON می‌گوید داده کجاست، BIN خودِ بایت‌هاست.`,
    `<b>Accessor:</b> «چه ویژگی‌ای، چند تا، با چه فاصله‌ای». کتابخانه رمزگشایی می‌کند؛ ما نگاشت به ۸ عدد را می‌نویسیم و <code>v</code> را برعکس می‌کنیم.`,
    `<b>ایندکس و نرمال:</b> <code>GetTriangleIndices</code> نوع‌ها را یکی می‌کند؛ بدون نرمال ← تخت.`,
    `<b>خطا:</b> <code>ModelException</code> و <code>IOException</code> ← پیام؛ مدل قبلی می‌ماند.`
  ],
  next: `درس ۴۵: glTF (۲) — درخت نودها (مکان‌دهی با ماتریس جهانی، ماتریس نرمال، نودِ آینه‌ای) و اتصال به «Open model...» با <code>ModelLoader</code> برای هر دو فرمت.`,
  commit: `lesson-44: GltfMesh (SharpGLTF.Core 1.0.7: accessors to 8-float MeshData, uv flip, flat normals, strict validation), GlbBuilder test helper, 309 tests`,
  tag: 'lesson-44-done',
  verify: [['ok', `✅ build ۰ خطا/۰ هشدار؛ ۳۰۹ تست سبز`], ['ok', `✅ جهش‌ها: حذف <code>1f -</code>، جابه‌جایی ضرب خارجی، حذف <code>first +</code>، حذف <code>ModelException</code> ← تست افتاد`], ['ok', `✅ نوع استثناهای کتابخانه با اجرای واقعی پیدا شد (<code>SchemaException</code>)؛ حقایق glTF (GLB، stride مضرب ۴، نرمال تخت، مبدأ UV، جهت برای دترمینان منفی) از متن مشخصات Khronos در GitHub خوانده شد`], ['warn', `⚠ <b>فقط GLBهای دست‌ساز در تست</b>؛ فایل واقعی (Blender، Sketchfab) و رسم روی ویندوز دیده نشد`], ['warn', `⚠ پشتیبانی نشده: <code>.gltf</code> متنی با فایل‌های بیرونی، فشرده‌سازی Draco/meshopt، sparse accessor، اسکلت، morph، متریال و بافت`], ['warn', `⚠ صفحه‌ی HTML مشخصات در registry.khronos.org از این محیط باز نشد (Cloudflare)؛ همان متن از مخزن رسمی KhronosGroup/glTF خوانده شد`]],
  sources: [
    [`glTF 2.0 Specification (Specification.adoc) — KhronosGroup/glTF`, `https://github.com/KhronosGroup/glTF/blob/main/specification/2.0/Specification.adoc`, 'ok'],
    [`SharpGLTF — مخزن و README (MIT)`, `https://github.com/vpenades/SharpGLTF`, 'ok'],
    [`SharpGLTF.Core 1.0.7 — NuGet (nuspec، وابستگی‌ها)`, `https://www.nuget.org/packages/SharpGLTF.Core/1.0.7`, 'ok'],
    [`GLB — ساختار فایل باینری (بخش Binary glTF Layout در مشخصات)`, `https://github.com/KhronosGroup/glTF/blob/main/specification/2.0/Specification.adoc#binary-gltf-layout`, 'ok']
  ]
},
{
  id: 45, title: `glTF (۲): درخت نودها، ماتریس نرمال، نودِ آینه‌ای و «Open model» برای دو فرمت`, minutes: 25, safeAfter: 3,
  hook: `یک فایل glTF فقط «مش‌ها» نیست؛ درختی از <b>نودها</b> است و هر نود مش را جایی می‌گذارد. اگر نودها را نادیده بگیریم، درخت‌ها همه روی هم می‌افتند یا وارونه می‌شوند. امروز نودها را قدم‌به‌قدم می‌خوانیم و دکمه‌ی «Open model...» هم <code>.obj</code> را می‌فهمد هم <code>.glb</code> را. اول ببین ضرب ماتریس‌های والد و فرزند چه می‌کند.`,
  hookWidget: 'nodeTreeSim',
  recap: `درس ۴۴ را مرور کن: ۱) <code>GltfMesh.FromGlb</code> مش یا پیام می‌دهد. ۲) بدون <code>NORMAL</code> نرمال تخت. ۳) <code>v</code> برعکس می‌شود. <details><summary>و از درس ۴۱</summary>ماتریس نرمال با بردار سطری = <b>وارون و سپس ترانهاده</b>.</details>`,
  steps: [
    {
      title: `درخت نودها: هر نود مش را «یک بار» می‌کشد`, minutes: 6,
      problem: `در درس ۴۴ همه‌ی <code>LogicalMeshes</code> را گرفتیم. ولی مشی که هیچ نودی به آن اشاره نکند در صحنه نیست، و مشی که دو نود به آن اشاره کنند دو بار کشیده می‌شود، هر بار جای خودش.`,
      options: [
        `<b>همه‌ی مش‌های فایل را بگیر:</b> ساده؛ مش‌های بی‌استفاده هم می‌آیند، نمونه‌ها (instances) فقط یک بار، و جابه‌جایی نودها نادیده است.`,
        `<b>صحنه‌ی پیش‌فرض ← نودها ← <code>WorldMatrix</code>:</b> هر نودی که مش دارد، با ماتریس جهانی‌اش (ضرب زنجیره‌ی والدها) رسم می‌شود. فایل بدون صحنه‌ی پیش‌فرض: اولین صحنه.`
      ],
      choice: `گزینه‌ی دوم. <code>VisualChildren</code> فرزندان نود را می‌دهد و بازگشت ساده است (درخت چرخه ندارد؛ اعتبارسنجی Strict تضمین می‌کند). ⚠ فقط نودهای <b>مش‌دار</b> کشیده می‌شوند؛ دوربین، نور، اسکلت (skin) و انیمیشن نادیده‌اند.`,
      code: [
        { file: 'GltfMesh.cs', place: `متد <code>FromGlb</code>، به‌جای حلقه‌ی <code>LogicalMeshes</code> درس ۴۴`, src: dd(`var scene = model.DefaultScene ?? model.LogicalScenes.FirstOrDefault();
if (scene is null) return new ModelResult(null, "The file has no scene.");
var vertices = new List<float>();
var indices = new List<uint>();
void Visit(Node node) // a mesh is drawn once PER NODE that uses it, placed by that node's world matrix
{
    if (node.Mesh is { } mesh)
        foreach (var primitive in mesh.Primitives) AddPrimitive(primitive, node.WorldMatrix, vertices, indices);
    foreach (var child in node.VisualChildren) Visit(child);
}
foreach (var root in scene.VisualChildren) Visit(root);`), why: `تابع محلی بازگشتی است. <code>AddPrimitive</code> یک پارامتر تازه گرفت: ماتریس جهانی.` }
      ],
      see: `تست‌ها: دو نود با یک مش، دومی ۲ بالاتر ← مدل ۳ بلند و پایین دومی روی ۲؛ فرزند با ۱ زیر والد با ۵ ← ۶ (زنجیره ضرب شد)؛ مشی که نودی به آن اشاره نمی‌کند ← کشیده نمی‌شود.`,
      errors: [`همه‌ی قطعه‌های مدل روی هم افتاده‌اند ← <code>WorldMatrix</code> به <code>AddPrimitive</code> نرسیده.`],
      widgets: []
    },
    {
      title: `مکان و نرمال: دو ماتریس متفاوت`, minutes: 7,
      problem: `مکان‌ها را با ماتریس جهانی می‌بریم. نرمال‌ها را هم همان‌طور؟ اگر نود کشیده شده باشد (مثلاً مقیاس ۲ روی X) نرمال دیگر بر سطح عمود نیست.`,
      options: [
        `<b>نرمال هم با همان ماتریس:</b> برای جابه‌جایی و چرخش درست است؛ برای مقیاس ناهمسان نرمال‌ها کج می‌شوند و نور غلط می‌افتد.`,
        `<b>ماتریس نرمال:</b> وارون، سپس ترانهاده (همان فرمول درس ۴۱). بعد دوباره <code>Normalize</code> تا طول ۱ بماند.`
      ],
      choice: `گزینه‌ی دوم. با <code>System.Numerics</code> (نه OpenTK) چون کتابخانه همین نوع را می‌دهد؛ قاعده یکی است. ماتریس بی‌وارون (مقیاس صفر) یعنی نود «پهن‌شده» و چیزی برای دیدن نیست: رد می‌شود، نه <code>NaN</code>.`,
      code: [
        { file: 'GltfMesh.cs', place: `ابتدای <code>AddPrimitive</code> (پس از پارامتر <code>world</code>)`, src: dd(`if (!Matrix4x4.Invert(world, out var inverse)) return; // squashed flat by a zero scale: nothing to see
var normalMatrix = Matrix4x4.Transpose(inverse); // inverse, then transpose: right even for a stretched node (lesson 41)
bool mirrored = world.GetDeterminant() < 0; // a negative scale turns the triangles inside out
var pos = positionAccessor.AsVector3Array().Select(p => Vector3.Transform(p, world)).ToArray();
var nor = primitive.GetVertexAccessor("NORMAL")?.AsVector3Array().Select(n => Vector3.Normalize(Vector3.TransformNormal(n, normalMatrix))).ToArray(); // null: the file did not say`), why: `<code>Transform</code> نقطه را با جابه‌جایی می‌برد؛ <code>TransformNormal</code> جهت را (بدون جابه‌جایی). از اینجا به بعد <code>pos</code> در فضای جهان است و ضرب خارجی بی‌نرمال هم درست می‌شود.` }
      ],
      see: `تست‌ها: چرخش ۹۰° حول X ← نرمال <code>(0,0,1)</code> به <code>(0,−1,0)</code>؛ مقیاس <code>(2,1,1)</code> و نرمال <code>(1,1,0)/√2</code> ← <code>(0.447, 0.894, 0)</code> (ضرب ساده <code>0.894, 0.447</code> می‌داد)؛ مقیاس صفر ← «The file has no triangles.». 🧪 جهش: نرمال با <code>world</code> ← تست مقیاس افتاد؛ حذف ترانهاده ← تست چرخش افتاد (تست مقیاس نه: ماتریس مورب متقارن است).`,
      errors: [`روشنایی مدل کشیده‌شده «پلاستیکی» و کج است ← نرمال با ماتریس مدل ضرب شده.`],
      widgets: ['normalSim45']
    },
    {
      title: `نودِ آینه‌ای: دترمینان منفی و جهت مثلث`, minutes: 6,
      problem: `مقیاس <code>(−1, 1, 1)</code> مدل را آینه می‌کند. مکان‌ها درست‌اند، ولی «پادساعتگرد» ساعتگرد می‌شود و رو و پشت مثلث‌ها جابه‌جا می‌شود.`,
      options: [
        `<b>Culling را خاموش کنیم:</b> هر دو روی مثلث دیده می‌شوند؛ ولی نور و سایه (نرمال) همچنان وارونه می‌ماند و هزینه‌ی رسم دو برابر می‌شود.`,
        `<b>دترمینان منفی ← دو گوشه را جابه‌جا کن:</b> مشخصات glTF همین را می‌گوید: جهت روی‌ها با دترمینان ماتریس جهانی نود تعیین می‌شود.`
      ],
      choice: `گزینه‌ی دوم: <code>(a, c, b)</code> به‌جای <code>(a, b, c)</code>. بعد از آن، هم نرمال تخت (از ضرب خارجی) هم جهت رو درست است.`,
      code: [
        { file: 'GltfMesh.cs', place: `<code>AddPrimitive</code>، پیش از ساخت ایندکس‌ها`, src: dd(`var triangles = primitive.GetTriangleIndices().Select(t => mirrored ? (t.A, t.C, t.B) : (t.A, t.B, t.C)); // swap two corners: the front face stays the front
if (nor is not null)
{
    for (int k = 0; k < pos.Length; k++) Add(k, nor[k]);
    foreach (var (a, b, c) in triangles) indices.AddRange([first + (uint)a, first + (uint)b, first + (uint)c]);
}`), why: `<code>triangles</code> تنبل است (LINQ): هر دو شاخه (با و بی نرمال) از همین ترتیب می‌خوانند.` }
      ],
      see: `تست: مثلث CCW با مقیاس <code>(−1,1,1)</code> و بدون نرمال ← نرمال تخت هنوز <code>+Z</code>. 🧪 جهش: حذف جابه‌جایی ← تست افتاد.`,
      errors: [`مدل آینه‌ای «توخالی» دیده می‌شود (فقط داخلش) ← دترمینان منفی نادیده مانده.`],
      widgets: ['mirrorSim']
    },
    {
      title: `<code>ModelLoader</code>: یک در برای همه‌ی فرمت‌ها`, minutes: 6,
      problem: `حالا دو خواننده داریم. دکمه‌ی «Open model...» کدام را صدا بزند؟ و خواندن فایل بزرگ نباید پنجره را قفل کند.`,
      options: [
        `<b><code>if</code> در <code>LoadModelAsync</code>:</b> ViewModel فرمت‌ها را می‌شناسد؛ فرمت سوم یعنی دست‌زدن دوباره به ViewModel.`,
        `<b>کلاس <code>ModelLoader</code> در Core:</b> پسوند را می‌بیند و خواننده را برمی‌گزیند؛ ViewModel فقط <code>LoadAsync</code> را صدا می‌زند. فایل نوع ناشناخته <b>اصلاً خوانده نمی‌شود</b>.`
      ],
      choice: `گزینه‌ی دوم (باز برای افزودن، بسته برای تغییر؛ درس ۱۹). انتظار دیسک <code>async</code> است (درس ۳۸) ولی <b>تجزیه</b> کار پردازنده است؛ <code>async</code> آن را از نخ UI بیرون نمی‌برد، <code>Task.Run</code> می‌برد. ⚠ <code>Task.Run</code> درون کتابخانه‌ی Core است؛ برای فایل‌های کوچک سربار دارد ولی ساده است.`,
      code: [
        { file: 'ModelLoader.cs', place: `فایل تازه: app/TreeMaker.Core/Models/ModelLoader.cs`, src: dd(`var extension = Path.GetExtension(path).ToLowerInvariant(); // check BEFORE reading: an .fbx is never worth the disk
switch (extension)
{
    case ".obj":
        var text = await File.ReadAllTextAsync(path, ct); // the disk wait is async (lesson 38)
        return await Task.Run(() => ObjMesh.FromText(text, height), ct); // parsing is CPU work: off the UI thread
    case ".glb":
        var bytes = await File.ReadAllBytesAsync(path, ct);
        return await Task.Run(() => GltfMesh.FromGlb(new MemoryStream(bytes), height), ct);
    default:
        return new ModelResult(null, $"Unsupported file type \\"{extension}\\": open a .obj or .glb file.");
}`), why: `پسوند با حروف کوچک مقایسه می‌شود (<code>.GLB</code> هم کار کند). فایل ناشناخته پیام می‌دهد.` },
        { file: 'SceneViewModel.cs', place: `<code>LoadModelAsync</code>، به‌جای <code>ObjMesh.FromText</code>`, src: dd(`var result = await ModelLoader.LoadAsync(path, height: 2f, ct); // .obj or .glb; a ViewModel: no ConfigureAwait(false) (lesson 38)`), why: `بقیه‌ی متد (همه یا هیچ، پیام‌ها، لغو) دست‌نخورده ماند.` },
        { file: 'MainWindow.xaml.cs', place: `<code>OnOpenModel</code>`, src: dd(`var dialog = new Microsoft.Win32.OpenFileDialog { Filter = ModelLoader.DialogFilter }; // a dialog is View business`), why: `فیلتر دیالوگ هم از Core می‌آید تا با فرمت‌های پشتیبانی‌شده یکی بماند.` }
      ],
      see: `build سبز (WPF: ۰ هشدار) و <b>۳۲۱ تست</b>: پسوند با هر حالت حروف؛ <code>.fbx</code> ناموجود ← پیام (فایل خوانده نشد)؛ GLB از راه ViewModel مدل را جایگزین می‌کند؛ GLB خراب مدل قبلی را نگه می‌دارد؛ لغو ← «Open cancelled.». ⚠ <b>دیالوگ و رسم روی ویندوز دیده نشد.</b>`,
      errors: [`دیالوگ فقط <code>.obj</code> نشان می‌دهد ← <code>Filter</code> هنوز رشته‌ی قدیمی است.`],
      widgets: ['guess45a'], safe: true
    }
  ],
  exercise: {
    title: `تمرین: یک مش، دو نود`,
    task: `تستی بنویس که ثابت کند دو نودی که به یک مش اشاره می‌کنند، مدل را با ۶ رأس می‌سازند (نه ۳).`,
    hints: [
      `<code>GlbBuilder.Scene(nodes, roots, meshes, positions, normals)</code> یک مثلث با نرمال در بافر دارد.`,
      `گره‌ها: <code>{"mesh":0},{"mesh":0,"translation":[2,0,0]}</code> و ریشه‌ها <code>"0,1"</code>.`,
      `<code>FromGlb(new MemoryStream(glb), 1f).Mesh!.VertexCount</code>`
    ],
    answerFile: 'GltfSceneTests.cs',
    answer: dd(`
[Fact]
public void E45_TwoNodesOneMesh_DrawTwice()
{
    var glb = GlbBuilder.Scene("""{"mesh":0},{"mesh":0,"translation":[2,0,0]}""", "0,1", """{"primitives":[{"attributes":{"POSITION":0,"NORMAL":1}}]}""", Tri, [0, 0, 1, 0, 0, 1, 0, 0, 1]);
    Assert.Equal(6, GltfMesh.FromGlb(new MemoryStream(glb), 1f).Mesh!.VertexCount);
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.`
  },
  quiz: [
    { q: `چرا نرمال را با <code>WorldMatrix</code> ضرب نمی‌کنیم؟`, o: [`با مقیاس ناهمسان نرمال بر سطح عمود نمی‌ماند؛ ماتریس نرمال (وارون، ترانهاده) لازم است`, `چون نرمال مکان ندارد و ضرب‌پذیر نیست`, `چون <code>System.Numerics</code> اجازه نمی‌دهد`], a: 0, e: `همان قاعده‌ی درس ۴۱. فقط برای چرخش و مقیاس یکنواخت، ضرب ساده هم درست درمی‌آید.` },
    { q: `نود با مقیاس <code>(−1, 1, 1)</code> چه مشکلی برای مثلث‌ها می‌سازد و راه‌حل چیست؟`, o: [`جهت پادساعتگرد وارونه می‌شود؛ دو گوشه را جابه‌جا می‌کنیم (دترمینان منفی)`, `مکان‌ها غلط می‌شوند؛ مقیاس را قدرمطلق می‌کنیم`, `هیچ مشکلی؛ GPU خودش درست می‌کند`], a: 0, e: `مشخصات glTF: جهت روی‌ها با دترمینان ماتریس جهانی تعیین می‌شود. GPU فقط ترتیب رأس‌ها را می‌بیند.` },
    { q: `<code>await File.ReadAllBytesAsync</code> چرا برای تجزیه‌ی فایل بزرگ کافی نیست؟`, o: [`فقط انتظار دیسک را آزاد می‌کند؛ تجزیه کار پردازنده است و باید به <code>Task.Run</code> برود`, `چون ReadAllBytesAsync همزمان است`, `چون استثنا می‌اندازد`], a: 0, e: `async یعنی «وقتی منتظرم، نخ را نگه نمی‌دارم»؛ نه «کار پردازنده را جای دیگر می‌برم».` }
  ],
  summary: [
    `<b>نود:</b> هر نود مش‌دار مش را با <code>WorldMatrix</code> خودش می‌کشد؛ مش بی‌نود دیده نمی‌شود.`,
    `<b>نرمال:</b> ماتریس نرمال (وارون، ترانهاده) + <code>Normalize</code>.`,
    `<b>آینه:</b> دترمینان منفی ← دو گوشه جابه‌جا.`,
    `<b>ModelLoader:</b> پسوند ← خواننده؛ دیسک async، تجزیه روی <code>Task.Run</code>؛ فرمت ناشناخته بی‌خواندن رد می‌شود.`
  ],
  next: `درس ۴۶: داکینگ با AvalonDock (نسخه‌ی ۵٫۱٫۰ که صریحاً net11 را پشتیبانی می‌کند): نمای اصلی به Viewport و پانل‌های قابل‌کشیدن تبدیل می‌شود، با ذخیره و بازیابی چیدمان.`,
  commit: `lesson-45: GltfMesh walks scene nodes (world matrix, normal matrix, mirrored nodes), ModelLoader (.obj/.glb by extension), Open model filter, 321 tests`,
  tag: 'lesson-45-done',
  verify: [['ok', `✅ build ۰ خطا/۰ هشدار (Core، Tests و WPF)؛ ۳۲۱ تست سبز`], ['ok', `✅ جهش‌ها: حذف جابه‌جایی آینه، نرمال با <code>world</code>، حذف ترانهاده، حذف نگهبان وارون‌ناپذیر ← تست افتاد`], ['warn', `⚠ <b>دیالوگ، رسم و ظاهر مدل‌های glTF روی ویندوز دیده نشد</b>`], ['warn', `⚠ انتقال <code>System.Numerics.Matrix4x4</code> برای ماتریس‌های واقعی با چندین سطح والد فقط با تست‌های دست‌ساز بررسی شد`], ['warn', `⚠ نمونه‌های GPU (instancing) نه: مش مشترک هر بار از نو ساخته می‌شود (درس ۵۱ به آن می‌پردازد)`]],
  sources: [
    [`glTF 2.0: Nodes and Hierarchy، جهت روی‌ها با دترمینان — KhronosGroup/glTF`, `https://github.com/KhronosGroup/glTF/blob/main/specification/2.0/Specification.adoc`, 'ok'],
    [`SharpGLTF.Core 1.0.7 — Node.WorldMatrix، VisualChildren (XML-doc بسته)`, `https://www.nuget.org/packages/SharpGLTF.Core/1.0.7`, 'ok'],
    [`Matrix4x4.Invert / GetDeterminant — Microsoft Learn`, `https://learn.microsoft.com/en-us/dotnet/api/system.numerics.matrix4x4`, 'ok'],
    [`Task.Run — Microsoft Learn`, `https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.task.run`, 'ok']
  ]
},
{
  id: 46, title: `داکینگ با AvalonDock: Viewport، پانل‌های قابل‌کشیدن و چیدمان ماندگار`, minutes: 25, safeAfter: 3,
  hook: `تا حالا همه‌ی اسلایدرها پایین پنجره چسبیده بودند. کاربر نرم‌افزارهای سه‌بعدی می‌خواهد پانل را بکشد، کنار هم تب کند، بشناور کند و دفعه‌ی بعد همان‌جا ببیند. این کار را با کتابخانه‌ی آماده (AvalonDock) می‌کنیم و در دو درس بعد خودمان مدلش را می‌سازیم تا بفهمیم زیرش چیست. اول قاعده‌های AvalonDock را امتحان کن: چه چیزی را می‌شود کجا کشید؟`,
  hookWidget: 'dockRules',
  recap: `درس ۴۵ را مرور کن: ۱) <code>ModelLoader</code> با پسوند خواننده را برمی‌گزیند. ۲) نرمال با ماتریس نرمال. ۳) دیالوگ در View است. <details><summary>و از درس ۱۴</summary>تم با <code>DynamicResource</code> عوض می‌شود؛ OpenGL رنگ پس‌زمینه را جدا می‌گیرد (<code>ScenePalette</code>).</details>`,
  steps: [
    {
      title: `انتخاب کتابخانه و pin کردن نسخه`, minutes: 5,
      problem: `داکینگ (کشیدن، تب، شناور، پنهان‌شدن خودکار، ذخیره‌ی چیدمان) کار چند ماه است. خودمان بنویسیم یا کتابخانه؟`,
      options: [
        `<b>خودمان:</b> کنترل کامل؛ ولی پنجره‌ی شناور، هدف‌های رها کردن و نقطه‌ی‌ضعف‌های WPF هزار حالت مرزی دارد.`,
        `<b>Dirkster.AvalonDock:</b> مجوز MS-PL، ۱۷۰۰+ ستاره، نسخه‌ی <b>۵٫۱٫۰</b> (۲۰۲۶-۱۱-۲۶) که در nuspec برای <code>net11.0-windows7.0</code> گروه دارد. از نسخه‌ی ۵ به چند بسته تقسیم شده: هسته، تم، و <b>serializer</b> جدا.`
      ],
      choice: `گزینه‌ی دوم برای برنامه؛ و در درس‌های ۴۷ و ۴۸ مدل خودمان را می‌سازیم تا بدانیم کتابخانه چه می‌کند (و بتوانیم آن را بسنجیم). هر سه بسته یک نسخه‌ی دقیق دارند (قاعده‌ی RULES §۴). ⚠ مجوز MS-PL: بازتوزیع کد با همان مجوز؛ پیش از انتشار تجاری متن مجوز را بخوان.`,
      code: [
        { file: 'TreeMaker.csproj', place: `فایل: app/TreeMaker/TreeMaker.csproj، داخل <code>ItemGroup</code> بسته‌ها`, src: dd(`<PackageReference Include="Dirkster.AvalonDock" Version="5.1.0" />
<PackageReference Include="Dirkster.AvalonDock.Serializer.Xml" Version="5.1.0" />
<PackageReference Include="Dirkster.AvalonDock.Themes.VS2013" Version="5.1.0" />`), why: `هسته، ذخیره‌ی چیدمان (XML) و تم تیره/روشن. با <code>dotnet add package ... --version 5.1.0</code> افزوده شد.` }
      ],
      see: `build سبز. یک تست متنی هر سه نسخه را می‌خواند: همه یکسان، سه‌قسمتی، بدون <code>*</code> (<code>AvalonDockPackages_AreAllPinnedToOneExactVersion</code>).`,
      errors: [`<code>XmlLayoutSerializer</code> پیدا نمی‌شود ← از نسخه‌ی ۵ در بسته‌ی <code>Dirkster.AvalonDock.Serializer.Xml</code> است، نه هسته (برای من هم همین شد).`],
      widgets: []
    },
    {
      title: `XAML: Viewport سند است، پارامترها «anchorable»`, minutes: 7,
      problem: `کدام بخش‌ها «سند» باشند و کدام «پانل»؟ و GL نباید ببندد یا شناور شود.`,
      options: [
        `<b>همه <code>LayoutAnchorable</code>:</b> همه را می‌شود به لبه‌ها چسباند؛ ولی «سند» مرکزی نداریم و کاربر می‌تواند Viewport را ببندد.`,
        `<b>Viewport = <code>LayoutDocument</code>، بقیه = <code>LayoutAnchorable</code>:</b> سند در قاب مرکزی می‌ماند؛ پانل‌ها کشیده، تب، پنهان و شناور می‌شوند. روی Viewport: <code>CanClose="False" CanFloat="False"</code>.`
      ],
      choice: `گزینه‌ی دوم. هر بخش <code>ContentId</code> یکتا دارد: چیدمان ذخیره‌شده پانل‌ها را با همین شناسه پیدا می‌کند. ⚠ ارث‌بری <code>DataContext</code> به پانل‌های <b>شناور</b> را روی ویندوز ندیدم؛ اگر Binding در پنجره‌ی شناور خالی ماند، <code>DataContext</code> را صریح بده.`,
      code: [
        { file: 'MainWindow.xaml', place: `فایل: app/TreeMaker/MainWindow.xaml، به‌جای <code>DockPanel</code> قدیمی (بخش سند)`, src: dd(`<avalonDock:DockingManager x:Name="Dock">
    <avalonDock:LayoutRoot>
        <avalonDock:LayoutPanel Orientation="Vertical">
            <avalonDock:LayoutDocumentPane>
                <avalonDock:LayoutDocument ContentId="viewport" Title="Viewport" CanClose="False" CanFloat="False">`), why: `<code>LayoutRoot</code> ← <code>LayoutPanel</code> (چیدمان عمودی: سند بالا، پانل‌ها پایین) ← <code>LayoutDocumentPane</code>. محتوای قبلی Viewport (Grid + GLWpfControl) همان‌طور داخلش ماند.` },
        { file: 'MainWindow.xaml', place: `همان فایل، بخش پانل‌ها`, src: dd(`<avalonDock:LayoutAnchorablePane DockHeight="260">
    <avalonDock:LayoutAnchorable ContentId="scene" Title="Scene" CanClose="False">
        <ScrollViewer VerticalScrollBarVisibility="Auto">`), why: `ردیف‌های اسلایدر قبلی (باد، مدل، تنه، سرعت، ارتفاع) در یک ScrollViewer داخل پانل «Scene» رفتند؛ <code>TreePanel</code> پانل «Tree» شد. بدون <code>DockPanel.Dock</code> (دیگر لازم نیست).` }
      ],
      see: `build سبز (WPF: ۰ هشدار) و ۳ تست متنی روی XAML: شناسه‌ها یکتا و ناتهی، Viewport بسته‌نشدنی و غیرشناور. ⚠ <b>پنجره را روی ویندوز اجرا نکردم</b>: کشیدن، تب، پنهان‌شدن، و اینکه GL داخل سند درست رسم شود هیچ‌کدام دیده نشده.`,
      errors: [`پانل با ذخیره‌ی چیدمان جا می‌افتد ← <code>ContentId</code> خالی یا تکراری است.`, `رویدادهای ماوس Viewport کار نمی‌کند ← <code>Background="Transparent"</code> روی Grid حذف شده.`],
      widgets: []
    },
    {
      title: `تم و بسته‌ی serializer`, minutes: 5,
      problem: `قاب پانل‌ها تم خودش را دارد؛ تم روشن/تیره‌ی ما (درس ۱۴) به آن نمی‌رسد. و ذخیره‌ی چیدمان کدام بسته است؟`,
      options: [
        `<b>دو تم را در XAML بگذاریم:</b> با <code>DynamicResource</code> درس ۱۴ سخت می‌شود، چون تم AvalonDock یک شیء است نه فرهنگ‌نامه‌ی ساده.`,
        `<b>در <code>ApplyTheme</code> (همان جایی که بقیه‌ی تم عوض می‌شود) یک خط:</b> <code>Dock.Theme</code> را با شیء <code>Vs2013DarkTheme</code> یا <code>Vs2013LightTheme</code> بساز.`
      ],
      choice: `گزینه‌ی دوم: یک تصمیم (<code>IsDarkTheme</code>) و سه اثر: فرهنگ‌نامه‌ی WPF، رنگ GL، و قاب داکینگ.`,
      code: [
        { file: 'MainWindow.xaml.cs', place: `دو خط اول بالای فایل؛ خط سوم داخل <code>ApplyTheme</code>`, src: dd(`using AvalonDock.Serializer.Xml;
using AvalonDock.Themes;
Dock.Theme = _vm.IsDarkTheme ? new Vs2013DarkTheme() : new Vs2013LightTheme(); // the docking chrome has its own theme (lesson 46)`), why: `نام‌فضای تم‌ها <code>AvalonDock.Themes</code> و serializer <code>AvalonDock.Serializer.Xml</code> است.` }
      ],
      see: `build سبز. ⚠ ظاهر تیره/روشن قاب دیده نشد.`,
      errors: [`<code>Vs2013DarkTheme</code> شناخته نمی‌شود ← بسته‌ی <code>Themes.VS2013</code> افزوده نشده.`],
      widgets: ['guess46a']
    },
    {
      title: `ذخیره و بازیابی چیدمان (با راه‌ی بازگشت)`, minutes: 8,
      problem: `کاربر چیدمانش را می‌چیند و برنامه را می‌بندد. دفعه‌ی بعد؟ و اگر فایل قدیمی یا خراب بود؟`,
      options: [
        `<b>فقط ذخیره و بارگذاری:</b> فایل خراب یا پانلی که نسخه‌ی بعد حذف شده برنامه را باز نمی‌گذارد یا چیدمان تهی می‌دهد.`,
        `<b>پیش از هر بارگذاری، چیدمان XAML را نگه دار:</b> فایل خراب ← بازگشت به آن؛ دکمه‌ی «Reset layout» هم همین را می‌کند.`
      ],
      choice: `گزینه‌ی دوم: همان اصل «همه یا هیچ» و «فایل بد برنامه را نمی‌ترکاند» درس‌های ۳۶ تا ۴۳. ذخیره در <code>Closing</code> با فیلتر خطای ورودی/خروجی (از دست رفتن چیدمان ارزش ترکیدن موقع بستن را ندارد). ⚠ نوع استثنای <code>Deserialize</code> برای XML خراب را آزمایش نکردم؛ فیلتر (<code>XmlException</code>، <code>InvalidOperationException</code>) حدس معقول است، نه تأییدشده.`,
      code: [
        { file: 'MainWindow.xaml.cs', place: `کلاس <code>MainWindow</code>`, src: dd(`private void RestoreLayout()
{
    _defaultLayout = SerializeLayout(); // taken BEFORE anything is restored: this is the layout the XAML wrote
    if (!File.Exists(_layoutFile)) return;
    try { new XmlLayoutSerializer(Dock).Deserialize(_layoutFile); }
    catch (Exception e) when (e is IOException or XmlException or InvalidOperationException) { ResetLayout(); } // an old or damaged file must never stop the app from opening
}

private void ResetLayout()
{
    using var stream = new MemoryStream(_defaultLayout);
    new XmlLayoutSerializer(Dock).Deserialize(stream);
}`), why: `<code>_defaultLayout</code> بایت‌های XML چیدمان اولیه است. کتابخانه فقط overloadهای <code>Stream</code> و مسیر فایل دارد، پس رشته نمی‌شود.` },
        { file: 'MainWindow.xaml.cs', place: `همان کلاس`, src: dd(`private void SaveLayout()
{
    try { Directory.CreateDirectory(Path.GetDirectoryName(_layoutFile)!); new XmlLayoutSerializer(Dock).Serialize(_layoutFile); }
    catch (Exception e) when (e is IOException or UnauthorizedAccessException) { } // losing a layout is not worth a crash on exit
}`), why: `مسیر: <code>%AppData%\\TreeMaker\\layout.xml</code>. در سازنده: <code>Closing += ... SaveLayout()</code> و <code>RestoreLayout()</code>.` }
      ],
      see: `build سبز. ⚠ <b>ذخیره، بازیابی و «Reset layout» روی ویندوز اجرا نشد.</b> در درس‌های ۴۷ و ۴۸ همین رفتار را روی مدل خودمان تست‌پذیر می‌نویسیم: فایل خراب، پانل حذف‌شده، پانل تازه.`,
      errors: [`دکمه‌ی Reset کار نمی‌کند ← <code>_defaultLayout</code> بعد از بارگذاری گرفته شده.`, `چیدمان ذخیره‌شده پانل نو را ندارد ← ⚠ رفتار AvalonDock برای <code>ContentId</code>ِ بی‌جفت را آزمایش نکردم.`],
      widgets: ['order46'], safe: true
    }
  ],
  exercise: {
    title: `تمرین: هر پانل عنوان دارد`,
    task: `تستی بنویس که ثابت کند هر <code>LayoutAnchorable</code> در <code>MainWindow.xaml</code> ویژگی <code>Title</code> دارد.`,
    hints: [
      `متن فایل: <code>File.ReadAllText(Path.Combine(XamlResourceTests.AppDir(), "MainWindow.xaml"))</code>`,
      `الگو: <code>@"&lt;avalonDock:LayoutAnchorable\\s[^&gt;]*&gt;"</code>`,
      `<code>Assert.All(...)</code> روی هر تکه.`
    ],
    answerFile: 'DockingXamlTests.cs',
    answer: dd(`
[Fact]
public void E46_EveryAnchorableHasATitle()
{
    var xaml = File.ReadAllText(Path.Combine(XamlResourceTests.AppDir(), "MainWindow.xaml"));
    var anchorables = Regex.Matches(xaml, @"<avalonDock:LayoutAnchorable\\s[^>]*>").Select(m => m.Value);
    Assert.All(anchorables, a => Assert.Contains("Title=\\"", a));
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.`
  },
  quiz: [
    { q: `کدام را می‌شود به لبه‌ی <code>DockingManager</code> چسباند و خودکار پنهان کرد؟`, o: [`فقط <code>LayoutAnchorable</code>`, `فقط <code>LayoutDocument</code>`, `هر دو`], a: 0, e: `ویکی AvalonDock: سند فقط در <code>LayoutDocumentPane</code> می‌نشیند و پنهان‌شدن/لبه‌چسبانی ندارد؛ anchorable دارد.` },
    { q: `چرا پیش از بازیابی، چیدمان XAML را نگه می‌داریم؟`, o: [`تا فایل خراب یا دکمه‌ی Reset بتواند به چیدمان اولیه برگردد`, `چون Serialize بدون آن کار نمی‌کند`, `برای سرعت`], a: 0, e: `چیدمان اولیه بعد از <code>Deserialize</code> دیگر در دسترس نیست؛ باید قبلش گرفته شود.` },
    { q: `از نسخه‌ی ۵ <code>XmlLayoutSerializer</code> در کدام بسته است؟`, o: [`<code>Dirkster.AvalonDock.Serializer.Xml</code>`, `<code>Dirkster.AvalonDock</code>`, `<code>Dirkster.AvalonDock.Themes.VS2013</code>`], a: 0, e: `نسخه‌ی ۵ سریال‌سازی را جدا کرده (<code>ILayoutSerializer</code> در هسته، XML و JSON در بسته‌های جدا). با <code>using AvalonDock.Serializer.Xml</code>.` }
  ],
  summary: [
    `<b>سند و پانل:</b> Viewport = <code>LayoutDocument</code> (بسته‌نشدنی)؛ بقیه <code>LayoutAnchorable</code> با <code>ContentId</code> یکتا.`,
    `<b>تم:</b> یک تصمیم، سه اثر؛ قاب داکینگ تم جدا دارد.`,
    `<b>چیدمان:</b> ذخیره در <code>Closing</code>، بازیابی با راه‌ی بازگشت به چیدمان اولیه.`,
    `<b>صداقت:</b> هیچ‌چیز از رفتار زنده‌ی AvalonDock این‌جا اجرا نشد؛ build و تست متنی.`
  ],
  next: `درس ۴۷: داکینگ خودمان (۱) — مدل چیدمان: درخت <code>Tabs</code> و <code>Split</code>، <code>Remove</code> و <code>Dock</code> بدون WPF و با تست‌های روی هر سیستم.`,
  commit: `lesson-46: AvalonDock 5.1.0 (core, VS2013 themes, XML serializer), MainWindow docked layout, save/restore/reset layout, text tests, 324 tests`,
  tag: 'lesson-46-done',
  verify: [['ok', `✅ build ۰ خطا/۰ هشدار (WPF روی لینوکس با EnableWindowsTargeting)؛ ۳۲۴ تست سبز`], ['ok', `✅ nuspec بسته‌ی ۵٫۱٫۰ گروه <code>net11.0-windows7.0</code> دارد؛ مجوز MS-PL و آخرین انتشار از GitHub/NuGet خوانده شد؛ نام نام‌فضاها از XML-doc بسته‌ها بررسی شد`], ['warn', `⚠ <b>هیچ‌چیز از AvalonDock اجرا نشد</b> (WPF روی لینوکس اجرا نمی‌شود): کشیدن، تب، شناور، تم، GL داخل سند، ذخیره/بازیابی`], ['warn', `⚠ ارث‌بری <code>DataContext</code> به پانل شناور و رفتار <code>ContentId</code>ِ بی‌جفت هنگام بازیابی بررسی نشد`], ['warn', `⚠ نوع استثنای بازیابی فایل XML خراب تأیید نشده (فیلتر حدسی)`]],
  sources: [
    [`AvalonDock — مخزن رسمی (MS-PL)`, `https://github.com/Dirkster99/AvalonDock`, 'ok'],
    [`AvalonDock Wiki: مدل Layout (Document در برابر Anchorable)`, `https://github.com/Dirkster99/AvalonDock/wiki/Getting-Started`, 'ok'],
    [`Dirkster.AvalonDock 5.1.0 — NuGet (TFM net11.0-windows7.0)`, `https://www.nuget.org/packages/Dirkster.AvalonDock/5.1.0`, 'ok'],
    [`Dirkster.AvalonDock.Serializer.Xml 5.1.0 — NuGet`, `https://www.nuget.org/packages/Dirkster.AvalonDock.Serializer.Xml/5.1.0`, 'ok']
  ]
},
{
  id: 47, title: `داکینگ خودمان (۱): مدل چیدمان، درخت Tabs و Split`, minutes: 24, safeAfter: 3,
  hook: `AvalonDock «جعبه‌ی سیاه» بود. امروز مدل خودمان را می‌سازیم: یک درخت کوچک که می‌گوید کدام پانل کجاست. بدون WPF، پس روی هر سیستم تست می‌شود. دموی زیر همان قاعده‌ها را دارد: پانلی را به کنار پانل دیگر یا به‌صورت تب ببر و درخت را ببین.`,
  hookWidget: 'dockTree47',
  recap: `درس ۴۶ را مرور کن: ۱) سند و پانل در AvalonDock. ۲) چیدمان در <code>Closing</code> ذخیره می‌شود. ۳) فایل خراب ← بازگشت به چیدمان اولیه. <details><summary>و از درس ۳۴</summary>داده‌ی تغییرناپذیر (<code>record</code>) Undo را ساده می‌کند: نسخه‌ی قبلی هنوز هست.</details>`,
  steps: [
    {
      title: `شکل داده: فقط دو نوع نود`, minutes: 5,
      problem: `یک چیدمان داکینگ چه شکلی است؟ می‌شود با هر تعداد کلاس و ویژگی مدل کرد؛ ولی هر چه بیشتر باشد حالت‌های ممنوع هم بیشتر است.`,
      options: [
        `<b>یک کلاس <code>Panel</code> با <code>X, Y, Width, Height</code>:</b> ساده؛ ولی «پانل‌های هم‌تب» و «اندازه‌ی نسبی» جایی ندارند و همپوشانی ممکن است.`,
        `<b>درخت با دو نوع نود:</b> <code>Tabs</code> (گروهی از پانل‌ها) و <code>Split</code> (دو نود کنار هم یا بالا/پایین با نسبت). همپوشانی غیرممکن است چون ساختار نمی‌گذارد.`
      ],
      choice: `گزینه‌ی دوم. «حالت ممنوع را غیرقابل‌بیان کن». <code>record</code> یعنی مقدارِ تغییرناپذیر (با <code>with</code> نسخه‌ی تازه) و سازنده‌ی <code>private protected</code> یعنی نوع سومی بیرون از این کتابخانه نمی‌آید.`,
      code: [
        { file: 'DockNode.cs', place: `فایل تازه: app/TreeMaker.Core/Docking/DockNode.cs`, src: dd(`public enum DockAxis { Horizontal, Vertical } // Horizontal: the two halves sit side by side

public enum DockSide { Center, Left, Right, Top, Bottom }

public abstract record DockNode
{
    private protected DockNode() { } // nobody outside this library can add a third kind
}

public sealed record Tabs(IReadOnlyList<string> Ids, int Active = 0) : DockNode;

public sealed record Split(DockAxis Axis, double Ratio, DockNode First, DockNode Second) : DockNode;`), why: `پانل فقط یک شناسه‌ی رشته‌ای است (مثل <code>ContentId</code>)؛ مدل نمی‌داند پانل چیست، فقط کجاست.` }
      ],
      see: `build سبز. ⚠ <code>IReadOnlyList</code> برابری ساختاری نمی‌دهد (دو لیست یکسان با <code>==</code> برابر نیستند)؛ برای همین یک <code>Describe</code> داریم که درخت را در یک خط می‌نویسد.`,
      errors: [`دو <code>Tabs</code> یکسان با <code>Assert.Equal</code> برابر نمی‌شوند ← لیست‌ها مرجع‌اند؛ <code>Describe</code> را مقایسه کن.`],
      widgets: []
    },
    {
      title: `<code>Remove</code>: بستن پانل بدون سوراخ`, minutes: 6,
      problem: `پانلی بسته شد. اگر گروهش خالی شد یا نیمی از یک Split تهی ماند چه؟`,
      options: [
        `<b>گروه خالی بماند:</b> کاربر یک قاب خالی می‌بیند که نمی‌شود پرش کرد.`,
        `<b>سقوط:</b> گروه خالی حذف می‌شود؛ Split با نیمه‌ی تهی به نیمه‌ی دیگر تبدیل می‌شود (فضا را می‌گیرد). بازگشت از پایین به بالا.`
      ],
      choice: `گزینه‌ی دوم. نتیجه <code>null</code> یعنی «هیچ پانلی نمانده». نسخه‌ی اصلی تغییر نمی‌کند (درخت جدید می‌سازیم).`,
      code: [
        { file: 'DockLayout.cs', place: `فایل تازه: app/TreeMaker.Core/Docking/DockLayout.cs`, src: dd(`switch (node)
{
    case Tabs t when !t.Ids.Contains(id): return t;
    case Tabs t: return t.Ids.Count == 1 ? null : new Tabs(t.Ids.Where(x => x != id).ToList(), 0); // an empty group must not survive
    case Split s:
        var (first, second) = (Remove(s.First, id), Remove(s.Second, id));
        if (first is null || second is null) return first ?? second; // one half is gone: the other takes the whole space
        return s with { First = first, Second = second };
    default: return null;
}`), why: `بدنه‌ی <code>Remove(DockNode? node, string id)</code>. تب فعال بعد از حذف به اولین تب برمی‌گردد.` }
      ],
      see: `تست‌ها: آخرین پانل ← <code>null</code>؛ حذف <code>scene</code> از <code>H(viewport | V(scene | tree))</code> ← <code>H(viewport | tree)</code>؛ حذف تب فعال ← تب اول فعال؛ شناسه‌ی ناموجود ← بی‌تغییر. 🧪 جهش: حذف سقوط ← ۳ تست افتاد.`,
      errors: [`قاب خالی روی صفحه می‌ماند ← <code>Count == 1</code> ← <code>null</code> فراموش شده.`],
      widgets: ['guess47a']
    },
    {
      title: `<code>Dock</code>: جابه‌جایی = حذف + افزودن`, minutes: 7,
      problem: `پانل را روی پانل دیگر رها می‌کنیم: چپ، راست، بالا، پایین یا «به‌عنوان تب». و ممکن است همان پانل جای دیگری باشد.`,
      options: [
        `<b>جداگانه «جابه‌جا کن» و «افزودن»:</b> دو مسیر، دو برابر باگ؛ پانل ممکن است دو جا بنشیند.`,
        `<b>یک مسیر:</b> ابتدا <code>Remove</code> (اگر بود)، سپس جایگزینی گروه هدف. پانل نمی‌تواند دو جا باشد چون پیش از افزودن از جای قبلی رفته.`
      ],
      choice: `گزینه‌ی دوم. چهار جهت همه یک <code>Split</code> با نسبت ۰٫۵ می‌سازند؛ فقط ترتیب و محور فرق می‌کند. پانل را روی خودش رها‌کردن بی‌اثر است؛ هدف ناموجود خطای برنامه‌نویس است (<code>ArgumentException</code>)، نه پیام کاربر.`,
      code: [
        { file: 'DockLayout.cs', place: `متد <code>Dock</code>`, src: dd(`if (id == target) return root; // docking a panel onto itself changes nothing
if (!Panels(root).Contains(target)) throw new ArgumentException($"Panel \\"{target}\\" is not in the layout.", nameof(target));
var rest = Remove(root, id); // moving = remove, then add: a panel can never be in two places
return Replace(rest!, target, group => side == DockSide.Center
    ? new Tabs(group.Ids.Append(id).ToList(), group.Ids.Count) // the new tab, and it is the visible one
    : Beside(group, new Tabs([id]), side));`), why: `<code>Replace</code> گروهی را که هدف در آن است پیدا می‌کند و <code>group =&gt; ...</code> را روی آن اجرا می‌کند.` },
        { file: 'DockLayout.cs', place: `کلاس <code>DockLayout</code>`, src: dd(`private static DockNode Beside(Tabs group, Tabs added, DockSide side) => side switch
{
    DockSide.Left => new Split(DockAxis.Horizontal, 0.5, added, group),
    DockSide.Right => new Split(DockAxis.Horizontal, 0.5, group, added),
    DockSide.Top => new Split(DockAxis.Vertical, 0.5, added, group),
    _ => new Split(DockAxis.Vertical, 0.5, group, added)
};`), why: `چپ و بالا: تازه «اول» است؛ راست و پایین: «دوم».` }
      ],
      see: `تست‌ها: ۵ سمت با <code>Theory</code>؛ جابه‌جایی پانل موجود (جای قبلی بسته می‌شود، ۳ پانل می‌مانند)؛ روی خودش ← همان شیء؛ هدف ناموجود ← استثنا؛ درخت اصلی دست‌نخورده. 🧪 جهش: حذف <code>Remove</code> قبل از افزودن ← ۲ تست افتاد؛ تب تازه فعال نباشد ← ۲ تست افتاد.`,
      errors: [`پانل دو جا نشسته ← <code>Remove</code> پیش از افزودن صدا زده نشده.`],
      widgets: ['guess47b']
    },
    {
      title: `خاصیت‌ها: ۳۰۰ حرکت تصادفی`, minutes: 6,
      problem: `چند مثال دستی همه‌ی ترکیب‌ها را نمی‌گیرد. چطور مطمئن شویم هیچ دنباله‌ای از حرکت‌ها چیزی را گم یا خالی نمی‌کند؟`,
      options: [
        `<b>مثال‌های بیشتر:</b> هیچ‌وقت همه‌ی ترکیب‌ها نیست.`,
        `<b>تست خاصیت (property):</b> ۳۰۰ حرکت تصادفی با <code>seed</code> ثابت (تکرارپذیر، درس ۱۷)؛ بعد از هر حرکت دو <b>ناوردا</b> را می‌سنجیم: هر پانل دقیقاً یک بار، و گروه خالی نیست.`
      ],
      choice: `گزینه‌ی دوم. اگر روزی افتاد، <code>seed</code> همان حرکت را دوباره می‌سازد. ⚠ این «اثبات» نیست؛ ۳۰۰ حرکت روی ۵ پانل است.`,
      code: [
        { file: 'DockLayoutTests.cs', place: `فایل تازه: app/TreeMaker.Tests/DockLayoutTests.cs`, src: dd(`var random = new Random(42);
string[] ids = ["a", "b", "c", "d", "e"];
DockNode? tree = Tab(ids);
for (int step = 0; step < 300; step++)
{
    tree = DockLayout.Dock(tree, ids[random.Next(5)], ids[random.Next(5)], Enum.GetValues<DockSide>()[random.Next(5)]);

    Assert.Equal(ids, DockLayout.Panels(tree).Order());          // each panel once, none lost
    Assert.DoesNotContain("[]", DockLayout.Describe(tree));      // no empty group
}`), why: `<code>Describe</code> گروه خالی را <code>[]</code> می‌نویسد؛ پس نبودن <code>[]</code> یعنی خالی نداریم.` }
      ],
      see: `build سبز و <b>۳۳۹ تست</b> (۳۲۴ + ۱۵). 🧪 جهش: حذف سقوط یا حذف <code>Remove</code> ← همین تست افتاد (جهش حذف سقوط و جهش حذف <code>Remove</code> را این تست هم می‌گیرد).`,
      errors: [`تست گاهی می‌افتد ← <code>new Random()</code> بدون seed؛ ثابتش کن.`],
      widgets: [], safe: true
    }
  ],
  exercise: {
    title: `تمرین: تب تازه فعال می‌شود`,
    task: `تستی بنویس که پس از رها کردن <code>c</code> به‌صورت تب روی <code>a</code> در <code>[a,b]</code>، <code>Describe</code> برابر <code>[a,b,*c]</code> باشد.`,
    hints: [
      `<code>new Tabs(["a", "b"])</code>`,
      `<code>DockLayout.Dock(tree, "c", "a", DockSide.Center)</code>`,
      `ستاره = تب فعال.`
    ],
    answerFile: 'DockLayoutTests.cs',
    answer: dd(`
[Fact]
public void E47_DockAsTab_BecomesTheActiveTab()
{
    var tree = DockLayout.Dock(new Tabs(["a", "b"]), "c", "a", DockSide.Center);
    Assert.Equal("[a,b,*c]", DockLayout.Describe(tree));
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.`
  },
  quiz: [
    { q: `چرا <code>Dock</code> نسخه‌ی تازه می‌سازد و درخت داده‌شده را تغییر نمی‌دهد؟`, o: [`تا نسخه‌ی قبلی بماند (Undo ساده) و تست مقایسه‌ی «قبل و بعد» آسان شود`, `چون record نمی‌تواند عوض شود`, `برای سرعت`], a: 0, e: `همان ایده‌ی Command درس ۳۴: نگه‌داشتن حالت قبلی ارزان است وقتی داده تغییرناپذیر است.` },
    { q: `پس از حذف یک نیمه‌ی <code>Split</code> چه می‌شود؟`, o: [`نیمه‌ی دیگر جای کل <code>Split</code> را می‌گیرد`, `<code>Split</code> با یک نیمه‌ی تهی می‌ماند`, `استثنا`], a: 0, e: `Split با یک فرزند بی‌معنی است؛ سقوط می‌کند. (<code>first ?? second</code>)` },
    { q: `ناوردا (invariant) چیست و چرا با تست تصادفی می‌سنجیمش؟`, o: [`شرطی که بعد از هر عملیات باید برقرار بماند؛ دنباله‌های تصادفی ترکیب‌هایی را می‌زنند که ما فکر نمی‌کردیم`, `نوعی کلاس`, `ثابتی که تغییر نمی‌کند`], a: 0, e: `ناوردا: «هر پانل یک بار» و «گروه خالی نیست». seed ثابت = تکرارپذیر.` }
  ],
  summary: [
    `<b>شکل:</b> دو نوع نود، حالت ممنوع غیرقابل‌بیان.`,
    `<b>Remove:</b> گروه خالی نمی‌ماند؛ نیمه‌ی تهی سقوط می‌کند.`,
    `<b>Dock:</b> حذف + جایگزینی؛ پانل دو جا نمی‌نشیند.`,
    `<b>تست خاصیت:</b> ۳۰۰ حرکت با seed ثابت، دو ناوردا.`
  ],
  next: `درس ۴۸: داکینگ خودمان (۲) — «کجا رها می‌شود؟» (هندسه‌ی هدف رها کردن) و ذخیره‌ی چیدمان با JSON (نسخه، فایل خراب، پانل حذف‌شده یا تازه).`,
  commit: `lesson-47: docking model (Tabs/Split records, Remove collapse, Dock, Describe), property-style test, 339 tests`,
  tag: 'lesson-47-done',
  verify: [['ok', `✅ build ۰ خطا/۰ هشدار؛ ۳۳۹ تست سبز`], ['ok', `✅ جهش‌ها: حذف سقوط، تب فعال نشدن، حذف <code>Remove</code> پیش از افزودن ← تست افتاد`], ['warn', `⚠ مدل هنوز به هیچ نمای WPF وصل نیست؛ برنامه همچنان AvalonDock را نشان می‌دهد`], ['warn', `⚠ نسبت (<code>Ratio</code>) همیشه ۰٫۵ است؛ تغییرش با کشیدن جداکننده در درس ۴۸ نیامد`]],
  sources: [
    [`Records — Microsoft Learn (with، برابری)`, `https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/record`, 'ok'],
    [`private protected — Microsoft Learn`, `https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/private-protected`, 'ok'],
    [`AvalonDock Wiki: Layout model (برای مقایسه‌ی مفهومی)`, `https://github.com/Dirkster99/AvalonDock/wiki/Getting-Started`, 'ok']
  ]
},
{
  id: 48, title: `داکینگ خودمان (۲): هدف رها کردن (هندسه) و ذخیره‌ی چیدمان با JSON`, minutes: 25, safeAfter: 3,
  hook: `وقتی پانل را می‌کشی، برنامه باید بداند «اگر الان رها کنم کجا می‌نشینم؟». این فقط یک حساب هندسی است و تست‌پذیر. بعد چیدمان را مثل گراف (درس ۳۶ و ۳۷) با JSON ذخیره می‌کنیم، با نسخه و فایل خراب و پانلی که برنامه‌ی نو اضافه یا حذف کرده. ماوس را روی مستطیل ببر.`,
  hookWidget: 'dropZone48',
  recap: `درس ۴۷ را مرور کن: ۱) <code>Tabs</code> و <code>Split</code>. ۲) <code>Dock</code> = حذف + افزودن. ۳) ناوردا: هر پانل یک بار. <details><summary>و از درس ۳۷</summary>فایل نسخه دارد؛ نسخه‌ی ناشناخته پیام می‌دهد و برنامه نمی‌ترکد.</details>`,
  steps: [
    {
      title: `کدام سمت؟ نزدیک‌ترین لبه یا وسط`, minutes: 7,
      problem: `ماوس روی یک گروه است. چگونه تصمیم بگیریم: تب، یا یکی از چهار سمت؟`,
      options: [
        `<b>نوارهای ثابت (مثلاً ۲۰ پیکسل کنار):</b> روی گروه کوچک وسط ندارد و روی گروه بزرگ بیش‌ازحد حساس است.`,
        `<b>نسبی:</b> مختصات را به ۰ تا ۱ ببر؛ <b>نیمه‌ی میانی</b> (۰٫۲۵ تا ۰٫۷۵ در هر دو جهت) = تب؛ بیرون از آن، نزدیک‌ترین لبه.`
      ],
      choice: `گزینه‌ی دوم: گروه پهن و گروه بلند یکسان رفتار می‌کنند. بیرون از گروه ← <code>null</code>. در گوشه (فاصله‌ی برابر) ترتیب ثابت: چپ، راست، بالا، پایین. (در تست دیدم <code>MinBy</code> اولین کمینه را برمی‌گرداند؛ ⚠ مستند Microsoft را برای این قول نخواندم، تست قفلش می‌کند.)`,
      code: [
        { file: 'DockGeometry.cs', place: `فایل تازه: app/TreeMaker.Core/Docking/DockGeometry.cs، متد <code>SideAt</code>`, src: dd(`if (width <= 0 || height <= 0 || x < 0 || y < 0 || x > width || y > height) return null;
float nx = x / width, ny = y / height; // 0..1 in both directions: a wide group and a tall group behave alike
if (nx is >= 0.25f and <= 0.75f && ny is >= 0.25f and <= 0.75f) return DockSide.Center;
var distances = new[] { (nx, DockSide.Left), (1 - nx, DockSide.Right), (ny, DockSide.Top), (1 - ny, DockSide.Bottom) };
return distances.MinBy(d => d.Item1).Item2; // MinBy keeps the first of equal values: Left, Right, Top, Bottom`), why: `فقط عدد است (بدون <code>Rect</code> و <code>Point</code> WPF)؛ پس در تست و روی هر سیستم اجرا می‌شود.` }
      ],
      see: `تست‌ها: وسط ← تب؛ ۴ لبه؛ گروه پهن ۴۰۰×۱۰۰ و نقطه‌ی (۳۰،۵۰) ← چپ؛ گوشه ← چپ؛ بیرون یا گروه بی‌اندازه ← <code>null</code>. 🧪 جهش: ناحیه‌ی وسط بی‌حد در Y ← تست افتاد.`,
      errors: [`روی گروه پهن همیشه «بالا/پایین» می‌شود ← مختصات نسبی نشده (پیکسل با پیکسل مقایسه شده).`],
      widgets: ['guess48a']
    },
    {
      title: `پیش‌نمایش آبی`, minutes: 4,
      problem: `هنگام کشیدن مستطیل آبی نشان می‌دهد پانل کجا می‌نشیند. از کجا بدانیم این مستطیل با تصمیم یکی است؟`,
      options: [
        `<b>دو تابع جدا و «امیدوارم هماهنگ»:</b> یکی سمت را می‌گوید، دیگری مستطیل را؛ اگر یکی عوض شد دیگری عقب می‌ماند.`,
        `<b>دو تابع کوچک + یک تست توافق:</b> مستطیلِ <code>Preview</code> باید نقطه‌ی رهاشده را در خود داشته باشد.`
      ],
      choice: `گزینه‌ی دوم. نیمه‌ی گروه برای چهار سمت، همه‌ی گروه برای تب.`,
      code: [
        { file: 'DockGeometry.cs', place: `همان فایل`, src: dd(`public static Box Preview(float width, float height, DockSide side) => side switch
{
    DockSide.Left => new(0, 0, width / 2, height),
    DockSide.Right => new(width / 2, 0, width / 2, height),
    DockSide.Top => new(0, 0, width, height / 2),
    DockSide.Bottom => new(0, height / 2, width, height / 2),
    _ => new(0, 0, width, height)
};`), why: `<code>Box</code> یک <code>record struct</code> ساده است؛ WPF بعداً آن را به <code>Rect</code> تبدیل می‌کند.` }
      ],
      see: `تست توافق: برای (۲۰،۴۰) در گروه ۲۰۰×۱۰۰ سمتِ برگشتی و مستطیلش نقطه را شامل می‌شوند. ⚠ این تست فقط یک نقطه را می‌سنجد؛ با <code>Theory</code> می‌شود بیشتر کرد.`,
      errors: [`مستطیل آبی جای دیگری از تصمیم نشان می‌دهد ← دو تابع هماهنگ نیستند؛ تست توافق را ببین.`],
      widgets: []
    },
    {
      title: `JSON: نسخه، فایل خراب و چیدمان سازگار`, minutes: 8,
      problem: `چیدمان را ذخیره می‌کنیم. فایل را کاربر می‌تواند خراب کند، نسخه‌ی بعد پانل کم یا زیاد می‌کند.`,
      options: [
        `<b>سریال‌سازی مستقیم رکوردهای مدل:</b> چند‌ریختی (<code>Tabs</code> یا <code>Split</code>) و اعتبارسنجی (نسبت بیرون از ۰ تا ۱؟) دست‌نخورده می‌ماند.`,
        `<b>DTO جدا + <code>Read</code> سخت‌گیر:</b> مثل <code>GraphFile</code>: <code>Version</code>، <code>UnmappedMemberHandling.Disallow</code>، و <code>Read</code> هرگز استثنا نمی‌دهد: <code>DockResult(Root, Error)</code>.`
      ],
      choice: `گزینه‌ی دوم. بعد از خواندن: پانلی که برنامه دیگر نمی‌شناسد حذف و پانلی که فایل ندارد <b>به‌صورت تب</b> اضافه می‌شود تا کاربر هیچ پانلی را گم نکند.`,
      code: [
        { file: 'DockFile.cs', place: `فایل تازه: app/TreeMaker.Core/Docking/DockFile.cs`, src: dd(`private sealed record Dto(string Kind, string[]? Ids = null, int Active = 0, string? Axis = null, double Ratio = 0.5, Dto? First = null, Dto? Second = null);
private sealed record Document(int Version, Dto? Root);
private sealed class BadLayout(string message) : Exception(message);

private static readonly JsonSerializerOptions Options = new() { UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow, WriteIndented = true };`), why: `DTO تخت با <code>Kind</code> (رشته) ساده‌ترین شکل چندریختی در JSON است. <code>BadLayout</code> فقط داخل این کلاس می‌پرد و گرفته می‌شود.` },
        { file: 'DockFile.cs', place: `متد <code>Read</code>`, src: dd(`var doc = JsonSerializer.Deserialize<Document>(json, Options) ?? throw new BadLayout("The file is empty.");
if (doc.Version != Version) throw new BadLayout($"Layout version {doc.Version} is not supported (this app reads version {Version}).");
var root = FromDto(doc.Root);
if (DockLayout.Panels(root).Count() != DockLayout.Panels(root).Distinct().Count()) throw new BadLayout("A panel appears twice.");
foreach (var id in DockLayout.Panels(root).Except(known).ToList()) root = DockLayout.Remove(root, id); // the app dropped this panel
foreach (var id in known.Except(DockLayout.Panels(root)))
    root = root is null ? new Tabs([id]) : DockLayout.Dock(root, id, DockLayout.Panels(root).First(), DockSide.Center); // the app added this panel
return new DockResult(root, null);`), why: `از <code>Remove</code> و <code>Dock</code> درس ۴۷ استفاده می‌شود؛ پس ناوردا خودبه‌خود حفظ است.` }
      ],
      see: `تست‌ها: نوشتن ← خواندن همان چیدمان (نسبت و تب فعال هم)؛ پانل ناشناخته حذف؛ پانل تازه تب می‌شود؛ ۱۰ فایل بد (خالی، غیر JSON، نسخه‌ی ۲، نوع ناشناخته، نسبت ۱٫۵ و ۱ و ۰، گروه بی‌پانل، پانل تکراری، ویژگی اضافه) ← پیام. 🧪 جهش: نسبت <code>≤ 1</code> به‌جای <code>&lt; 1</code> ← <b>اول زنده ماند</b>؛ تست نسبت ۱ و ۰ را بعد از همین جهش نوشتم.`,
      errors: [`پانل تازه‌ی نسخه‌ی نو نمی‌آید ← حلقه‌ی افزودن پانل‌های تازه برداشته شده.`],
      widgets: ['layoutFile48']
    },
    {
      title: `ترمیم و مرز بین «خطا» و «اصلاح»`, minutes: 6,
      problem: `همه‌ی ایرادها یک‌جور نیستند: نسخه‌ی ناشناخته را نمی‌شود حدس زد؛ ولی «تب فعال» نامعتبر را می‌شود درست کرد.`,
      options: [
        `<b>همه خطا:</b> کاربر برای یک عدد اشتباه کل چیدمانش را از دست می‌دهد.`,
        `<b>قاعده:</b> آنچه معنایش مبهم است (نوع، نسبت، نسخه، تکرار) ← خطا و چیدمان پیش‌فرض؛ آنچه یک پاسخ درست روشن دارد (تب فعال بیرون از دامنه ← اولین تب) ← ترمیم بی‌سروصدا.`
      ],
      choice: `گزینه‌ی دوم. ⚠ «بی‌سروصدا» هزینه دارد: ممکن است ایراد واقعی را پنهان کند؛ این‌جا فقط یک ایراد بی‌خطر را ترمیم می‌کنیم.`,
      code: [
        { file: 'DockFile.cs', place: `متد <code>FromDto</code>`, src: dd(`null => null,
{ Kind: "tabs", Ids: { Length: > 0 } ids } => new Tabs(ids, d.Active >= 0 && d.Active < ids.Length ? d.Active : 0), // a bad index is repaired, not fatal
{ Kind: "split", First: not null, Second: not null } when d.Ratio is > 0 and < 1 && Enum.TryParse<DockAxis>(d.Axis, out var axis)
    => new Split(axis, d.Ratio, FromDto(d.First)!, FromDto(d.Second)!),
_ => throw new BadLayout($"Unknown or incomplete node \\"{d.Kind}\\".")`), why: `الگوهای ویژگی (property patterns) ساختار را بررسی می‌کنند؛ هر چیز دیگر به آخرین شاخه می‌رسد.` },
        { file: 'DockFile.cs', place: `پایان <code>Read</code>`, src: dd(`catch (Exception e) when (e is JsonException or BadLayout) { return new DockResult(null, $"Could not read the layout: {e.Message}"); }`), why: `فقط دو نوع استثنا (نوع کتابخانه‌ی JSON و نوع خودمان)؛ باگ‌های دیگر پنهان نمی‌شوند.` }
      ],
      see: `build سبز و <b>۳۶۷ تست</b> (۳۳۹ + ۲۸). ⚠ <b>این مدل هنوز به WPF وصل نیست:</b> نمای خودمان برای <code>DockNode</code> (Grid، جداکننده، TabControl، کشیدن) و ذخیره‌ی جداکننده‌ها ساخته نشد؛ برنامه همچنان AvalonDock دارد.`,
      errors: [`فایل نسخه‌ی ۲ بی‌صدا خوانده می‌شود ← بررسی <code>Version</code> برداشته شده.`],
      widgets: [], safe: true
    }
  ],
  exercise: {
    title: `تمرین: پیش‌نمایش بالا`,
    task: `تستی بنویس که ثابت کند <code>Preview(100, 80, DockSide.Top)</code> نیمه‌ی بالایی است: <code>Box(0, 0, 100, 40)</code>.`,
    hints: [
      `<code>DockGeometry.Preview(100, 80, DockSide.Top)</code>`,
      `<code>Box</code> یک <code>record struct</code> است: <code>Assert.Equal</code> مقدار را می‌سنجد.`
    ],
    answerFile: 'DockGeometryTests.cs',
    answer: dd(`
[Fact]
public void E48_TopPreview_IsTheUpperHalf() => Assert.Equal(new Box(0, 0, 100, 40), DockGeometry.Preview(100, 80, DockSide.Top));`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.`
  },
  quiz: [
    { q: `چرا مختصات ماوس را به ۰ تا ۱ می‌بریم؟`, o: [`تا گروه پهن و بلند هر دو «وسط» و «لبه» معنی‌دار داشته باشند`, `چون WPF پیکسل ندارد`, `برای سرعت`], a: 0, e: `در پیکسل، ۲۰ پیکسل لبه برای گروه ۴۰۰ پهن کم و برای گروه ۴۰ بیش‌ازحد است.` },
    { q: `پانلی که فایل ذخیره‌شده ندارد ولی برنامه‌ی نو دارد، چه می‌شود؟`, o: [`به‌صورت تب اضافه می‌شود تا کاربر گمش نکند`, `پنهان می‌ماند`, `فایل خطا می‌شود`], a: 0, e: `کاربری که برنامه را به‌روز می‌کند باید پانل تازه را پیدا کند.` },
    { q: `کدام ایراد فایل را «ترمیم» می‌کنیم و کدام را خطا می‌دانیم؟`, o: [`تب فعال بیرون از دامنه را ترمیم؛ نسخه یا نوع ناشناخته را خطا`, `همه را ترمیم`, `همه را خطا`], a: 0, e: `ترمیم فقط وقتی پاسخ درست روشن است.` }
  ],
  summary: [
    `<b>هندسه:</b> مختصات نسبی؛ میانه = تب؛ وگرنه نزدیک‌ترین لبه (ترتیب ثابت برای مساوی).`,
    `<b>پیش‌نمایش:</b> نیمه‌ی گروه یا کل آن؛ تست توافق با سمت.`,
    `<b>JSON:</b> DTO، نسخه، <code>Disallow</code>، <code>Read</code> بدون استثنا؛ پانل ناشناخته حذف، پانل تازه تب.`,
    `<b>مرز ترمیم:</b> فقط وقتی پاسخ درست روشن است.`
  ],
  next: `درس ۴۹ (ROADMAP): پروفایل — <code>dotnet-counters</code> و RenderDoc (⚠ بررسی نسخه/سازگاری پیش از نوشتن). یادداشت: یک نمای WPF برای مدل داکینگ خودمان هنوز نیست.`,
  commit: `lesson-48: DockGeometry (SideAt, Preview), DockFile (JSON v1, strict read, reconcile with known panels), 367 tests`,
  tag: 'lesson-48-done',
  verify: [['ok', `✅ build ۰ خطا/۰ هشدار؛ ۳۶۷ تست سبز`], ['ok', `✅ جهش‌ها: ناحیه‌ی وسط، نسبت <code>≤ 1</code> (زنده ماند ← تست افزوده شد)، سقوط، <code>Remove</code> پیش از افزودن`], ['warn', `⚠ <b>هیچ نمای WPF برای مدل خودمان نیست</b>؛ کشیدن واقعی، رها کردن و جداکننده ساخته و اجرا نشد`], ['warn', `⚠ رفتار <code>MinBy</code> برای مقدارهای مساوی فقط با تست قفل شد (از مستند خوانده نشد)`], ['warn', `⚠ <code>System.Text.Json</code> (<code>UnmappedMemberHandling</code>) از درس ۳۶ همان است؛ رفتار روی رکوردهای خصوصی تو‌در‌تو را فقط با تست دیدم`]],
  sources: [
    [`System.Text.Json: UnmappedMemberHandling — Microsoft Learn`, `https://learn.microsoft.com/en-us/dotnet/api/system.text.json.serialization.jsonunmappedmemberhandling`, 'ok'],
    [`Enumerable.MinBy — Microsoft Learn (⚠ رفتار مساوی‌ها را نخواندم)`, `https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable.minby`, 'warn'],
    [`Property patterns — Microsoft Learn`, `https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/patterns#property-pattern`, 'ok']
  ]
},
{
  id: 49, title: `پروفایل: اندازه بگیر، بعد بهینه کن (Meter، Histogram، dotnet-counters)`, minutes: 25, safeAfter: 3,
  hook: `وقتی کسی می‌گوید «برنامه کند است»، حدس زدن ارزان‌ترین کار است و معمولاً غلط. امروز یاد می‌گیریم عدد بگیریم: در خود برنامه (<code>Meter</code> و <code>Histogram</code>) و از بیرون (<code>dotnet-counters</code>). اول ببین چرا «میانگین ۱۲۰ فریم بر ثانیه» می‌تواند با یک برنامه‌ی لرزان جور باشد: اسلایدرها را بکش.`,
  hookWidget: 'tail49',
  recap: `درس ۴۸ را مرور کن: ۱) مختصات نسبی؛ وسط = تب. ۲) <code>DockFile.Read</code> هرگز استثنا نمی‌دهد. ۳) ترمیم فقط وقتی پاسخ درست روشن است. <details><summary>و از درس ۲۳</summary><code>TreeBuilder</code> زمان ساختن درخت را در <b>لاگ</b> می‌نوشت. لاگ برای آدم است؛ امروز همان زمان را برای <b>ابزار</b> ثبت می‌کنیم.</details>`,
  steps: [
    {
      title: `اول عدد، بعد حدس`, minutes: 6,
      problem: `کاربر می‌گوید «باز کردن مدل بزرگ کند است». کجا باید دست ببری؟`,
      options: [
        `<b>حدس:</b> «تجزیه‌ی OBJ کند است؛ بازنویسی‌اش می‌کنم.» ممکن است درست باشد؛ ولی اگر دیسک، یا ساخت بافر GPU کند باشد، یک هفته کار بی‌اثر کرده‌ای.`,
        `<b>اندازه‌گیری:</b> کجا، چقدر، چند بار، و روی کدام ساخت (Debug یا Release). بعد تصمیم بگیر.`
      ],
      choice: `گزینه‌ی دوم. نمونه‌ی من: یک OBJ دست‌ساز (۳٫۲ مگابایت، ۹۰٬۰۰۰ چهارضلعی) را شش بار با <code>ObjMesh.FromText</code> تجزیه کردم. ساخت Release: ۴۶۵، ۲۹۹، ۳۴۴، ۲۴۱، ۲۵۷، ۲۶۹ میلی‌ثانیه. یک اندازه‌گیری یعنی «۴۶۵» یا «۲۴۱»، بسته به شانس! (ابزار اندازه‌گیری فقط یک برنامه‌ی کنسول موقت بیرون از مخزن بود.)`,
      code: [
        { file: "TreeBuilder.cs", place: `فایل موجود (درس ۲۳): app/TreeMaker.Core/Growth/TreeBuilder.cs، متد <code>Build</code>`, src: dd(`long start = Stopwatch.GetTimestamp();
LogBuilt(_logger, strategy.Name, settings.Seed, settings.MaxDepth, branches.Count, leaves.Indices.Length / 6, Stopwatch.GetElapsedTime(start).TotalMilliseconds);`), why: `ساعت را از درس ۲۳ داریم: <code>GetTimestamp</code> در ابتدا و <code>GetElapsedTime</code> در انتها. ولی نتیجه فقط در یک خط لاگ می‌ماند؛ ابزار نمی‌تواند آن را بخواند و جمع بزند.` }
      ],
      see: `هیچ کدی عوض نشد؛ فقط اندازه گرفتیم. اگر ساخت Debug را هم بزنی، همان فایل ۳۰۹ تا ۴۹۵ میلی‌ثانیه می‌دهد (بالاتر و پراکنده‌تر).`,
      errors: [`اجرای اول را «زمان واقعی» گزارش کردن: کامپایل JIT را هم شامل می‌شود.`, `در Debug اندازه گرفتن و نتیجه را برای Release گفتن.`],
      widgets: ['bench49']
    },
    {
      title: `Meter و Histogram: نام، واحد، نوع`, minutes: 6,
      problem: `می‌خواهیم زمان فریم، ساختن درخت و بارگذاری مدل را از بیرون ببینیم، بدون اینکه برای هر کدام صفحه‌ی UI بسازیم.`,
      options: [
        `<b>فایل متنی یا لاگ:</b> می‌شود، ولی خواندن و جمع‌زدنش با چشم است و فرمان ندارد.`,
        `<b><code>Meter</code> استاندارد .NET:</b> برنامه عدد را «ثبت» می‌کند؛ هر ابزاری (<code>dotnet-counters</code>، OpenTelemetry) خودش می‌خواند. زمان را <code>Histogram</code> می‌گیرد چون دُم توزیع (p95، p99) مهم‌تر از میانگین است.`
      ],
      choice: `گزینه‌ی دوم. نام‌ها با نقطه و حروف کوچک (<code>treemaker.frame.duration</code>)، واحد (<code>ms</code>) و توضیح. <code>Meter</code> یک‌بار و <code>static</code> ساخته می‌شود.`,
      code: [
        { file: "TreeMakerMetrics.cs", place: `فایل تازه: app/TreeMaker.Core/Diagnostics/TreeMakerMetrics.cs`, src: dd(`public const string MeterName = "TreeMaker"; // the name you give to dotnet-counters: --counters TreeMaker
private static readonly Meter Meter = new(MeterName, "1.0.0");
public static readonly Histogram<double> FrameMs = Meter.CreateHistogram<double>("treemaker.frame.duration", "ms", "Time between two rendered frames");
public static readonly Histogram<double> TreeBuildMs = Meter.CreateHistogram<double>("treemaker.tree.build.duration", "ms", "CPU time to grow a tree and make its vertex data");
public static readonly Histogram<double> ModelLoadMs = Meter.CreateHistogram<double>("treemaker.model.load.duration", "ms", "Time to read and parse a model file");`), why: `نام <code>Meter</code> همان چیزی است که به ابزار می‌دهی (<code>--counters TreeMaker</code>). این‌جا فقط تعریف است؛ تا کسی گوش نکند، <code>Record</code> تقریباً هزینه‌ای ندارد (⚠ هزینه را خودم اندازه نگرفتم).` }
      ],
      see: `فعلاً چیزی ثبت نمی‌شود؛ فقط ابزارها ساخته شدند. build سبز.`,
      errors: [`ساختن <code>new Meter(...)</code> داخل متدی که هر فریم صدا زده می‌شود ← باید یک نمونه‌ی static باشد.`, `نام با فاصله و حرف بزرگ ← ابزارها مشکلی ندارند ولی خواندنش سخت است؛ از قاعده‌ی نقطه پیروی کن.`],
      widgets: ['guess49a']
    },
    {
      title: `Timing: یک خط using`, minutes: 6,
      problem: `چطور زمان بگیریم که کد را شلوغ نکند و هیچ‌وقت فراموش نکنیم ثبتش کنیم، حتی وقتی استثنا می‌آید؟`,
      options: [
        `<b><code>Stopwatch</code> دستی دور هر تکه:</b> سه خط تکراری و یک <code>Record</code> که هنگام استثنا اجرا نمی‌شود.`,
        `<b>یک <code>struct Timing : IDisposable</code>:</b> با <code>using</code> شروع و در <code>Dispose</code> ثبت می‌شود؛ <code>struct</code> است تا هر فریم حافظه نگیرد.`
      ],
      choice: `گزینه‌ی دوم. <b>برچسب (tag)</b> باید چند مقدار ثابت داشته باشد: «obj»، «glb»، «other»؛ هرگز نام فایل! هر مقدار تازه یک سری جدا در ابزار می‌سازد.`,
      code: [
        { file: "TreeMakerMetrics.cs", place: `همان فایل`, src: dd(`    public static Timing Time(Histogram<double> histogram, string tag, string value) => new(histogram, tag, value);
public readonly struct Timing(Histogram<double> histogram, string tag, string value) : IDisposable
{
    private readonly long _start = Stopwatch.GetTimestamp();

    public void Dispose() => histogram.Record(Stopwatch.GetElapsedTime(_start).TotalMilliseconds, new KeyValuePair<string, object?>(tag, value));
}`), why: `<code>Time</code> فقط ساده‌کننده است. <code>Timing</code> با سازنده‌ی اصلی (primary constructor) می‌گیرد؛ <code>_start</code> هنگام ساخته‌شدن مقدار می‌گیرد. (با <code>default(Timing)</code> نساز: <code>histogram</code> تهی است.)` },
        { file: "ModelLoader.cs", place: `متد <code>LoadAsync</code>، اولین خط بعد از <code>extension</code>`, src: dd(`using var timing = TreeMakerMetrics.Time(TreeMakerMetrics.ModelLoadMs, "format", extension is ".obj" or ".glb" ? extension[1..] : "other"); // few, fixed tag values: never the file name`), why: `کل بارگذاری (دیسک + تجزیه) یک بار ثبت می‌شود؛ پسوند ناشناخته «other» می‌شود.` },
        { file: "TreeBuilder.cs", place: `ابتدای <code>Build</code>`, src: dd(`using var timing = TreeMakerMetrics.Time(TreeMakerMetrics.TreeBuildMs, "strategy", strategy.Name); // for tools; the log line below is for people`), why: `همان کار، یک خط. لاگ برای آدم می‌ماند، ثبت برای ابزار.` },
        { file: "MainWindow.xaml.cs", place: `ابتدای <code>OnRender</code>`, src: dd(`TreeMakerMetrics.FrameMs.Record(delta.TotalMilliseconds); // lesson 49: for dotnet-counters`), why: `زمان بین دو فریم از خود <code>GLWpfControl</code> می‌آید؛ نیازی به ساعت دوم نیست.` }
      ],
      see: `سه تست تازه (<b>۳۷۰ تست</b>): <code>Timing</code> زمان و برچسب را ثبت می‌کند (<code>MeterListener</code>)، پیش از <code>Dispose</code> هیچ نمی‌نویسد، و <code>ModelLoader</code> برای OBJ برچسب «obj» و برای <code>.fbx</code> «other» می‌زند. 🧪 جهش‌ها: ثبت صفر به‌جای زمان ← تست افتاد؛ بقیه‌ی جهش‌های این اجرا در HANDOFF.`,
      errors: [`<code>using</code> را نگذاشتن ← هیچ‌وقت ثبت نمی‌شود (تست «پیش از Dispose» همین را نشان می‌دهد).`, `برچسب از ورودی کاربر ← «چند هزار سری» در ابزار.`],
      widgets: []
    },
    {
      title: `dotnet-counters و RenderDoc`, minutes: 7,
      problem: `حالا از بیرون ببینیم؛ و برای کارهای GPU (چند draw call؟ چه ورودی‌ای؟) ابزار دیگری لازم است.`,
      options: [
        `<b>HUD داخل برنامه:</b> کار بیشتر، و فقط چیزی را نشان می‌دهد که خودمان کشیده‌ایم.`,
        `<b>ابزار بیرونی:</b> <code>dotnet-counters</code> برای عددهای CPU و runtime (بدون تغییر برنامه)، و <b>RenderDoc</b> برای نگاه به یک فریم GPU.`
      ],
      choice: `گزینه‌ی دوم. <code>dotnet-counters</code> هم <code>Meter</code> و هم شمارنده‌های runtime (<code>System.Runtime</code>: GC، حافظه) را می‌خواند. RenderDoc فقط OpenGL <b>core</b> نسخه‌ی ۳٫۲ تا ۴٫۶ را پشتیبانی می‌کند؛ برنامه‌ی ما ۳٫۳ می‌خواهد (⚠ پروفایل پیش‌فرض <code>GLWpfControl</code> را نخوانده‌ام).`,
      code: [
        { file: "\u062a\u0631\u0645\u06cc\u0646\u0627\u0644", place: `ترمینال (ویندوز)، همزمان با اجرای برنامه`, src: dd(`dotnet tool install --global dotnet-counters
dotnet-counters ps
dotnet-counters monitor -n TreeMaker --counters TreeMaker,System.Runtime`), why: `<code>ps</code> فهرست فرایندها؛ <code>monitor</code> زنده نشان می‌دهد؛ <code>collect --format csv</code> در فایل می‌نویسد. در لینوکس و macOS دو برنامه باید <code>TMPDIR</code> یکسان داشته باشند و با یک کاربر اجرا شوند.` },
        { file: "\u062a\u0631\u0645\u06cc\u0646\u0627\u0644", place: `ترمینال: همان چیزی که من روی لینوکس اجرا کردم (برنامه‌ی آزمایشی، نه خود TreeMaker)`, src: dd(`dotnet-counters collect --counters TreeMaker --format csv -o out.csv -- dotnet exec bench.dll 12`), why: `بعد از <code>--</code> برنامه با ابزار شروع می‌شود؛ خروجی را در بخش «چه باید ببینی» ببین.` }
      ],
      see: `روی لینوکس با <code>dotnet-counters</code> نسخه‌ی <b>11.0.756701</b> و runtime نسخه‌ی 11.0.101 در CSV دیدم: <code>treemaker.model.load.duration (ms)[format=obj;Percentile=50]</code> = ۲۵۰، ۲۶۹، ۲۷۲… و همین‌طور <code>Percentile=95</code> و <code>99</code>، و <code>treemaker.gpu.live ({object})</code> = ۰. یعنی Histogram خودش p50/p95/p99 را به‌ازای هر برچسب می‌دهد. ⚠ <b>روی ویندوز و خود TreeMaker (WPF) اجرا نشد</b>؛ RenderDoc هم اجرا نشد (⚠ اینکه GLWpfControl با interop سازگار ثبت می‌شود تأییدنشده است).`,
      errors: [`روی لینوکس <code>monitor</code> بی‌پاسخ می‌ماند ← <code>TMPDIR</code> دو فرایند یکی نیست.`, `RenderDoc می‌گوید capture کار نکرد ← context سازگار (compatibility) یا نسخه‌ی کمتر از ۳٫۲.`],
      widgets: ['guess49b'], safe: true
    }
  ],
  exercise: {
    title: `تمرین: برچسب راهبرد`,
    task: `تستی بنویس که ثابت کند <code>TreeBuilder.Build</code> یک اندازه‌گیری روی <code>treemaker.tree.build.duration</code> ثبت می‌کند و برچسبش <b>نام راهبرد</b> است.`,
    hints: [
      `در <code>MetricsTests</code> یک تابع <code>Listen</code> داری که فهرست <code>Seen</code> را پر می‌کند.`,
      `<code>CompositionRoot.Build()</code> ← <code>GetRequiredService&lt;TreeBuilder&gt;()</code> و راهبرد اول <code>SceneViewModel.Strategies</code>.`,
      `تست‌های دیگر هم همزمان ثبت می‌کنند؛ با <code>Assert.Contains</code> بر اساس برچسب بسنج، نه <code>Single</code>.`
    ],
    answerFile: "MetricsTests.cs",
    answer: dd(`
[Fact]
public void E49_Build_RecordsOneMeasurement_TaggedWithTheStrategyName()
{
    var seen = new List<Seen>();
    using var listener = Listen(seen);
    using var provider = CompositionRoot.Build();
    var strategy = provider.GetRequiredService<SceneViewModel>().Strategies[0];

    provider.GetRequiredService<TreeBuilder>().Build(strategy, new GrowthSettings(MaxDepth: 2));

    Assert.Contains(seen, s => s.Name == "treemaker.tree.build.duration" && s.Tag == strategy.Name);
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود (با <code>using</code> برای <code>Microsoft.Extensions.DependencyInjection</code>، <code>TreeMaker.Growth</code> و <code>TreeMaker.ViewModels</code>).`
  },
  quiz: [
    { q: `چرا زمان را با <code>Histogram</code> می‌گیریم و نه فقط میانگین؟`, o: [`میانگین پرش‌های نادر را پنهان می‌کند؛ p95 و p99 آن‌ها را نشان می‌دهند`, `چون Histogram سریع‌تر است`, `چون میانگین را نمی‌شود حساب کرد`], a: 0, e: `یک فریم ۸۰ میلی‌ثانیه‌ای در میان ۳۰ فریم، میانگین را فقط کمی بالا می‌برد ولی کاربر آن را حس می‌کند.` },
    { q: `چرا برچسب <code>format</code> را «obj» می‌گذاریم و نه مسیر فایل؟`, o: [`هر مقدار تازه یک سری جدا می‌سازد؛ برچسب باید چند مقدار ثابت داشته باشد`, `چون مسیر طولانی است`, `چون ابزار مسیر را نمی‌خواند`], a: 0, e: `به این مشکل «کاردینالیتی» می‌گویند؛ حافظه‌ی ابزار با تعداد سری‌ها بالا می‌رود.` },
    { q: `یک اندازه‌گیری تکی چه ایرادی دارد؟`, o: [`اجرای اول JIT دارد و بین اجراها پراکندگی هست؛ چند بار بگیر و میانه/کمینه را ببین`, `هیچ ایرادی`, `فقط روی لینوکس غلط است`], a: 0, e: `در اندازه‌گیری من اجرای اول ۴۶۵ و بقیه ۲۴۱ تا ۳۴۴ میلی‌ثانیه بود.` }
  ],
  summary: [
    `<b>اول اندازه بگیر:</b> چند بار، روی Release، با میانه و کمینه.`,
    `<b><code>Meter</code> + <code>Histogram</code>:</b> برنامه ثبت می‌کند؛ ابزار می‌خواند (p50/p95/p99).`,
    `<b><code>Timing</code>:</b> یک <code>using</code> و برچسب ثابت‌مقدار.`,
    `<b>ابزارها:</b> <code>dotnet-counters</code> (CPU و runtime)، RenderDoc (فریم GPU؛ ⚠ اجرا نشد).`
  ],
  next: `درس ۵۰: حافظه — <code>Dispose</code>، منابع GPU و نشت؛ شمارنده‌ی <code>treemaker.gpu.live</code> را همان‌جا می‌سازیم.`,
  commit: `lesson-49: TreeMakerMetrics (Meter, Histogram, Timing), instrument ModelLoader/TreeBuilder/frame, 370 tests`,
  tag: 'lesson-49-done',
  verify: [['ok', `✅ build ۰ خطا و ۰ هشدار؛ ۳۷۰ تست سبز (۳ تازه)`], ['ok', `✅ <code>dotnet-counters</code> 11.0.756701 روی لینوکس: <code>Meter</code> و Histogram با برچسب و p50/p95/p99 در CSV دیده شد`], ['ok', `✅ جهش: ثبت صفر به‌جای زمان ← تست افتاد`], ['warn', `⚠ <b>WPF، ویندوز و RenderDoc اجرا نشد</b>؛ ثبت <code>FrameMs</code> در برنامه‌ی واقعی دیده نشد`], ['warn', `⚠ اعداد زمان (۲۴۱–۴۶۵ ms) از ماشین این اجرا (لینوکس) است؛ روی ماشین تو فرق می‌کند`]],
  sources: [
    [`Creating Metrics — Microsoft Learn (انواع instrument، Histogram برای زمان‌سنجی)`, `https://learn.microsoft.com/en-us/dotnet/core/diagnostics/metrics-instrumentation`, 'ok'],
    [`dotnet-counters — Microsoft Learn (ps، monitor، collect، TMPDIR، فرمت CSV)`, `https://learn.microsoft.com/en-us/dotnet/core/diagnostics/dotnet-counters`, 'ok'],
    [`RenderDoc: OpenGL support (فقط core 3.2–4.6)`, `https://renderdoc.org/docs/behind_scenes/opengl_support.html`, 'ok'],
    [`GLWpfControl و RenderDoc (⚠ بررسی نشد)`, `https://github.com/opentk/GLWpfControl`, 'warn']
  ]
},
{
  id: 50, title: `حافظه: Dispose، منابع GPU و نشت`, minutes: 25, safeAfter: 3,
  hook: `Garbage Collector حافظه‌ی کارت گرافیک را نمی‌بیند. هر <code>IndexedMesh</code> یک بافر روی GPU است و اگر <code>Dispose</code> نشود، تا بستن برنامه می‌ماند. امروز سه چیز را درست می‌کنیم: Dispose دوباره، «فراموش‌شدن»، و ترتیب «اول بساز، بعد آزاد کن». یک شبیه‌ساز کوچک را امتحان کن.`,
  hookWidget: 'gpuLedger50',
  recap: `درس ۴۹ را مرور کن: ۱) اول اندازه بگیر. ۲) <code>Histogram</code> برای زمان. ۳) برچسب باید چند مقدار ثابت داشته باشد. <details><summary>و از درس ۲۳</summary><code>TreeBuilder</code> هیچ‌چیز GL ندارد؛ پس خطایش با <code>try/catch</code> قابل مهار است و GPU را کثیف نمی‌کند.</details>`,
  steps: [
    {
      title: `یک پایه برای همه‌ی منابع GPU`, minutes: 7,
      problem: `چهار کلاس ما (<code>IndexedMesh</code>، <code>ColoredMesh</code>، <code>Texture2D</code>، <code>ShaderProgram</code>) هر کدام <code>Dispose</code> خودشان را دارند. اگر <code>Dispose</code> دو بار صدا زده شود چه می‌شود؟`,
      options: [
        `<b>هر کلاس خودش:</b> مستند Khronos می‌گوید <code>glDeleteBuffers</code> نام‌های نامربوط را بی‌صدا نادیده می‌گیرد؛ پس معمولاً بی‌خطر است. ولی اگر آن نام دوباره به شیء دیگری داده شده باشد (⚠ ندیدم؛ مشخصات اجازه می‌دهد) شیء دیگری پاک می‌شود.`,
        `<b>پایه‌ی مشترک <code>GpuResource</code>:</b> <code>Dispose</code> یک‌بار اثر می‌کند، و هر شیء در یک «دفتر» (<code>GpuLedger</code>) ثبت می‌شود تا بشود شمرد چند شیء زنده است.`
      ],
      choice: `گزینه‌ی دوم: یک قاعده، یک‌جا (DRY)، و <code>Live</code> قابل‌اندازه‌گیری. <code>Release()</code> را زیرکلاس می‌نویسد: فقط همان <code>GL.Delete…</code>.`,
      code: [
        { file: "GpuResource.cs", place: `فایل تازه: app/TreeMaker.Core/Diagnostics/GpuResource.cs (بدون GL؛ تست‌پذیر)`, src: dd(`protected abstract void Release(); // the GL.Delete... calls; they run at most once
public void Dispose()
{
    if (Interlocked.Exchange(ref _disposed, 1) == 1) return; // a second delete could remove a handle OpenGL has already given to someone else
    Release();
    _ledger.Deleted(_kind);
    GC.SuppressFinalize(this);
}`), why: `<code>Interlocked.Exchange</code> تضمین می‌کند حتی از دو نخ هم فقط یک بار <code>Release</code> می‌شود. <code>Deleted</code> دفتر را کم می‌کند.` },
        { file: "GpuLedger.cs", place: `فایل تازه: app/TreeMaker.Core/Diagnostics/GpuLedger.cs`, src: dd(`public int Live => _live.Values.Sum();
public int Leaked => Volatile.Read(ref _leaked);
public int LiveOf(string kind) => _live.GetValueOrDefault(kind);
internal void Created(string kind) => _live.AddOrUpdate(kind, 1, (_, n) => n + 1);
internal void Deleted(string kind) => _live.AddOrUpdate(kind, -1, (_, n) => n - 1);
internal void Forgotten() => Interlocked.Increment(ref _leaked);`), why: `دفتر به‌ازای هر «نوع» (mesh، texture…) می‌شمارد؛ <code>Leaked</code> را بعداً می‌فهمیم.` }
      ],
      see: `دو تست: <code>Dispose</code> دو بار ← <code>Release</code> یک بار؛ دفتر بعد از <code>a.Dispose()</code> دو بار هنوز ۲ زنده نشان می‌دهد. 🧪 جهش: حذف نگهبان ← هر دو تست افتادند.`,
      errors: [`فراموش کردن <code>base("mesh")</code> در سازنده ← خطای کامپایل (سازنده‌ی پایه نوع می‌خواهد).`, `<code>Release</code> را <code>public</code> کردن ← کسی بدون ثبت در دفتر صدایش می‌زند.`],
      widgets: []
    },
    {
      title: `Finalizer: فقط گزارش می‌دهد`, minutes: 6,
      problem: `اگر برنامه‌نویس <code>Dispose</code> را فراموش کند، می‌توانیم در <code>~GpuResource()</code> بافر را پاک کنیم؟`,
      options: [
        `<b>بله، در finalizer <code>GL.DeleteBuffer</code>:</b> finalizer روی نخ GC اجرا می‌شود؛ آن نخ زمینه‌ی (context) GL ندارد؛ فراخوانی بی‌اثر یا خطرناک است.`,
        `<b>فقط گزارش:</b> finalizer می‌شمارد (<code>Leaked</code>) تا در Debug یا <code>dotnet-counters</code> بفهمیم. و <code>GC.SuppressFinalize</code> بعد از <code>Dispose</code> تا گزارش دروغ ندهد.`
      ],
      choice: `گزینه‌ی دوم. در تست: شیء فراموش‌شده بعد از GC ← <code>Leaked = 1</code> ولی <code>Live</code> هنوز ۱ است، چون شیء GPU واقعاً پاک نشده.`,
      code: [
        { file: "GpuResource.cs", place: `پایان فایل و داخل <code>Dispose</code> (همان‌ها که در قدم قبل دیدی)`, src: dd(`    GC.SuppressFinalize(this);
~GpuResource() => _ledger.Forgotten(); // the finalizer runs on another thread, where no GL context is current: it can only report`), why: `اگر <code>SuppressFinalize</code> نباشد، هر شیء درست‌Dispose‌شده هم «نشت» گزارش می‌شود (🧪 جهش ← یک تست افتاد).` },
        { file: "IndexedMesh.cs", place: `فایل موجود: app/TreeMaker/Rendering/IndexedMesh.cs (درس ۴؛ حالا از <code>GpuResource</code> ارث می‌برد)`, src: dd(`public sealed class IndexedMesh : GpuResource
    protected override void Release()
    {
        if (_instancedVao != 0) GL.DeleteVertexArray(_instancedVao);
        GL.DeleteBuffer(_ebo);
        GL.DeleteBuffer(_vbo);
        GL.DeleteVertexArray(_vao);`), why: `به‌جای <code>IDisposable</code> مستقیم، فقط <code>Release</code> می‌نویسیم. ‌<code>ColoredMesh</code>، <code>Texture2D</code> و <code>ShaderProgram</code> همین‌طور عوض شدند.` }
      ],
      see: `تست‌های «فراموش‌شده گزارش می‌شود» و «درست‌Dispose‌شده گزارش نمی‌شود». ⚠ هر دو با <code>GC.Collect()</code> و <code>WaitForPendingFinalizers()</code> و تابع <code>NoInlining</code> نوشته شده‌اند تا متغیر محلی تست شیء را زنده نگه ندارد؛ اگر روزی ناپایدار شدند، اول همین را ببین.`,
      errors: [`finalizer از نخ دیگر <code>GL.DeleteBuffer</code> صدا بزند ← در بهترین حالت بی‌اثر، در بدترین پاک‌کردن بافر دیگری.`, `در تست، شیء را در همان متد بسازی ← GC آن را زنده می‌بیند و «Leaked» صفر می‌ماند.`],
      widgets: ['guess50a']
    },
    {
      title: `اول بساز، بعد آزاد کن: GpuSlot`, minutes: 6,
      problem: `<code>RebuildTree</code> اول مش قدیم را <code>Dispose</code> می‌کرد و بعد <code>_builder.Build</code> را صدا می‌زد. اگر <code>Build</code> استثنا بدهد چه می‌شود؟`,
      options: [
        `<b>ترتیب قبلی:</b> مش قدیم آزاد شده ولی فیلد هنوز به آن اشاره می‌کند و <code>_treeDirty</code> هنوز <code>true</code> است؛ هر فریم دوباره استثنا.`,
        `<b><code>GpuSlot&lt;T&gt;.Replace(create)</code>:</b> اول <code>create()</code>؛ اگر شکست خورد مقدار قدیم دست‌نخورده می‌ماند؛ اگر موفق بود، عوض و بعد قدیم آزاد می‌شود.`
      ],
      choice: `گزینه‌ی دوم. الگوی «ساخت جدید ← جابه‌جایی ← آزادسازی قدیم» را یک بار در یک کلاس کوچک و تست‌پذیر نوشتیم. هزینه: لحظه‌ای هر دو در حافظه‌ی GPU‌اند.`,
      code: [
        { file: "GpuSlot.cs", place: `فایل تازه: app/TreeMaker.Core/Diagnostics/GpuSlot.cs`, src: dd(`public void Replace(Func<T?> create)
{
    var fresh = create(); // if this throws, Value is untouched: the old mesh keeps drawing
    var old = Value;
    Value = fresh;
    old?.Dispose();
}
public void Dispose() => Replace(() => null);`), why: `فقط به <code>IDisposable</code> نیاز دارد، پس با <code>Fake</code> در تست هم کار می‌کند.` },
        { file: "MainWindow.xaml.cs", place: `متد <code>RebuildTree</code> (حالا با اسلات)`, src: dd(`var tree = _builder.Build(_vm.SelectedStrategy, settings); // which algorithm? MainWindow does not know or care. If it throws, no GPU object has been touched
_treeMesh.Replace(() => new ColoredMesh(PrimitiveType.Lines, tree.Skeleton));
_leafMesh.Replace(() => tree.Leaves.Indices.Length == 0 ? null : new IndexedMesh(tree.Leaves)); // an empty buffer is not worth a GL object`), why: `اگر <code>Build</code> بپرد، هنوز هیچ شیء GPU لمس نشده است. اسلات‌های <code>_trunkMesh</code>، <code>_leafMesh</code> و <code>_modelMesh</code> هم همین‌طورند.` }
      ],
      see: `تست‌ها: هنگام ساخت جدید، قدیمی هنوز زنده است (<code>Live == 1</code>)؛ اگر <code>create</code> بپرد، <code>Value</code> همان قبلی است؛ <code>Dispose</code> دوباره و <code>Replace(() =&gt; null)</code> بی‌خطرند. (<b>۳۷۸ تست</b>.) 🧪 جهش: آزادسازی پیش از ساخت ← دو تست افتاد.`,
      errors: [`<code>Replace(new X())</code> (نه لامبدا) ← <code>X</code> پیش از ورود به <code>Replace</code> ساخته می‌شود؛ اگر پرتاب کند، همان مشکل قدیم.`, `در پنجره‌ی بسته‌شده <code>Dispose</code> اسلات‌ها را صدا زدن ← ⚠ زمینه‌ی GL شاید دیگر نباشد؛ این‌جا نمی‌کنیم (پایان فرایند همه را آزاد می‌کند).`],
      widgets: ['slot50']
    },
    {
      title: `نشت مدیریت‌شده: رویداد، و دیدن در ابزار`, minutes: 6,
      problem: `همه‌ی نشت‌ها GPU نیستند. <code>MainWindow</code> به <code>PropertyChanged</code> یک ViewModel گوش می‌دهد که تا پایان برنامه زنده است. اگر گوش‌دادن را قطع نکنیم؟`,
      options: [
        `<b>فقط <code>+=</code>:</b> رویداد، پنجره را (و هر مش و بافری که به آن وصل است) تا پایان برنامه زنده نگه می‌دارد.`,
        `<b><code>+=</code> و در <code>Closed</code> یک <code>-=</code>:</b> ناشر و مشترک هم‌عمر می‌شوند. این را از قبل در <code>MainWindow</code> داریم.`
      ],
      choice: `گزینه‌ی دوم. حالا برای دیدن، شمارنده‌ها را به <code>Meter</code> می‌دهیم: <code>treemaker.gpu.live</code> باید هنگام کشیدن اسلایدر <b>ثابت</b> بماند. برای سمت مدیریت‌شده: در <code>dotnet-counters</code> شمارنده‌ی <code>dotnet.gc.last_collection.heap.size</code> (برای نسل‌های gen0 تا loh و poh) را ببین.`,
      code: [
        { file: "MainWindow.xaml.cs", place: `سازنده‌ی <code>MainWindow</code>`, src: dd(`_vm.PropertyChanged += OnViewModelChanged; // Observer: we get told when a parameter changes
Closed += (_, _) => _vm.PropertyChanged -= OnViewModelChanged;`), why: `خط دوم همان <code>-=</code> است: وقتی پنجره بسته شد، ViewModel دیگر به آن اشاره نمی‌کند.` },
        { file: "TreeMakerMetrics.cs", place: `همان فایل متریک‌ها`, src: dd(`public static readonly ObservableUpDownCounter<int> GpuLive = Meter.CreateObservableUpDownCounter("treemaker.gpu.live", () => GpuLedger.Default.Live, "{object}", "GPU objects made and not yet deleted");
public static readonly ObservableCounter<int> GpuLeaked = Meter.CreateObservableCounter("treemaker.gpu.leaked", () => GpuLedger.Default.Leaked, "{object}", "GPU objects the GC found without a Dispose");`), why: `«Observable»: خود ابزار مقدار را می‌پرسد؛ ما فقط یک لامبدا می‌دهیم که <code>GpuLedger.Default.Live</code> را برمی‌گرداند.` }
      ],
      see: `تست: مشترکی که <code>-=</code> نزده بعد از GC زنده است و مشترکی که <code>-=</code> زده جمع‌آوری شده. (<code>WeakReference</code>) ⚠ <b>اجرای واقعی نشد:</b> نمی‌دانم <code>treemaker.gpu.live</code> در برنامه‌ی WPF با کشیدن اسلایدر واقعاً ثابت می‌ماند (فقط منطق و دفتر تست شد).`,
      errors: [`<code>+=</code> با لامبدا ← نمی‌توان بعداً <code>-=</code> زد (نمونه‌ی دیگری است)؛ متد نام‌دار بنویس.`, `نشت را فقط با «کار می‌کند» تأیید کردن؛ بدون شمارنده نمی‌دانی.`],
      widgets: ['weak50'], safe: true
    }
  ],
  exercise: {
    title: `تمرین: اسلات دوبار Dispose`,
    task: `تستی بنویس که ثابت کند اگر <code>GpuSlot</code> دو بار <code>Dispose</code> شود، مقدارش فقط یک بار <code>Release</code> می‌شود.`,
    hints: [
      `در <code>GpuResourceTests</code> کلاس <code>Fake</code> هست که <code>Releases</code> را می‌شمارد.`,
      `<code>slot.Replace(() =&gt; fake)</code>، بعد دو بار <code>slot.Dispose()</code>.`
    ],
    answerFile: "GpuResourceTests.cs",
    answer: dd(`
[Fact]
public void E50_SlotDisposedTwice_ReleasesTheValueOnce()
{
    var fake = new Fake(new GpuLedger());
    var slot = new GpuSlot<Fake>();
    slot.Replace(() => fake);

    slot.Dispose();
    slot.Dispose();

    Assert.Equal(1, fake.Releases);
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.`
  },
  quiz: [
    { q: `چرا finalizer نمی‌تواند <code>GL.DeleteBuffer</code> را صدا بزند؟`, o: [`روی نخ دیگری اجرا می‌شود که زمینه‌ی GL ندارد`, `چون finalizer هیچ کدی اجرا نمی‌کند`, `چون GL فقط در Debug کار می‌کند`], a: 0, e: `OpenGL به نخ و زمینه‌ی جاری بسته است؛ finalizer فقط می‌تواند گزارش دهد.` },
    { q: `چرا <code>GpuSlot.Replace</code> اول می‌سازد و بعد آزاد می‌کند؟`, o: [`اگر ساختن بپرد، مش قدیم دست‌نخورده می‌ماند`, `چون سریع‌تر است`, `چون GL این را می‌خواهد`], a: 0, e: `در ترتیب قبلی، شکست ساختن یعنی هیچ مشی برای رسم نمی‌ماند.` },
    { q: `کدام نشت را فقط <code>GpuLedger</code> نمی‌بیند؟`, o: [`پنجره‌ای که با یک رویداد زنده مانده (حافظه‌ی مدیریت‌شده)`, `بافر فراموش‌شده`, `Dispose دوباره`], a: 0, e: `دفتر فقط شیء‌های GPU را می‌شمارد؛ برای حافظه‌ی GC شمارنده‌های runtime و <code>WeakReference</code> لازم است.` }
  ],
  summary: [
    `<b><code>GpuResource</code>:</b> <code>Dispose</code> یک‌بار اثر دارد؛ ثبت در <code>GpuLedger</code>.`,
    `<b>Finalizer:</b> فقط گزارش (<code>Leaked</code>)؛ زمینه‌ی GL ندارد.`,
    `<b><code>GpuSlot</code>:</b> اول بساز، بعد آزاد کن؛ شکست ساختن چیزی را خراب نمی‌کند.`,
    `<b>رویداد:</b> هر <code>+=</code> یک <code>-=</code>؛ با <code>WeakReference</code> تست می‌شود.`
  ],
  next: `درس ۵۱: Instancing برای جنگل — یک مش، هزاران درخت، با <code>treemaker.draw.calls</code> برای مقایسه.`,
  commit: `lesson-50: GpuResource, GpuLedger, GpuSlot; meshes, textures and shaders derive from GpuResource; gpu.live metric, 378 tests`,
  tag: 'lesson-50-done',
  verify: [['ok', `✅ build ۰ خطا و ۰ هشدار؛ ۳۷۸ تست سبز (۸ تازه)`], ['ok', `✅ جهش‌ها: نگهبان Dispose، SuppressFinalize، ترتیب Replace ← تست افتاد`], ['warn', `⚠ <b>هیچ GL اجرا نشد</b>: <code>IndexedMesh</code> و بقیه فقط build شدند؛ <code>Live</code> در برنامه‌ی واقعی دیده نشد`], ['warn', `⚠ اینکه درایور واقعی نام آزادشده را دوباره می‌دهد بررسی نشد؛ شبیه‌ساز «بدترین حالت» است`], ['warn', `⚠ آزادسازی در <code>Closed</code> انجام نمی‌شود (زمینه‌ی GL ممکن است رفته باشد)؛ رفتار AvalonDock/GLWpfControl در بستن بررسی نشد`]],
  sources: [
    [`glDeleteBuffers — Khronos OpenGL Refpages (نام‌های نامربوط بی‌صدا نادیده گرفته می‌شوند)`, `https://github.com/KhronosGroup/OpenGL-Refpages/blob/main/gl4/glDeleteBuffers.xml`, 'ok'],
    [`Finalizers — Microsoft Learn (⚠ نخ finalizer را از مستند نخواندم؛ رفتار با تست دیده شد)`, `https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/finalizers`, 'warn'],
    [`Metrics: ObservableUpDownCounter — Microsoft Learn`, `https://learn.microsoft.com/en-us/dotnet/core/diagnostics/metrics-instrumentation`, 'ok'],
    [`dotnet-counters: شمارنده‌های System.Runtime (<code>dotnet.gc.last_collection.heap.size</code>)`, `https://learn.microsoft.com/en-us/dotnet/core/diagnostics/dotnet-counters`, 'ok']
  ]
},
{
  id: 51, title: `Instancing: یک مش، هزاران درخت`, minutes: 25, safeAfter: 3,
  hook: `یک جنگل ۲۰۰۰ درختی را اگر درخت‌به‌درخت بکشیم، هر فریم ۴۰۰۰ draw call و ده‌ها هزار <code>Set…</code> داریم. با instancing همان جنگل «دو» draw call است: مش یک بار، ماتریس هر درخت در یک بافر. اسلایدر را بکش و فراخوانی‌ها را بشمار.`,
  hookWidget: 'instancing51',
  recap: `درس ۵۰ را مرور کن: ۱) <code>GpuResource</code>: Dispose یک‌بار. ۲) <code>GpuSlot</code>: اول بساز، بعد آزاد کن. ۳) هر <code>+=</code> یک <code>-=</code>. <details><summary>و از درس ۴۹</summary>اندازه بگیر؛ امروز شمارنده‌ی <code>treemaker.draw.calls</code> را به <code>TreeMakerMetrics</code> اضافه می‌کنیم تا «قبل و بعد» را ببینی.</details>`,
  steps: [
    {
      title: `هر درخت کجا بایستد؟ Forest.Scatter`, minutes: 6,
      problem: `جنگل یعنی N ماتریس. چطور جای درخت‌ها را بچینیم که یکنواخت باشد، تکرارپذیر باشد (درس ۱۷)، و جلوی دوربین (محوطه‌ی خالی) درخت نیفتد؟`,
      options: [
        `<b>شبکه‌ی منظم یا تصادفی خالص:</b> شبکه ردیف‌های مصنوعی می‌دهد؛ تصادفی خالص جاهایی می‌چسبد و جاهایی خالی است. اضافه‌کردن یک درخت هم همه را عوض می‌کند.`,
        `<b>مارپیچ آفتاب‌گردان:</b> درخت <i>i</i> در شعاع <code>spacing·√(first+i)</code> و زاویه‌ی <code>i × زاویه‌ی طلایی</code>؛ چگالی همه‌جا یکسان، و یک لرزش (jitter) کوچک با <code>SeededRandom</code>. درخت <i>i</i> فقط به <i>i</i> بستگی دارد.`
      ],
      choice: `گزینه‌ی دوم: <code>first</code> مارپیچ را از لبه‌ی محوطه‌ی خالی شروع می‌کند. خروجی <code>Matrix4[]</code> است و از <code>Transform</code> درس ۳ می‌آید؛ هیچ GL نیست، پس تست می‌شود.`,
      code: [
        { file: "Forest.cs", place: `فایل تازه: app/TreeMaker.Core/Rendering/Forest.cs، متد <code>Scatter</code>`, src: dd(`public static Matrix4[] Scatter(int count, float spacing, float clearRadius, int seed)
    var random = new SeededRandom((ulong)seed);
    var result = new Matrix4[Math.Max(count, 0)];
    float first = MathF.Pow(clearRadius / spacing, 2); // the spiral starts outside the clearing
        float radius = spacing * MathF.Sqrt(first + i), angle = i * GoldenAngle; // the density of a sunflower: the same everywhere
        var jitter = new Vector3(random.Range(-1f, 1f), 0f, random.Range(-1f, 1f)) * (0.3f * spacing);
        var at = new Vector3(MathF.Cos(angle) * radius, 0f, MathF.Sin(angle) * radius) + jitter;
        result[i] = new Transform { Position = at, YawDegrees = random.Range(0f, 360f), Scale = Vector3.One * random.Range(0.8f, 1.2f) }.ToMatrix();`), why: `هر درخت دقیقاً چهار عدد تصادفی مصرف می‌کند (دو برای jitter، یکی برای جهت، یکی برای مقیاس)؛ برای همین افزودن درخت، قبلی‌ها را جابه‌جا نمی‌کند (تمرین).` }
      ],
      see: `۷ تست تازه: تعداد دقیق (و منفی ← خالی)، سید یکسان ← جنگل یکسان، محوطه‌ی خالی، هیچ دو درختی روی هم نیست، مقیاس بین ۰٫۸ و ۱٫۲، و <code>Pack</code>. 🧪 جهش‌ها: حذف محوطه‌ی خالی ← تست افتاد؛ بازه‌ی مقیاس ۱٫۵ ← تست افتاد. (<b>۳۸۵ تست</b>.)`,
      errors: [`همه‌ی درخت‌ها یک‌جا ← <code>seed</code> یا <code>spacing</code> صفر.`, `ردیف‌های مصنوعی ← زاویه‌ی ثابت به‌جای زاویه‌ی طلایی.`],
      widgets: ['forest51']
    },
    {
      title: `ماتریس‌ها روی GPU: ۱۶ عدد، سطر یا ستون؟`, minutes: 7,
      problem: `N ماتریس را باید در یک بافر بگذاریم. <code>Matrix4</code> در OpenTK سطر به سطر در حافظه است؛ GLSL ستون به ستون می‌خواند. اگر نادیده بگیریم؟`,
      options: [
        `<b>هر ماتریس را پیش از ارسال ترانهاده کنیم:</b> کار CPU برای هر درخت، و فراموش‌کردنش بی‌صدا خراب می‌کند.`,
        `<b>همان ۱۶ عدد را بفرست و در شیدر از چپ ضرب کن (<code>aInstance * v</code>):</b> خواندن سطرها به‌عنوان ستون‌ها همان ترانهاده است. برای uniform این را با <code>transpose: true</code> حل کرده بودیم؛ برای ویژگی رأس آن پرچم نیست.`
      ],
      choice: `گزینه‌ی دوم. بافر نمونه‌ها یک <code>float[]</code> ساده است؛ <code>MemoryMarshal.Cast</code> مستقیم از <code>Matrix4[]</code> (که <code>StructLayout.Sequential</code> است؛ از سورس OpenTK دیدم) می‌سازدش.`,
      code: [
        { file: "Forest.cs", place: `همان فایل`, src: dd(`// Matrix4 is 16 floats in a row: Row0, Row1, Row2, Row3. We hand them to the GPU as they are.
public static float[] Pack(ReadOnlySpan<Matrix4> matrices) => MemoryMarshal.Cast<Matrix4, float>(matrices).ToArray();`), why: `تست: ماتریس انتقال <code>(1,2,3)</code> ← عددهای ۱۲ تا ۱۵ برابر <code>[1,2,3,1]</code>؛ همین چهار عدد در GPU «ستون آخر» می‌شوند.` },
        { file: "InstanceBuffer.cs", place: `فایل تازه: app/TreeMaker/Rendering/InstanceBuffer.cs (از <code>GpuResource</code> ارث می‌برد)`, src: dd(`// A mat4 input takes FOUR attribute locations, one per column. Divisor 1: the value moves on once per instance, not once per vertex.
public void SetAttributes(int firstLocation)
{
    GL.BindBuffer(BufferTarget.ArrayBuffer, _vbo);
    for (int column = 0; column < 4; column++)
    {
        GL.VertexAttribPointer(firstLocation + column, 4, VertexAttribPointerType.Float, false, FloatsPerMatrix * sizeof(float), column * 4 * sizeof(float));
        GL.EnableVertexAttribArray(firstLocation + column);
        GL.VertexAttribDivisor(firstLocation + column, 1);
    }
}`), why: `یک <code>mat4</code> چهار «مکان» ویژگی می‌گیرد (⚠ از GL Wiki/مشخصات خوانده‌ام ولی متن آن را این‌جا نیاوردم)؛ هر ستون یک <code>vec4</code> است. <code>VertexAttribDivisor(…, 1)</code>: به‌جای هر رأس، با هر <b>نمونه</b> جلو برو (Khronos).` }
      ],
      see: `فقط build و تست‌های <code>Pack</code>. ⚠ بافر روی GPU ساخته و خوانده نشد.`,
      errors: [`درختان همه در مبدأ ← ضرب <code>v * aInstance</code> به‌جای <code>aInstance * v</code> (دمو را ببین).`, `دو ماتریس درهم ← <code>stride</code> غیر از <code>16 * sizeof(float)</code>.`],
      widgets: ['matrix51']
    },
    {
      title: `شیدر: mat4 به‌عنوان ورودی`, minutes: 6,
      problem: `شیدر رأس باید ماتریس نمونه را بخواند و باد (درس ۴۱) هم هنوز کار کند. ولی باد در فضای <b>جهان</b> می‌وزد، نه در فضای درخت چرخیده.`,
      options: [
        `<b>همان <code>sway(aPos)</code> پیش از ماتریس نمونه:</b> درختی که ۹۰ درجه چرخیده، به سمت دیگری خم می‌شود.`,
        `<b>خمش را بعد از ماتریس اضافه کن:</b> <code>sway(aPos) - aPos</code> همان اختلاف خمش است؛ آن را به موقعیت جهان اضافه می‌کنیم.`
      ],
      choice: `گزینه‌ی دوم. ⚠ <b>تقریب:</b> مقیاس نمونه (۰٫۸ تا ۱٫۲) خمش را مقیاس نمی‌کند؛ و حالت «یک درخت در هر draw call» هنوز خمش را در فضای درخت می‌دهد، پس دو حالت از نظر جهت خمش دقیقاً یکی نیستند.`,
      code: [
        { file: "Shaders.cs", place: `فایل موجود: app/TreeMaker/Rendering/Shaders.cs، شیدر تازه‌ی <code>LitInstancedVertex</code>`, src: dd(`layout(location = 3) in mat4 aInstance;
    vNormal = mat3(aInstance) * aNormal; // the fragment shader normalizes, so a uniform scale does no harm
    vec3 flap = aNormal * sin(uTime * 7.0 + dot(aPos, vec3(1.7, 2.3, 1.1))) * uFlutter;
    vec3 world = (aInstance * vec4(aPos + flap, 1.0)).xyz + (sway(aPos) - aPos);
    gl_Position = vec4(world, 1.0) * uMvp;`), why: `ماتریس نرمال لازم نیست: چرخش و مقیاس یکنواخت، و شیدر قطعه <code>normalize</code> می‌کند. <code>uMvp</code> این‌جا فقط <code>view × projection</code> است.` }
      ],
      see: `شیدرهای رأس (دو تای تازه) را با <b>glslangValidator</b> (Khronos) کامپایل‌چک کردم: هر شش شیدر پروژه OK. ⚠ روی GPU واقعی اجرا نشد.`,
      errors: [`<code>layout(location = 3)</code> ولی <code>InstanceLocation = 2</code> در C# ← داده‌ی ستون اشتباه.`, `ماتریس نرمال هنوز در شیدر ولی در C# نفرستادی ← <code>-1</code> بی‌صدا (درس ۵۲).`],
      widgets: ['guess51']
    },
    {
      title: `رسم: UseInstances و DrawInstanced`, minutes: 6,
      problem: `مش و بافر نمونه‌ها دو شیء جدا هستند؛ VAO یک مش به <b>یک</b> بافر نمونه اشاره می‌کند. جنگل عوض شد یا مش تازه ساخته شد؛ چه کنیم؟`,
      options: [
        `<b>هر فریم بافر را دوباره وصل کن:</b> چند فراخوانی اضافه در هر فریم؛ ساده ولی همان هدر رفتنی که می‌خواهیم حذف کنیم.`,
        `<b>یک VAO دوم، یک بار:</b> <code>UseInstances</code> آن را (دوباره) می‌سازد؛ <code>Draw</code> همان VAO قبلی را می‌کشد و <code>DrawInstanced</code> VAO دوم را.`
      ],
      choice: `گزینه‌ی دوم. هر دو سمت (مش تازه یا بافر تازه) <code>AttachForest</code> را صدا می‌زنند. حالت «بدون instancing» را نگه داشتیم تا بتوانی با <code>treemaker.draw.calls</code> مقایسه کنی.`,
      code: [
        { file: "IndexedMesh.cs", place: `فایل موجود: app/TreeMaker/Rendering/IndexedMesh.cs`, src: dd(`public void UseInstances(InstanceBuffer? instances)
{
    if (_instancedVao != 0) GL.DeleteVertexArray(_instancedVao); // it still points at the old buffer
    _instancedVao = 0;
    _instanceCount = 0;
    if (instances is null) return;
    _instancedVao = GL.GenVertexArray();
    GL.BindVertexArray(_instancedVao);
    GL.BindBuffer(BufferTarget.ArrayBuffer, _vbo);
    GL.BindBuffer(BufferTarget.ElementArrayBuffer, _ebo);
    SetVertexAttributes(); // the same three inputs as always
    instances.SetAttributes(InstanceLocation); // plus the matrix: locations 3, 4, 5, 6
    _instanceCount = instances.Count;
}`), why: `همان سه ویژگی مش (<code>SetVertexAttributes</code>) به‌اضافه‌ی چهار مکان ماتریس. VAO قدیم را حذف می‌کنیم چون به بافر قدیم اشاره می‌کند.` },
        { file: "IndexedMesh.cs", place: `همان فایل`, src: dd(`public void DrawInstanced()
{
    if (_instancedVao == 0) throw new InvalidOperationException("Call UseInstances first.");
    TreeMakerMetrics.DrawCalls.Add(1); // one call, however many trees
    GL.BindVertexArray(_instancedVao);
    GL.DrawElementsInstanced(PrimitiveType.Triangles, _indexCount, DrawElementsType.UnsignedInt, IntPtr.Zero, _instanceCount);`), why: `یک فراخوانی، هر چند درخت؛ <code>DrawCalls.Add(1)</code> فقط یک بار شمرده می‌شود. <code>ColoredMesh</code> همین‌طور است (<code>DrawArraysInstanced</code>).` },
        { file: "MainWindow.xaml.cs", place: `متد <code>DrawForest</code>، حالت instancing`, src: dd(`if (_vm.UseInstancing) // two draw calls for the whole forest: one for the branches, one for the leaves
{
    DrawSkeleton(Matrix4.Identity, viewProj, _shaderInstanced, instanced: true); // Identity: the instance matrix is the model
    if (_leafMesh.Value is { } leaves) DrawLit(leaves, Matrix4.Identity, viewProj, Materials.Leaf, windy: true, instanced: true);
    return;`), why: `دو draw call برای کل جنگل: شاخه‌ها و برگ‌ها. <code>Matrix4.Identity</code> چون ماتریس هر نمونه از بافر می‌آید.` },
        { file: "MainWindow.xaml.cs", place: `همان متد، حالت «قبل»`, src: dd(`foreach (var model in _forestMatrices) // the "before" picture: two draw calls and a pile of uniforms per tree
{
    DrawSkeleton(model, viewProj, _shader);
    if (_leafMesh.Value is { } leaves) DrawLit(leaves, model, viewProj, Materials.Leaf, windy: true);
}`), why: `به‌ازای هر درخت دو draw call و ده‌ها <code>Set…</code>: برای مقایسه.` }
      ],
      see: `build سبز، ۳۸۵ تست. ⚠ <b>هیچ‌چیز روی GPU رسم نشد.</b> اسلایدر «Forest trees» و جعبه‌ی «Instancing» در <code>TreePanel</code> هستند؛ مقایسه‌ی زمان واقعی (<code>treemaker.frame.duration</code>) با ۵۰۰۰ درخت را هنوز کسی انجام نداده است.`,
      errors: [`فقط درخت اول (یا هیچ) ← <code>UseInstances</code> بعد از ساخت مش تازه صدا زده نشده.`, `همه روی هم ← <code>divisor</code> صفر (دمو را ببین).`],
      widgets: [], safe: true
    }
  ],
  exercise: {
    title: `تمرین: افزودن یک درخت، دیگران را تکان نمی‌دهد`,
    task: `تستی بنویس که ثابت کند اگر <code>count</code> را از ۱۰۰ به ۱۰۱ ببری، ۱۰۰ ماتریس اول همان می‌مانند.`,
    hints: [
      `دو بار <code>Forest.Scatter</code> با همان <code>spacing</code>، <code>clearRadius</code> و <code>seed</code>.`,
      `برش آرایه: <code>more[..100]</code>.`,
      `<code>Assert.Equal</code> روی آرایه‌ی <code>Matrix4</code> مقدارها را می‌سنجد.`
    ],
    answerFile: "ForestTests.cs",
    answer: dd(`
[Fact]
public void E51_AddingATree_DoesNotMoveTheOthers()
{
    var hundred = Forest.Scatter(100, 3f, 8f, seed: 7);
    var more = Forest.Scatter(101, 3f, 8f, seed: 7);

    Assert.Equal(hundred, more[..100]);
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.`
  },
  quiz: [
    { q: `<code>VertexAttribDivisor(loc, 1)</code> چه می‌کند؟`, o: [`ویژگی را به‌جای هر رأس، با هر نمونه جلو می‌برد`, `ویژگی را غیرفعال می‌کند`, `تعداد نمونه‌ها را ۱ می‌کند`], a: 0, e: `مستند Khronos: مقسوم‌علیه صفر ← هر رأس؛ غیر صفر ← هر <i>divisor</i> نمونه یک‌بار.` },
    { q: `چرا ماتریس را در شیدر به‌صورت <code>aInstance * v</code> ضرب می‌کنیم؟`, o: [`سطرهای OpenTK به‌عنوان ستون‌های GLSL خوانده می‌شوند: ماتریس ترانهاده است`, `چون GLSL ضرب را از چپ می‌کند`, `برای سرعت`], a: 0, e: `برای uniform پرچم <code>transpose</code> داشتیم؛ برای ویژگی رأس نه.` },
    { q: `instancing چه چیزی را کم می‌کند، و چه چیزی را تضمین نمی‌کند؟`, o: [`تعداد draw call و uniform را کم می‌کند؛ سریع‌تر شدن را تضمین نمی‌کند (باید اندازه گرفت)`, `همیشه ۱۰ برابر سریع‌تر`, `فقط حافظه‌ی GPU`], a: 0, e: `شمارش فراخوانی با زمان یکی نیست؛ درس ۴۹: اندازه بگیر.` }
  ],
  summary: [
    `<b>چیدمان:</b> مارپیچ آفتاب‌گردان + jitter با <code>SeededRandom</code>؛ درخت <i>i</i> فقط به <i>i</i> وابسته.`,
    `<b>ماتریس:</b> ۱۶ عدد سطری؛ در GLSL ستونی؛ پس <code>aInstance * v</code>.`,
    `<b>شیدر:</b> <code>mat4</code> = چهار مکان؛ <code>divisor 1</code>؛ خمش باد بعد از ماتریس.`,
    `<b>VAO دوم:</b> <code>UseInstances</code> (هر دو سمت عوض شد ← دوباره وصل کن) و <code>DrawInstanced</code>.`
  ],
  next: `درس ۵۲: تست یکپارچه و دیباگ مشکلات رایج OpenGL — آخرین درس ROADMAP.`,
  commit: `lesson-51: Forest (spiral scatter, Pack), InstanceBuffer, instanced draw for IndexedMesh/ColoredMesh, instanced shaders, forest slider, 385 tests`,
  tag: 'lesson-51-done',
  verify: [['ok', `✅ build ۰ خطا و ۰ هشدار؛ ۳۸۵ تست سبز (۷ تازه)`], ['ok', `✅ شیدرها با glslangValidator (Khronos) کامپایل‌چک شدند`], ['ok', `✅ جهش‌ها: محوطه‌ی خالی، بازه‌ی مقیاس ← تست افتاد`], ['warn', `⚠ <b>هیچ‌چیز روی GPU اجرا نشد</b>: ترتیب ماتریس، <code>VertexAttribDivisor</code>، VAO دوم و ظاهر جنگل فقط از روی مستند و کامپایل`], ['warn', `⚠ «ماتریس = چهار مکان» از GL Wiki/مشخصات: متن را نخواندم؛ فقط «ورودی غیرماتریسی = یک مکان» را در GLSL 4.60 دیدم`], ['warn', `⚠ دو حالت (instancing/بدون) در جهت خمش باد دقیقاً یکی نیستند؛ زمان واقعی اندازه‌گیری نشد`]],
  sources: [
    [`glVertexAttribDivisor — Khronos OpenGL Refpages`, `https://github.com/KhronosGroup/OpenGL-Refpages/blob/main/gl4/glVertexAttribDivisor.xml`, 'ok'],
    [`glDrawElementsInstanced — Khronos (نسخه‌ی ۳٫۱ به بالا)`, `https://github.com/KhronosGroup/OpenGL-Refpages/blob/main/gl4/glDrawElementsInstanced.xml`, 'ok'],
    [`OpenTK Matrix4 (StructLayout.Sequential، Row0…)`, `https://github.com/opentk/opentk/blob/master/src/OpenTK.Mathematics/Matrix/Matrix4.cs`, 'ok'],
    [`GLSL 4.60 spec: ورودی‌های رأس و مکان‌ها`, `https://github.com/KhronosGroup/OpenGL-Registry/blob/main/specs/gl/GLSLangSpec.4.60.html`, 'warn']
  ]
},
{
  id: 52, title: `تست یکپارچه و دیباگ مشکلات رایج OpenGL`, minutes: 25, safeAfter: 3,
  hook: `OpenGL کم‌حرف است: بدون هیچ خطایی صفحه سیاه می‌شود، uniform اشتباه بی‌صدا نادیده گرفته می‌شود و اندیس بیرون از دامنه ممکن است هیچ‌چیز یا هر چیزی بدهد. امروز آخرین درس ROADMAP است: یک تست یکپارچه برای کل مسیر CPU، یک اعتبارسنج مش، <code>glGetError</code> در Debug، و دیدن «<code>-1</code>» ساکت. یک نشانه انتخاب کن و فهرست بررسی‌اش را ببین.`,
  hookWidget: 'doctor52',
  recap: `درس ۵۱ را مرور کن: ۱) مارپیچ آفتاب‌گردان برای جنگل. ۲) <code>aInstance * v</code> چون سطرها ستون می‌شوند. ۳) <code>divisor 1</code> و VAO دوم. <details><summary>و از درس ۵۰</summary>هر <code>Dispose</code> یک‌بار اثر دارد و <code>treemaker.gpu.live</code> باید هنگام کشیدن اسلایدر ثابت بماند.</details>`,
  steps: [
    {
      title: `تست یکپارچه: تا مرز GL`, minutes: 7,
      problem: `تست‌های واحد هر کلاس را جدا می‌سنجند. ولی باگ‌ها بین کلاس‌ها می‌نشینند: راهبرد × سید × عمق ← <code>TreeBuilder</code> ← مش ← آماده برای GPU.`,
      options: [
        `<b>فقط تست واحد:</b> هر قطعه سالم است و ترکیبشان نه (مثلاً یک راهبرد با عمق ۰ مشی با ایندکس بد می‌دهد).`,
        `<b>چند تست یکپارچه تا مرز GL:</b> از <code>CompositionRoot</code> (همان ریشه‌ی ترکیب برنامه) شروع، همه‌ی راهبردها و چند سید و عمق را می‌سازد، و خروجی را با یک اعتبارسنج می‌سنجد. خود GL را نمی‌توان در تست اجرا کرد؛ تا لحظه‌ی آپلود می‌شود.`
      ],
      choice: `گزینه‌ی دوم. اعتبارسنج را در قدم بعد می‌نویسیم؛ این‌جا فقط می‌بینی چطور به‌کار می‌رود. وقتی راهبرد تازه اضافه شود، <code>Strategies</code> آن را خودکار می‌گیرد و تست همان را هم می‌سنجد.`,
      code: [
        { file: "IntegrationTests.cs", place: `فایل تازه: app/TreeMaker.Tests/IntegrationTests.cs`, src: dd(`public void EveryStrategy_Seed_AndDepth_GivesDataTheGpuCanDraw()
{
    using var provider = CompositionRoot.Build();
    var builder = provider.GetRequiredService<TreeBuilder>();
    foreach (var strategy in provider.GetRequiredService<SceneViewModel>().Strategies)
        foreach (int seed in new[] { 1, 7, 99 })
            foreach (int depth in new[] { 0, 3, 6 })
            {
                var tree = builder.Build(strategy, new GrowthSettings(MaxDepth: depth, Seed: seed));
                var what = $"{strategy.Name}, seed {seed}, depth {depth}";
                AssertDrawable(tree.Leaves, what + " (leaves)");
                Assert.Equal(0, tree.Skeleton.Length % 6); // x,y,z,r,g,b per line end
                Assert.All(tree.Skeleton, v => Assert.True(float.IsFinite(v), what + " (skeleton)"));
            }
}`), why: `<code>AssertDrawable</code> پیام را با نام ترکیب (راهبرد، سید، عمق) می‌نویسد، تا شکست «کدام ترکیب» را بگوید. پوست تست‌های دیگر: مکعب، استوانه با ۳، ۱۲ و ۶۴ ضلع، یک OBJ چهارضلعی (از <code>ModelLoader</code>)، یک مثلث GLB، و جنگل ۱۰۰۰ درختی.` }
      ],
      see: `۵ تست تازه (<b>۴۰۸ تست</b> در پایان درس). همه از همان اول سبز بودند؛ پس باید ثابت کنم ضعیف نیستند. 🧪 جهش: در <code>Leaves</code> شماره‌ی رأس اول هر کارت را یکی جابه‌جا کردم (<code>+ 1</code>) ← تست یکپارچه افتاد (و یک تست واحد).`,
      errors: [`مسیر فایل واقعی در تست ← از <code>Path.GetTempPath()</code> بساز و پاک کن.`, `سید ثابت یک ترکیب را می‌پوشاند ← چند سید و عمق، از جمله عمق ۰ (لبه).`],
      widgets: []
    },
    {
      title: `MeshValidator: چیزهایی که OpenGL نمی‌گوید`, minutes: 6,
      problem: `ایندکس بیرون از دامنه، NaN یا نرمال بی‌اندازه، <b>خطای GL نمی‌دهند</b>. چطور بفهمیم داده‌ی ما سالم است؟`,
      options: [
        `<b>رسم کن و ببین:</b> سیاه یعنی هر چیزی.`,
        `<b>اعتبارسنج خالص:</b> یک تابع روی <code>MeshData</code> که فهرست مشکلات به زبان آدمی بدهد. بدون GL؛ پس هم در تست و هم هنگام بارگذاری مدل کاربر قابل‌استفاده است.`
      ],
      choice: `گزینه‌ی دوم. هر ایراد یک جمله، با عدد: «۳ نرمال طول واحد ندارند». NaN فقط یک‌بار گزارش می‌شود (نه دوباره به‌عنوان نرمال بد).`,
      code: [
        { file: "MeshValidator.cs", place: `فایل تازه: app/TreeMaker.Core/Diagnostics/MeshValidator.cs`, src: dd(`public static IReadOnlyList<string> Check(MeshData mesh)
{
    var problems = new List<string>();
    if (mesh.Vertices.Length % MeshData.FloatsPerVertex != 0) problems.Add($"{mesh.Vertices.Length} vertex floats: not a multiple of {MeshData.FloatsPerVertex}.");
    if (mesh.Indices.Length % 3 != 0) problems.Add($"{mesh.Indices.Length} indices: triangles need a multiple of 3.");
    int past = mesh.Indices.Count(i => i >= mesh.VertexCount);
    if (past > 0) problems.Add($"{past} indices point past the last vertex ({mesh.VertexCount} vertices).");
    int broken = mesh.Vertices.Count(v => !float.IsFinite(v));
    if (broken > 0) problems.Add($"{broken} vertex values are NaN or infinite.");
    int skewed = Enumerable.Range(0, mesh.VertexCount).Count(v => !IsUnit(mesh.Vertices.AsSpan(v * MeshData.FloatsPerVertex + 3, 3)));
    if (skewed > 0) problems.Add($"{skewed} normals are not unit length.");
    return problems;
}`), why: `فقط می‌شمارد و می‌گوید. تصمیم (نشان‌دادن به کاربر؟ رد کردن مدل؟) با فراخواننده است. تلورانس نرمال ۱٪.` }
      ],
      see: `۹ تست: مش سالم، مش خالی (ایرادی نیست؛ فقط چیزی کشیده نمی‌شود)، ایندکس بیرون، ۵ ایندکس، ۱۹ عدد، NaN، نرمال طول ۲، و تلورانس (۱٫۰۰۹ می‌گذرد، ۱٫۰۲ نه). 🧪 جهش <code>&gt;=</code> ← <code>&gt;</code> در ایندکس ← تست افتاد.`,
      errors: [`نرمال صفر (مش بدون نرمال) ← «طول واحد ندارد»؛ درست است: شیدر <code>normalize(0)</code> می‌کند.`, `تلورانس خیلی تنگ ← خطای گرد کردن در <code>float</code> هشدار الکی می‌دهد.`],
      widgets: ['validator52']
    },
    {
      title: `glGetError: در حلقه، و فقط در Debug`, minutes: 6,
      problem: `برای اشتباه‌های وضعیت (VAO اشتباه، بافر نبسته‌ایم، بافت ناقص) OpenGL یک «پرچم خطا» می‌گذارد؛ باید خودمان بپرسیم.`,
      options: [
        `<b>بعد از هر فراخوانی بپرس:</b> کد شلوغ، و (در برخی درایورها ⚠) هر پرسش هزینه دارد.`,
        `<b>یک تابع <code>[Conditional("DEBUG")]</code> که چند نقطه‌ی کلیدی (پایان <code>CreateScene</code>، پایان فریم) را می‌پرسد:</b> در Release حذف می‌شود. و چون چند پرچم می‌تواند هم‌زمان باشد، تا <code>NoError</code> در حلقه می‌خوانیم (Khronos).`
      ],
      choice: `گزینه‌ی دوم. اسم‌گذاری عدد در Core (تست‌پذیر) و خود فراخوانی GL در پروژه‌ی WPF می‌ماند. اگر خطا دیدی، نقطه‌ها را کوچک‌تر کن (باینری سرچ) تا خط مقصر پیدا شود.`,
      code: [
        { file: "GlError.cs", place: `فایل تازه: app/TreeMaker.Core/Diagnostics/GlError.cs`, src: dd(`public static string Describe(int code) => code switch
{
    0x0000 => "NO_ERROR",
    0x0500 => "INVALID_ENUM: an enum argument is not allowed in this call",
    0x0501 => "INVALID_VALUE: a number is out of range (a negative size? a texture unit that does not exist?)",
    0x0502 => "INVALID_OPERATION: not allowed in the current state (wrong program or VAO bound? no buffer bound?)",`), why: `کدها از مستند Khronos: <code>0x0500</code> تا <code>0x0506</code> و <code>0</code>. توضیح بعد از نام، حدس‌های رایج را می‌دهد.` },
        { file: "GlCheck.cs", place: `فایل تازه: app/TreeMaker/Rendering/GlCheck.cs`, src: dd(`[Conditional("DEBUG")] // in a Release build the call, and its argument, are not compiled at all
public static void Errors(string where)
{
    ErrorCode code;
    while ((code = GL.GetError()) != ErrorCode.NoError) // several flags can be set: read until it says NoError
        Debug.WriteLine($"GL error after {where}: {GlError.Describe((int)code)}");
}`), why: `خروجی در پنجره‌ی Output ویژوال استودیو می‌آید. در <code>MainWindow</code> پایان <code>CreateScene</code> و پایان <code>OnRender</code> صدایش می‌زنند.` }
      ],
      see: `تست: هر هشت کد، نامش را می‌دهد؛ کد ناشناخته به‌صورت hex دیده می‌شود. ⚠ <b><code>GlCheck.Errors</code> هرگز با GL واقعی اجرا نشد</b>؛ نام <code>ErrorCode.NoError</code> را کامپایلر OpenTK 4.9.4 پذیرفت و همین.`,
      errors: [`خطا را «در جای دیگر» می‌بینی ← پرچم تا خوانده نشود می‌ماند؛ خطای فریم قبل را هم دیده‌ای.`, `فراخوانی در Release ← در این پروژه حذف می‌شود، ولی فقط چون نماد <code>DEBUG</code> در پروژه‌ی فراخواننده (WPF) تعریف است.`],
      widgets: ['guess52b']
    },
    {
      title: `«-1» ساکت: کش uniform و هشدار`, minutes: 6,
      problem: `اگر نام uniform را غلط بنویسی (<code>"uHieght"</code>) یا کامپایلر آن را حذف کرده باشد (چون شیدر استفاده‌اش نمی‌کند)، <code>GetUniformLocation</code> مقدار <code>-1</code> می‌دهد و <code>glUniform*</code> آن را <b>بی‌صدا</b> نادیده می‌گیرد. <code>GetError</code> هم چیزی نمی‌گوید.`,
      options: [
        `<b>همان‌طور بماند:</b> «اسلایدر اثر ندارد» و یک ساعت شکار.`,
        `<b>نگاه‌داشتن مکان‌ها در یک دیکشنری (یک‌بار پرسیدن) و یک خط هشدار برای <code>-1</code> در Debug.</b> اثر جانبی خوب: دیگر هر فریم ده‌ها بار نام را به درایور نمی‌دهیم (⚠ سود را اندازه نگرفتم؛ مدرک ندارم که گلوگاه بود).`
      ],
      choice: `گزینه‌ی دوم. شیدر نمونه‌ی ما (<code>LitInstancedVertex</code>) عمداً <code>uNormalMatrix</code> ندارد؛ برای همین <code>DrawLit</code> آن را فقط در حالت غیرنمونه‌ای می‌فرستد، تا هشدار الکی نیاید.`,
      code: [
        { file: "ShaderProgram.cs", place: `فایل موجود: app/TreeMaker/Rendering/ShaderProgram.cs (درس ۲؛ همه‌ی <code>Set…</code> حالا از <code>Location</code> می‌گذرند)`, src: dd(`// Lesson 52: GL ignores a call whose location is -1 (a misspelt name, or a uniform the compiler removed). Say so once, in Debug.
private int Location(string name)
{
    if (_locations.TryGetValue(name, out int location)) return location;
    location = GL.GetUniformLocation(_handle, name);
    if (location < 0) Debug.WriteLine($"Shader uniform \\"{name}\\" was not found: calls that set it are silently ignored.");
    return _locations[name] = location;
}`), why: `مقدار <code>-1</code> هم کش می‌شود، پس هشدار فقط یک بار می‌آید (نه هر فریم).` },
        { file: "MainWindow.xaml.cs", place: `متد <code>DrawLit</code>`, src: dd(`if (!instanced) lit.SetMatrix3("uNormalMatrix", Transform.NormalMatrixOf(model)); // not "model": see lesson 41`), why: `شیدر نمونه‌ای ماتریس نرمال ندارد؛ نفرستادنش، هشدار را ساکت می‌کند و دقیقاً همان است که «-1 ساکت» را به یک تصمیم آگاهانه تبدیل می‌کند.` }
      ],
      see: `build سبز، <b>۴۰۸ تست</b>. ⚠ <b>هشدار <code>Debug.WriteLine</code> را هیچ‌وقت روی ویندوز ندیدم</b>؛ فقط کامپایل شد. KHR_debug (<code>GL.DebugMessageCallback</code>) را عمداً وصل نکردم: در OpenGL 3.3 فقط به‌صورت افزونه است و در دسترس‌بودنش را بررسی نکرده‌ام؛ کار بعدی.`,
      errors: [`نام را در C# و شیدر یکی ننوشتن ← هشدار Debug را بخوان.`, `uniform ای که شیدر استفاده نمی‌کند ← کامپایلر حذفش می‌کند و <code>-1</code> می‌شود؛ خطا نیست.`],
      widgets: ['guess52a'], safe: true
    }
  ],
  exercise: {
    title: `تمرین: دو نرمال خراب`,
    task: `تستی بنویس که برای مشی با <b>دو</b> نرمال به طول ۲ و یک نرمال درست، دقیقاً یک پیام بدهد: <code>"2 normals are not unit length."</code>`,
    hints: [
      `<code>MeshData</code> هشت عدد به‌ازای هر رأس می‌خواهد: x y z nx ny nz u v.`,
      `سه رأس، ایندکس <code>[0, 1, 2]</code>.`,
      `<code>Assert.Equal</code> روی فهرست یک‌عضوی.`
    ],
    answerFile: "MeshValidatorTests.cs",
    answer: dd(`
[Fact]
public void E52_TwoBadNormals_AreCountedTogether()
{
    var mesh = new MeshData(
        [0, 0, 0, 0, 0, 2, 0, 0,
         1, 0, 0, 0, 0, 2, 1, 0,
         0, 1, 0, 0, 0, 1, 0, 1], [0, 1, 2]);

    Assert.Equal(["2 normals are not unit length."], MeshValidator.Check(mesh));
}`),
    answerNote: `تمرین است و در <code>/app</code> نیست؛ روی کپی موقت اجرا شد و سبز بود.`
  },
  quiz: [
    { q: `چرا <code>glGetError</code> را در حلقه تا <code>NoError</code> می‌خوانیم؟`, o: [`چند پرچم خطا می‌تواند هم‌زمان باشد و هر بار یکی برمی‌گردد`, `چون یک بار خواندن کار نمی‌کند`, `برای سرعت`], a: 0, e: `Khronos: «glGetError should always be called in a loop, until it returns GL_NO_ERROR».` },
    { q: `<code>shader.SetFloat("uHieght", 1f)</code> (غلط املایی) چه می‌کند؟`, o: [`بی‌صدا نادیده گرفته می‌شود (مکان <code>-1</code>)`, `GL_INVALID_VALUE می‌دهد`, `استثنای C#`], a: 0, e: `مستند <code>glUniform</code>: مکان <code>-1</code> بی‌صدا نادیده گرفته می‌شود.` },
    { q: `تست یکپارچه ما تا کجا می‌رود و کجا نمی‌رسد؟`, o: [`تا آپلود به GPU؛ وضعیت GL، لینک شیدر و ترتیب رسم را نمی‌سنجد`, `همه‌چیز را از جمله GPU می‌سنجد`, `فقط ریاضی ماتریس`], a: 0, e: `برای آن بخش‌ها: <code>GlCheck</code>، هشدار <code>-1</code> و ابزارهای بیرونی (RenderDoc ⚠).` }
  ],
  summary: [
    `<b>تست یکپارچه:</b> کل مسیر CPU از <code>CompositionRoot</code> تا مش؛ مرز = GL.`,
    `<b>MeshValidator:</b> ایرادهایی که GL ساکت می‌ماند (ایندکس، NaN، نرمال).`,
    `<b>GlCheck:</b> <code>[Conditional("DEBUG")]</code> و خواندن در حلقه.`,
    `<b>-1:</b> کش مکان‌ها و هشدار؛ نفرستادن uniform مورد نیاز نیست را آگاهانه کن.`
  ],
  next: `ROADMAP تمام شد (۵۲ درس). کارهای پیشنهادی (در ROADMAP، «ایده‌های بعدی»): نمای WPF برای داکینگ خودمان، KHR_debug، نمونه‌ی مدل glTF واقعی، بهینه‌سازی تجزیه‌ی OBJ پس از اندازه‌گیری.`,
  commit: `lesson-52: MeshValidator, GlError/GlCheck (Debug), uniform location cache with -1 warning, integration tests, 408 tests`,
  tag: 'lesson-52-done',
  verify: [['ok', `✅ build ۰ خطا و ۰ هشدار؛ ۴۰۸ تست سبز (۲۳ تازه در این درس)`], ['ok', `✅ جهش‌ها: <code>&gt;=</code> ← <code>&gt;</code> در اعتبارسنج، و ایندکس <code>+ 1</code> در <code>Leaves</code> ← تست افتاد (یکپارچه هم)`], ['warn', `⚠ <b><code>GlCheck</code> و کش uniform با GL واقعی اجرا نشدند</b> (لینوکس)؛ فقط کامپایل`], ['warn', `⚠ رفتار ایندکس بیرون از دامنه در درایور واقعی (هیچ؟ خراب؟ crash؟) تأییدنشده؛ در دمو با ⚠ آمده`], ['warn', `⚠ KHR_debug و RenderDoc روی برنامه‌ی واقعی بررسی نشدند`]],
  sources: [
    [`glGetError — Khronos OpenGL Refpages (حلقه تا NO_ERROR؛ کدهای خطا)`, `https://github.com/KhronosGroup/OpenGL-Refpages/blob/main/gl4/glGetError.xml`, 'ok'],
    [`glUniform — Khronos (location = -1 بی‌صدا نادیده گرفته می‌شود)`, `https://github.com/KhronosGroup/OpenGL-Refpages/blob/main/gl4/glUniform.xml`, 'ok'],
    [`ConditionalAttribute — C# language specification / Microsoft Learn`, `https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/attributes/general`, 'ok'],
    [`RenderDoc: In-application API و دیباگ OpenGL (⚠ اجرا نشد)`, `https://renderdoc.org/docs/behind_scenes/opengl_support.html`, 'warn']
  ]
}

];
