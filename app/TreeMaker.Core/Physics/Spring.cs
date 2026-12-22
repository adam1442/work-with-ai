namespace TreeMaker.Physics;

/// <summary>A damped spring that pulls Position towards a target. Mass is 1. Semi-implicit Euler. Added in lesson 39.</summary>
public sealed class Spring(float stiffness, float damping)
{
    public float Stiffness { get; } = stiffness; // k: how hard it pulls back
    public float Damping { get; } = damping;     // c: friction, so it does not swing for ever
    public float Position { get; set; }
    public float Velocity { get; set; }

    public static float CriticalDamping(float stiffness) => 2f * MathF.Sqrt(stiffness); // the smallest c with no overshoot

    public void Step(float target, float dt)
    {
        float acceleration = Stiffness * (target - Position) - Damping * Velocity; // Hooke's law + friction
        Velocity += acceleration * dt; // speed first...
        Position += Velocity * dt;     // ...then the place uses the NEW speed: this order keeps it stable
    }

    public float Energy(float target) // movement + stretch; with Damping = 0 it should stay (nearly) constant
        => 0.5f * Velocity * Velocity + 0.5f * Stiffness * (Position - target) * (Position - target);
}
