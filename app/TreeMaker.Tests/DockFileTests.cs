using TreeMaker.Docking;

namespace TreeMaker.Tests;

public class DockFileTests
{
    private static readonly string[] Known = ["viewport", "scene", "tree"];

    private static DockNode Sample() => new Split(DockAxis.Horizontal, 0.3, new Tabs(["viewport"]), new Tabs(["scene", "tree"], 1));

    [Fact]
    public void WriteThenRead_GivesTheSameLayout()
    {
        var result = DockFile.Read(DockFile.Write(Sample()), Known);

        Assert.Null(result.Error);
        Assert.Equal(DockLayout.Describe(Sample()), DockLayout.Describe(result.Root)); // ratio and active tab included
    }

    [Fact]
    public void APanelTheAppNoLongerKnows_IsDropped()
    {
        var json = DockFile.Write(DockLayout.Dock(Sample(), "old", "tree", DockSide.Center));

        Assert.Equal("H0.3([viewport] | [*scene,tree])", DockLayout.Describe(DockFile.Read(json, Known).Root));
    }

    [Fact]
    public void ANewPanelTheFileLacks_IsAddedAsATab()
    {
        var result = DockFile.Read(DockFile.Write(Sample()), [.. Known, "model"]);

        Assert.Contains("model", DockLayout.Panels(result.Root)); // a user who updates the app must be able to find the new panel
    }

    [Theory]
    [InlineData("")]
    [InlineData("not json")]
    [InlineData("""{"Version":2,"Root":null}""")]
    [InlineData("""{"Version":1,"Root":{"Kind":"circle"}}""")]
    [InlineData("""{"Version":1,"Root":{"Kind":"split","Axis":"Horizontal","Ratio":1.5,"First":{"Kind":"tabs","Ids":["a"]},"Second":{"Kind":"tabs","Ids":["b"]}}}""")]
    [InlineData("""{"Version":1,"Root":{"Kind":"split","Axis":"Vertical","Ratio":1,"First":{"Kind":"tabs","Ids":["a"]},"Second":{"Kind":"tabs","Ids":["b"]}}}""")]
    [InlineData("""{"Version":1,"Root":{"Kind":"split","Axis":"Vertical","Ratio":0,"First":{"Kind":"tabs","Ids":["a"]},"Second":{"Kind":"tabs","Ids":["b"]}}}""")]
    [InlineData("""{"Version":1,"Root":{"Kind":"tabs","Ids":[]}}""")]
    [InlineData("""{"Version":1,"Root":{"Kind":"tabs","Ids":["scene","scene"]}}""")]
    [InlineData("""{"Version":1,"Root":null,"Extra":1}""")]
    public void ABadFile_IsAMessage_NotACrash(string json)
    {
        var result = DockFile.Read(json, Known);

        Assert.Null(result.Root);
        Assert.StartsWith("Could not read the layout", result.Error);
    }

    [Fact]
    public void ABadActiveIndex_IsRepaired()
    {
        var json = """{"Version":1,"Root":{"Kind":"tabs","Ids":["viewport","scene","tree"],"Active":9}}""";

        Assert.Equal("[*viewport,scene,tree]", DockLayout.Describe(DockFile.Read(json, Known).Root));
    }

    [Fact]
    public void AnEmptyLayoutFile_StillGetsEveryPanel()
    {
        var result = DockFile.Read("""{"Version":1,"Root":null}""", Known);

        Assert.Equal(Known.Order(), DockLayout.Panels(result.Root).Order()); // the file said nothing: all three arrive, as tabs
    }
}
