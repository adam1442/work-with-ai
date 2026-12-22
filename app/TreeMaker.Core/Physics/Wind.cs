using OpenTK.Mathematics;

namespace TreeMaker.Physics;

/// <summary>A wind that travels as a wave. Strength = how far a tree leans in a steady wind (metres at the top). Added in lesson 40.</summary>
public sealed record Wind(Vector3 Direction, float Strength = 0.3f, float Frequency = 0.4f, float Speed = 5f, float Gustiness = 0.5f)
{
    public Vector3 Heading => Direction.LengthSquared < 1e-8f ? Vector3.Zero : Vector3.Normalize(Direction); // no direction = no wind, not NaN

    public float Gust(Vector3 position, float time)
    {
        float delay = Vector3.Dot(position, Heading) / Speed; // a place further downwind feels the same gust later
        return MathF.Sin(MathHelper.TwoPi * Frequency * (time - delay));
    }

    // 1 + gust * gustiness never goes below 0 (gustiness is clamped to 0..1): wind pushes, it does not pull.
    public Vector3 Force(Vector3 position, float time)
        => Heading * Strength * (1f + Math.Clamp(Gustiness, 0f, 1f) * Gust(position, time));
}
