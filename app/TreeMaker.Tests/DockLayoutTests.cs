using TreeMaker.Docking;

namespace TreeMaker.Tests;

public class DockLayoutTests
{
    private static DockNode Tab(params string[] ids) => new Tabs(ids);

    private static DockNode Three() => new Split(DockAxis.Horizontal, 0.5, Tab("viewport"), new Split(DockAxis.Vertical, 0.5, Tab("scene"), Tab("tree")));

    [Fact]
    public void Describe_ShowsTheWholeTreeOnOneLine()
    {
        Assert.Equal("H([viewport] | V([scene] | [tree]))", DockLayout.Describe(Three()));
        Assert.Equal("[a,*b]", DockLayout.Describe(new Tabs(["a", "b"], 1)));
        Assert.Equal("H0.3([a] | [b])", DockLayout.Describe(new Split(DockAxis.Horizontal, 0.3, Tab("a"), Tab("b"))));
    }

    [Fact]
    public void Remove_TheLastPanel_LeavesNothing() => Assert.Null(DockLayout.Remove(Tab("a"), "a"));

    [Fact]
    public void Remove_FromASplit_GivesTheSpaceToTheOtherHalf()
    {
        var tree = DockLayout.Remove(Three(), "scene");

        Assert.Equal("H([viewport] | [tree])", DockLayout.Describe(tree)); // no empty group, no split with one child
    }

    [Fact]
    public void Remove_FromTabs_ShowsTheFirstTabAgain()
    {
        var tree = DockLayout.Remove(new Tabs(["a", "b", "c"], 2), "c");

        Assert.Equal("[*a,b]", DockLayout.Describe(tree));
    }

    [Fact]
    public void Remove_OfAnUnknownId_ChangesNothing() => Assert.Equal(DockLayout.Describe(Three()), DockLayout.Describe(DockLayout.Remove(Three(), "nope")));

    [Theory]
    [InlineData(DockSide.Left, "H([x] | [a])")]
    [InlineData(DockSide.Right, "H([a] | [x])")]
    [InlineData(DockSide.Top, "V([x] | [a])")]
    [InlineData(DockSide.Bottom, "V([a] | [x])")]
    [InlineData(DockSide.Center, "[a,*x]")]
    public void Dock_PutsTheNewPanelOnTheChosenSide(DockSide side, string expected)
    {
        var tree = DockLayout.Dock(Tab("a"), "x", "a", side);

        Assert.Equal(expected, DockLayout.Describe(tree));
    }

    [Fact]
    public void Dock_AnExistingPanel_MovesIt_AndTheOldPlaceCloses()
    {
        var tree = DockLayout.Dock(Three(), "scene", "viewport", DockSide.Center);

        Assert.Equal("H([viewport,*scene] | [tree])", DockLayout.Describe(tree));
        Assert.Equal(3, DockLayout.Panels(tree).Count());
    }

    [Fact]
    public void Dock_OntoItself_IsANoOp()
    {
        var before = Three();

        Assert.Same(before, DockLayout.Dock(before, "tree", "tree", DockSide.Left));
    }

    [Fact]
    public void Dock_ToAPanelThatIsNotThere_IsAnError() =>
        Assert.Throws<ArgumentException>(() => DockLayout.Dock(Three(), "scene", "ghost", DockSide.Left));

    [Fact]
    public void Dock_DoesNotChangeTheTreeItWasGiven()
    {
        var before = Three();
        var text = DockLayout.Describe(before);

        DockLayout.Dock(before, "scene", "viewport", DockSide.Top);

        Assert.Equal(text, DockLayout.Describe(before)); // records are values: the old tree is still there (so Undo can use it, lesson 34)
    }

    [Fact]
    public void AnyMoves_KeepEveryPanelExactlyOnce_AndNoEmptyGroups()
    {
        var random = new Random(42);
        string[] ids = ["a", "b", "c", "d", "e"];
        DockNode? tree = Tab(ids);
        for (int step = 0; step < 300; step++)
        {
            tree = DockLayout.Dock(tree, ids[random.Next(5)], ids[random.Next(5)], Enum.GetValues<DockSide>()[random.Next(5)]);

            Assert.Equal(ids, DockLayout.Panels(tree).Order());          // each panel once, none lost
            Assert.DoesNotContain("[]", DockLayout.Describe(tree));      // no empty group
        }
    }
}
