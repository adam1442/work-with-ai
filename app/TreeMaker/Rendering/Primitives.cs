using OpenTK.Mathematics;

namespace TreeMaker.Rendering;

/// <summary>Ready-made shapes as MeshData. Pure math, unit-tested. Added in lesson 4.</summary>
public static class Primitives
{
    // (normal, u, w) with u x w = normal, so the corners below run counter-clockwise seen from outside.
    private static readonly (Vector3 N, Vector3 U, Vector3 W)[] Faces =
    {
        (Vector3.UnitX, Vector3.UnitY, Vector3.UnitZ), (-Vector3.UnitX, Vector3.UnitZ, Vector3.UnitY),
        (Vector3.UnitY, Vector3.UnitZ, Vector3.UnitX), (-Vector3.UnitY, Vector3.UnitX, Vector3.UnitZ),
        (Vector3.UnitZ, Vector3.UnitX, Vector3.UnitY), (-Vector3.UnitZ, Vector3.UnitY, Vector3.UnitX),
    };

    public static MeshData Cube(float size = 1f)
    {
        float h = size / 2f;
        var v = new List<float>();
        var i = new List<uint>();
        foreach (var (n, u, w) in Faces)
        {
            uint first = (uint)(v.Count / 6);
            foreach (var (a, b) in new[] { (-1, -1), (1, -1), (1, 1), (-1, 1) })
            {
                var p = (n + a * u + b * w) * h;
                v.AddRange(new[] { p.X, p.Y, p.Z, n.X, n.Y, n.Z });
            }
            i.AddRange(new[] { first, first + 1, first + 2, first, first + 2, first + 3 });
        }
        return new MeshData(v.ToArray(), i.ToArray());
    }
}
