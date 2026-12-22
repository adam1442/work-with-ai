using System.Text;

namespace TreeMaker.Persistence;

/// <summary>Where the JSON text lives on disk. Async, cancellable, and a failed save never destroys the old file. Added in lesson 38.</summary>
public sealed class GraphStorage(string path)
{
    private static readonly UTF8Encoding Strict = new(false, throwOnInvalidBytes: true); // no BOM; refuses text it cannot encode

    public string FilePath { get; } = path;

    public static string DefaultPath => Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "TreeMaker", "graph.json");

    public async Task SaveAsync(string json, CancellationToken ct)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(FilePath)!);
        string temp = FilePath + ".tmp";
        try
        {
            await File.WriteAllTextAsync(temp, json, Strict, ct).ConfigureAwait(false); // all of it goes to a side file first
            File.Move(temp, FilePath, overwrite: true);                                 // then one step swaps it in
        }
        finally { File.Delete(temp); } // after a successful Move there is nothing to delete; after a failure, no half-file stays
    }

    public async Task<string?> ReadAsync(CancellationToken ct)
        => File.Exists(FilePath) ? await File.ReadAllTextAsync(FilePath, Strict, ct).ConfigureAwait(false) : null; // null = nothing saved yet
}
