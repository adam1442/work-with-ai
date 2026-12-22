namespace TreeMaker.Physics;

/// <summary>Turns uneven frame times into equal physics steps. Added in lesson 39.</summary>
public sealed class FixedStepper(float step = 1f / 120f, int maxStepsPerFrame = 8)
{
    private float _left; // time that has passed but has not been simulated yet

    public float Step { get; } = step;

    public int Advance(float frameSeconds, Action<float> tick)
    {
        _left += Math.Min(frameSeconds, Step * maxStepsPerFrame); // a long freeze must not become a flood of steps
        int steps = 0;
        while (_left >= Step)
        {
            tick(Step); // always the same size, whatever the frame rate
            _left -= Step;
            steps++;
        }
        return steps;
    }
}
