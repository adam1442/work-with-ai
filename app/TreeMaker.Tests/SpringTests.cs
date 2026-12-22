using TreeMaker.Physics;

namespace TreeMaker.Tests;

public class SpringTests
{
    private static float Run(Spring s, float target, float dt, float seconds)
    {
        for (int i = 0; i < (int)MathF.Round(seconds / dt); i++) s.Step(target, dt);
        return s.Position;
    }

    [Fact]
    public void ADampedSpring_SettlesOnTheTarget()
        => Assert.Equal(1f, Run(new Spring(60f, 6f), 1f, 1f / 120f, 6f), 1e-3f);

    [Fact]
    public void WithoutFriction_EnergyStaysNearlyConstant()
    {
        var s = new Spring(100f, 0f) { Position = 1f };
        float start = s.Energy(0f);
        for (int i = 0; i < 2000; i++) s.Step(0f, 1f / 120f);
        Assert.InRange(s.Energy(0f), start * 0.9f, start * 1.1f); // semi-implicit Euler wobbles a little, but does not drift
    }

    [Fact]
    public void ATooBigStep_BlowsUp()
    {
        var s = new Spring(100f, 0f) { Position = 1f }; // omega = 10, so omega*dt = 5: past the limit of 2
        Run(s, 0f, 0.5f, 10f);
        Assert.True(Math.Abs(s.Position) > 1e6f);
    }

    [Fact]
    public void CriticalDamping_ApproachesWithoutOvershoot()
    {
        var s = new Spring(100f, Spring.CriticalDamping(100f));
        float most = 0f;
        for (int i = 0; i < 600; i++) { s.Step(1f, 1f / 120f); most = Math.Max(most, s.Position); }
        Assert.True(most <= 1.001f);
    }
}
