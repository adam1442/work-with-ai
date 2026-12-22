using OpenTK.Mathematics;

namespace TreeMaker.Physics;

/// <summary>How far the top of one tree leans along the wind. A spring follows the wind, so a gust arrives late and the tree swings on. Added in lesson 40.</summary>
public sealed class TreeSway
{
    private readonly Spring _spring = new(stiffness: 20f, damping: 3f); // slow and a little bouncy
    private readonly FixedStepper _stepper = new();

    public float Time { get; private set; } // seconds of simulated time: the clock runs in physics steps
    public float Bend => _spring.Position;  // metres of lean at the top of the tree, along the wind

    public void Advance(float frameSeconds, Wind wind, Vector3 treePosition)
        => _stepper.Advance(frameSeconds, dt =>
        {
            Time += dt;
            float push = Vector3.Dot(wind.Force(treePosition, Time), wind.Heading); // the wind along its own heading
            _spring.Step(push, dt);
        });
}
