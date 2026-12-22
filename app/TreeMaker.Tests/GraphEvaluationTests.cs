using TreeMaker.Graph;
using TreeMaker.Growth;

namespace TreeMaker.Tests;

public class GraphEvaluationTests
{
    // (2 + 3) * 4 -> Output.Depth. Returns the graph and the Output node.
    private static (NodeGraph, Node) Sample()
    {
        var g = new NodeGraph();
        var two = g.AddNode(NodeTypes.Number, 2);
        var three = g.AddNode(NodeTypes.Number, 3);
        var four = g.AddNode(NodeTypes.Number, 4);
        var add = g.AddNode(NodeTypes.Add);
        var mul = g.AddNode(NodeTypes.Multiply);
        var output = g.AddNode(NodeTypes.Output);
        Assert.Equal(ConnectResult.Ok, g.Connect(two.Id, 0, add.Id, 0));
        Assert.Equal(ConnectResult.Ok, g.Connect(three.Id, 0, add.Id, 1));
        Assert.Equal(ConnectResult.Ok, g.Connect(add.Id, 0, mul.Id, 0));
        Assert.Equal(ConnectResult.Ok, g.Connect(four.Id, 0, mul.Id, 1));
        return (g, output);
    }

    [Fact]
    public void Sort_PutsEveryProducerBeforeItsConsumers()
    {
        var (g, _) = Sample();
        var order = GraphOrder.Sort(g.Nodes, g.Edges)!;
        Assert.Equal(g.Nodes.Count, order.Count);
        foreach (var e in g.Edges)
            Assert.True(order.ToList().FindIndex(n => n.Id == e.FromNode) < order.ToList().FindIndex(n => n.Id == e.ToNode));
    }

    [Fact]
    public void Sort_OfNothing_IsEmpty_AndOfACycle_IsNull()
    {
        Assert.Empty(GraphOrder.Sort([], [])!);
        var a = new Node(1, NodeTypes.Add);
        var b = new Node(2, NodeTypes.Add);
        Assert.Null(GraphOrder.Sort([a, b], [new Edge(1, 0, 2, 0), new Edge(2, 0, 1, 0)]));
    }

    [Fact]
    public void Connect_RefusesALongerLoop_AndLeavesTheGraphUntouched()
    {
        var g = new NodeGraph();
        var a = g.AddNode(NodeTypes.Add);
        var b = g.AddNode(NodeTypes.Add);
        var c = g.AddNode(NodeTypes.Add);
        Assert.Equal(ConnectResult.Ok, g.Connect(a.Id, 0, b.Id, 0));
        Assert.Equal(ConnectResult.Ok, g.Connect(b.Id, 0, c.Id, 0));
        Assert.Equal(ConnectResult.WouldCreateCycle, g.Connect(c.Id, 0, a.Id, 0));
        Assert.Equal(2, g.Edges.Count);
        Assert.Equal(ConnectResult.Ok, g.Connect(a.Id, 0, c.Id, 1)); // a shortcut that does not close a loop is fine
    }

    [Fact]
    public void Evaluate_FollowsTheWires()
    {
        var (g, _) = Sample();
        var values = GraphEvaluator.Evaluate(g);
        Assert.Equal(20, values[(g.Nodes[4].Id, 0)].Number); // the Multiply node: (2 + 3) * 4
    }

    [Fact]
    public void AnUnpluggedInput_ReadsItsDefault_SoMultiplyDoesNotZeroEverything()
    {
        var g = new NodeGraph();
        var five = g.AddNode(NodeTypes.Number, 5);
        var mul = g.AddNode(NodeTypes.Multiply);
        g.Connect(five.Id, 0, mul.Id, 0);
        Assert.Equal(5, GraphEvaluator.Evaluate(g)[(mul.Id, 0)].Number); // B unplugged = 1, not 0
    }

    [Fact]
    public void AnOutput_MayFeedTwoInputs_AndSetValueChangesTheNextResult()
    {
        var g = new NodeGraph();
        var n = g.AddNode(NodeTypes.Number, 3);
        var add = g.AddNode(NodeTypes.Add);
        g.Connect(n.Id, 0, add.Id, 0);
        g.Connect(n.Id, 0, add.Id, 1);
        Assert.Equal(6, GraphEvaluator.Evaluate(g)[(add.Id, 0)].Number);
        g.SetValue(n.Id, 10);
        Assert.Equal(20, GraphEvaluator.Evaluate(g)[(add.Id, 0)].Number);
    }

    [Fact]
    public void ToSettings_ReadsTheOutputNode_ClampedToTheSliderRanges()
    {
        var (g, output) = Sample();
        g.Connect(g.Nodes[3].Id, 0, output.Id, 0);   // Add: 2 + 3 = 5 -> Depth
        var big = g.AddNode(NodeTypes.Number, 100);
        g.Connect(big.Id, 0, output.Id, 1);          // Spread 100 -> clamped to 60
        var s = GraphEvaluator.ToSettings(g);
        Assert.Equal(5, s.MaxDepth);
        Assert.Equal(60f, s.SpreadDegrees);
    }

    [Fact]
    public void ToSettings_WithNothingPlugged_EqualsTheDefaultSettings()
    {
        Assert.Equal(new GrowthSettings(), GraphEvaluator.ToSettings(new NodeGraph()));
        var g = new NodeGraph();
        g.AddNode(NodeTypes.Output);
        Assert.Equal(new GrowthSettings(), GraphEvaluator.ToSettings(g)); // the port defaults agree with GrowthSettings
    }
}
