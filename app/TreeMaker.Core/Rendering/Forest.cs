using System.Runtime.InteropServices;
using OpenTK.Mathematics;
using TreeMaker.Growth;

namespace TreeMaker.Rendering;

/// <summary>Where each tree of a forest stands: one matrix per tree. Pure math, no GL. Added in lesson 51.</summary>
public static class Forest
{
    private const float GoldenAngle = 2.3999632f; // radians: each tree is turned this far from the one before, so rows never line up

    public static Matrix4[] Scatter(int count, float spacing, float clearRadius, int seed)
    {
        var random = new SeededRandom((ulong)seed);
        var result = new Matrix4[Math.Max(count, 0)];
        float first = MathF.Pow(clearRadius / spacing, 2); // the spiral starts outside the clearing
        for (int i = 0; i < result.Length; i++)
        {
            float radius = spacing * MathF.Sqrt(first + i), angle = i * GoldenAngle; // the density of a sunflower: the same everywhere
            var jitter = new Vector3(random.Range(-1f, 1f), 0f, random.Range(-1f, 1f)) * (0.3f * spacing);
            var at = new Vector3(MathF.Cos(angle) * radius, 0f, MathF.Sin(angle) * radius) + jitter;
            result[i] = new Transform { Position = at, YawDegrees = random.Range(0f, 360f), Scale = Vector3.One * random.Range(0.8f, 1.2f) }.ToMatrix();
        }
        return result;
    }

    // Matrix4 is 16 floats in a row: Row0, Row1, Row2, Row3. We hand them to the GPU as they are.
    public static float[] Pack(ReadOnlySpan<Matrix4> matrices) => MemoryMarshal.Cast<Matrix4, float>(matrices).ToArray();
}
