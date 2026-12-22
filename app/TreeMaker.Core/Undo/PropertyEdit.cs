namespace TreeMaker.Undo;

/// <summary>Setting one thing from an old value to a new one. Consecutive edits of the same thing merge. Added in lesson 35.</summary>
public sealed class PropertyEdit<T>(string name, object target, Action<T> set, T oldValue, T newValue) : IUndoable
{
    private readonly object _target = target;
    private T _new = newValue; // moves forward with every merge; oldValue never does

    public string Name { get; } = name;
    public void Do() => set(_new);
    public void Undo() => set(oldValue); // the value from BEFORE the whole gesture

    public bool TryMerge(IUndoable next)
    {
        if (next is not PropertyEdit<T> e || !ReferenceEquals(e._target, _target) || e.Name != Name) return false;
        _new = e._new; // keep the start, take the end
        return true;
    }
}
