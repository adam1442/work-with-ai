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
            uint first = (uint)(v.Count / MeshData.FloatsPerVertex);
            foreach (var (a, b) in new[] { (-1, -1), (1, -1), (1, 1), (-1, 1) })
            {
                var p = (n + a * u + b * w) * h;
                Add(v, p, n, new Vector2((a + 1) / 2f, (b + 1) / 2f)); // corner -1..1 becomes texture 0..1: every face shows the whole picture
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

    private static void Add(List<float> v, Vector3 p, Vector3 n, Vector2 uv) => v.AddRange(new[] { p.X, p.Y, p.Z, n.X, n.Y, n.Z, uv.X, uv.Y });

    private static void AddSide(List<float> v, List<uint> i, int segments, float radius, float height)
    {
        for (int k = 0; k <= segments; k++) // <= : one extra ring, the seam: same place as ring 0, but u = 1 instead of 0
        {
            float a = MathHelper.TwoPi * k / segments;
            var n = new Vector3(MathF.Cos(a), 0f, MathF.Sin(a)); // outward and horizontal
            float u = (float)k / segments;                       // 0 at the start of the wrap, 1 at the end
            Add(v, n * radius, n, new Vector2(u, 0f));                               // vertex 2k: bottom ring
            Add(v, n * radius + new Vector3(0f, height, 0f), n, new Vector2(u, 1f)); // vertex 2k+1: top ring
            if (k == segments) continue; // the seam ring closes the last quad; it starts none
            uint b0 = (uint)(2 * k), b1 = b0 + 2;
            i.AddRange(new[] { b0, b1 + 1, b1, b0, b0 + 1, b1 + 1 });
        }
    }

    private static void AddCap(List<float> v, List<uint> i, int segments, float radius, float y, float ny)
    {
        uint center = (uint)(v.Count / MeshData.FloatsPerVertex);
        Add(v, new Vector3(0f, y, 0f), new Vector3(0f, ny, 0f), new Vector2(0.5f, 0.5f)); // the middle of the picture
        for (int k = 0; k < segments; k++)
        {
            float a = MathHelper.TwoPi * k / segments;
            Add(v, new Vector3(MathF.Cos(a) * radius, y, MathF.Sin(a) * radius), new Vector3(0f, ny, 0f),
                new Vector2(0.5f + 0.5f * MathF.Cos(a), 0.5f + 0.5f * MathF.Sin(a))); // the picture's inscribed circle
            uint p0 = center + 1 + (uint)k, p1 = center + 1 + (uint)((k + 1) % segments);
            i.AddRange(ny > 0f ? new[] { center, p1, p0 } : new[] { center, p0, p1 }); // winding flips with the facing
        }
    }
}
