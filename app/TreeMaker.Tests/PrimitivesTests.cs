using OpenTK.Mathematics;
using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class PrimitivesTests
{
    private const int F = MeshData.FloatsPerVertex;
    private static readonly MeshData Cube = Primitives.Cube();

    private static Vector3 Pos(uint index) => new(Cube.Vertices[index * F], Cube.Vertices[index * F + 1], Cube.Vertices[index * F + 2]);
    private static Vector3 Normal(uint index) => new(Cube.Vertices[index * F + 3], Cube.Vertices[index * F + 4], Cube.Vertices[index * F + 5]);

    [Fact]
    public void Cube_Has24Vertices_And36Indices()
    {
        Assert.Equal(24 * F, Cube.Vertices.Length); // 4 per face: normals differ per face, so corners are NOT shared
        Assert.Equal(36, Cube.Indices.Length);      // 6 faces * 2 triangles * 3
    }

    [Fact]
    public void Cube_IndicesStayInsideTheVertexArray()
        => Assert.All(Cube.Indices, i => Assert.True(i < 24));

    [Fact]
    public void Cube_NormalsAreUnitLength()
    {
        for (uint i = 0; i < 24; i++) Assert.Equal(1f, Normal(i).Length, 1e-5f);
    }

    [Fact]
    public void Cube_TrianglesWindCounterClockwiseSeenFromOutside()
    {
        for (int t = 0; t < Cube.Indices.Length; t += 3)
        {
            uint a = Cube.Indices[t], b = Cube.Indices[t + 1], c = Cube.Indices[t + 2];
            var geometric = Vector3.Cross(Pos(b) - Pos(a), Pos(c) - Pos(a));
            Assert.True(Vector3.Dot(geometric, Normal(a)) > 0f, $"triangle {t / 3} faces inward");
        }
    }

    [Fact]
    public void Cube_SizeSetsTheExtent()
    {
        var xs = Primitives.Cube(2f).Vertices.Where((_, k) => k % F == 0).ToArray(); // every x
        Assert.Equal(-1f, xs.Min());
        Assert.Equal(1f, xs.Max());
    }
}
