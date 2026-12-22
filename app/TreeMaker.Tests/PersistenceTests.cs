using System.Globalization;
using System.Text.Json;
using TreeMaker.Graph;
using TreeMaker.Persistence;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

public class PersistenceTests
{
    private static Dictionary<int, Point2> Places(NodeGraph g) => g.Nodes.ToDictionary(n => n.Id, n => new Point2(n.Id * 10.5, n.Id * 3));

    [Fact]
    public void WriteThenRead_GivesTheSameGraph_WithTheSameIdsAndPlaces()
    {
        var g = GraphSamples.Tree();
        var back = GraphFile.Read(GraphFile.Write(g, Places(g)));
        Assert.Null(back.Error);
        Assert.Equal(g.Nodes.Select(n => (n.Id, n.Type.Name, n.Value)), back.Graph!.Nodes.Select(n => (n.Id, n.Type.Name, n.Value)));
        Assert.Equal(g.Edges, back.Graph.Edges);
        Assert.Equal(Places(g), back.Places);
    }

    [Fact]
    public void ALoadedGraph_NeverReusesAnId()
    {
        var g = GraphSamples.Tree();
        g.RemoveNode(g.Nodes.Max(n => n.Id)); // a gap at the end: ids are not 1..n any more
        var back = GraphFile.Read(GraphFile.Write(g, Places(g))).Graph!;
        Assert.Equal(g.Nodes.Max(n => n.Id) + 1, back.AddNode(NodeTypes.Add).Id);
    }

    [Fact]
    public void TheFile_IsReadableText_WithCamelCaseNamesAndAVersion()
    {
        var g = GraphSamples.Tree();
        using var doc = JsonDocument.Parse(GraphFile.Write(g, Places(g)));
        Assert.Equal(GraphFile.CurrentVersion, doc.RootElement.GetProperty("version").GetInt32());
        Assert.Equal("Number", doc.RootElement.GetProperty("nodes")[0].GetProperty("type").GetString());
        Assert.True(doc.RootElement.GetProperty("edges")[0].TryGetProperty("fromPort", out _));
    }

    [Fact]
    public void TheFile_DoesNotDependOnTheCurrentCulture()
    {
        var comma = (CultureInfo)CultureInfo.InvariantCulture.Clone();
        comma.NumberFormat.NumberDecimalSeparator = ",";
        var g = GraphSamples.Tree();
        g.SetValue(1, 2.5);
        var old = CultureInfo.CurrentCulture;
        try { CultureInfo.CurrentCulture = comma; Assert.Contains("2.5", GraphFile.Write(g, Places(g))); }
        finally { CultureInfo.CurrentCulture = old; }
    }

    [Theory]
    [InlineData("")]
    [InlineData("{not json")]
    [InlineData("null")]
    [InlineData("[]")]
    [InlineData("""{"version":1}""")]                                  // no nodes at all
    [InlineData("""{"version":1,"nodes":null,"edges":[]}""")]
    [InlineData("""{"version":7,"nodes":[],"edges":[]}""")]            // a version we do not know
    [InlineData("""{"version":1,"nodes":[{"id":1,"type":"Banana","value":0,"x":0,"y":0}],"edges":[]}""")]
    [InlineData("""{"version":1,"nodes":[{"id":1,"type":"Add","value":0,"x":0,"y":0},{"id":1,"type":"Add","value":0,"x":0,"y":0}],"edges":[]}""")]
    public void ABadFile_IsRefusedWithAReason_AndNeverThrows(string json)
    {
        var result = GraphFile.Read(json);
        Assert.Null(result.Graph);
        Assert.False(string.IsNullOrWhiteSpace(result.Error));
    }

    [Fact]
    public void AHandEditedWire_GoesThroughConnect_SoACycleIsRefused()
    {
        string node(int id) => $$"""{"id":{{id}},"type":"Add","value":0,"x":0,"y":0}""";
        string wire(int a, int b) => $$"""{"from":{{a}},"fromPort":0,"to":{{b}},"toPort":0}""";
        string json = $$"""{"version":1,"nodes":[{{node(1)}},{{node(2)}}],"edges":[{{wire(1, 2)}},{{wire(2, 1)}}]}""";
        var result = GraphFile.Read(json);
        Assert.Null(result.Graph);
        Assert.Contains(ConnectMessages.Describe(ConnectResult.WouldCreateCycle), result.Error);
    }

    [Fact]
    public void TryLoad_ReplacesTheEditor_AndForgetsTheHistory()
    {
        var other = new GraphViewModel(GraphSamples.Tree());
        other.MoveNode(other.Nodes[0], 40, 40);
        var vm = new GraphViewModel(GraphSamples.Tree());
        vm.SetValue(vm.Nodes.First(n => n.IsNumber), 9);
        Assert.True(vm.CanUndo);
        Assert.True(vm.TryLoad(other.ToJson()));
        Assert.False(vm.CanUndo); // old commands point at nodes that are gone
        Assert.Equal((40, 40), (vm.Nodes[0].X, vm.Nodes[0].Y));
        Assert.Equal(other.Edges.Count, vm.Edges.Count);
    }

    [Fact]
    public void ABadFile_LeavesTheEditorExactlyAsItWas()
    {
        var vm = new GraphViewModel(GraphSamples.Tree());
        string before = vm.ToJson();
        Assert.False(vm.TryLoad("""{"version":1,"nodes":[],"edges":[{"from":1,"fromPort":0,"to":2,"toPort":0}]}"""));
        Assert.Equal(before, vm.ToJson());
        Assert.Contains("Wire", vm.Status);
    }

    [Fact]
    public void LoadedEditor_StillUndoesNewWork()
    {
        var vm = new GraphViewModel(GraphSamples.Tree());
        vm.TryLoad(vm.ToJson());
        vm.Disconnect(vm.Nodes.First(n => n.Inputs.Count > 0).Inputs[0]);
        vm.UndoCommand.Execute(null);
        Assert.Equal(4, vm.Edges.Count);
    }
}
