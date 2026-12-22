using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class RenderModeTests
{
    [Fact]
    public void EveryMode_HasAShaderCode_InsideTheRangeTheShaderKnows()
        => Assert.All(Enum.GetValues<RenderMode>(), m => Assert.InRange(RenderModes.ShaderCode(m), 0, 3));

    [Fact]
    public void OnlyWireframeSharesACodeWithAnotherMode_BecauseItShadesLikeLit()
    {
        var groups = Enum.GetValues<RenderMode>().GroupBy(RenderModes.ShaderCode).Where(g => g.Count() > 1).ToList();
        var shared = Assert.Single(groups);
        Assert.Equal(new[] { RenderMode.Lit, RenderMode.Wireframe }, shared.ToArray());
    }

    [Fact]
    public void ANewModeWithoutAShaderCode_FailsLoudly()
        => Assert.Throws<ArgumentOutOfRangeException>(() => RenderModes.ShaderCode((RenderMode)99));

    [Fact]
    public void OnlyWireframe_ChangesRasterization()
        => Assert.Equal(new[] { RenderMode.Wireframe }, Enum.GetValues<RenderMode>().Where(RenderModes.IsWireframe).ToArray());

    [Fact]
    public void ViewModel_StartsLit_ListsEveryMode_AndAnnouncesChanges()
    {
        var vm = TestHost.NewVm();
        var changed = new List<string?>();
        vm.PropertyChanged += (_, e) => changed.Add(e.PropertyName);
        Assert.Equal(RenderMode.Lit, vm.Mode);
        Assert.Equal(Enum.GetValues<RenderMode>(), vm.RenderModeChoices);
        vm.Mode = RenderMode.Normals;
        Assert.Contains("Mode", changed);
    }
}
