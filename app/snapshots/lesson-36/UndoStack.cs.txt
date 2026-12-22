namespace TreeMaker.Undo;

/// <summary>One reversible action. Do and Undo must be exact opposites. Added in lesson 34.</summary>
public interface IUndoable
{
    string Name { get; }
    void Do();
    void Undo();
    bool TryMerge(IUndoable next) => false; // lesson 35: "can I absorb the next command?"; most commands say no
}

/// <summary>The smallest command: a name and two lambdas.</summary>
public sealed class UndoableCommand(string name, Action @do, Action undo) : IUndoable
{
    public string Name { get; } = name;
    public void Do() => @do();
    public void Undo() => undo();
}

/// <summary>Two stacks: what can be undone, and what was undone (so it can be redone).</summary>
public sealed class UndoStack
{
    private readonly Stack<IUndoable> _done = new();
    private readonly Stack<IUndoable> _undone = new();
    private bool _sealed; // true: the newest command is closed, the next one must not merge into it

    public event EventHandler? Changed; // buttons listen to this to enable or disable themselves

    public bool CanUndo => _done.Count > 0;
    public bool CanRedo => _undone.Count > 0;
    public string? UndoName => _done.TryPeek(out var c) ? c.Name : null;
    public string? RedoName => _undone.TryPeek(out var c) ? c.Name : null;

    public void Execute(IUndoable command)
    {
        command.Do();       // first: if Do throws, the stacks have not changed
        bool merged = !_sealed && _done.TryPeek(out var top) && top.TryMerge(command);
        if (!merged) _done.Push(command);
        _sealed = false;    // the newest command is open: a following step of the same gesture may merge into it
        _undone.Clear();    // a new action ends the old "future"
        Changed?.Invoke(this, EventArgs.Empty);
    }

    public void Seal() => _sealed = true; // the gesture ended (mouse released, focus left)

    public void Clear() // the commands point at objects that no longer exist (a file was loaded)
    {
        _done.Clear();
        _undone.Clear();
        _sealed = true;
        Changed?.Invoke(this, EventArgs.Empty);
    }

    public bool Undo()
    {
        if (!_done.TryPop(out var command)) return false;
        _sealed = true;
        command.Undo();
        _undone.Push(command);
        Changed?.Invoke(this, EventArgs.Empty);
        return true;
    }

    public bool Redo()
    {
        if (!_undone.TryPop(out var command)) return false;
        _sealed = true;
        command.Do();
        _done.Push(command);
        Changed?.Invoke(this, EventArgs.Empty);
        return true;
    }
}
