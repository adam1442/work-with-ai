using System.ComponentModel;
using System.Windows;
using System.Windows.Input;
using OpenTK.Graphics.OpenGL4;
using OpenTK.Mathematics;
using OpenTK.Wpf;
using TreeMaker.Rendering;
using TreeMaker.Themes;
using TreeMaker.ViewModels;

namespace TreeMaker;

public partial class MainWindow : Window
{
    private readonly OrbitCamera _camera = new();
    private readonly SceneViewModel _vm = new();
    private ShaderProgram _shader = null!;
    private ColoredMesh _grid = null!;
    private ColoredMesh _triangle = null!;
    private ShaderProgram _lit = null!;
    private IndexedMesh _cubeMesh = null!;
    private readonly Transform _cube = new() { Position = new(0f, 0.5f, 0f) };
    private readonly Transform _left = new() { Position = new(-1.5f, 0f, 0f) };
    private readonly Transform _right = new() { Position = new(1.5f, 0f, 0f), Scale = new(1f, 1.6f, 1f) };
    private Vector3 _background; // GL clear colour: OpenGL cannot read XAML resources
    private bool _ready;
    private Point _lastMouse;

    public MainWindow()
    {
        InitializeComponent();
        DataContext = _vm; // XAML bindings look here
        _vm.PropertyChanged += OnViewModelChanged; // Observer: we get told when a parameter changes
        Closed += (_, _) => _vm.PropertyChanged -= OnViewModelChanged;
        ApplyCubeHeight(); // the first value never "changes", so apply it once by hand
        ApplyTheme(); // same rule for the theme
        GlView.Start(new GLWpfControlSettings { MajorVersion = 3, MinorVersion = 3 });
        GlView.Render += OnRender; // subscribe only AFTER Start
    }

    private void OnViewModelChanged(object? sender, PropertyChangedEventArgs e)
    {
        if (e.PropertyName == nameof(SceneViewModel.CubeHeight)) ApplyCubeHeight();
        if (e.PropertyName == nameof(SceneViewModel.IsDarkTheme)) ApplyTheme();
    }

    private void ApplyTheme()
    {
        ThemeManager.Apply(_vm.IsDarkTheme); // WPF side: swap the dictionary
        _background = ScenePalette.Background(_vm.IsDarkTheme); // GL side: same decision, as numbers
    }

    private void ApplyCubeHeight()
    {
        float h = (float)_vm.CubeHeight;
        _cube.Scale = new(1f, h, 1f);
        _cube.Position = new(0f, 0.5f * h, 0f); // keep the bottom face on the grid
    }

    // GL calls are only valid while the context is current: inside Render.
    private void CreateScene()
    {
        _shader = new ShaderProgram(Shaders.ColoredVertex, Shaders.ColoredFragment);
        _grid = MeshFactory.Grid();
        _triangle = MeshFactory.Triangle();
        _lit = new ShaderProgram(Shaders.LitVertex, Shaders.LitFragment);
        _cubeMesh = new IndexedMesh(Primitives.Cube());
        _ready = true;
    }

    private void OnRender(TimeSpan delta)
    {
        if (!_ready) CreateScene();
        int w = GlView.FrameBufferWidth, h = GlView.FrameBufferHeight;
        if (w == 0 || h == 0) return;

        GL.Viewport(0, 0, w, h);
        GL.ClearColor(_background.X, _background.Y, _background.Z, 1f);
        GL.Clear(ClearBufferMask.ColorBufferBit | ClearBufferMask.DepthBufferBit);
        GL.Enable(EnableCap.DepthTest);

        _left.YawDegrees += 45f * (float)delta.TotalSeconds; // spin: Model changes every frame
        var viewProj = _camera.View * _camera.Projection((float)w / h);

        _shader.Use();
        _shader.SetMatrix("uMvp", viewProj); // grid: Model = identity
        if (_vm.ShowGrid) _grid.Draw(); // pulled every frame: cheap, so no event needed
        DrawTriangle(_left, viewProj);
        DrawTriangle(_right, viewProj);
        DrawCube(viewProj, (float)delta.TotalSeconds);
    }

    private void DrawCube(Matrix4 viewProj, float dt)
    {
        if (!_vm.IsPaused) _cube.YawDegrees += (float)_vm.CubeSpeed * dt;
        var model = _cube.ToMatrix();
        _lit.Use();
        _lit.SetMatrix("uMvp", model * viewProj);
        _lit.SetMatrix("uModel", model);
        _lit.SetVector3("uToLight", Vector3.Normalize(new(0.4f, 1f, 0.6f)));
        _lit.SetVector3("uColor", new(0.35f, 0.75f, 0.45f));
        _cubeMesh.Draw();
    }

    private void DrawTriangle(Transform model, Matrix4 viewProj)
    {
        _shader.SetMatrix("uMvp", model.ToMatrix() * viewProj); // Model * View * Projection
        _triangle.Draw();
    }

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
        => _camera.Zoom(e.Delta / 120f);
}
