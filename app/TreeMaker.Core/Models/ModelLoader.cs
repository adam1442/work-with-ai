using TreeMaker.Diagnostics;

namespace TreeMaker.Models;

/// <summary>One door for every model format: pick the reader by file extension. Added in lesson 45.</summary>
public static class ModelLoader
{
    public const string DialogFilter = "3D models (*.obj;*.glb)|*.obj;*.glb|OBJ (*.obj)|*.obj|glTF binary (*.glb)|*.glb";

    public static async Task<ModelResult> LoadAsync(string path, float height, CancellationToken ct = default)
    {
        var extension = Path.GetExtension(path).ToLowerInvariant(); // check BEFORE reading: an .fbx is never worth the disk
        using var timing = TreeMakerMetrics.Time(TreeMakerMetrics.ModelLoadMs, "format", extension is ".obj" or ".glb" ? extension[1..] : "other"); // few, fixed tag values: never the file name
        switch (extension)
        {
            case ".obj":
                var text = await File.ReadAllTextAsync(path, ct); // the disk wait is async (lesson 38)
                return await Task.Run(() => ObjMesh.FromText(text, height), ct); // parsing is CPU work: off the UI thread
            case ".glb":
                var bytes = await File.ReadAllBytesAsync(path, ct);
                return await Task.Run(() => GltfMesh.FromGlb(new MemoryStream(bytes), height), ct);
            default:
                return new ModelResult(null, $"Unsupported file type \"{extension}\": open a .obj or .glb file.");
        }
    }
}
