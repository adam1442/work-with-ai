using OpenTK.Mathematics;
using TreeMaker.Growth;

namespace TreeMaker.Tests;

public class TreeGrowerTests
{
    [Theory]
    [InlineData(0, 2, 1)]
    [InlineData(1, 2, 3)]
    [InlineData(4, 2, 31)]
    [InlineData(3, 3, 40)]
    public void BranchCount_IsTheGeometricSum(int depth, int children, int expected)
        => Assert.Equal(expected, TreeGrower.Grow(new GrowthSettings(MaxDepth: depth, Children: children)).Count);

    [Fact]
    public void DepthZero_IsJustTheTrunk_StandingUpFromTheOrigin()
    {
        var trunk = Assert.Single(TreeGrower.Grow(new GrowthSettings(MaxDepth: 0, TrunkLength: 2f)));
        Assert.Equal(Vector3.Zero, trunk.Start);
        Assert.Equal(new Vector3(0f, 2f, 0f), trunk.End);
    }

    [Fact]
    public void EveryChildStartsWhereAParentEnds()
    {
        var all = TreeGrower.Grow(new GrowthSettings(MaxDepth: 4));
        foreach (var b in all.Where(b => b.Depth > 0))
            Assert.Contains(all, p => p.Depth == b.Depth - 1 && p.End == b.Start);
    }

    [Fact]
    public void EachGenerationIsShorterByTheFactor()
    {
        var s = new GrowthSettings(MaxDepth: 3, TrunkLength: 2f, LengthFactor: 0.5f);
        Assert.All(TreeGrower.Grow(s), b => Assert.Equal(2f * MathF.Pow(0.5f, b.Depth), (b.End - b.Start).Length, 1e-4f));
    }

    [Fact]
    public void ChildrenTiltAwayFromTheParentBySpread()
    {
        var all = TreeGrower.Grow(new GrowthSettings(MaxDepth: 1, SpreadDegrees: 30f));
        var trunkDir = (all[0].End - all[0].Start).Normalized();
        foreach (var child in all.Skip(1))
            Assert.Equal(MathF.Cos(MathHelper.DegreesToRadians(30f)), Vector3.Dot(trunkDir, (child.End - child.Start).Normalized()), 1e-4f);
    }

    [Theory]
    [InlineData(-1, 2)]
    [InlineData(9, 2)]
    [InlineData(3, 0)]
    [InlineData(3, 5)]
    public void Grow_RejectsValuesThatWouldExplodeOrDoNothing(int depth, int children)
        => Assert.Throws<ArgumentOutOfRangeException>(() => TreeGrower.Grow(new GrowthSettings(MaxDepth: depth, Children: children)));

    [Fact]
    public void Skeleton_HasTwoColoredVerticesPerBranch()
    {
        var branches = TreeGrower.Grow(new GrowthSettings(MaxDepth: 2));
        Assert.Equal(branches.Count * 12, Skeleton.ToLines(branches, 2).Length);
    }
}

public class TreeGrowerSeedTests
{
    private static GrowthSettings Wild(int seed) => new(MaxDepth: 4, Jitter: 0.5f, Seed: seed);

    [Fact]
    public void SameSeed_GrowsTheSameTree()
        => Assert.Equal(TreeGrower.Grow(Wild(5)), TreeGrower.Grow(Wild(5)));

    [Fact]
    public void DifferentSeeds_GrowDifferentTrees()
        => Assert.NotEqual(TreeGrower.Grow(Wild(5)), TreeGrower.Grow(Wild(6)));

    [Fact]
    public void ZeroJitter_IgnoresTheSeed()
        => Assert.Equal(TreeGrower.Grow(new GrowthSettings(Seed: 1)), TreeGrower.Grow(new GrowthSettings(Seed: 2)));

    [Fact]
    public void Seed5_GoldenValues_ChangeThemOnlyOnPurpose()
    {
        // Pinned from a real run. If you reorder the random draws, these fail: that is the point. Update them deliberately.
        var b = TreeGrower.Grow(Wild(5));
        Assert.Equal(0.52951384f, b[1].End.X, 1e-4f);
        Assert.Equal(3.4859948f, b[^1].End.Y, 1e-4f);
    }
}
