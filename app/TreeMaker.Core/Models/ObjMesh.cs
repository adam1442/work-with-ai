using OpenTK.Mathematics;
using TreeMaker.Rendering;

namespace TreeMaker.Models;

/// <summary>The mesh, or a message that says why not.</summary>
public sealed record ModelResult(MeshData? Mesh, string? Error);

/// <summary>Turns what the file said (ObjData) into what the GPU wants (MeshData). Added in lesson 43.</summary>
public static class ObjMesh
{
    public static ModelResult FromText(string text, float height)
    {
        var parsed = ObjParser.Parse(text);
        if (parsed.Data is null) return new ModelResult(null, parsed.Error);
        if (parsed.Data.Faces.Count == 0) return new ModelResult(null, "The file has no faces.");
        return new ModelResult(FitToHeight(Build(parsed.Data), height), null);
    }

    public static MeshData Build(ObjData d)
    {
        var vertices = new List<float>();
        var indices = new List<uint>();
        var welded = new Dictionary<(ObjCorner Corner, int Face), uint>(); // one GPU vertex per different position + uv + normal
        for (int f = 0; f < d.Faces.Count; f++)
        {
            var face = d.Faces[f];
            var flat = FaceNormal(d, face); // for corners that came without a normal
            var ids = new uint[face.Length];
            for (int k = 0; k < face.Length; k++)
            {
                var key = (face[k], face[k].Normal >= 0 ? -1 : f); // no normal of its own: this corner belongs to THIS face only
                if (!welded.TryGetValue(key, out ids[k])) welded[key] = ids[k] = AddVertex(vertices, d, face[k], flat);
            }
            for (int i = 1; i < ids.Length - 1; i++) indices.AddRange([ids[0], ids[i], ids[i + 1]]); // a fan from corner 0: right for convex faces
        }
        return new MeshData(vertices.ToArray(), indices.ToArray());
    }

    private static uint AddVertex(List<float> v, ObjData d, ObjCorner c, Vector3 flat)
    {
        var p = d.Positions[c.Position];
        var n = c.Normal >= 0 ? d.Normals[c.Normal] : flat;
        var uv = c.Uv >= 0 ? d.Uvs[c.Uv] : Vector2.Zero; // no uv: the corner of the picture, not a crash
        v.AddRange([p.X, p.Y, p.Z, n.X, n.Y, n.Z, uv.X, uv.Y]);
        return (uint)(v.Count / MeshData.FloatsPerVertex - 1);
    }

    // Newell's method: works for any polygon, and it is the direction counter-clockwise corners face.
    private static Vector3 FaceNormal(ObjData d, ObjCorner[] face)
    {
        Vector3 n = Vector3.Zero;
        for (int i = 0; i < face.Length; i++)
        {
            Vector3 a = d.Positions[face[i].Position], b = d.Positions[face[(i + 1) % face.Length].Position];
            n += new Vector3((a.Y - b.Y) * (a.Z + b.Z), (a.Z - b.Z) * (a.X + b.X), (a.X - b.X) * (a.Y + b.Y));
        }
        return n.LengthSquared < 1e-12f ? Vector3.UnitY : n.Normalized(); // a collapsed face still gets SOME normal
    }

    /// <summary>Stand on the grid, centred, and exactly this tall. The input is not changed.</summary>
    public static MeshData FitToHeight(MeshData mesh, float height)
    {
        if (mesh.VertexCount == 0) return mesh;
        Vector3 min = new(float.MaxValue), max = new(float.MinValue);
        for (int i = 0; i < mesh.VertexCount; i++)
        {
            var p = new Vector3(mesh.Vertices[i * 8], mesh.Vertices[i * 8 + 1], mesh.Vertices[i * 8 + 2]);
            min = Vector3.ComponentMin(min, p);
            max = Vector3.ComponentMax(max, p);
        }
        float scale = max.Y - min.Y > 1e-6f ? height / (max.Y - min.Y) : 1f; // a flat model keeps its size
        var copy = (float[])mesh.Vertices.Clone();
        for (int i = 0; i < mesh.VertexCount; i++)
        {
            copy[i * 8] = (copy[i * 8] - (min.X + max.X) / 2f) * scale;
            copy[i * 8 + 1] = (copy[i * 8 + 1] - min.Y) * scale;
            copy[i * 8 + 2] = (copy[i * 8 + 2] - (min.Z + max.Z) / 2f) * scale; // normals stay: a uniform scale and a move do not turn them
        }
        return new MeshData(copy, mesh.Indices);
    }
}
