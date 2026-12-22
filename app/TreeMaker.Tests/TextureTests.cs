using TreeMaker.Growth;
using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class TextureTests
{
    [Fact]
    public void Bark_HasFourBytesPerPixel_AndIsOpaque()
    {
        var t = ProceduralTextures.Bark(32);
        Assert.Equal(32 * 32 * 4, t.Rgba.Length);
        for (int y = 0; y < 32; y++)
            for (int x = 0; x < 32; x++) Assert.Equal(255, t.Rgba[t.Offset(x, y) + 3]);
    }

    [Fact]
    public void Bark_SameSeed_SamePicture_OtherSeed_OtherPicture()
    {
        Assert.Equal(ProceduralTextures.Bark(16, 5).Rgba, ProceduralTextures.Bark(16, 5).Rgba);
        Assert.NotEqual(ProceduralTextures.Bark(16, 5).Rgba, ProceduralTextures.Bark(16, 6).Rgba);
    }

    [Fact]
    public void Grooves_WrapAround_SoTheLeftEdgeMeetsTheRightEdge()
    {
        const int size = 8;
        var g = ProceduralTextures.Grooves(size, new SeededRandom(5));
        var rng = new SeededRandom(5);
        var raw = Enumerable.Range(0, size).Select(_ => rng.NextFloat()).ToArray(); // the same numbers, drawn again
        Assert.Equal((raw[size - 1] + raw[0] + raw[1]) / 3f, g[0], 1e-6f);        // column 0 borrows from the LAST column
        Assert.Equal((raw[size - 2] + raw[size - 1] + raw[0]) / 3f, g[size - 1], 1e-6f);
    }

    [Fact]
    public void Offset_PointsAtTheRedByteOfThePixel()
    {
        var t = new TextureData(4, 2, new byte[4 * 2 * 4]);
        Assert.Equal(0, t.Offset(0, 0));
        Assert.Equal(4 * 4, t.Offset(0, 1)); // the second row starts after 4 pixels of 4 bytes
        Assert.Equal((1 * 4 + 3) * 4, t.Offset(3, 1));
    }
}
