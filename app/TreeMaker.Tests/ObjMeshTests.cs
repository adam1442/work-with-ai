using OpenTK.Mathematics;
using TreeMaker.Models;
using TreeMaker.Rendering;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

public class ObjMeshTests
{
    private const string Quad = "v 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nf 1 2 3 4\n"; // counter-clockwise, in the XY plane

    private static MeshData Mesh(string text) => ObjMesh.Build(ObjParser.Parse(text).Data!);
    private static Vector3 Normal(MeshData m, int i) => new(m.Vertices[i * 8 + 3], m.Vertices[i * 8 + 4], m.Vertices[i * 8 + 5]);

    [Fact]
    public void AQuad_BecomesTwoTriangles_ByAFan()
    {
        var m = Mesh(Quad);
        Assert.Equal(4, m.VertexCount);
        Assert.Equal<uint>([0, 1, 2, 0, 2, 3], m.Indices);
    }

    [Fact]
    public void APentagon_BecomesThreeTriangles()
        => Assert.Equal<uint>([0, 1, 2, 0, 2, 3, 0, 3, 4],
            Mesh("v 0 0 0\nv 2 0 0\nv 3 1 0\nv 1 2 0\nv -1 1 0\nf 1 2 3 4 5").Indices);

    [Fact]
    public void AMissingNormal_IsTheFaceNormal_ForACounterClockwiseFace()
        => Assert.Equal(Vector3.UnitZ, Normal(Mesh(Quad), 0));

    [Fact]
    public void WithoutNormals_TwoFacesDoNotShareAVertex_SoEachKeepsItsOwnNormal()
    {
        var m = Mesh("v 0 0 0\nv 1 0 0\nv 0 1 0\nv 0 0 1\nf 1 2 3\nf 1 4 2"); // they share positions 1 and 2
        Assert.Equal(6, m.VertexCount);
        Assert.NotEqual(Normal(m, 0), Normal(m, 3));
    }

    [Fact]
    public void WithTheSameNormal_TheSharedCornersAreWelded()
    {
        var m = Mesh("v 0 0 0\nv 1 0 0\nv 0 1 0\nv 1 1 0\nvn 0 0 1\nf 1//1 2//1 3//1\nf 2//1 4//1 3//1");
        Assert.Equal(4, m.VertexCount); // 6 corners, 4 different ones
    }

    [Fact]
    public void AMissingUv_IsZero_NotACrash()
        => Assert.Equal(0f, Mesh(Quad).Vertices[6]);

    [Fact]
    public void Fit_StandsTheModelOnTheGrid_CentredAndExactlyThatTall()
    {
        var fitted = ObjMesh.FitToHeight(Mesh("v 4 10 4\nv 6 10 4\nv 5 12 6\nf 1 2 3"), 2f); // 2 tall, far from the origin
        var ys = Enumerable.Range(0, 3).Select(i => fitted.Vertices[i * 8 + 1]).ToArray();
        Assert.Equal(0f, ys.Min(), 1e-5f);
        Assert.Equal(2f, ys.Max(), 1e-5f);
        var xs = Enumerable.Range(0, 3).Select(i => fitted.Vertices[i * 8]).ToArray();
        Assert.Equal(-xs.Max(), xs.Min(), 1e-5f); // the middle of the box is on the Y axis
    }

    [Fact]
    public void Fit_DoesNotChangeTheInput_OrTheNormals()
    {
        var m = Mesh(Quad);
        var before = (float[])m.Vertices.Clone();
        var fitted = ObjMesh.FitToHeight(m, 5f);
        Assert.Equal(before, m.Vertices);
        Assert.Equal(Normal(m, 0), Normal(fitted, 0));
    }

    [Fact]
    public void AFlatModel_IsNotDividedByZero()
        => Assert.All(ObjMesh.FitToHeight(Mesh("v 0 1 0\nv 1 1 0\nv 0 1 1\nf 1 2 3"), 2f).Vertices, x => Assert.True(float.IsFinite(x)));

    [Fact]
    public void FromText_PassesTheParsersMessage_AndRefusesAFileWithoutFaces()
    {
        Assert.StartsWith("Line 1", ObjMesh.FromText("v 1 2", 2f).Error);
        Assert.Equal("The file has no faces.", ObjMesh.FromText("v 0 0 0", 2f).Error);
    }
}

public class LoadModelTests : IDisposable
{
    private readonly string _dir = Path.Combine(Path.GetTempPath(), "tm-" + Guid.NewGuid().ToString("N"));

    public LoadModelTests() => Directory.CreateDirectory(_dir);
    public void Dispose() => Directory.Delete(_dir, recursive: true);

    private string Write(string name, string text) { var p = Path.Combine(_dir, name); File.WriteAllText(p, text); return p; }

    [Fact]
    public async Task AGoodFile_ReplacesTheModel_AndSaysWhatItLoaded()
    {
        var vm = TestHost.NewVm();
        await vm.LoadModelAsync(Write("tri.obj", "v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3"));
        Assert.Equal(3, vm.Model!.VertexCount);
        Assert.Equal("Opened tri.obj: 3 vertices, 1 triangles.", vm.ModelStatus);
    }

    [Fact]
    public async Task ABadFile_KeepsTheOldModel_AndReportsTheLine()
    {
        var vm = TestHost.NewVm();
        await vm.LoadModelAsync(Write("a.obj", "v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3"));
        var old = vm.Model;
        await vm.LoadModelAsync(Write("b.obj", "v 0 0 0\nf 1 2 9"));
        Assert.Same(old, vm.Model);
        Assert.StartsWith("Line 2", vm.ModelStatus);
    }

    [Fact]
    public async Task AMissingFile_IsAMessage_NotACrash()
    {
        var vm = TestHost.NewVm();
        await vm.LoadModelAsync(Path.Combine(_dir, "nope.obj"));
        Assert.StartsWith("Could not open", vm.ModelStatus);
        Assert.Null(vm.Model);
    }

    [Fact]
    public async Task ACancelledOpen_SaysSo()
    {
        var vm = TestHost.NewVm();
        using var cts = new CancellationTokenSource();
        cts.Cancel();
        await vm.LoadModelAsync(Write("c.obj", "v 0 0 0"), cts.Token);
        Assert.Equal("Open cancelled.", vm.ModelStatus);
    }
}
