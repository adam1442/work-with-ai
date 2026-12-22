using OpenTK.Mathematics;
using TreeMaker.Rendering;

namespace TreeMaker.Growth;

/// <summary>Leaves as flat square cards (4 vertices, 2 triangles each) on the tips of a tree. Added in lesson 18.</summary>
public static class Leaves
{
    private const ulong LeafStream = 0xA5A5A5A5A5A5A5A5UL; // own random stream: leaves never move branches

    public static MeshData Cards(IReadOnlyList<Branch> branches, GrowthSettings s)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(s.LeavesPerTip, 0);
        ArgumentOutOfRangeException.ThrowIfGreaterThan(s.LeavesPerTip, 8);
        var v = new List<float>();
        var i = new List<uint>();
        if (branches.Count == 0) return new MeshData(Array.Empty<float>(), Array.Empty<uint>());
        var rng = new SeededRandom(unchecked((ulong)s.Seed) ^ LeafStream);
        int deepest = branches.Max(b => b.Depth); // a tip = a branch of the last generation
        foreach (var tip in branches.Where(b => b.Depth == deepest))
            for (int k = 0; k < s.LeavesPerTip; k++)
            {
                float yaw = rng.Range(0f, 360f); // always two draws per card: the order is part of the recipe
                float tilt = rng.Range(0f, 60f);
                AddCard(v, i, tip.End, Cone.Direction(yaw, tilt), s.LeafSize / 2f); // tilt = angle from straight up
            }
        return new MeshData(v.ToArray(), i.ToArray());
    }

    private static void AddCard(List<float> v, List<uint> i, Vector3 center, Vector3 n, float half)
    {
        var u = Vector3.Cross(Vector3.UnitY, n);
        u = u.LengthSquared < 1e-6f ? Vector3.UnitX : u.Normalized(); // tilt = 0: the normal is +Y, pick any side
        var w = Vector3.Cross(n, u); // u x w = n, so the corners below run counter-clockwise seen from the normal side
        uint first = (uint)(v.Count / MeshData.FloatsPerVertex);
        foreach (var (a, b) in new[] { (-1, -1), (1, -1), (1, 1), (-1, 1) })
        {
            var p = center + (a * u + b * w) * half;
            v.AddRange(new[] { p.X, p.Y, p.Z, n.X, n.Y, n.Z, (a + 1) / 2f, (b + 1) / 2f }); // each card shows the whole picture
        }
        i.AddRange(new[] { first, first + 1, first + 2, first, first + 2, first + 3 });
    }
}
