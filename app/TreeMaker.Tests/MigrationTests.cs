using System.Text.Json;
using TreeMaker.Graph;
using TreeMaker.Persistence;

namespace TreeMaker.Tests;

public class MigrationTests
{
    // Golden files: written once, by a program of that era, and never edited. Number(2) + Number(3) -> Add -> Output.Depth.
    private const string NodesJson = """
        [{"id":1,"type":"Number","value":2,"x":0,"y":0},{"id":2,"type":"Number","value":3,"x":0,"y":60},
         {"id":3,"type":"Add","value":0,"x":220,"y":0},{"id":4,"type":"Output","value":0,"x":440,"y":0}]
        """;
    private static readonly string V1 = $$"""
        {"version":1,"nodes":{{NodesJson}},"edges":[{"from":1,"fromPort":0,"to":3,"toPort":0},{"from":2,"fromPort":0,"to":3,"toPort":1},{"from":3,"fromPort":0,"to":4,"toPort":0}]}
        """;
    private static readonly string V2 = $$"""
        {"version":2,"nodes":{{NodesJson}},"edges":[{"from":1,"fromPort":"Value","to":3,"toPort":"A"},{"from":2,"fromPort":"Value","to":3,"toPort":"B"},{"from":3,"fromPort":"Sum","to":4,"toPort":"Depth"}]}
        """;

    [Fact]
    public void EveryVersionOfTheGoldenFile_LoadsTheSameGraph()
    {
        var a = GraphFile.Read(V1);
        var b = GraphFile.Read(V2);
        Assert.Null(a.Error);
        Assert.Null(b.Error);
        Assert.Equal(3, a.Graph!.Edges.Count);
        Assert.Equal(b.Graph!.Edges, a.Graph.Edges); // port 0 of Add and "A" are the same wire
        Assert.Equal(b.Places, a.Places);
    }

    [Fact]
    public void AnOldFile_IsSavedBackInTheCurrentFormat()
    {
        var old = GraphFile.Read(V1);
        using var doc = JsonDocument.Parse(GraphFile.Write(old.Graph!, old.Places));
        Assert.Equal(GraphFile.CurrentVersion, doc.RootElement.GetProperty("version").GetInt32());
        Assert.Equal("Depth", doc.RootElement.GetProperty("edges")[2].GetProperty("toPort").GetString());
    }

    [Fact]
    public void EveryVersionUpToTheCurrentOne_HasAReader()
    {
        // Bumping CurrentVersion without writing the reader for the old one fails HERE, not on a user's machine.
        Assert.All(Enumerable.Range(1, GraphFile.CurrentVersion), v => Assert.Contains(v, GraphFile.SupportedVersions));
    }

    [Theory]
    [InlineData("""{"nodes":[],"edges":[]}""", "no version")]
    [InlineData("""{"version":"two","nodes":[],"edges":[]}""", "no version")]
    [InlineData("""{"version":0,"nodes":[],"edges":[]}""", "not supported")]
    [InlineData("""{"version":3,"nodes":[],"edges":[]}""", "newer")]
    [InlineData("""[1,2]""", "no version")]
    public void ANumberWeCannotReadIsExplained(string json, string part)
    {
        var result = GraphFile.Read(json);
        Assert.Null(result.Graph);
        Assert.Contains(part, result.Error);
    }

    [Fact]
    public void AVersion1WireToAPortThatNeverExisted_IsRefused_NotAnException()
    {
        string bad = V1.Replace("\"toPort\":1", "\"toPort\":9");
        var result = GraphFile.Read(bad);
        Assert.Null(result.Graph);
        Assert.Contains(ConnectMessages.Describe(ConnectResult.UnknownPort), result.Error);
    }

    [Fact]
    public void Version1Meaning_IsFrozen_InsideItsOwnType()
    {
        // Whatever NodeTypes looks like tomorrow, "Output port 0" in a version 1 file meant Depth.
        var v1 = new GraphDocumentV1(1, [new(1, "Number", 1, 0, 0), new(2, "Output", 0, 0, 0)], [new(1, 0, 2, 0)]);
        Assert.Equal(new EdgeDto(1, "Value", 2, "Depth"), v1.ToCurrent().Edges[0]);
    }

    [Fact]
    public void TheCurrentWriter_EmitsNamesThatTheCurrentNodeTypesStillHave()
    {
        var g = GraphSamples.Tree();
        var back = GraphFile.Read(GraphFile.Write(g, g.Nodes.ToDictionary(n => n.Id, _ => new Point2(0, 0))));
        Assert.Equal(g.Edges, back.Graph!.Edges);
    }
}
