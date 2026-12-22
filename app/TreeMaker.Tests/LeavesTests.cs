using OpenTK.Mathematics;
using TreeMaker.Growth;
using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class LeavesTests
{
    private const int F = MeshData.FloatsPerVertex;
    private static Vector3 Pos(MeshData m, uint i) => new(m.Vertices[i * F], m.Vertices[i * F + 1], m.Vertices[i * F + 2]);
    private static Vector3 Normal(MeshData m, uint i) => new(m.Vertices[i * F + 3], m.Vertices[i * F + 4], m.Vertices[i * F + 5]);
    private static MeshData Make(GrowthSettings s) => Leaves.Cards(TreeGrower.Grow(s), s);

    [Theory]
    [InlineData(0, 2, 3)]  // only the trunk is a tip: 1 tip
    [InlineData(3, 2, 2)]  // 2^3 = 8 tips
    [InlineData(2, 3, 1)]  // 3^2 = 9 tips
    public void CardCounts_FollowTipsTimesLeavesPerTip(int depth, int children, int perTip)
    {
        var m = Make(new GrowthSettings(MaxDepth: depth, Children: children, LeavesPerTip: perTip));
        int cards = (int)Math.Pow(children, depth) * perTip;
        Assert.Equal(cards * 4 * F, m.Vertices.Length);
        Assert.Equal(cards * 6, m.Indices.Length);
    }

    [Fact]
    public void ZeroLeavesPerTip_GivesAnEmptyMesh()
        => Assert.Empty(Make(new GrowthSettings(LeavesPerTip: 0)).Indices);

    [Fact]
    public void EveryCardTriangleWindsCounterClockwiseSeenFromItsNormal()
    {
        var m = Make(new GrowthSettings(MaxDepth: 3, Seed: 7));
        for (int t = 0; t < m.Indices.Length; t += 3)
        {
            uint a = m.Indices[t], b = m.Indices[t + 1], c = m.Indices[t + 2];
            var geometric = Vector3.Cross(Pos(m, b) - Pos(m, a), Pos(m, c) - Pos(m, a));
            Assert.True(Vector3.Dot(geometric, Normal(m, a)) > 0f, $"triangle {t / 3} faces away from its normal");
        }
    }

    [Fact]
    public void Cards_AreSquaresOfTheRequestedSize_CenteredOnATip()
    {
        var s = new GrowthSettings(MaxDepth: 2, LeavesPerTip: 1, LeafSize: 0.5f);
        var tips = TreeGrower.Grow(s).Where(b => b.Depth == 2).Select(b => b.End).ToList();
        var m = Leaves.Cards(TreeGrower.Grow(s), s);
        for (uint card = 0; card < tips.Count; card++)
        {
            uint f = card * 4;
            Assert.Equal(0.5f, (Pos(m, f + 1) - Pos(m, f)).Length, 1e-5f);
            Assert.Equal(0.5f, (Pos(m, f + 3) - Pos(m, f)).Length, 1e-5f);
            Assert.Equal(0f, Vector3.Dot(Pos(m, f + 1) - Pos(m, f), Pos(m, f + 3) - Pos(m, f)), 1e-5f);
            var center = (Pos(m, f) + Pos(m, f + 2)) / 2f;
            Assert.Equal(0f, (center - tips[(int)card]).Length, 1e-5f);
        }
    }

    [Fact]
    public void SameSeed_SameCards_DifferentSeed_DifferentCards()
    {
        var a = Make(new GrowthSettings(MaxDepth: 2, Seed: 3));
        Assert.Equal(a.Vertices, Make(new GrowthSettings(MaxDepth: 2, Seed: 3)).Vertices);
        Assert.NotEqual(a.Vertices, Make(new GrowthSettings(MaxDepth: 2, Seed: 4)).Vertices);
    }

    [Fact]
    public void Leaves_DoNotMoveBranches()
    {
        var s = new GrowthSettings(Seed: 5, Jitter: 0.5f);
        Assert.Equal(TreeGrower.Grow(s), TreeGrower.Grow(s with { LeavesPerTip = 0, LeafSize = 9f }));
    }

    [Fact]
    public void Seed5_GoldenValues_ChangeThemOnlyOnPurpose()
    {
        var m = Make(new GrowthSettings(MaxDepth: 2, Seed: 5, Jitter: 0.5f));
        Assert.Equal(0.624308f, m.Vertices[4], 1e-4f);   // first card, normal Y = cos(tilt)
        Assert.Equal(0.052938223f, m.Vertices[^3], 1e-4f); // last card, last vertex, normal Z (u and v follow it now)
    }
}
