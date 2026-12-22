using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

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
    public partial bool IsDarkTheme { get; set; } = true; // the View swaps the theme dictionary and the GL clear colour

    public string PauseLabel => IsPaused ? "Resume cube" : "Pause cube";

    // Read-only and computed: no field, no setter, so [NotifyPropertyChangedFor] announces it.
    public double RevolutionsPerMinute => CubeSpeed / 6; // deg/s * 60 / 360

    [RelayCommand]
    private void TogglePause() => IsPaused = !IsPaused;

    [RelayCommand(CanExecute = nameof(CanReset))]
    private void Reset() => CubeSpeed = DefaultSpeed;

    private bool CanReset() => CubeSpeed != DefaultSpeed;
}
