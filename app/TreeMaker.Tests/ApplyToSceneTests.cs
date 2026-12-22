using TreeMaker.Graph;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

public class ApplyToSceneTests
{
    [Fact]
    public void Apply_CopiesTheGraphsAnswerToTheSliders()
    {
        var scene = TestHost.NewVm();
        var editor = new GraphViewModel(GraphSamples.Tree(), scene: scene); // sample: depth 2 + 3, spread 45

        editor.ApplyToSceneCommand.Execute(null);

        Assert.Equal(5, scene.TreeDepth);
        Assert.Equal(45, scene.TreeSpread);
        Assert.Equal("Applied to the scene.", editor.Status);
    }

    [Fact]
    public void AValueOutsideTheSliderRange_IsClampedBeforeItReachesTheScene()
    {
        var g = GraphSamples.Tree();
        var scene = TestHost.NewVm();
        var editor = new GraphViewModel(g, scene: scene);
        editor.SetValue(editor.Nodes.First(n => n.IsNumber && n.Value == 45), 500); // far above the 60 degree limit

        editor.ApplyToSceneCommand.Execute(null);

        Assert.Equal(60, scene.TreeSpread);
    }

    [Fact]
    public void WithoutAScene_ApplyDoesNothing_AndDoesNotCrash()
    {
        var editor = new GraphViewModel(GraphSamples.Tree());
        editor.ApplyToSceneCommand.Execute(null);
        Assert.DoesNotContain("Applied", editor.Status);
    }
}

public class SceneWindTests
{
    [Fact]
    public void Advance_LeansTheTreeAlongTheWind()
    {
        var scene = TestHost.NewVm();
        for (int i = 0; i < 600; i++) scene.Advance(1f / 60f, OpenTK.Mathematics.Vector3.Zero);
        Assert.True(scene.Sway.Bend > 0.05f);
    }

    [Fact]
    public void ACalmSlider_LeavesTheTreeStraight()
    {
        var scene = TestHost.NewVm();
        scene.WindStrength = 0;
        for (int i = 0; i < 600; i++) scene.Advance(1f / 60f, OpenTK.Mathematics.Vector3.Zero);
        Assert.Equal(0f, scene.Sway.Bend);
    }
}
