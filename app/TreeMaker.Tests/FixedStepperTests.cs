using TreeMaker.Physics;

namespace TreeMaker.Tests;

public class FixedStepperTests
{
    private static float Simulate(float fps, float seconds)
    {
        var spring = new Spring(80f, 2f) { Position = 1f };
        var stepper = new FixedStepper();
        for (int i = 0; i < (int)MathF.Round(fps * seconds); i++)
            stepper.Advance(1f / fps, dt => spring.Step(0f, dt));
        return spring.Position;
    }

    [Fact]
    public void TheResult_DoesNotDependOnTheFrameRate()
        => Assert.Equal(Simulate(30f, 2f), Simulate(144f, 2f), 0.02f); // at most one leftover step of difference

    [Fact]
    public void EveryTick_HasTheSameSize()
    {
        var sizes = new List<float>();
        var stepper = new FixedStepper();
        foreach (var frame in new[] { 0.004f, 0.021f, 0.009f, 0.05f }) stepper.Advance(frame, sizes.Add);
        Assert.All(sizes, s => Assert.Equal(stepper.Step, s));
    }

    [Fact]
    public void ALongFreeze_IsCapped()
    {
        var stepper = new FixedStepper(1f / 120f, maxStepsPerFrame: 8);
        Assert.Equal(8, stepper.Advance(5f, _ => { })); // 5 seconds do not mean 600 steps
    }

    [Fact]
    public void ASmallFrame_MayDoNothing_ButTheTimeIsKept()
    {
        var stepper = new FixedStepper(1f / 100f);
        Assert.Equal(0, stepper.Advance(0.006f, _ => { }));
        Assert.Equal(1, stepper.Advance(0.006f, _ => { })); // 0.012 in total: one step is due now
    }
}
