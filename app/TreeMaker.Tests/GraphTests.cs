using TreeMaker.Graph;
using TreeMaker.Growth;

namespace TreeMaker.Tests;

public class GraphTests
{
    private static readonly NodeType Vec = new("Vec", [], [new("V", PortType.Vector3)]); // a type made only for this test

    [Fact]
    public void AddNode_GivesEveryNodeItsOwnId_AndNeverReusesOne()
    {
        var g = new NodeGraph();
        var a = g.AddNode(NodeTypes.Number);
        var b = g.AddNode(NodeTypes.Number);
        g.RemoveNode(b.Id);
        Assert.NotEqual(a.Id, b.Id);
        Assert.NotEqual(b.Id, g.AddNode(NodeTypes.Number).Id);
    }

    [Fact]
    public void Connect_AcceptsOutputToInput_AndTheEdgeIsStored()
    {
        var g = new NodeGraph();
        var n = g.AddNode(NodeTypes.Number);
        var add = g.AddNode(NodeTypes.Add);
        Assert.Equal(ConnectResult.Ok, g.Connect(n.Id, 0, add.Id, 1));
        Assert.Equal(new Edge(n.Id, 0, add.Id, 1), Assert.Single(g.Edges));
    }

    [Theory]
    [InlineData(99, 0, 2, 0)]  // no such node
    [InlineData(1, 5, 2, 0)]   // no such output
    [InlineData(1, 0, 2, 2)]   // Add has inputs 0 and 1 only
    [InlineData(1, -1, 2, 0)]  // negative index
    public void Connect_RefusesPortsThatDoNotExist(int fromNode, int fromPort, int toNode, int toPort)
    {
        var g = new NodeGraph();
        g.AddNode(NodeTypes.Number);
        g.AddNode(NodeTypes.Add);
        Assert.Equal(ConnectResult.UnknownPort, g.Connect(fromNode, fromPort, toNode, toPort));
        Assert.Empty(g.Edges);
    }

    [Fact]
    public void Connect_RefusesSameNode_TypeMismatch_AndASecondWireIntoOneInput()
    {
        var g = new NodeGraph();
        var n = g.AddNode(NodeTypes.Number);
        var m = g.AddNode(NodeTypes.Number);
        var add = g.AddNode(NodeTypes.Add);
        var vec = g.AddNode(Vec);
        Assert.Equal(ConnectResult.SameNode, g.Connect(add.Id, 0, add.Id, 0));
        Assert.Equal(ConnectResult.TypeMismatch, g.Connect(vec.Id, 0, add.Id, 0));
        Assert.Equal(ConnectResult.Ok, g.Connect(n.Id, 0, add.Id, 0));
        Assert.Equal(ConnectResult.InputTaken, g.Connect(m.Id, 0, add.Id, 0));
        Assert.Single(g.Edges);
    }

    [Fact]
    public void AnOutput_MayFeedManyInputs()
    {
        var g = new NodeGraph();
        var n = g.AddNode(NodeTypes.Number);
        var add = g.AddNode(NodeTypes.Add);
        Assert.Equal(ConnectResult.Ok, g.Connect(n.Id, 0, add.Id, 0));
        Assert.Equal(ConnectResult.Ok, g.Connect(n.Id, 0, add.Id, 1));
    }

    [Fact]
    public void RemoveNode_TakesItsEdgesWithIt_AndDisconnectRemovesOne()
    {
        var g = new NodeGraph();
        var n = g.AddNode(NodeTypes.Number);
        var add = g.AddNode(NodeTypes.Add);
        g.Connect(n.Id, 0, add.Id, 0);
        g.Connect(n.Id, 0, add.Id, 1);
        Assert.True(g.Disconnect(new Edge(n.Id, 0, add.Id, 1)));
        Assert.False(g.Disconnect(new Edge(n.Id, 0, add.Id, 1)));
        Assert.True(g.RemoveNode(n.Id));
        Assert.Empty(g.Edges);
        Assert.False(g.RemoveNode(n.Id));
    }

    [Fact]
    public void SetValue_ReplacesTheRecord_ButKeepsIdAndEdges()
    {
        var g = new NodeGraph();
        var n = g.AddNode(NodeTypes.Number, 1);
        var add = g.AddNode(NodeTypes.Add);
        g.Connect(n.Id, 0, add.Id, 0);
        g.SetValue(n.Id, 7);
        Assert.Equal(7, g.Find(n.Id)!.Value);
        Assert.Equal(1, n.Value); // the old record did not change
        Assert.Single(g.Edges);
    }

    [Fact]
    public void NodeTypes_Contract_NamesAreUnique_AndEveryNodeHasAPort()
    {
        Assert.Equal(NodeTypes.All.Count, NodeTypes.All.Select(t => t.Name).Distinct().Count());
        foreach (var t in NodeTypes.All)
        {
            Assert.NotEmpty(t.Inputs.Concat(t.Outputs));
            Assert.Equal(t.Inputs.Count, t.Inputs.Select(p => p.Name).Distinct().Count());
        }
    }

    [Fact]
    public void RandomOperations_NeverBreakTheInvariants()
    {
        var rng = new SeededRandom(5);
        var g = new NodeGraph();
        int connected = 0;
        int AnyId() => g.Nodes.Count == 0 ? 0 : g.Nodes[(int)(rng.NextFloat() * g.Nodes.Count)].Id; // an id that exists now
        for (int step = 0; step < 400; step++)
        {
            int pick = (int)(rng.NextFloat() * 6), a = AnyId(), b = AnyId();
            if (pick < 2) g.AddNode(NodeTypes.All[(int)(rng.NextFloat() * NodeTypes.All.Count)]);
            else if (pick < 5) connected += g.Connect(a, (int)(rng.NextFloat() * 2), b, (int)(rng.NextFloat() * 2)) == ConnectResult.Ok ? 1 : 0;
            else g.RemoveNode(a);
            foreach (var e in g.Edges)
            {
                Assert.True(e.FromPort < g.Find(e.FromNode)!.Type.Outputs.Count);   // both ends exist
                Assert.True(e.ToPort < g.Find(e.ToNode)!.Type.Inputs.Count);
            }
            Assert.Equal(g.Edges.Count, g.Edges.Select(e => (e.ToNode, e.ToPort)).Distinct().Count()); // one wire per input
        }
        Assert.True(connected > 5, "the test must really connect things, or it proves nothing");
    }
}
