using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using OpenTK.Mathematics;
using TreeMaker.Growth;
using TreeMaker.Models;
using TreeMaker.Physics;
using TreeMaker.Rendering;

namespace TreeMaker.ViewModels;

public partial class SceneViewModel : ObservableObject
{
    private const double DefaultSpeed = 20;

    [ObservableProperty]
    [NotifyPropertyChangedFor(nameof(RevolutionsPerMinute))]
    [NotifyCanExecuteChangedFor(nameof(ResetCommand))]
    public partial double CubeSpeed { get; set; } = DefaultSpeed; // degrees per second

    [ObservableProperty]
    [NotifyPropertyChangedFor(nameof(PauseLabel))]
    public partial bool IsPaused { get; set; }

    [ObservableProperty]
    public partial double CubeHeight { get; set; } = 1; // scale on Y; the View reacts when it changes

    [ObservableProperty]
    public partial bool ShowGrid { get; set; } = true; // the View reads it every frame

    [ObservableProperty]
    public partial RenderMode Mode { get; set; } = RenderMode.Lit; // how the scene is shown (lesson 27); read every frame

    public IReadOnlyList<RenderMode> RenderModeChoices { get; } = Enum.GetValues<RenderMode>(); // the ComboBox lists these

    [ObservableProperty]
    public partial bool IsDarkTheme { get; set; } = true; // the View swaps the theme dictionary and the GL clear colour

    [ObservableProperty]
    public partial int TrunkSegments { get; set; } = 12; // sides of the trunk; the View rebuilds the mesh when it changes

    [ObservableProperty]
    public partial int TreeDepth { get; set; } = 4; // generations of branches; the View rebuilds the skeleton

    [ObservableProperty]
    public partial double TreeSpread { get; set; } = 30; // degrees between a child and its parent

    [ObservableProperty]
    public partial int TreeSeed { get; set; } = 1; // the recipe number: the same seed always grows the same tree

    [ObservableProperty]
    public partial double TreeJitter { get; set; } = 0.3; // 0 = regular, 1 = wild

    public IReadOnlyList<IGrowthStrategy> Strategies { get; } // the ComboBox lists these; the container hands them in

    [ObservableProperty]
    public partial IGrowthStrategy SelectedStrategy { get; set; } // the View asks it to grow the tree

    [ObservableProperty]
    public partial int LeavesPerTip { get; set; } = 3; // leaf cards on each tip; 0 = bare tree

    [ObservableProperty]
    public partial double WindStrength { get; set; } = 0.3; // metres of lean in a steady wind; 0 = calm

    [ObservableProperty]
    public partial int ForestSize { get; set; } // trees around the middle (lesson 51); 0 = no forest

    [ObservableProperty]
    public partial bool UseInstancing { get; set; } = true; // one draw call for the whole forest, or one per tree (to compare)

    public TreeSway Sway { get; } = new(); // the tree's spring; the View asks it for Bend every frame

    [ObservableProperty]
    public partial MeshData? Model { get; set; } // an opened .obj or .glb, ready for the GPU; null = none. The View rebuilds its buffers when it changes

    [ObservableProperty]
    public partial string ModelStatus { get; set; } = "No model opened.";

    public Wind CurrentWind => new(new Vector3(1f, 0f, 0.4f), (float)WindStrength); // blowing mostly towards +X

    public SceneViewModel(IEnumerable<IGrowthStrategy> strategies)
    {
        Strategies = strategies.ToList();
        if (Strategies.Count == 0) throw new ArgumentException("At least one growth strategy is required.", nameof(strategies));
        SelectedStrategy = Strategies[0];
    }

    public Vector3 BendVector => CurrentWind.Heading * Sway.Bend; // where the top of the tree is pushed, in model space

    public async Task LoadModelAsync(string path, CancellationToken ct = default)
    {
        try
        {
            var result = await ModelLoader.LoadAsync(path, height: 2f, ct); // .obj or .glb; a ViewModel: no ConfigureAwait(false) (lesson 38)
            if (result.Mesh is null) { ModelStatus = result.Error!; return; } // all or nothing: the old model stays
            Model = result.Mesh;
            ModelStatus = $"Opened {Path.GetFileName(path)}: {result.Mesh.VertexCount} vertices, {result.Mesh.Indices.Length / 3} triangles.";
        }
        catch (OperationCanceledException) { ModelStatus = "Open cancelled."; }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { ModelStatus = $"Could not open: {e.Message}"; }
    }

    public void Advance(float frameSeconds, Vector3 treePosition) => Sway.Advance(frameSeconds, CurrentWind, treePosition);

    public void Apply(GrowthSettings s) // the graph's answer becomes the sliders' values (lesson 39)
    {
        TreeDepth = s.MaxDepth;
        TreeSpread = s.SpreadDegrees;
    }

    public string PauseLabel => IsPaused ? "Resume cube" : "Pause cube";

    // Read-only and computed: no field, no setter, so [NotifyPropertyChangedFor] announces it.
    public double RevolutionsPerMinute => CubeSpeed / 6; // deg/s * 60 / 360

    [RelayCommand]
    private void TogglePause() => IsPaused = !IsPaused;

    [RelayCommand(CanExecute = nameof(CanReset))]
    private void Reset() => CubeSpeed = DefaultSpeed;

    private bool CanReset() => CubeSpeed != DefaultSpeed;

    [RelayCommand]
    private void NewSeed() => TreeSeed = Random.Shared.Next(1, 100_000); // picking a seed may be random; using it is not
}
