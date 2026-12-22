using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using TreeMaker.Growth;

namespace TreeMaker.Tests;

public class TreeBuilderTests
{
    private sealed class EmptyGrowth : IGrowthStrategy
    {
        public string Name => "Empty";

        public IReadOnlyList<Branch> Grow(GrowthSettings settings) => Array.Empty<Branch>();
    }

    private static readonly GrowthSettings Settings = new(MaxDepth: 3, Seed: 7);

    [Fact]
    public void Build_LogsOneInformationLine_WithTheValuesAsFields()
    {
        var log = new CapturingLogger<TreeBuilder>();

        new TreeBuilder(log).Build(new ForkingGrowth(), Settings);

        var entry = Assert.Single(log.Entries);
        Assert.Equal(LogLevel.Information, entry.Level);
        Assert.Equal(7, entry.Values["Seed"]);          // a field a log viewer can filter on...
        Assert.Contains("seed 7", entry.Message);       // ...and the sentence a human reads
    }

    [Fact]
    public void Build_ReturnsTheSameTree_WhetherOrNotAnyoneListens()
    {
        var quiet = new TreeBuilder(NullLogger<TreeBuilder>.Instance).Build(new ForkingGrowth(), Settings);
        var loud = new TreeBuilder(new CapturingLogger<TreeBuilder>()).Build(new ForkingGrowth(), Settings);

        Assert.Equal(quiet.Skeleton, loud.Skeleton);
    }

    [Fact]
    public void AStrategyWithNoBranches_IsAWarning_NotACrash()
    {
        var log = new CapturingLogger<TreeBuilder>();

        var tree = new TreeBuilder(log).Build(new EmptyGrowth(), Settings);

        Assert.Empty(tree.Skeleton);
        Assert.Equal(LogLevel.Warning, Assert.Single(log.Entries).Level);
    }

    [Theory]
    [InlineData(LogLevel.Warning, 0)]  // Information is below the minimum: the provider never hears about it
    [InlineData(LogLevel.Information, 1)]
    public void TheMinimumLevel_DecidesWhatReachesTheProvider(LogLevel minimum, int expected)
    {
        var sink = new CapturingLogger();
        using var provider = CompositionRoot.Build(s => s.AddLogging(b => b.AddProvider(new CapturingProvider(sink)).SetMinimumLevel(minimum)));

        provider.GetRequiredService<TreeBuilder>().Build(new ForkingGrowth(), Settings);

        Assert.Equal(expected, sink.Entries.Count);
    }

    [Fact]
    public void PlaceholdersAreFilledByPosition_NotByName()
    {
        var log = new CapturingLogger();

        log.LogInformation("{Second} then {First}", "a", "b"); // the names are labels; the ORDER of the arguments decides

        Assert.Equal("a then b", log.Entries[0].Message);
    }
}
