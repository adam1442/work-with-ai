using System.Diagnostics;
using Microsoft.Extensions.Logging;
using TreeMaker.Diagnostics;
using TreeMaker.Rendering;

namespace TreeMaker.Growth;

/// <summary>Everything the CPU does to rebuild a tree: grow the branches, make vertex data. No GL, so it can be tested and can log. Added in lesson 23.</summary>
public sealed partial class TreeBuilder
{
    private readonly ILogger<TreeBuilder> _logger;

    public TreeBuilder(ILogger<TreeBuilder> logger) => _logger = logger;

    public BuiltTree Build(IGrowthStrategy strategy, GrowthSettings settings)
    {
        using var timing = TreeMakerMetrics.Time(TreeMakerMetrics.TreeBuildMs, "strategy", strategy.Name); // for tools; the log line below is for people
        long start = Stopwatch.GetTimestamp();
        var branches = strategy.Grow(settings);
        if (branches.Count == 0)
        {
            LogNoBranches(_logger, strategy.Name, settings.Seed); // unusual, but the app can go on: warn, do not throw
            return new BuiltTree(branches, [], new MeshData([], []));
        }

        var skeleton = Skeleton.ToLines(branches, branches.Max(b => b.Depth));
        var leaves = Leaves.Cards(branches, settings);
        LogBuilt(_logger, strategy.Name, settings.Seed, settings.MaxDepth, branches.Count, leaves.Indices.Length / 6, Stopwatch.GetElapsedTime(start).TotalMilliseconds);
        return new BuiltTree(branches, skeleton, leaves);
    }

    [LoggerMessage(Level = LogLevel.Information, Message = "Grew a {Strategy} tree: seed {Seed}, depth {Depth}, {Branches} branches, {Cards} leaf cards in {Ms:F1} ms")]
    private static partial void LogBuilt(ILogger logger, string strategy, int seed, int depth, int branches, int cards, double ms);

    [LoggerMessage(Level = LogLevel.Warning, Message = "Strategy {Strategy} returned no branches for seed {Seed}; drawing nothing")]
    private static partial void LogNoBranches(ILogger logger, string strategy, int seed);
}

/// <summary>The result of one rebuild: branches for tests and tools, float[] for the skeleton lines, a MeshData for the leaf cards.</summary>
public sealed record BuiltTree(IReadOnlyList<Branch> Branches, float[] Skeleton, MeshData Leaves);
