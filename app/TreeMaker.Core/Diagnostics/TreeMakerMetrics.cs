using System.Diagnostics;
using System.Diagnostics.Metrics;

namespace TreeMaker.Diagnostics;

/// <summary>The numbers the app publishes for tools such as dotnet-counters. Added in lesson 49.</summary>
public static class TreeMakerMetrics
{
    public const string MeterName = "TreeMaker"; // the name you give to dotnet-counters: --counters TreeMaker
    private static readonly Meter Meter = new(MeterName, "1.0.0");

    public static readonly Histogram<double> FrameMs = Meter.CreateHistogram<double>("treemaker.frame.duration", "ms", "Time between two rendered frames");
    public static readonly Histogram<double> TreeBuildMs = Meter.CreateHistogram<double>("treemaker.tree.build.duration", "ms", "CPU time to grow a tree and make its vertex data");
    public static readonly Histogram<double> ModelLoadMs = Meter.CreateHistogram<double>("treemaker.model.load.duration", "ms", "Time to read and parse a model file");

    public static readonly Counter<long> DrawCalls = Meter.CreateCounter<long>("treemaker.draw.calls", "{call}", "Draw calls sent to OpenGL"); // lesson 51

    // Lesson 50: the tool asks for the value; we do not push it. Live should stay flat while you drag a slider.
    public static readonly ObservableUpDownCounter<int> GpuLive = Meter.CreateObservableUpDownCounter("treemaker.gpu.live", () => GpuLedger.Default.Live, "{object}", "GPU objects made and not yet deleted");
    public static readonly ObservableCounter<int> GpuLeaked = Meter.CreateObservableCounter("treemaker.gpu.leaked", () => GpuLedger.Default.Leaked, "{object}", "GPU objects the GC found without a Dispose");

    /// <summary>Starts a stopwatch. Disposing it records the elapsed milliseconds, so a <c>using</c> line is the whole instrumentation.</summary>
    public static Timing Time(Histogram<double> histogram, string tag, string value) => new(histogram, tag, value);
}

/// <summary>A struct, not a class: timing a hot path must not allocate. Always make it with <see cref="TreeMakerMetrics.Time"/>.</summary>
public readonly struct Timing(Histogram<double> histogram, string tag, string value) : IDisposable
{
    private readonly long _start = Stopwatch.GetTimestamp();

    public void Dispose() => histogram.Record(Stopwatch.GetElapsedTime(_start).TotalMilliseconds, new KeyValuePair<string, object?>(tag, value));
}
