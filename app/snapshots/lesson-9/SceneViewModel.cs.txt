using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace TreeMaker.ViewModels;

public class SceneViewModel : ObservableObject
{
    private const double DefaultSpeed = 20;
    private double _cubeSpeed = DefaultSpeed; // degrees per second
    private bool _isPaused;

    public SceneViewModel()
    {
        TogglePauseCommand = new RelayCommand(() => IsPaused = !IsPaused);
        ResetCommand = new RelayCommand(Reset, CanReset);
    }

    public IRelayCommand TogglePauseCommand { get; }
    public IRelayCommand ResetCommand { get; }

    private void Reset() => CubeSpeed = DefaultSpeed;
    private bool CanReset() => CubeSpeed != DefaultSpeed;

    public bool IsPaused
    {
        get => _isPaused;
        set
        {
            if (SetProperty(ref _isPaused, value))
                OnPropertyChanged(nameof(PauseLabel));
        }
    }

    public string PauseLabel => IsPaused ? "Resume cube" : "Pause cube";

    public double CubeSpeed
    {
        get => _cubeSpeed;
        set
        {
            if (SetProperty(ref _cubeSpeed, value))
            {
                OnPropertyChanged(nameof(RevolutionsPerMinute));
                ResetCommand.NotifyCanExecuteChanged(); // CanReset may have changed
            }
        }
    }

    // Read-only and computed: no field, no setter, so we must announce it ourselves.
    public double RevolutionsPerMinute => _cubeSpeed / 6; // deg/s * 60 / 360
}
