using OpenTK.Mathematics;
using TreeMaker.Physics;

namespace TreeMaker.Tests;

public class WindTests
{
    private static readonly Wind Breeze = new(Vector3.UnitX, Strength: 1f, Frequency: 0.5f, Speed: 4f, Gustiness: 0.5f);

    [Fact]
    public void ADownwindPlace_FeelsTheSameGustLater()
    {
        var here = new Vector3(2f, 0f, 3f);
        var downwind = here + Vector3.UnitX * 8f; // 8 metres at 4 m/s = 2 seconds later
        Assert.Equal(Breeze.Force(here, 1.3f).X, Breeze.Force(downwind, 1.3f + 2f).X, 1e-4f);
    }

    [Fact]
    public void APlaceAcrossTheWind_FeelsTheGustAtTheSameTime()
        => Assert.Equal(Breeze.Force(Vector3.Zero, 1f).X, Breeze.Force(new Vector3(0f, 0f, 50f), 1f).X, 1e-4f);

    [Fact]
    public void TheForce_RepeatsEveryPeriod()
        => Assert.Equal(Breeze.Force(Vector3.One, 0.7f).X, Breeze.Force(Vector3.One, 0.7f + 1f / 0.5f).X, 1e-3f);

    [Fact]
    public void EvenTheWildestGust_NeverPullsAgainstTheWind()
    {
        var wild = Breeze with { Gustiness = 5f }; // clamped to 1
        for (float t = 0f; t < 4f; t += 0.01f)
            Assert.True(wild.Force(Vector3.Zero, t).X >= -1e-5f);
    }

    [Fact]
    public void NoDirection_MeansNoWind_NotNaN()
        => Assert.Equal(Vector3.Zero, new Wind(Vector3.Zero).Force(Vector3.One, 1f));
}
