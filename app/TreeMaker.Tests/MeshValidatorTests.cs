using TreeMaker.Diagnostics;
using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class MeshValidatorTests
{
    private static MeshData Triangle(float nz = 1f) => new(
        [0, 0, 0, 0, 0, nz, 0, 0,
         1, 0, 0, 0, 0, nz, 1, 0,
         0, 1, 0, 0, 0, nz, 0, 1], [0, 1, 2]);

    [Fact]
    public void AGoodMesh_HasNoProblems() => Assert.Empty(MeshValidator.Check(Triangle()));

    [Fact]
    public void AnEmptyMesh_IsFine_ItJustDrawsNothing() => Assert.Empty(MeshValidator.Check(new MeshData([], [])));

    [Fact]
    public void IndexPastTheEnd_IsReported()
    {
        var problems = MeshValidator.Check(Triangle() with { Indices = [0, 1, 3] });

        Assert.Single(problems, p => p.Contains("1 indices point past the last vertex (3 vertices)"));
    }

    [Fact]
    public void IndexCountNotAMultipleOfThree_IsReported()
        => Assert.Contains(MeshValidator.Check(Triangle() with { Indices = [0, 1, 2, 0, 1] }), p => p.Contains("5 indices"));

    [Fact]
    public void ARaggedVertexArray_IsReported()
        => Assert.Contains(MeshValidator.Check(new MeshData(new float[19], [0, 1, 2])), p => p.Contains("19 vertex floats"));

    [Fact]
    public void NaN_IsReportedOnce_NotAlsoAsABadNormal()
    {
        var v = Triangle().Vertices.ToArray();
        v[4] = float.NaN; // the y of the first normal

        var problems = MeshValidator.Check(new MeshData(v, [0, 1, 2]));

        Assert.Equal(["1 vertex values are NaN or infinite."], problems);
    }

    [Fact]
    public void ANormalThatIsNotOneLong_IsReported()
        => Assert.Equal(["3 normals are not unit length."], MeshValidator.Check(Triangle(nz: 2f)));

    [Theory]
    [InlineData(1.009f, 0)] // inside the 1 % tolerance
    [InlineData(1.02f, 1)]  // outside: all three vertices are reported as ONE problem line
    public void TheNormalTolerance_IsAboutOnePercent(float length, int problems)
        => Assert.Equal(problems, MeshValidator.Check(Triangle(nz: length)).Count);
}
