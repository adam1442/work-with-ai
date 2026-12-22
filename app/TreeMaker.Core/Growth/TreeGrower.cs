using OpenTK.Mathematics;

namespace TreeMaker.Growth;

/// <summary>Grows a tree skeleton by recursion: a branch ends, and its children start where it ended. Added in lesson 16.</summary>
public static class TreeGrower
{
    public static IReadOnlyList<Branch> Grow(GrowthSettings s)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(s.MaxDepth, 0);
        ArgumentOutOfRangeException.ThrowIfGreaterThan(s.MaxDepth, 8); // Children^MaxDepth grows very fast
        ArgumentOutOfRangeException.ThrowIfLessThan(s.Children, 1);
        ArgumentOutOfRangeException.ThrowIfGreaterThan(s.Children, 4);
        var list = new List<Branch>();
        var rng = new SeededRandom(unchecked((ulong)s.Seed)); // one generator for the whole tree
        Grow(list, s, rng, Vector3.Zero, Vector3.UnitY, s.TrunkLength, 0);
        return list;
    }

    private static void Grow(List<Branch> list, GrowthSettings s, SeededRandom rng, Vector3 start, Vector3 dir, float length, int depth)
    {
        var end = start + dir * length;
        list.Add(new Branch(start, end, depth));
        if (depth >= s.MaxDepth) return; // base case: without it the recursion never stops
        for (int k = 0; k < s.Children; k++)
        {
            // Always exactly two draws per child, even when Jitter is 0: the ORDER of draws is part of the recipe.
            float spread = s.SpreadDegrees * (1f + s.Jitter * rng.Range(-1f, 1f));
            float len = length * s.LengthFactor * (1f + s.Jitter * rng.Range(-0.5f, 0.5f));
            Grow(list, s, rng, end, Tilt(dir, spread, 360f * k / s.Children + 47f * depth), len, depth + 1);
        }
    }

    // Tilt dir away from itself by `spread` degrees, towards the side that is `around` degrees around dir.
    private static Vector3 Tilt(Vector3 dir, float spread, float around)
    {
        var side = Vector3.Cross(dir, MathF.Abs(dir.Y) < 0.99f ? Vector3.UnitY : Vector3.UnitX).Normalized();
        side = Vector3.Transform(side, Quaternion.FromAxisAngle(dir, MathHelper.DegreesToRadians(around)));
        return Vector3.Transform(dir, Quaternion.FromAxisAngle(side, MathHelper.DegreesToRadians(spread))).Normalized();
    }
}
