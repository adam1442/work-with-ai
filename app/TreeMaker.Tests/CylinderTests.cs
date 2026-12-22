using OpenTK.Mathematics;
using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class CylinderTests
{
    private const int F = MeshData.FloatsPerVertex;
    private static Vector3 Pos(MeshData m, uint i) => new(m.Vertices[i * F], m.Vertices[i * F + 1], m.Vertices[i * F + 2]);
    private static Vector3 Normal(MeshData m, uint i) => new(m.Vertices[i * F + 3], m.Vertices[i * F + 4], m.Vertices[i * F + 5]);

    [Theory]
    [InlineData(3)]
    [InlineData(8)]
    [InlineData(32)]
    public void Cylinder_VertexAndIndexCountsFollowTheFormula(int s)
    {
        var m = Primitives.Cylinder(s);
        Assert.Equal((4 * s + 4) * F, m.Vertices.Length); // side 2(s + 1): one seam ring more + two caps of (s + 1) each
        Assert.Equal(12 * s, m.Indices.Length);           // side 2 triangles per segment + 2 caps of 1 triangle per segment
    }

    [Fact]
    public void Cylinder_IndicesStayInsideTheVertexArray()
    {
        var m = Primitives.Cylinder(8);
        Assert.All(m.Indices, i => Assert.True(i < m.Vertices.Length / F));
    }

    [Fact]
    public void Cylinder_NormalsAreUnitLength()
    {
        var m = Primitives.Cylinder(8);
        for (uint i = 0; i < m.Vertices.Length / F; i++) Assert.Equal(1f, Normal(m, i).Length, 1e-5f);
    }

    [Theory]
    [InlineData(3)]
    [InlineData(12)]
    public void Cylinder_TrianglesWindCounterClockwiseSeenFromOutside(int s)
    {
        var m = Primitives.Cylinder(s, 0.3f, 2f);
        for (int t = 0; t < m.Indices.Length; t += 3)
        {
            uint a = m.Indices[t], b = m.Indices[t + 1], c = m.Indices[t + 2];
            var geometric = Vector3.Cross(Pos(m, b) - Pos(m, a), Pos(m, c) - Pos(m, a));
            Assert.True(Vector3.Dot(geometric, Normal(m, a)) > 0f, $"triangle {t / 3} faces inward");
        }
    }

    [Fact]
    public void Cylinder_StandsOnTheGridAndHasTheRequestedSize()
    {
        var m = Primitives.Cylinder(16, 0.3f, 2f);
        var ys = Enumerable.Range(0, m.Vertices.Length / F).Select(i => Pos(m, (uint)i).Y).ToArray();
        Assert.Equal(0f, ys.Min());
        Assert.Equal(2f, ys.Max());
        Assert.All(Enumerable.Range(0, m.Vertices.Length / F), i => Assert.True(new Vector2(Pos(m, (uint)i).X, Pos(m, (uint)i).Z).Length <= 0.3f + 1e-5f));
    }

    [Fact]
    public void Cylinder_RejectsFewerThanThreeSegments()
        => Assert.Throws<ArgumentOutOfRangeException>(() => Primitives.Cylinder(2));
}
