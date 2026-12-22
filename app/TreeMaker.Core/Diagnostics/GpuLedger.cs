using System.Collections.Concurrent;

namespace TreeMaker.Diagnostics;

/// <summary>A tally of GPU objects: made, deleted, and forgotten. The GC cannot see video memory, so we keep the books ourselves. Added in lesson 50.</summary>
public sealed class GpuLedger
{
    public static GpuLedger Default { get; } = new(); // the app's one ledger; tests make their own
    private readonly ConcurrentDictionary<string, int> _live = new();
    private int _leaked;

    public int Live => _live.Values.Sum();
    public int Leaked => Volatile.Read(ref _leaked);
    public int LiveOf(string kind) => _live.GetValueOrDefault(kind);

    internal void Created(string kind) => _live.AddOrUpdate(kind, 1, (_, n) => n + 1);
    internal void Deleted(string kind) => _live.AddOrUpdate(kind, -1, (_, n) => n - 1);
    internal void Forgotten() => Interlocked.Increment(ref _leaked);
}
