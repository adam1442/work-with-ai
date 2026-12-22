using System.ComponentModel;
using System.IO;
using System.Windows;
using System.Windows.Input;
using System.Xml;
using AvalonDock.Serializer.Xml;
using AvalonDock.Themes;
using OpenTK.Graphics.OpenGL4;
using OpenTK.Mathematics;
using OpenTK.Wpf;
using TreeMaker.Diagnostics;
using TreeMaker.Growth;
using TreeMaker.Models;
using TreeMaker.Rendering;
using TreeMaker.Themes;
using TreeMaker.ViewModels;

namespace TreeMaker;

public partial class MainWindow : Window
{
    private readonly OrbitCamera _camera = new();
    private readonly SceneViewModel _vm; // handed in by the container (lesson 22)
    private readonly TreeBuilder _builder; // grows the tree and logs; no GL inside (lesson 23)
    private ShaderProgram _shader = null!;
    private ColoredMesh _grid = null!;
    private ColoredMesh _triangle = null!;
    private ShaderProgram _lit = null!;
    private ShaderProgram _litInstanced = null!; // lesson 51: the same look, but the model matrix comes from the instance
    private ShaderProgram _shaderInstanced = null!;
    private IndexedMesh _cubeMesh = null!;
    private readonly Dictionary<TextureKind, Texture2D> _textures = new(); // one GPU picture per kind, shared by every material
    private readonly GpuSlot<IndexedMesh> _trunkMesh = new(); // rebuilt whenever the segment count changes; a slot makes the new one before it frees the old (lesson 50)
    private bool _trunkDirty = true; // true at the start, so the first frame builds it
    private readonly GpuSlot<ColoredMesh> _treeMesh = new(); // the skeleton: one line per branch
    private readonly GpuSlot<IndexedMesh> _leafMesh = new(); // leaf cards; empty when there are none
    private bool _treeDirty = true;
    private readonly GpuSlot<IndexedMesh> _modelMesh = new(); // the opened model; empty = none
    private bool _modelDirty;
    private readonly GpuSlot<InstanceBuffer> _forestBuffer = new(); // lesson 51: one matrix per tree, on the GPU
    private Matrix4[] _forestMatrices = []; // the same matrices on the CPU: the one-draw-per-tree mode needs them
    private bool _forestDirty;
    private readonly Transform _model = new() { Position = new(0f, 0f, -4f) };
    private float _treeHeight; // top of the tallest branch: the wind needs it to know "how high up" a vertex is
    private readonly Transform _tree = new() { Position = new(-3f, 0f, -2f) };
    private readonly Transform _trunk = new() { Position = new(3f, 0f, 0f) };
    private readonly Transform _cube = new() { Position = new(0f, 0.5f, 0f) };
    private readonly Transform _left = new() { Position = new(-1.5f, 0f, 0f) };
    private readonly Transform _right = new() { Position = new(1.5f, 0f, 0f), Scale = new(1f, 1.6f, 1f) };
    private readonly string _layoutFile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "TreeMaker", "layout.xml");
    private byte[] _defaultLayout = []; // the layout as the XAML wrote it: "Reset layout" goes back here
    private Vector3 _background; // GL clear colour: OpenGL cannot read XAML resources
    private bool _ready;
    private Point _lastMouse;

    public MainWindow(SceneViewModel vm, TreeBuilder builder)
    {
        _vm = vm;
        _builder = builder;
        InitializeComponent();
        DataContext = _vm; // XAML bindings look here
        _vm.PropertyChanged += OnViewModelChanged; // Observer: we get told when a parameter changes
        Closed += (_, _) => _vm.PropertyChanged -= OnViewModelChanged;
        Closing += (_, _) => SaveLayout(); // remember where the user put the panels
        RestoreLayout(); // ... and put them back next time
        ApplyCubeHeight(); // the first value never "changes", so apply it once by hand
        ApplyTheme(); // same rule for the theme
        GlView.Start(new GLWpfControlSettings { MajorVersion = 3, MinorVersion = 3 });
        GlView.Render += OnRender; // subscribe only AFTER Start
    }

    private void OnViewModelChanged(object? sender, PropertyChangedEventArgs e)
    {
        if (e.PropertyName == nameof(SceneViewModel.CubeHeight)) ApplyCubeHeight();
        if (e.PropertyName == nameof(SceneViewModel.IsDarkTheme)) ApplyTheme();
        if (e.PropertyName == nameof(SceneViewModel.ForestSize)) _forestDirty = true;
        if (e.PropertyName == nameof(SceneViewModel.Model)) _modelDirty = true; // lesson 43: new data arrived; rebuild on the render thread
        if (e.PropertyName == nameof(SceneViewModel.TrunkSegments)) _trunkDirty = true; // no GL here: only raise a flag
        if (e.PropertyName is nameof(SceneViewModel.TreeDepth) or nameof(SceneViewModel.TreeSpread)
            or nameof(SceneViewModel.TreeSeed) or nameof(SceneViewModel.TreeJitter)
            or nameof(SceneViewModel.LeavesPerTip) or nameof(SceneViewModel.SelectedStrategy)) _treeDirty = true;
    }

    private void ApplyTheme()
    {
        ThemeManager.Apply(_vm.IsDarkTheme); // WPF side: swap the dictionary
        Dock.Theme = _vm.IsDarkTheme ? new Vs2013DarkTheme() : new Vs2013LightTheme(); // the docking chrome has its own theme (lesson 46)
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
        _litInstanced = new ShaderProgram(Shaders.LitInstancedVertex, Shaders.LitFragment);
        _shaderInstanced = new ShaderProgram(Shaders.ColoredInstancedVertex, Shaders.ColoredFragment);
        _cubeMesh = new IndexedMesh(Primitives.Cube());
        foreach (var kind in Enum.GetValues<TextureKind>().Where(k => k != TextureKind.None))
            _textures[kind] = new Texture2D(ProceduralTextures.For(kind)); // GL calls: the context is current inside Render
        _ready = true;
        GlCheck.Errors("CreateScene");
    }

    private void OnRender(TimeSpan delta)
    {
        TreeMakerMetrics.FrameMs.Record(delta.TotalMilliseconds); // lesson 49: for dotnet-counters
        if (!_ready) CreateScene();
        if (_trunkDirty) RebuildTrunk(); // the context is current here, so GL calls are safe
        if (_treeDirty) RebuildTree();
        if (_forestDirty) RebuildForest();
        if (_modelDirty) RebuildModel();
        int w = GlView.FrameBufferWidth, h = GlView.FrameBufferHeight;
        if (w == 0 || h == 0) return;

        GL.Viewport(0, 0, w, h);
        GL.ClearColor(_background.X, _background.Y, _background.Z, 1f);
        GL.Clear(ClearBufferMask.ColorBufferBit | ClearBufferMask.DepthBufferBit);
        GL.Enable(EnableCap.DepthTest);
        GL.PolygonMode(TriangleFace.FrontAndBack, RenderModes.IsWireframe(_vm.Mode) ? PolygonMode.Line : PolygonMode.Fill); // the only face value core profile accepts

        _vm.Advance((float)delta.TotalSeconds, _tree.Position); // physics runs in fixed steps inside (lesson 39)
        _left.YawDegrees += 45f * (float)delta.TotalSeconds; // spin: Model changes every frame
        var viewProj = _camera.View * _camera.Projection((float)w / h);

        _shader.Use();
        _shader.SetMatrix("uMvp", viewProj); // grid: Model = identity
        _shader.SetFloat("uHeight", 0f); // height 0 = this object does not sway
        if (_vm.ShowGrid) _grid.Draw(); // pulled every frame: cheap, so no event needed
        DrawTriangle(_left, viewProj);
        DrawTriangle(_right, viewProj);
        DrawCube(viewProj, (float)delta.TotalSeconds);
        DrawLit(_trunkMesh.Value!, _trunk.ToMatrix(), viewProj, Materials.Bark);
        DrawTree(viewProj);
        if (_modelMesh.Value is { } model) DrawLit(model, _model.ToMatrix(), viewProj, Materials.Cube);
        if (_leafMesh.Value is { } leaves) DrawLit(leaves, _tree.ToMatrix(), viewProj, Materials.Leaf, windy: true);
        DrawForest(viewProj);
        GlCheck.Errors("frame"); // Debug builds only
    }

    private void RebuildModel()
    {
        _modelMesh.Replace(() => _vm.Model is null ? null : new IndexedMesh(_vm.Model)); // the new buffers first, then the old ones go
        _modelDirty = false;
    }

    private byte[] SerializeLayout()
    {
        using var stream = new MemoryStream();
        new XmlLayoutSerializer(Dock).Serialize(stream); // the whole arrangement as XML: panes, tabs, sizes, floating windows
        return stream.ToArray();
    }

    private void RestoreLayout()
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
    }

    private void OnResetLayout(object sender, RoutedEventArgs e) => ResetLayout();

    private void SaveLayout()
    {
        try { Directory.CreateDirectory(Path.GetDirectoryName(_layoutFile)!); new XmlLayoutSerializer(Dock).Serialize(_layoutFile); }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { } // losing a layout is not worth a crash on exit
    }

    private async void OnOpenModel(object sender, RoutedEventArgs e) // an event handler: the one place async void is right
    {
        var dialog = new Microsoft.Win32.OpenFileDialog { Filter = ModelLoader.DialogFilter }; // a dialog is View business
        if (dialog.ShowDialog(this) == true) await _vm.LoadModelAsync(dialog.FileName);
    }

    private void RebuildTree()
    {
        var settings = new GrowthSettings(MaxDepth: _vm.TreeDepth, SpreadDegrees: (float)_vm.TreeSpread,
            Seed: _vm.TreeSeed, Jitter: (float)_vm.TreeJitter, LeavesPerTip: _vm.LeavesPerTip);
        var tree = _builder.Build(_vm.SelectedStrategy, settings); // which algorithm? MainWindow does not know or care. If it throws, no GPU object has been touched
        _treeHeight = tree.Branches.Count == 0 ? 0f : tree.Branches.Max(b => b.End.Y);
        _treeMesh.Replace(() => new ColoredMesh(PrimitiveType.Lines, tree.Skeleton));
        _leafMesh.Replace(() => tree.Leaves.Indices.Length == 0 ? null : new IndexedMesh(tree.Leaves)); // an empty buffer is not worth a GL object
        _treeDirty = false;
        AttachForest(); // the meshes are new, so their instanced VAOs must be made again (lesson 51)
    }

    private void RebuildForest()
    {
        _forestMatrices = Forest.Scatter(_vm.ForestSize, spacing: 3f, clearRadius: 9f, seed: 7);
        _forestBuffer.Replace(() => _forestMatrices.Length == 0 ? null : new InstanceBuffer(Forest.Pack(_forestMatrices)));
        _forestDirty = false;
        AttachForest();
    }

    private void AttachForest() // a mesh draws instanced through a VAO that points at ONE buffer: when either side is new, join them again
    {
        _leafMesh.Value?.UseInstances(_forestBuffer.Value);
        _treeMesh.Value?.UseInstances(_forestBuffer.Value);
    }

    private void DrawForest(Matrix4 viewProj)
    {
        if (_forestBuffer.Value is null) return;
        if (_vm.UseInstancing) // two draw calls for the whole forest: one for the branches, one for the leaves
        {
            DrawSkeleton(Matrix4.Identity, viewProj, _shaderInstanced, instanced: true); // Identity: the instance matrix is the model
            if (_leafMesh.Value is { } leaves) DrawLit(leaves, Matrix4.Identity, viewProj, Materials.Leaf, windy: true, instanced: true);
            return;
        }
        foreach (var model in _forestMatrices) // the "before" picture: two draw calls and a pile of uniforms per tree
        {
            DrawSkeleton(model, viewProj, _shader);
            if (_leafMesh.Value is { } leaves) DrawLit(leaves, model, viewProj, Materials.Leaf, windy: true);
        }
    }

    private void DrawTree(Matrix4 viewProj) => DrawSkeleton(_tree.ToMatrix(), viewProj, _shader);

    private void DrawSkeleton(Matrix4 model, Matrix4 viewProj, ShaderProgram program, bool instanced = false)
    {
        program.Use();
        program.SetMatrix("uMvp", model * viewProj);
        program.SetVector3("uBend", _vm.BendVector); // the skeleton leans with the leaves
        program.SetFloat("uHeight", _treeHeight);
        if (instanced) _treeMesh.Value!.DrawInstanced(); else _treeMesh.Value!.Draw();
        program.SetFloat("uHeight", 0f); // the next object must not inherit it
    }

    private void RebuildTrunk()
    {
        _trunkMesh.Replace(() => new IndexedMesh(Primitives.Cylinder(_vm.TrunkSegments, 0.3f, 2f)));
        _trunkDirty = false;
    }

    private void DrawCube(Matrix4 viewProj, float dt)
    {
        if (!_vm.IsPaused) _cube.YawDegrees += (float)_vm.CubeSpeed * dt;
        DrawLit(_cubeMesh, _cube.ToMatrix(), viewProj, Materials.Cube);
    }

    private void DrawLit(IndexedMesh mesh, Matrix4 model, Matrix4 viewProj, Material material, bool windy = false, bool instanced = false)
    {
        var m = material.ForMode(_vm.Mode); // the render mode may change the material (wireframe keeps every pixel)
        var lit = instanced ? _litInstanced : _lit; // same uniforms, other vertex shader
        lit.Use();
        lit.SetMatrix("uMvp", model * viewProj);
        if (!instanced) lit.SetMatrix3("uNormalMatrix", Transform.NormalMatrixOf(model)); // not "model": see lesson 41
        lit.SetVector3("uBend", windy ? _vm.BendVector : Vector3.Zero); // only the tree sways
        lit.SetFloat("uHeight", windy ? _treeHeight : 0f);
        lit.SetFloat("uTime", _vm.Sway.Time);
        lit.SetFloat("uFlutter", windy ? 0.03f * (float)_vm.WindStrength : 0f); // metres along the leaf's normal
        lit.SetVector3("uToLight", Vector3.Normalize(new(0.4f, 1f, 0.6f)));
        lit.SetVector3("uColor", m.Color);
        lit.SetInt("uMode", RenderModes.ShaderCode(_vm.Mode)); // pulled every frame, like ShowGrid
        lit.SetInt("uUseTex", m.Texture == TextureKind.None ? 0 : 1);
        lit.SetVector2("uUvScale", m.Scale);
        lit.SetFloat("uCutoff", m.AlphaCutoff);
        if (m.Texture != TextureKind.None) _textures[m.Texture].Bind(); // unit 0; the sampler uTex reads unit 0
        lit.SetInt("uTex", 0);
        if (instanced) mesh.DrawInstanced(); else mesh.Draw();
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
