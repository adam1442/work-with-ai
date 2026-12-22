using OpenTK.Mathematics;

namespace TreeMaker.Growth;

/// <summary>A pine: one straight leader and rings ("tiers") of side branches that get shorter towards the top. Added in lesson 19.</summary>
public sealed class PineGrowth : IGrowthStrategy
{
    public string Name => "Pine";

    public IReadOnlyList<Branch> Grow(GrowthSettings s)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(s.MaxDepth, 0);
        ArgumentOutOfRangeException.ThrowIfGreaterThan(s.MaxDepth, 8);
        ArgumentOutOfRangeException.ThrowIfLessThan(s.Children, 1);
        ArgumentOutOfRangeException.ThrowIfGreaterThan(s.Children, 4);
        float height = s.TrunkLength * 2f;
        var list = new List<Branch> { new(Vector3.Zero, new Vector3(0f, height, 0f), 0) }; // the leader
        var rng = new SeededRandom(unchecked((ulong)s.Seed));
        int tiers = 3 * s.MaxDepth; // MaxDepth 0 = only the leader, like the forking tree
        for (int t = 0; t < tiers; t++)
        {
            float along = 0.25f + 0.75f * t / tiers; // the lowest quarter of the trunk stays bare
            var from = new Vector3(0f, height * along, 0f);
            for (int k = 0; k < s.Children; k++)
            {
                // Two draws per side branch, angle first: the same rule as in lesson 17.
                float angle = MathF.Min(60f + s.SpreadDegrees * (1f + s.Jitter * rng.Range(-1f, 1f)), 150f);
                float len = s.TrunkLength * (1.1f - along) * (1f + s.Jitter * rng.Range(-0.5f, 0.5f));
                var dir = Cone.Direction(360f * k / s.Children + 47f * t, angle); // angle from straight up
                list.Add(new Branch(from, from + dir * len, 1));
            }
        }
        return list;
    }
}
