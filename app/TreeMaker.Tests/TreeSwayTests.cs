using OpenTK.Mathematics;
using TreeMaker.Physics;

namespace TreeMaker.Tests;

public class TreeSwayTests
{
    private static TreeSway Run(Wind wind, float fps, float seconds)
    {
        var sway = new TreeSway();
        for (int i = 0; i < (int)MathF.Round(fps * seconds); i++) sway.Advance(1f / fps, wind, Vector3.Zero);
        return sway;
    }

    [Fact]
    public void InASteadyWind_TheTreeSettlesOnTheStrength()
        => Assert.Equal(0.4f, Run(new Wind(Vector3.UnitX, 0.4f, Gustiness: 0f), 60f, 12f).Bend, 0.02f);

    [Fact]
    public void InACalm_TheTreeDoesNotMove()
        => Assert.Equal(0f, Run(new Wind(Vector3.UnitX, 0f), 60f, 5f).Bend);

    [Fact]
    public void WithGusts_TheBendStaysBounded()
    {
        var wind = new Wind(Vector3.UnitX, 0.5f, Gustiness: 1f);
        var sway = new TreeSway();
        for (int i = 0; i < 60 * 30; i++)
        {
            sway.Advance(1f / 60f, wind, Vector3.Zero);
            Assert.InRange(sway.Bend, -0.5f, 2f); // resonance may amplify a bit, but not without end
        }
    }

    [Fact]
    public void TheBend_DoesNotDependOnTheFrameRate()
    {
        var wind = new Wind(Vector3.UnitX, 0.5f);
        Assert.Equal(Run(wind, 30f, 6f).Bend, Run(wind, 144f, 6f).Bend, 0.03f);
    }
}
