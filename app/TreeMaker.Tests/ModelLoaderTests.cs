using TreeMaker.Models;

namespace TreeMaker.Tests;

public class ModelLoaderTests : IDisposable
{
    private readonly string _dir = Path.Combine(Path.GetTempPath(), "tm-" + Guid.NewGuid().ToString("N"));

    public ModelLoaderTests() => Directory.CreateDirectory(_dir);
    public void Dispose() => Directory.Delete(_dir, recursive: true);

    private static readonly float[] Tri = [0, 0, 0, 1, 0, 0, 0, 1, 0];

    private string WriteGlb(string name)
    {
        var p = Path.Combine(_dir, name);
        File.WriteAllBytes(p, GlbBuilder.Scene("""{"mesh":0}""", "0", """{"primitives":[{"attributes":{"POSITION":0,"NORMAL":1}}]}""", Tri, [0, 0, 1, 0, 0, 1, 0, 0, 1]));
        return p;
    }

    private string WriteText(string name, string text) { var p = Path.Combine(_dir, name); File.WriteAllText(p, text); return p; }

    [Fact]
    public async Task TheExtensionPicksTheReader_AnyCase()
    {
        var glb = await ModelLoader.LoadAsync(WriteGlb("a.GLB"), 2f, TestContext.Current.CancellationToken);
        var obj = await ModelLoader.LoadAsync(WriteText("b.OBJ", "v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3"), 2f, TestContext.Current.CancellationToken);

        Assert.Equal(3, glb.Mesh!.VertexCount);
        Assert.Equal(3, obj.Mesh!.VertexCount);
    }

    [Fact]
    public async Task AnUnknownType_IsAMessage_AndTheFileIsNotEvenRead()
    {
        var r = await ModelLoader.LoadAsync(Path.Combine(_dir, "does-not-exist.fbx"), 2f, TestContext.Current.CancellationToken);

        Assert.Null(r.Mesh);
        Assert.Contains("\".fbx\"", r.Error);
    }

    [Fact]
    public async Task AGlbThroughTheViewModel_ReplacesTheModel()
    {
        var vm = TestHost.NewVm();

        await vm.LoadModelAsync(WriteGlb("tri.glb"), TestContext.Current.CancellationToken);

        Assert.Equal("Opened tri.glb: 3 vertices, 1 triangles.", vm.ModelStatus);
    }

    [Fact]
    public async Task ABadGlb_KeepsTheOldModel()
    {
        var vm = TestHost.NewVm();
        await vm.LoadModelAsync(WriteGlb("good.glb"), TestContext.Current.CancellationToken);
        var old = vm.Model;
        File.WriteAllBytes(Path.Combine(_dir, "bad.glb"), [1, 2, 3, 4]);

        await vm.LoadModelAsync(Path.Combine(_dir, "bad.glb"), TestContext.Current.CancellationToken);

        Assert.Same(old, vm.Model);
        Assert.StartsWith("Not a valid .glb file", vm.ModelStatus);
    }

    [Fact]
    public async Task ACancelledGlbOpen_SaysSo()
    {
        var vm = TestHost.NewVm();
        using var cts = new CancellationTokenSource();
        cts.Cancel();

        await vm.LoadModelAsync(WriteGlb("c.glb"), cts.Token);

        Assert.Equal("Open cancelled.", vm.ModelStatus);
    }
}
