using CommunityToolkit.Mvvm.Input;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

public class SceneViewModelTests
{
    [Fact]
    public void CubeSpeed_StartsAt20() => Assert.Equal(20, new SceneViewModel().CubeSpeed);

    [Fact]
    public void ChangingSpeed_RaisesPropertyChangedWithTheName()
    {
        var vm = new SceneViewModel();
        var names = new List<string?>();
        vm.PropertyChanged += (_, e) => names.Add(e.PropertyName);

        vm.CubeSpeed = 90;

        Assert.Contains("CubeSpeed", names);
        Assert.Equal(90, vm.CubeSpeed);
    }

    [Fact]
    public void ChangingSpeed_AlsoNotifiesTheDerivedProperty()
    {
        var vm = new SceneViewModel();
        var names = new List<string?>();
        vm.PropertyChanged += (_, e) => names.Add(e.PropertyName);

        vm.CubeSpeed = 60;

        Assert.Contains("RevolutionsPerMinute", names);
        Assert.Equal(10, vm.RevolutionsPerMinute); // 60 deg/s = 10 rev/min
    }

    [Fact]
    public void SettingTheSameValue_RaisesNothing()
    {
        var vm = new SceneViewModel();
        int raised = 0;
        vm.PropertyChanged += (_, _) => raised++;

        vm.CubeSpeed = 20; // already 20

        Assert.Equal(0, raised);
    }

    [Fact]
    public void Reset_IsDisabledAtTheDefaultSpeed()
        => Assert.False(new SceneViewModel().ResetCommand.CanExecute(null));

    [Fact]
    public void ChangingSpeed_EnablesResetAndRaisesCanExecuteChanged()
    {
        var vm = new SceneViewModel();
        int raised = 0;
        vm.ResetCommand.CanExecuteChanged += (_, _) => raised++;

        vm.CubeSpeed = 50;

        Assert.True(vm.ResetCommand.CanExecute(null));
        Assert.Equal(1, raised);
    }

    [Fact]
    public void Reset_PutsTheSpeedBackAndDisablesItself()
    {
        var vm = new SceneViewModel { CubeSpeed = 90 };
        int raised = 0;
        vm.ResetCommand.CanExecuteChanged += (_, _) => raised++;

        vm.ResetCommand.Execute(null);

        Assert.Equal(20, vm.CubeSpeed);
        Assert.False(vm.ResetCommand.CanExecute(null));
        Assert.Equal(1, raised); // Execute itself raises nothing; the setter does, once
    }

    [Fact]
    public void TogglePause_FlipsIsPausedAndTheLabel()
    {
        var vm = new SceneViewModel();

        vm.TogglePauseCommand.Execute(null);

        Assert.True(vm.IsPaused);
        Assert.Equal("Resume cube", vm.PauseLabel);
    }

    [Fact]
    public void LibraryFact_ExecuteDoesNotCheckCanExecute()
    {
        int calls = 0;
        var cmd = new RelayCommand(() => calls++, () => false);

        cmd.Execute(null); // the Button would not call this; code can

        Assert.False(cmd.CanExecute(null));
        Assert.Equal(1, calls);
    }

    [Fact]
    public void GeneratedCommand_IsTheSameInstanceEveryTime()
    {
        var vm = new SceneViewModel();

        Assert.Same(vm.TogglePauseCommand, vm.TogglePauseCommand);
    }

    [Fact]
    public void TogglePause_AnnouncesThePauseLabel()
    {
        var vm = new SceneViewModel();
        var names = new List<string?>();
        vm.PropertyChanged += (_, e) => names.Add(e.PropertyName);

        vm.TogglePauseCommand.Execute(null);

        Assert.Contains("PauseLabel", names);
    }

    [Fact]
    public void SceneParameters_HaveTheDefaultsTheViewAssumes()
    {
        var vm = new SceneViewModel();

        Assert.Equal(1, vm.CubeHeight);
        Assert.True(vm.ShowGrid);
    }

    [Fact]
    public void ChangingCubeHeight_TellsObserversWhichPropertyChanged()
    {
        var vm = new SceneViewModel();
        var names = new List<string?>();
        vm.PropertyChanged += (_, e) => names.Add(e.PropertyName);

        vm.CubeHeight = 2;

        Assert.Equal(new[] { "CubeHeight" }, names);
    }

    [Fact]
    public void DarkTheme_IsTheDefault_AndChangingItIsAnnounced()
    {
        var vm = new SceneViewModel();
        var names = new List<string?>();
        vm.PropertyChanged += (_, e) => names.Add(e.PropertyName);

        vm.IsDarkTheme = false;

        Assert.Equal(new[] { "IsDarkTheme" }, names);
        Assert.True(new SceneViewModel().IsDarkTheme);
    }
}
