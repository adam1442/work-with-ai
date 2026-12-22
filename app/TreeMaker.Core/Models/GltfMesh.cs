using System.Numerics;
using SharpGLTF.Schema2;
using SharpGLTF.Validation; // ModelException: the library's own "this file is broken" family
using TreeMaker.Rendering;

namespace TreeMaker.Models;

/// <summary>Reads a .glb (binary glTF 2.0) into the same 8-float MeshData as ObjMesh. Added in lesson 44; lesson 45 walks the node tree.</summary>
public static class GltfMesh
{
    public static ModelResult FromGlb(Stream glb, float height)
    {
        try
        {
            var model = ModelRoot.ReadGLB(glb, new ReadSettings { Validation = ValidationMode.Strict }); // any rule broken in the file throws
            var scene = model.DefaultScene ?? model.LogicalScenes.FirstOrDefault();
            if (scene is null) return new ModelResult(null, "The file has no scene.");
            var vertices = new List<float>();
            var indices = new List<uint>();
            void Visit(Node node) // a mesh is drawn once PER NODE that uses it, placed by that node's world matrix
            {
                if (node.Mesh is { } mesh)
                    foreach (var primitive in mesh.Primitives) AddPrimitive(primitive, node.WorldMatrix, vertices, indices);
                foreach (var child in node.VisualChildren) Visit(child);
            }
            foreach (var root in scene.VisualChildren) Visit(root);
            if (indices.Count == 0) return new ModelResult(null, "The file has no triangles.");
            return new ModelResult(ObjMesh.FitToHeight(new MeshData(vertices.ToArray(), indices.ToArray()), height), null);
        }
        catch (Exception e) when (e is ModelException or IOException)
        {
            return new ModelResult(null, $"Not a valid .glb file: {e.Message}"); // all or nothing, like ObjParser
        }
    }

    private static void AddPrimitive(MeshPrimitive primitive, Matrix4x4 world, List<float> v, List<uint> indices)
    {
        if (primitive.GetVertexAccessor("POSITION") is not { } positionAccessor) return; // no positions, nothing to draw
        if (!Matrix4x4.Invert(world, out var inverse)) return; // squashed flat by a zero scale: nothing to see
        var normalMatrix = Matrix4x4.Transpose(inverse); // inverse, then transpose: right even for a stretched node (lesson 41)
        bool mirrored = world.GetDeterminant() < 0; // a negative scale turns the triangles inside out
        var pos = positionAccessor.AsVector3Array().Select(p => Vector3.Transform(p, world)).ToArray();
        var nor = primitive.GetVertexAccessor("NORMAL")?.AsVector3Array().Select(n => Vector3.Normalize(Vector3.TransformNormal(n, normalMatrix))).ToArray(); // null: the file did not say
        var uv = primitive.GetVertexAccessor("TEXCOORD_0")?.AsVector2Array();
        uint first = (uint)(v.Count / MeshData.FloatsPerVertex); // other primitives came before: our indices start here

        uint Add(int k, Vector3 n) // one GPU vertex: position, normal, uv
        {
            var t = uv is null ? Vector2.Zero : uv[k];
            v.AddRange([pos[k].X, pos[k].Y, pos[k].Z, n.X, n.Y, n.Z, t.X, 1f - t.Y]); // glTF puts uv (0,0) at the TOP left; our textures start at the bottom
            return (uint)(v.Count / MeshData.FloatsPerVertex - 1);
        }

        var triangles = primitive.GetTriangleIndices().Select(t => mirrored ? (t.A, t.C, t.B) : (t.A, t.B, t.C)); // swap two corners: the front face stays the front
        if (nor is not null)
        {
            for (int k = 0; k < pos.Length; k++) Add(k, nor[k]);
            foreach (var (a, b, c) in triangles) indices.AddRange([first + (uint)a, first + (uint)b, first + (uint)c]);
        }
        else
            foreach (var (a, b, c) in triangles) // no normals: the spec asks for flat ones, so each triangle owns its 3 vertices
            {
                var n = Vector3.Cross(pos[b] - pos[a], pos[c] - pos[a]);
                n = n.LengthSquared() < 1e-12f ? Vector3.UnitY : Vector3.Normalize(n);
                indices.AddRange([Add(a, n), Add(b, n), Add(c, n)]);
            }
    }
}
