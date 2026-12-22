namespace TreeMaker.Diagnostics;

/// <summary>Holds one GPU object that is replaced now and then. Make the new one first, free the old one after. Added in lesson 50.</summary>
public sealed class GpuSlot<T> : IDisposable where T : class, IDisposable
{
    public T? Value { get; private set; }

    public void Replace(Func<T?> create)
    {
        var fresh = create(); // if this throws, Value is untouched: the old mesh keeps drawing
        var old = Value;
        Value = fresh;
        old?.Dispose();
    }

    public void Dispose() => Replace(() => null);
}
