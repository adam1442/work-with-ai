using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class LeafTextureTests
{
    private static readonly TextureData Leaf = ProceduralTextures.Leaf(32);
    private static byte Alpha(int x, int y) => Leaf.Rgba[Leaf.Offset(x, y) + 3];

    [Fact]
    public void TheMiddleIsOpaque_AndTheCornersAreTransparent()
    {
        Assert.Equal(255, Alpha(16, 16));
        Assert.Equal(0, Alpha(0, 0));
        Assert.Equal(0, Alpha(31, 0));
        Assert.Equal(0, Alpha(0, 31));
        Assert.Equal(0, Alpha(31, 31));
    }

    [Fact]
    public void AlphaIsOnlyZeroOr255_SoAnyCutoffBetweenGivesTheSameOutline()
        => Assert.All(Enumerable.Range(0, 32 * 32), i => Assert.True(Leaf.Rgba[i * 4 + 3] is 0 or 255));

    [Fact]
    public void TheOutline_CoversAboutAThirdToHalfOfTheCard_AndIsMirrorSymmetric()
    {
        int opaque = Enumerable.Range(0, 32 * 32).Count(i => Leaf.Rgba[i * 4 + 3] == 255);
        Assert.InRange(opaque / (32f * 32f), 0.25f, 0.6f);
        for (int y = 0; y < 32; y++)
            for (int x = 0; x < 16; x++) Assert.Equal(Alpha(x, y), Alpha(31 - x, y));
    }

    [Fact]
    public void TransparentPixels_KeepTheLeafColour_NotBlack()
    {
        int o = Leaf.Offset(0, 0);                       // a transparent corner
        Assert.True(Leaf.Rgba[o + 1] > 100);             // green: so mipmap and linear filtering mix green, not black, into the edge
    }
}
