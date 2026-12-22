using TreeMaker.Undo;

namespace TreeMaker.Tests;

public class UndoStackTests
{
    // A command that adds to a log, so a test can see exactly what ran and in which order.
    private static UndoableCommand Log(List<string> log, string name)
        => new(name, () => log.Add("do " + name), () => log.Add("undo " + name));

    [Fact]
    public void UndoAndRedo_ReplayInOppositeOrders()
    {
        var log = new List<string>();
        var stack = new UndoStack();
        stack.Execute(Log(log, "A"));
        stack.Execute(Log(log, "B"));
        Assert.True(stack.Undo());
        Assert.True(stack.Undo());
        Assert.True(stack.Redo());
        Assert.Equal(["do A", "do B", "undo B", "undo A", "do A"], log);
        Assert.Equal(("A", "B"), (stack.UndoName, stack.RedoName));
    }

    [Fact]
    public void AnEmptyStack_SaysNo_AndDoesNothing()
    {
        var stack = new UndoStack();
        Assert.False(stack.Undo());
        Assert.False(stack.Redo());
        Assert.False(stack.CanUndo);
        Assert.Null(stack.UndoName);
    }

    [Fact]
    public void ANewAction_EndsTheOldFuture()
    {
        var log = new List<string>();
        var stack = new UndoStack();
        stack.Execute(Log(log, "A"));
        stack.Undo();
        Assert.True(stack.CanRedo);
        stack.Execute(Log(log, "B"));
        Assert.False(stack.CanRedo); // "A" can never come back: it would contradict "B"
    }

    [Fact]
    public void WhenDoThrows_NothingIsRecorded()
    {
        var stack = new UndoStack();
        var broken = new UndoableCommand("broken", () => throw new InvalidOperationException(), () => { });
        Assert.Throws<InvalidOperationException>(() => stack.Execute(broken));
        Assert.False(stack.CanUndo);
    }

    [Fact]
    public void Changed_FiresForEveryChange_AndOnlyForChanges()
    {
        int fired = 0;
        var stack = new UndoStack();
        stack.Changed += (_, _) => fired++;
        stack.Undo(); // nothing to undo: no event
        stack.Execute(Log([], "A"));
        stack.Undo();
        stack.Redo();
        Assert.Equal(3, fired);
    }
}
