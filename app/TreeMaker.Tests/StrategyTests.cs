using OpenTK.Mathematics;
using TreeMaker.Growth;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

public class StrategyTests
{
    public static IEnumerable<object[]> Every() => GrowthStrategies.All.Select(s => new object[] { s });

    private static float DistanceToSegment(Vector3 p, Branch b)
    {
        var d = b.End - b.Start;
        float t = Math.Clamp(Vector3.Dot(p - b.Start, d) / d.LengthSquared, 0f, 1f);
        return (b.Start + d * t - p).Length;
    }

    [Theory]
    [MemberData(nameof(Every))]
    public void EveryStrategy_StartsAtTheOrigin_AndEveryBranchGrowsOutOfAnEarlierOne(IGrowthStrategy strategy)
    {
        var all = strategy.Grow(new GrowthSettings(MaxDepth: 3, Seed: 9, Jitter: 0.4f));
        Assert.Equal(Vector3.Zero, all[0].Start);
        for (int i = 1; i < all.Count; i++)
            Assert.True(all.Take(i).Any(parent => DistanceToSegment(all[i].Start, parent) < 1e-4f), $"branch {i} floats in the air");
    }

    [Theory]
    [MemberData(nameof(Every))]
    public void EveryStrategy_IsRepeatable(IGrowthStrategy strategy)
    {
        var s = new GrowthSettings(MaxDepth: 3, Seed: 9, Jitter: 0.4f);
        Assert.Equal(strategy.Grow(s), strategy.Grow(s));
    }

    [Fact]
    public void TheRegistry_HasDistinctNamesAndAtLeastTwoShapes()
    {
        Assert.True(GrowthStrategies.All.Count >= 2);
        Assert.Equal(GrowthStrategies.All.Count, GrowthStrategies.All.Select(s => s.Name).Distinct().Count());
        Assert.All(GrowthStrategies.All, s => Assert.False(string.IsNullOrWhiteSpace(s.Name)));
    }

    [Fact]
    public void Forking_IsExactlyTheOldTreeGrower()
    {
        var s = new GrowthSettings(Seed: 5, Jitter: 0.5f);
        Assert.Equal(TreeGrower.Grow(s), new ForkingGrowth().Grow(s));
    }

    [Theory]
    [InlineData(0, 2, 1)]
    [InlineData(2, 2, 13)]  // 1 + 3*2 tiers * 2
    [InlineData(4, 3, 37)]  // 1 + 12 tiers * 3
    public void Pine_BranchCount_IsLeaderPlusTiersTimesChildren(int depth, int children, int expected)
        => Assert.Equal(expected, new PineGrowth().Grow(new GrowthSettings(MaxDepth: depth, Children: children)).Count);

    [Fact]
    public void Pine_SideBranchesStartOnTheLeader_AndGetShorterUpwards()
    {
        var all = new PineGrowth().Grow(new GrowthSettings(MaxDepth: 3, Children: 1, SpreadDegrees: 30f, Jitter: 0f));
        var sides = all.Skip(1).ToList();
        Assert.All(sides, b => Assert.Equal(0f, new Vector2(b.Start.X, b.Start.Z).Length, 1e-5f));
        Assert.All(sides, b => Assert.Equal(b.Start.Y, b.End.Y, 1e-4f)); // 60 + 30 = 90 degrees: perfectly flat
        for (int i = 1; i < sides.Count; i++)
            Assert.True((sides[i].End - sides[i].Start).Length < (sides[i - 1].End - sides[i - 1].Start).Length);
    }

    [Fact]
    public void Pine_GoldenValue_ChangeItOnlyOnPurpose()
        => Assert.Equal(1.29133093f, new PineGrowth().Grow(new GrowthSettings(MaxDepth: 2, Seed: 5, Jitter: 0.5f))[3].End.Y, 1e-4f);

    [Fact]
    public void TheViewModel_StartsWithTheFirstStrategy_AndAnnouncesAChange()
    {
        var vm = new SceneViewModel();
        var seen = new List<string?>();
        vm.PropertyChanged += (_, e) => seen.Add(e.PropertyName);
        Assert.Same(GrowthStrategies.All[0], vm.SelectedStrategy);
        vm.SelectedStrategy = GrowthStrategies.All[1];
        Assert.Contains(nameof(SceneViewModel.SelectedStrategy), seen);
    }
}
