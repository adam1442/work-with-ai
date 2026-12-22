using TreeMaker.Models;

namespace TreeMaker.Tests;

public class GltfSceneTests
{
    private static readonly float[] Tri = [0, 0, 0, 1, 0, 0, 0, 1, 0]; // counter-clockwise, 1 tall
    private static readonly float[] Up = [0, 0, 1, 0, 0, 1, 0, 0, 1];
    private const string OneMesh = """{"primitives":[{"attributes":{"POSITION":0,"NORMAL":1}}]}""";

    private static float[] Read(string nodes, string roots, string meshes, float height, float[]? normals = null) =>
        GltfMesh.FromGlb(new MemoryStream(GlbBuilder.Scene(nodes, roots, meshes, Tri, normals ?? Up)), height).Mesh!.Vertices;

    private static float Y(float[] v, int vertex) => v[vertex * 8 + 1];

    [Fact]
    public void ANodeTranslation_PlacesItsCopyOfTheMesh()
    {
        var v = Read("""{"mesh":0},{"mesh":0,"translation":[0,2,0]}""", "0,1", OneMesh, height: 3f);

        Assert.Equal(0f, Y(v, 0), 1e-4f); // the first copy stands on the grid
        Assert.Equal(2f, Y(v, 3), 1e-4f); // the second one, 2 higher; whole model 3 tall, so the scale stays 1
    }

    [Fact]
    public void AChildNode_FollowsItsParent()
    {
        var v = Read("""{"mesh":0},{"translation":[0,5,0],"children":[2]},{"mesh":0,"translation":[0,1,0]}""", "0,1", OneMesh, height: 7f);

        Assert.Equal(6f, Y(v, 3), 1e-4f); // 5 (parent) + 1 (child): the world matrix multiplies the chain
    }

    [Fact]
    public void AMeshNoNodeUses_IsNotDrawn()
    {
        var meshes = $"{OneMesh},{OneMesh}"; // mesh 1 exists in the file, but no node points at it

        var v = Read("""{"mesh":0}""", "0", meshes, height: 1f);

        Assert.Equal(3, v.Length / 8);
    }

    [Fact]
    public void ARotatedNode_TurnsItsNormalsToo()
    {
        var v = Read("""{"mesh":0,"rotation":[0.7071068,0,0,0.7071068]}""", "0", OneMesh, height: 1f); // 90 degrees about X: +Z becomes -Y

        Assert.Equal(-1f, v[4], 1e-4f);
        Assert.Equal(0f, v[5], 1e-4f);
    }

    [Fact]
    public void AStretchedNode_NeedsTheNormalMatrix()
    {
        float s = MathF.Sqrt(0.5f);
        var v = Read("""{"mesh":0,"scale":[2,1,1]}""", "0", OneMesh, height: 1f, normals: [s, s, 0, s, s, 0, s, s, 0]);

        Assert.Equal(0.4472f, v[3], 1e-3f); // plain "multiply by scale" would give 0.894; the surface leans, its normal leans the OTHER way
        Assert.Equal(0.8944f, v[4], 1e-3f);
    }

    [Fact]
    public void AMirroredNode_KeepsItsFrontFace()
    {
        var bytes = GlbBuilder.Scene("""{"mesh":0,"scale":[-1,1,1]}""", "0", """{"primitives":[{"attributes":{"POSITION":0}}]}""", Tri, Up);

        var v = GltfMesh.FromGlb(new MemoryStream(bytes), 1f).Mesh!.Vertices;

        Assert.Equal(1f, v[5], 1e-4f); // no normals in the file: the flat normal is computed from the corners, and still points +Z
    }

    [Fact]
    public void AZeroScaleNode_DrawsNothing()
    {
        var r = GltfMesh.FromGlb(new MemoryStream(GlbBuilder.Scene("""{"mesh":0,"scale":[0,1,1]}""", "0", OneMesh, Tri, Up)), 1f);

        Assert.Equal("The file has no triangles.", r.Error);
    }
}
