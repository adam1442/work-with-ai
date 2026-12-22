using OpenTK.Mathematics;

namespace TreeMaker.Growth;

/// <summary>Turns branches into line vertices (x,y,z,r,g,b), two per branch, for a ColoredMesh. Added in lesson 16.</summary>
public static class Skeleton
{
    public static float[] ToLines(IReadOnlyList<Branch> branches, int maxDepth)
    {
        var v = new List<float>(branches.Count * 12);
        foreach (var b in branches)
        {
            float t = maxDepth == 0 ? 0f : (float)b.Depth / maxDepth;
            var c = Vector3.Lerp(new(0.55f, 0.38f, 0.22f), new(0.4f, 0.85f, 0.4f), t); // brown trunk -> green tips
            v.AddRange(new[] { b.Start.X, b.Start.Y, b.Start.Z, c.X, c.Y, c.Z, b.End.X, b.End.Y, b.End.Z, c.X, c.Y, c.Z });
        }
        return v.ToArray();
    }
}
