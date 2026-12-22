namespace TreeMaker.Diagnostics;

/// <summary>Base of every class that owns a GL handle: delete once, count it, and notice when someone forgot. Added in lesson 50.</summary>
public abstract class GpuResource : IDisposable
{
    private readonly GpuLedger _ledger;
    private readonly string _kind;
    private int _disposed;

    protected GpuResource(string kind, GpuLedger? ledger = null)
    {
        _kind = kind;
        _ledger = ledger ?? GpuLedger.Default;
        _ledger.Created(kind);
    }

    protected abstract void Release(); // the GL.Delete... calls; they run at most once

    public void Dispose()
    {
        if (Interlocked.Exchange(ref _disposed, 1) == 1) return; // a second delete could remove a handle OpenGL has already given to someone else
        Release();
        _ledger.Deleted(_kind);
        GC.SuppressFinalize(this);
    }

    ~GpuResource() => _ledger.Forgotten(); // the finalizer runs on another thread, where no GL context is current: it can only report
}
