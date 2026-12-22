using TreeMaker.Growth;
using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class UvTests
{
    private const int F = MeshData.FloatsPerVertex;
    private static (float U, float V) Uv(MeshData m, int i) => (m.Vertices[i * F + 6], m.Vertices[i * F + 7]);
    private static float X(MeshData m, int i) => m.Vertices[i * F];
    private static float Z(MeshData m, int i) => m.Vertices[i * F + 2];

    private static IEnumerable<MeshData> AllMeshes()
    {
        yield return Primitives.Cube();
        yield return Primitives.Cylinder(12, 0.3f, 2f);
        yield return Leaves.Cards(TreeGrower.Grow(new GrowthSettings(MaxDepth: 2, Seed: 3)), new GrowthSettings(MaxDepth: 2, Seed: 3));
    }

    [Fact]
    public void EveryMesh_IsWholeVertices_AndHasUvsInsideZeroToOne()
    {
        foreach (var m in AllMeshes())
        {
            Assert.Equal(0, m.Vertices.Length % F);
            for (int i = 0; i < m.VertexCount; i++)
            {
                var (u, v) = Uv(m, i);
                Assert.InRange(u, 0f, 1f);
                Assert.InRange(v, 0f, 1f);
            }
        }
    }

    [Fact]
    public void Cube_EachFace_ShowsTheWholePicture()
    {
        var m = Primitives.Cube();
        for (int face = 0; face < 6; face++)
        {
            var corners = Enumerable.Range(face * 4, 4).Select(i => Uv(m, i)).ToHashSet();
            Assert.Equal(new HashSet<(float, float)> { (0, 0), (1, 0), (1, 1), (0, 1) }, corners);
        }
    }

    [Fact]
    public void Cylinder_SeamRing_SitsOnRingZero_ButWithUEqualOne()
    {
        const int s = 12;
        var m = Primitives.Cylinder(s, 0.3f, 2f);
        int seam = 2 * s;                              // the extra ring: vertices 2s (bottom) and 2s + 1 (top)
        Assert.Equal(X(m, 0), X(m, seam), 1e-5f);      // same place in space...
        Assert.Equal(Z(m, 0), Z(m, seam), 1e-5f);
        Assert.Equal(0f, Uv(m, 0).U);                  // ...but a different place in the picture
        Assert.Equal(1f, Uv(m, seam).U);
    }

    [Fact]
    public void Cylinder_UGrowsAroundTheTrunk_AndVFromBottomToTop()
    {
        const int s = 8;
        var m = Primitives.Cylinder(s, 0.3f, 2f);
        for (int k = 0; k <= s; k++)
        {
            Assert.Equal((float)k / s, Uv(m, 2 * k).U, 1e-6f);
            Assert.Equal(0f, Uv(m, 2 * k).V);
            Assert.Equal(1f, Uv(m, 2 * k + 1).V);
        }
    }
}
