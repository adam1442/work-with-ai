using System.Text;

namespace TreeMaker.Tests;

/// <summary>Builds a tiny .glb in memory: 12-byte header, a JSON chunk, a BIN chunk. Added in lesson 44 so tests need no files.</summary>
internal static class GlbBuilder
{
    public static byte[] Floats(params float[] values) => values.SelectMany(BitConverter.GetBytes).ToArray();

    public static byte[] Shorts(params ushort[] values) => values.SelectMany(BitConverter.GetBytes).ToArray();

    public static byte[] Make(string json, byte[] bin)
    {
        var jsonBytes = Pad(Encoding.UTF8.GetBytes(json), (byte)' '); // JSON is padded with spaces,
        var binBytes = Pad(bin, 0);                                    // BIN with zeros: both to a multiple of 4
        using var ms = new MemoryStream();
        using var w = new BinaryWriter(ms);
        w.Write(0x46546C67u); w.Write(2u); w.Write((uint)(12 + 8 + jsonBytes.Length + 8 + binBytes.Length)); // "glTF", version, total length
        w.Write((uint)jsonBytes.Length); w.Write(0x4E4F534Au); w.Write(jsonBytes);                           // chunk 0: "JSON"
        w.Write((uint)binBytes.Length); w.Write(0x004E4942u); w.Write(binBytes);                             // chunk 1: "BIN\0"
        return ms.ToArray();
    }

    private static byte[] Pad(byte[] data, byte fill)
    {
        var list = data.ToList();
        while (list.Count % 4 != 0) list.Add(fill);
        return list.ToArray();
    }

    /// <summary>One mesh, one primitive. <paramref name="primitiveJson"/> is the primitive object, braces included.</summary>
    public static byte[] OneMesh(string accessorsJson, string bufferViewsJson, string primitiveJson, byte[] bin) => Make(
        $$"""
        {"asset":{"version":"2.0"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"mesh":0}],
         "meshes":[{"primitives":[{{primitiveJson}}]}],
         "buffers":[{"byteLength":{{bin.Length}}}],"bufferViews":[{{bufferViewsJson}}],"accessors":[{{accessorsJson}}]}
        """, bin);

    /// <summary>A whole scene: you write nodes, roots, meshes. One triangle (3 vertices, with normals) is in the buffer, as accessor 0 (POSITION) and 1 (NORMAL).</summary>
    public static byte[] Scene(string nodesJson, string rootsJson, string meshesJson, float[] positions, float[] normals) => Make(
        $$"""
        {"asset":{"version":"2.0"},"scene":0,"scenes":[{"nodes":[{{rootsJson}}]}],"nodes":[{{nodesJson}}],"meshes":[{{meshesJson}}],
         "buffers":[{"byteLength":72}],
         "bufferViews":[{"buffer":0,"byteOffset":0,"byteLength":36},{"buffer":0,"byteOffset":36,"byteLength":36}],
         "accessors":[{"bufferView":0,"componentType":5126,"count":3,"type":"VEC3","min":[-9,-9,-9],"max":[9,9,9]},{"bufferView":1,"componentType":5126,"count":3,"type":"VEC3"}]}
        """, Floats(positions).Concat(Floats(normals)).ToArray());
}
