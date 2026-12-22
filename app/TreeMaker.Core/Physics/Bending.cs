using OpenTK.Mathematics;

namespace TreeMaker.Physics;

/// <summary>How much of the top's lean each height gets. The vertex shader repeats this formula; keep them equal. Added in lesson 41.</summary>
public static class Bending
{
    public static float Weight(float y, float height)
        => height > 0f ? MathF.Pow(Math.Clamp(y / height, 0f, 1f), 2f) : 0f; // 0 at the ground, 1 at the top; height 0 = does not sway

    public static Vector3 Offset(Vector3 position, Vector3 bend, float height) => bend * Weight(position.Y, height);
}
