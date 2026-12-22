using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using TreeMaker.Growth;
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

    public SceneViewModel(IEnumerable<IGrowthStrategy> strategies)
    {
        Strategies = strategies.ToList();
        if (Strategies.Count == 0) throw new ArgumentException("At least one growth strategy is required.", nameof(strategies));
        SelectedStrategy = Strategies[0];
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
