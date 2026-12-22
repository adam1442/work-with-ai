using OpenTK.Mathematics;
using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class ForestTests
{
    private static Vector3 Where(Matrix4 m) => m.Row3.Xyz; // OpenTK keeps the translation in the last row

    [Fact]
    public void Scatter_GivesExactlyTheRequestedNumberOfTrees()
    {
        Assert.Equal(250, Forest.Scatter(250, 3f, 8f, seed: 1).Length);
        Assert.Empty(Forest.Scatter(0, 3f, 8f, seed: 1));
        Assert.Empty(Forest.Scatter(-5, 3f, 8f, seed: 1)); // a negative slider value is not a crash
    }

    [Fact]
    public void Scatter_SameSeedSameForest_OtherSeedOtherForest()
    {
        var a = Forest.Scatter(50, 3f, 8f, seed: 7);
        var b = Forest.Scatter(50, 3f, 8f, seed: 7);
        var c = Forest.Scatter(50, 3f, 8f, seed: 8);

        Assert.Equal(a, b);
        Assert.NotEqual(a, c);
    }

    [Fact]
    public void Scatter_KeepsTheClearingFree_AndTreesOffTheGround()
    {
        foreach (var m in Forest.Scatter(300, 3f, 8f, seed: 3))
        {
            var p = Where(m);
            Assert.True(new Vector2(p.X, p.Z).Length >= 8f - 0.5f * 3f, $"a tree at {p} is inside the clearing"); // jitter may move a tree by up to 0.43 * spacing
            Assert.Equal(0f, p.Y);
        }
    }

    [Fact]
    public void Scatter_NoTwoTreesStandOnTopOfEachOther()
    {
        var spots = Forest.Scatter(400, 3f, 8f, seed: 5).Select(Where).ToArray();

        float closest = float.MaxValue;
        for (int i = 0; i < spots.Length; i++)
            for (int j = i + 1; j < spots.Length; j++)
                closest = MathF.Min(closest, (spots[i] - spots[j]).Length);

        Assert.True(closest > 0.3f * 3f, $"closest pair is {closest} m apart");
    }

    [Fact]
    public void Scatter_ScaleStaysBetween08And12()
    {
        foreach (var m in Forest.Scatter(200, 3f, 8f, seed: 9))
            Assert.InRange(m.Row0.Xyz.Length, 0.8f - 1e-4f, 1.2f + 1e-4f); // a uniform scale shows in the length of any basis row
    }

    [Fact]
    public void Pack_WritesSixteenFloatsPerTree_TranslationInSlots12To14()
    {
        var packed = Forest.Pack([Matrix4.CreateTranslation(1f, 2f, 3f), Matrix4.CreateTranslation(4f, 5f, 6f)]);

        Assert.Equal(32, packed.Length);
        Assert.Equal([1f, 2f, 3f, 1f], packed[12..16]); // the GPU reads these four as the LAST COLUMN of its mat4 (see the lesson)
        Assert.Equal([4f, 5f, 6f, 1f], packed[28..32]);
    }

    [Fact]
    public void Pack_OfNothing_IsEmpty() => Assert.Empty(Forest.Pack([]));
}
