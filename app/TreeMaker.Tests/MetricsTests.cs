using System.Diagnostics.Metrics;
using TreeMaker.Diagnostics;
using TreeMaker.Models;

namespace TreeMaker.Tests;

public class MetricsTests
{
    private sealed record Seen(string Name, double Value, string? Tag);

    /// <summary>Listens to our meter. Other tests record at the same time, so every test filters by its own tag value.</summary>
    private static MeterListener Listen(List<Seen> seen)
    {
        var listener = new MeterListener();
        listener.InstrumentPublished = (instrument, l) => { if (instrument.Meter.Name == TreeMakerMetrics.MeterName) l.EnableMeasurementEvents(instrument); };
        listener.SetMeasurementEventCallback<double>((instrument, value, tags, _) =>
        {
            lock (seen) seen.Add(new(instrument.Name, value, tags.Length > 0 ? tags[0].Value as string : null));
        });
        listener.Start();
        return listener;
    }

    [Fact]
    public void Timing_RecordsTheElapsedMillisecondsWithItsTag()
    {
        var seen = new List<Seen>();
        using var listener = Listen(seen);

        using (TreeMakerMetrics.Time(TreeMakerMetrics.TreeBuildMs, "strategy", "MetricsTest")) Thread.Sleep(30);

        var one = Assert.Single(seen, s => s.Tag == "MetricsTest");
        Assert.Equal("treemaker.tree.build.duration", one.Name);
        Assert.InRange(one.Value, 25, 5000); // a sleep of 30 ms is never shorter than about 30 ms (the loose upper bound keeps a busy machine from failing the test)
    }

    [Fact]
    public void Timing_RecordsNothingUntilItIsDisposed()
    {
        var seen = new List<Seen>();
        using var listener = Listen(seen);

        var timing = TreeMakerMetrics.Time(TreeMakerMetrics.TreeBuildMs, "strategy", "NotYet");
        Assert.DoesNotContain(seen, s => s.Tag == "NotYet");
        timing.Dispose();

        Assert.Single(seen, s => s.Tag == "NotYet");
    }

    [Fact]
    public async Task ModelLoader_RecordsOneMeasurementPerLoad_TaggedByFormat()
    {
        var seen = new List<Seen>();
        using var listener = Listen(seen);
        var path = Path.Combine(Path.GetTempPath(), $"metrics-{Guid.NewGuid():N}.obj");
        await File.WriteAllTextAsync(path, "v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n", TestContext.Current.CancellationToken);
        try { var ct = TestContext.Current.CancellationToken; await ModelLoader.LoadAsync(path, 1f, ct); await ModelLoader.LoadAsync(path + ".fbx", 1f, ct); }
        finally { File.Delete(path); }

        Assert.Contains(seen, s => s.Name == "treemaker.model.load.duration" && s.Tag == "obj");
        Assert.Contains(seen, s => s.Name == "treemaker.model.load.duration" && s.Tag == "other"); // a file name must never become a tag value
    }
}
