using OpenTK.Mathematics;
using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class ScenePaletteTests
{
    [Fact]
    public void DarkBackground_IsDarkerThanLight()
        => Assert.True(Brightness(ScenePalette.Background(true)) < Brightness(ScenePalette.Background(false)));

    [Fact]
    public void DarkBackground_IsTheColourTheSceneAlwaysHad()
        => Assert.Equal(new Vector3(0.12f, 0.13f, 0.16f), ScenePalette.Background(true));

    private static float Brightness(Vector3 c) => (c.X + c.Y + c.Z) / 3f;
}
