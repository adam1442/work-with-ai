using TreeMaker.Models;

namespace TreeMaker.Tests;

public class GltfMeshTests
{
    private static readonly float[] Tri = [0, 0, 0, 1, 0, 0, 0, 1, 0];  // counter-clockwise, in the XY plane
    private static readonly float[] Quad = [0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0];

    private const string PosView = """{"buffer":0,"byteOffset":0,"byteLength":36}""";

    private static string Pos(int count = 3) =>
        $$"""{"bufferView":0,"componentType":5126,"count":{{count}},"type":"VEC3","min":[0,0,0],"max":[1,1,0]}""";

    private static ModelResult Read(byte[] glb, float height = 1f) => GltfMesh.FromGlb(new MemoryStream(glb), height);

    private static byte[] Join(params byte[][] parts) => parts.SelectMany(p => p).ToArray();

    [Fact]
    public void Triangle_WithNormalsAndUvs_FillsEightFloatsPerVertex()
    {
        var bin = Join(GlbBuilder.Floats(Tri), GlbBuilder.Floats(0, 0, 1, 0, 0, 1, 0, 0, 1), GlbBuilder.Floats(0, 0, 1, 0, 0, 1), GlbBuilder.Shorts(0, 1, 2));
        var glb = GlbBuilder.OneMesh(
            $$"""{{Pos()}},{"bufferView":1,"componentType":5126,"count":3,"type":"VEC3"},{"bufferView":2,"componentType":5126,"count":3,"type":"VEC2"},{"bufferView":3,"componentType":5123,"count":3,"type":"SCALAR"}""",
            $$"""{{PosView}},{"buffer":0,"byteOffset":36,"byteLength":36},{"buffer":0,"byteOffset":72,"byteLength":24},{"buffer":0,"byteOffset":96,"byteLength":6}""",
            """{"attributes":{"POSITION":0,"NORMAL":1,"TEXCOORD_0":2},"indices":3}""", bin);

        var mesh = Read(glb).Mesh!;

        Assert.Equal(3, mesh.VertexCount);
        Assert.Equal([0u, 1u, 2u], mesh.Indices);
        Assert.Equal([0.5f, 0f, 0f, 0f, 0f, 1f, 1f, 1f], mesh.Vertices[8..16]); // the 2nd vertex: centred on X, normal +Z, uv (1,0) with v flipped
    }

    [Fact]
    public void UvOrigin_IsFlippedFromTopLeftToBottomLeft()
    {
        var bin = Join(GlbBuilder.Floats(Tri), GlbBuilder.Floats(0, 0, 1, 0, 0, 1));
        var glb = GlbBuilder.OneMesh(
            $$"""{{Pos()}},{"bufferView":1,"componentType":5126,"count":3,"type":"VEC2"}""",
            $$"""{{PosView}},{"buffer":0,"byteOffset":36,"byteLength":24}""",
            """{"attributes":{"POSITION":0,"TEXCOORD_0":1}}""", bin);

        var mesh = Read(glb).Mesh!;

        Assert.Equal(1f, mesh.Vertices[7]);  // the file said v = 0 (top) -> 1 here (top of a bottom-up picture)
        Assert.Equal(0f, mesh.Vertices[23]); // the file said v = 1 (bottom) -> 0
    }

    [Fact]
    public void NoNormals_EachTriangleGetsItsOwnFlatNormal()
    {
        var bin = Join(GlbBuilder.Floats(Quad), GlbBuilder.Shorts(0, 1, 2, 2, 1, 3));
        var glb = GlbBuilder.OneMesh(
            $$"""{{Pos(4)}},{"bufferView":1,"componentType":5123,"count":6,"type":"SCALAR"}""",
            """{"buffer":0,"byteOffset":0,"byteLength":48},{"buffer":0,"byteOffset":48,"byteLength":12}""",
            """{"attributes":{"POSITION":0},"indices":1}""", bin);

        var mesh = Read(glb).Mesh!;

        Assert.Equal(6, mesh.VertexCount); // 2 triangles x 3 own vertices
        for (int i = 0; i < 6; i++) Assert.Equal([0f, 0f, 1f], mesh.Vertices[(i * 8 + 3)..(i * 8 + 6)]);
    }

    [Fact]
    public void NoIndexAccessor_MeansVerticesInOrder()
    {
        var glb = GlbBuilder.OneMesh(Pos(), """{"buffer":0,"byteOffset":0,"byteLength":36}""", """{"attributes":{"POSITION":0}}""", GlbBuilder.Floats(Tri));

        Assert.Equal([0u, 1u, 2u], Read(glb).Mesh!.Indices);
    }

    [Fact]
    public void TriangleStrip_BecomesTriangles()
    {
        var glb = GlbBuilder.OneMesh(Pos(4), """{"buffer":0,"byteOffset":0,"byteLength":48}""", """{"attributes":{"POSITION":0},"mode":5}""", GlbBuilder.Floats(Quad));

        var v = Read(glb).Mesh!.Vertices;
        Assert.Equal(1f, v[8 * 3 + 5]); // the 2nd triangle is (2,1,3): the library swapped two corners,
        Assert.Equal(1f, v[5]);         // so it faces the same way (+Z) as the 1st
    }

