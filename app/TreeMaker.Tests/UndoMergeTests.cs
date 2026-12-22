using TreeMaker.Graph;
using TreeMaker.Undo;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

public class UndoMergeTests
{
    private sealed class Box { public double V; }

    private static PropertyEdit<double> Edit(Box box, double from, double to, string name = "Edit")
        => new(name, box, v => box.V = v, from, to);

    [Fact]
    public void ManyEditsOfOneGesture_AreOneUndoStep_BackToTheStart()
    {
        var (box, stack) = (new Box(), new UndoStack());
        for (int i = 1; i <= 50; i++) stack.Execute(Edit(box, i - 1, i));
        Assert.Equal(50, box.V);
        Assert.True(stack.Undo());
        Assert.Equal(0, box.V);
        Assert.False(stack.CanUndo);
        stack.Redo();
        Assert.Equal(50, box.V);
    }

    [Fact]
    public void Seal_SeparatesTwoGestures()
    {
        var (box, stack) = (new Box(), new UndoStack());
        stack.Execute(Edit(box, 0, 1));
        stack.Execute(Edit(box, 1, 2));
        stack.Seal();
        stack.Execute(Edit(box, 2, 3));
        stack.Undo();
        Assert.Equal(2, box.V);
        stack.Undo();
        Assert.Equal(0, box.V);
        Assert.False(stack.CanUndo);
    }

    [Fact]
    public void EditsOfDifferentThings_OrWithDifferentNames_DoNotMerge()
    {
        var (a, b, stack) = (new Box(), new Box(), new UndoStack());
        stack.Execute(Edit(a, 0, 1));
        stack.Execute(Edit(b, 0, 1));
        stack.Execute(Edit(b, 1, 2, "Other"));
        stack.Undo(); stack.Undo(); stack.Undo();
        Assert.False(stack.CanUndo);
        Assert.Equal((0, 0), (a.V, b.V));
    }

    [Fact]
    public void AfterAnUndo_TheNextEdit_NeverMergesIntoAnOlderCommand()
    {
        var (box, stack) = (new Box(), new UndoStack());
        stack.Execute(Edit(box, 0, 1)); stack.Seal();
        stack.Execute(Edit(box, 1, 2));
        stack.Undo();                       // box is 1 again
        stack.Execute(Edit(box, 1, 9));     // must be its own step
        stack.Undo();
        Assert.Equal(1, box.V);
        stack.Undo();
        Assert.Equal(0, box.V);
    }

    [Fact]
    public void ADrag_IsOneUndoStep_AndAClampedDragStillUndoesExactly()
    {
        var vm = new GraphViewModel(GraphSamples.Tree());
        var node = vm.Nodes[0];
        node.PlaceAt(new Point2(10, 10));
        for (int i = 0; i < 30; i++) vm.MoveNode(node, -1, 2); // x runs into the wall at 0
        vm.EndGesture();
        Assert.Equal(0, node.X);
        vm.UndoCommand.Execute(null);
        Assert.Equal((10, 10), (node.X, node.Y)); // a stored delta would give x = 30 - 10 = 20 off
        Assert.False(vm.CanUndo);
        vm.RedoCommand.Execute(null);
        Assert.Equal((0, 70), (node.X, node.Y));
    }

    [Fact]
    public void PushingAgainstTheCorner_RecordsNothing()
    {
        var vm = new GraphViewModel(GraphSamples.Tree());
        vm.Nodes[0].PlaceAt(new Point2(0, 0));
        vm.MoveNode(vm.Nodes[0], -5, -5);
        Assert.False(vm.CanUndo);
    }

    [Fact]
    public void ASliderDrag_ChangesModelAndCaption_AndIsOneUndoStep()
    {
        var g = GraphSamples.Tree();
        var vm = new GraphViewModel(g);
        var seven = vm.Nodes.First(n => n.IsNumber);
        double start = seven.Value;
        for (int v = 1; v <= 20; v++) vm.SetValue(seven, v);
        vm.EndGesture();
        Assert.Equal(20, g.Find(seven.Id)!.Value);
        Assert.Equal("Number = 20", seven.Caption);
        vm.UndoCommand.Execute(null);
        Assert.Equal(start, g.Find(seven.Id)!.Value);
        Assert.Equal($"Number = {start:G}", seven.Caption);
        Assert.False(vm.CanUndo);
    }

    [Fact]
    public void SetValue_IgnoresEchoesAndNodesWithoutAValue()
    {
        var vm = new GraphViewModel(GraphSamples.Tree());
        var number = vm.Nodes.First(n => n.IsNumber);
        vm.SetValue(number, number.Value); // the Slider reporting a change we made ourselves
        vm.SetValue(vm.Nodes.First(n => !n.IsNumber), 5);
        Assert.False(vm.CanUndo);
    }

    [Fact]
    public void MovingAndEditing_AreDifferentSteps()
    {
        var vm = new GraphViewModel(GraphSamples.Tree());
        var number = vm.Nodes.First(n => n.IsNumber);
        vm.MoveNode(number, 5, 5);
        vm.SetValue(number, 77);
        vm.UndoCommand.Execute(null);
        Assert.Equal("Undone: Change value", vm.Status);
        Assert.True(vm.CanUndo); // the move is still there
    }
}
