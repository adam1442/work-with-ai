using TreeMaker.Graph;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

public class GraphEditingTests
{
    // A Number and an Add with nothing plugged in: every gesture below starts from here.
    private static (NodeGraph Graph, GraphViewModel Vm, NodeViewModel Number, NodeViewModel Add) Fresh()
    {
        var g = new NodeGraph();
        g.AddNode(NodeTypes.Number, 1);
        g.AddNode(NodeTypes.Add);
        var vm = new GraphViewModel(g);
        return (g, vm, vm.Nodes[0], vm.Nodes[1]);
    }

    [Fact]
    public void MoveBy_StopsAtTheCorner_AndBendsTheWires()
    {
        var vm = new GraphViewModel(GraphSamples.Tree());
        var add = vm.Nodes.Single(n => n.Caption == "Add");
        var wire = vm.Edges.First(e => e.To.Node == add);
        string before = wire.PathData;
        add.MoveBy(-10_000, -10_000);
        Assert.Equal((0, 0), (add.X, add.Y));
        Assert.NotEqual(before, wire.PathData);
    }

    [Fact]
    public void TryConnect_AddsTheEdgeToTheModelAndTheView_InEitherDirection()
    {
        var (g, vm, number, add) = Fresh();
        Assert.True(vm.TryConnect(number.Outputs[0], add.Inputs[0]));
        Assert.True(vm.TryConnect(add.Inputs[1], number.Outputs[0])); // dragged from the input side
        Assert.Equal(2, g.Edges.Count);
        Assert.Equal(2, vm.Edges.Count);
        Assert.Equal(ConnectMessages.Describe(ConnectResult.Ok), vm.Status);
    }

    [Fact]
    public void TryConnect_ReportsAReasonAndChangesNothing_WhenTheModelSaysNo()
    {
        var (g, vm, number, add) = Fresh();
        Assert.False(vm.TryConnect(number.Outputs[0], number.Outputs[0]));
        Assert.Equal(ConnectMessages.SameSide, vm.Status);
        vm.TryConnect(number.Outputs[0], add.Inputs[0]);
        Assert.False(vm.TryConnect(number.Outputs[0], add.Inputs[0]));
        Assert.Equal(ConnectMessages.Describe(ConnectResult.InputTaken), vm.Status);
        Assert.Single(g.Edges);
        Assert.Single(vm.Edges);
    }

    [Fact]
    public void Disconnect_RemovesTheWireEverywhere_AndFreesTheInput()
    {
        var (g, vm, number, add) = Fresh();
        vm.TryConnect(number.Outputs[0], add.Inputs[0]);
        Assert.False(vm.Disconnect(add.Inputs[1]));   // nothing plugged there
        Assert.True(vm.Disconnect(add.Inputs[0]));
        Assert.Empty(g.Edges);
        Assert.Empty(vm.Edges);
        Assert.True(vm.TryConnect(number.Outputs[0], add.Inputs[0]));
    }

    [Fact]
    public void ADraggedWire_ExistsOnlyWhileTheMouseIsDown()
    {
        var (g, vm, number, add) = Fresh();
        Assert.Equal(GraphGeometry.NoWire, vm.PendingPath);
        vm.BeginWire(number.Outputs[0]);
        vm.MoveWire(new Point2(300, 200));
        Assert.EndsWith(" 300,200", vm.PendingPath);
        Assert.True(vm.EndWire(add.Inputs[0]));
        Assert.Equal(GraphGeometry.NoWire, vm.PendingPath);
        Assert.Single(g.Edges);
    }

    [Fact]
    public void DroppingAWireOnNothing_ConnectsNothing_AndSaysSo()
    {
        var (g, vm, number, _) = Fresh();
        vm.BeginWire(number.Outputs[0]);
        Assert.False(vm.EndWire(null));
        Assert.Equal(ConnectMessages.Dropped, vm.Status);
        Assert.False(vm.EndWire(null)); // a second release without a drag is harmless
        Assert.Empty(g.Edges);
    }

    [Fact]
    public void EveryConnectResult_HasItsOwnMessage()
    {
        var all = Enum.GetValues<ConnectResult>().Select(ConnectMessages.Describe).ToList();
        Assert.All(all, m => Assert.False(string.IsNullOrWhiteSpace(m)));
        Assert.Equal(all.Count, all.Distinct().Count());
    }
}
