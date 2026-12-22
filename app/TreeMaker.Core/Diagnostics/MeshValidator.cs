using TreeMaker.Rendering;

namespace TreeMaker.Diagnostics;

/// <summary>Checks a MeshData for the mistakes that make OpenGL draw nothing, without telling you why. Added in lesson 52.</summary>
public static class MeshValidator
{
    private const float NormalTolerance = 0.01f;

    public static IReadOnlyList<string> Check(MeshData mesh)
    {
        var problems = new List<string>();
        if (mesh.Vertices.Length % MeshData.FloatsPerVertex != 0) problems.Add($"{mesh.Vertices.Length} vertex floats: not a multiple of {MeshData.FloatsPerVertex}.");
        if (mesh.Indices.Length % 3 != 0) problems.Add($"{mesh.Indices.Length} indices: triangles need a multiple of 3.");
        int past = mesh.Indices.Count(i => i >= mesh.VertexCount);
        if (past > 0) problems.Add($"{past} indices point past the last vertex ({mesh.VertexCount} vertices).");
        int broken = mesh.Vertices.Count(v => !float.IsFinite(v));
        if (broken > 0) problems.Add($"{broken} vertex values are NaN or infinite.");
        int skewed = Enumerable.Range(0, mesh.VertexCount).Count(v => !IsUnit(mesh.Vertices.AsSpan(v * MeshData.FloatsPerVertex + 3, 3)));
        if (skewed > 0) problems.Add($"{skewed} normals are not unit length.");
        return problems;
    }

    private static bool IsUnit(ReadOnlySpan<float> n) => float.IsNaN(n[0] + n[1] + n[2]) || MathF.Abs(MathF.Sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]) - 1f) <= NormalTolerance; // NaN is reported once, as NaN
}
