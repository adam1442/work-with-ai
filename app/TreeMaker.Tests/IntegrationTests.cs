using Microsoft.Extensions.DependencyInjection;
using TreeMaker.Diagnostics;
using TreeMaker.Growth;
using TreeMaker.Models;
using TreeMaker.Rendering;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

/// <summary>Lesson 52: not one class, but the whole road from a slider value to the numbers the GPU receives.</summary>
public class IntegrationTests
{
    private static readonly float[] Corner = [0, 0, 0, 1, 0, 0, 0, 1, 0];

    private static void AssertDrawable(MeshData mesh, string what)
        => Assert.True(MeshValidator.Check(mesh).Count == 0, $"{what}: {string.Join(" ", MeshValidator.Check(mesh))}");

    [Fact]
    public void EveryStrategy_Seed_AndDepth_GivesDataTheGpuCanDraw()
    {
        using var provider = CompositionRoot.Build();
        var builder = provider.GetRequiredService<TreeBuilder>();
        foreach (var strategy in provider.GetRequiredService<SceneViewModel>().Strategies)
            foreach (int seed in new[] { 1, 7, 99 })
                foreach (int depth in new[] { 0, 3, 6 })
                {
                    var tree = builder.Build(strategy, new GrowthSettings(MaxDepth: depth, Seed: seed));
                    var what = $"{strategy.Name}, seed {seed}, depth {depth}";
                    AssertDrawable(tree.Leaves, what + " (leaves)");
                    Assert.Equal(0, tree.Skeleton.Length % 6); // x,y,z,r,g,b per line end
                    Assert.All(tree.Skeleton, v => Assert.True(float.IsFinite(v), what + " (skeleton)"));
                }
    }

    [Fact]
    public void TheBuiltInShapes_AreDrawable()
    {
        AssertDrawable(Primitives.Cube(), "cube");
        foreach (int sides in new[] { 3, 12, 64 }) AssertDrawable(Primitives.Cylinder(sides, 0.3f, 2f), $"cylinder with {sides} sides");
    }

    [Fact]
    public async Task AnObjFile_BecomesADrawableMesh_AllTheWayThroughTheLoader()
    {
        var path = Path.Combine(Path.GetTempPath(), $"integration-{Guid.NewGuid():N}.obj");
        await File.WriteAllTextAsync(path, "v 0 0 0\nv 2 0 0\nv 0 2 0\nv 2 2 0\nf 1 2 3 4\n", TestContext.Current.CancellationToken); // a quad: the loader must cut it into two triangles
        try
        {
            var result = await ModelLoader.LoadAsync(path, height: 2f, TestContext.Current.CancellationToken);

            Assert.Null(result.Error);
            AssertDrawable(result.Mesh!, "obj quad");
            Assert.Equal(6, result.Mesh!.Indices.Length);
        }
        finally { File.Delete(path); }
    }

    [Fact]
    public void AGlbTriangle_BecomesADrawableMesh()
    {
        var glb = GlbBuilder.Scene("""{"mesh":0}""", "0", """{"primitives":[{"attributes":{"POSITION":0,"NORMAL":1}}]}""", Corner, [0, 0, 1, 0, 0, 1, 0, 0, 1]);

        var result = GltfMesh.FromGlb(new MemoryStream(glb), 1f);

        Assert.Null(result.Error);
        AssertDrawable(result.Mesh!, "glb triangle");
    }

    [Fact]
    public void AForest_PacksIntoWhatTheInstanceBufferExpects()
    {
        var packed = Forest.Pack(Forest.Scatter(1000, 3f, 8f, seed: 7));

        Assert.Equal(16_000, packed.Length);
        Assert.All(packed, v => Assert.True(float.IsFinite(v)));
        Assert.Equal(1f, packed[15]); // the w of the translation row: a matrix of a rigid placement ends in 1
    }
}