    [Fact]
    public void InterleavedBuffer_IsReadWithItsStride()
    {
        var bin = GlbBuilder.Floats(0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0); // p0 n0 p1 n1 p2 n2: 24 bytes per vertex
        var glb = GlbBuilder.OneMesh(
            $$"""{{Pos()}},{"bufferView":0,"byteOffset":12,"componentType":5126,"count":3,"type":"VEC3"}""",
            """{"buffer":0,"byteOffset":0,"byteLength":72,"byteStride":24,"target":34962}""",
            """{"attributes":{"POSITION":0,"NORMAL":1}}""", bin);

        var mesh = Read(glb).Mesh!;

        Assert.Equal([0f, 1f, 0f], mesh.Vertices[11..14]); // the 2nd vertex's normal sits 24 bytes after the 1st one's, not 12
    }

    [Fact]
    public void NormalizedShortUv_BecomesZeroToOne()
    {
        var bin = Join(GlbBuilder.Floats(Tri), GlbBuilder.Shorts(0, 0, 65535, 0, 0, 65535));
        var glb = GlbBuilder.OneMesh(
            $$"""{{Pos()}},{"bufferView":1,"componentType":5123,"normalized":true,"count":3,"type":"VEC2"}""",
            $$"""{{PosView}},{"buffer":0,"byteOffset":36,"byteLength":12}""",
            """{"attributes":{"POSITION":0,"TEXCOORD_0":1}}""", bin);

        var mesh = Read(glb).Mesh!;

        Assert.Equal(1f, mesh.Vertices[8 + 6]); // u of the 2nd vertex: 65535 / 65535
    }

    [Fact]
    public void TwoPrimitives_ShareOneVertexListWithShiftedIndices()
    {
        var json = $$$"""
            {"asset":{"version":"2.0"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"mesh":0}],
             "meshes":[{"primitives":[{"attributes":{"POSITION":0}},{"attributes":{"POSITION":0}}]}],
             "buffers":[{"byteLength":36}],"bufferViews":[{{{PosView}}}],"accessors":[{{{Pos()}}}]}
            """;

        var mesh = Read(GlbBuilder.Make(json, GlbBuilder.Floats(Tri))).Mesh!;

        Assert.Equal(6, mesh.VertexCount);
        Assert.Equal([0u, 1u, 2u, 3u, 4u, 5u], mesh.Indices);
    }

    [Fact]
    public void TwoPrimitivesWithNormals_ShiftTheSecondOnesIndices()
    {
        var json = $$$"""
            {"asset":{"version":"2.0"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"mesh":0}],
             "meshes":[{"primitives":[{"attributes":{"POSITION":0,"NORMAL":1}},{"attributes":{"POSITION":0,"NORMAL":1}}]}],
             "buffers":[{"byteLength":72}],"bufferViews":[{{{PosView}}},{"buffer":0,"byteOffset":36,"byteLength":36}],
             "accessors":[{{{Pos()}}},{"bufferView":1,"componentType":5126,"count":3,"type":"VEC3"}]}
            """;

        var mesh = Read(GlbBuilder.Make(json, Join(GlbBuilder.Floats(Tri), GlbBuilder.Floats(0, 0, 1, 0, 0, 1, 0, 0, 1)))).Mesh!;

        Assert.Equal(6, mesh.VertexCount); // normals present: the 3 vertices are shared by the primitive's triangles
        Assert.Equal([0u, 1u, 2u, 3u, 4u, 5u], mesh.Indices);
    }

    [Fact]
    public void Model_IsFittedToTheRequestedHeight()
    {
        var glb = GlbBuilder.OneMesh(Pos(), PosView, """{"attributes":{"POSITION":0}}""", GlbBuilder.Floats(Tri));

        var v = Read(glb, height: 4f).Mesh!.Vertices;

        Assert.Equal(4f, v[17], 1e-4f); // the top vertex (0,1,0) of a 1-tall triangle is now 4 tall; the base stands on y = 0
        Assert.Equal(0f, v[1]);
    }

    [Fact]
    public void Points_AreNotATriangleMesh()
    {
        var glb = GlbBuilder.OneMesh(Pos(), PosView, """{"attributes":{"POSITION":0},"mode":0}""", GlbBuilder.Floats(Tri));

        var r = Read(glb);

        Assert.Null(r.Mesh);
        Assert.Equal("The file has no triangles.", r.Error);
    }

    [Fact]
    public void IndexPastTheEnd_IsAnErrorNotACrash()
    {
        var bin = Join(GlbBuilder.Floats(Tri), GlbBuilder.Shorts(0, 1, 7));
        var glb = GlbBuilder.OneMesh(
            $$"""{{Pos()}},{"bufferView":1,"componentType":5123,"count":3,"type":"SCALAR"}""",
            $$"""{{PosView}},{"buffer":0,"byteOffset":36,"byteLength":6}""",
            """{"attributes":{"POSITION":0},"indices":1}""", bin);

        var r = Read(glb);

        Assert.Null(r.Mesh);
        Assert.StartsWith("Not a valid .glb file", r.Error);
    }

    [Theory]
    [InlineData(new byte[] { 1, 2, 3, 4 })]
    [InlineData(new byte[0])]
    public void Garbage_GivesAMessageAndNoMesh(byte[] bytes)
    {
        var r = Read(bytes);

        Assert.Null(r.Mesh);
        Assert.StartsWith("Not a valid .glb file", r.Error);
    }

    [Fact]
    public void CutOffFile_GivesAMessageAndNoMesh()
    {
        var glb = GlbBuilder.OneMesh(Pos(), PosView, """{"attributes":{"POSITION":0}}""", GlbBuilder.Floats(Tri));

        var r = Read(glb[..(glb.Length - 20)]);

        Assert.Null(r.Mesh);
        Assert.StartsWith("Not a valid .glb file", r.Error);
    }
}
