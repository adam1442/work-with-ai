using TreeMaker.Graph;
using TreeMaker.Growth;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

public class GraphUndoTests
{
    private static (NodeGraph Graph, GraphViewModel Vm) TwoAdds()
    {
        var g = new NodeGraph();
        g.AddNode(NodeTypes.Number, 1);
        g.AddNode(NodeTypes.Add);
        g.AddNode(NodeTypes.Add);
        return (g, new GraphViewModel(g));
    }

    // Model and view must tell the same story: one view wire per model edge, same ends.
    private static void AssertInSync(NodeGraph g, GraphViewModel vm)
    {
        var view = vm.Edges.Select(e => new Edge(e.From.Node.Id, e.From.Index, e.To.Node.Id, e.To.Index));
        Assert.Equal(g.Edges.OrderBy(e => e.ToString()), view.OrderBy(e => e.ToString()));
    }

    [Fact]
    public void UndoConnect_RemovesTheWireFromModelAndView_RedoBringsItBack()
    {
        var (g, vm) = TwoAdds();
        Assert.False(vm.UndoCommand.CanExecute(null)); // nothing yet
        vm.TryConnect(vm.Nodes[0].Outputs[0], vm.Nodes[1].Inputs[0]);
        Assert.True(vm.UndoCommand.CanExecute(null));
        vm.UndoCommand.Execute(null);
        Assert.Empty(g.Edges);
        Assert.Empty(vm.Edges);
        Assert.Equal("Undone: Connect", vm.Status);
        vm.RedoCommand.Execute(null);
        Assert.Single(g.Edges);
        AssertInSync(g, vm);
    }

    [Fact]
    public void UndoDisconnect_PutsTheWireBack_AndTheInputIsTakenAgain()
    {
        var (g, vm) = TwoAdds();
        vm.TryConnect(vm.Nodes[0].Outputs[0], vm.Nodes[1].Inputs[0]);
        vm.Disconnect(vm.Nodes[1].Inputs[0]);
        vm.UndoCommand.Execute(null);
        Assert.Single(g.Edges);
        Assert.Equal(ConnectResult.InputTaken, g.Check(1, 0, 2, 0));
        AssertInSync(g, vm);
    }

    [Fact]
    public void ARefusedWire_LeavesNothingToUndo()
    {
        var (_, vm) = TwoAdds();
        Assert.False(vm.TryConnect(vm.Nodes[1].Outputs[0], vm.Nodes[1].Inputs[0])); // same node
        Assert.False(vm.CanUndo);
    }

    [Fact]
    public void Check_AnswersWithoutChanging_AndConnectAgrees()
    {
        var (g, _) = TwoAdds();
        Assert.Equal(ConnectResult.Ok, g.Check(1, 0, 2, 0));
        Assert.Empty(g.Edges);
        Assert.Equal(ConnectResult.Ok, g.Connect(1, 0, 2, 0));
        Assert.Equal(ConnectResult.InputTaken, g.Check(1, 0, 2, 0));
    }

    [Fact]
    public void ManyRandomGestures_UndoneOneByOne_ReturnToTheStart_AndRedoneToTheEnd()
    {
        var (g, vm) = TwoAdds();
        var rng = new SeededRandom(5);
        int done = 0;
        for (int i = 0; i < 60; i++)
        {
            var from = vm.Nodes[(int)(rng.NextFloat() * 3)].Outputs[0];                           // any node has an output
            var input = vm.Nodes[1 + (int)(rng.NextFloat() * 2)].Inputs[(int)(rng.NextFloat() * 2)]; // only the two Adds have inputs
            if (rng.NextFloat() < 0.7f) done += vm.TryConnect(from, input) ? 1 : 0;
            else done += vm.Disconnect(input) ? 1 : 0;
        }
        Assert.True(done > 5, "the test must really do something");
        var end = g.Edges.ToList();
        for (int i = 0; i < done; i++) { vm.UndoCommand.Execute(null); AssertInSync(g, vm); }
        Assert.Empty(g.Edges);
        Assert.False(vm.CanUndo);
        for (int i = 0; i < done; i++) vm.RedoCommand.Execute(null);
        Assert.Equal(end.OrderBy(e => e.ToString()), g.Edges.OrderBy(e => e.ToString()));
        AssertInSync(g, vm);
    }
}
