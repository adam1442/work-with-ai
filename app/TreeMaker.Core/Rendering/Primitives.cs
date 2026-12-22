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

    /// <summary>A trunk: a cylinder standing on y = 0. Side normals point outward; each cap has its own vertices. Added in lesson 15.</summary>
    public static MeshData Cylinder(int segments = 12, float radius = 0.5f, float height = 1f)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(segments, 3); // fewer than 3 sides cannot enclose a volume
        var v = new List<float>();
        var i = new List<uint>();
        AddSide(v, i, segments, radius, height);
        AddCap(v, i, segments, radius, 0f, -1f);     // bottom cap: normal -Y
        AddCap(v, i, segments, radius, height, 1f);  // top cap: normal +Y
        return new MeshData(v.ToArray(), i.ToArray());
    }

    private static void Add(List<float> v, Vector3 p, Vector3 n) => v.AddRange(new[] { p.X, p.Y, p.Z, n.X, n.Y, n.Z });

    private static void AddSide(List<float> v, List<uint> i, int segments, float radius, float height)
    {
        for (int k = 0; k < segments; k++)
        {
            float a = MathHelper.TwoPi * k / segments;
            var n = new Vector3(MathF.Cos(a), 0f, MathF.Sin(a)); // outward and horizontal
            Add(v, n * radius, n);                               // vertex 2k: bottom ring
            Add(v, n * radius + new Vector3(0f, height, 0f), n); // vertex 2k+1: top ring
            uint b0 = (uint)(2 * k), b1 = (uint)(2 * ((k + 1) % segments)); // % wraps the last quad to the first ring
            i.AddRange(new[] { b0, b1 + 1, b1, b0, b0 + 1, b1 + 1 });
        }
    }

    private static void AddCap(List<float> v, List<uint> i, int segments, float radius, float y, float ny)
    {
        uint center = (uint)(v.Count / 6);
        Add(v, new Vector3(0f, y, 0f), new Vector3(0f, ny, 0f));
        for (int k = 0; k < segments; k++)
        {
            float a = MathHelper.TwoPi * k / segments;
            Add(v, new Vector3(MathF.Cos(a) * radius, y, MathF.Sin(a) * radius), new Vector3(0f, ny, 0f));
            uint p0 = center + 1 + (uint)k, p1 = center + 1 + (uint)((k + 1) % segments);
            i.AddRange(ny > 0f ? new[] { center, p1, p0 } : new[] { center, p0, p1 }); // winding flips with the facing
        }
    }
}
