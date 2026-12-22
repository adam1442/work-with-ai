using System.Text.Json;
using System.Text.Json.Serialization;

namespace TreeMaker.Docking;

public sealed record DockResult(DockNode? Root, string? Error);

/// <summary>The layout as JSON, in the same careful style as GraphFile (lessons 36-37). Added in lesson 48.</summary>
public static class DockFile
{
    public const int Version = 1;

    private sealed record Dto(string Kind, string[]? Ids = null, int Active = 0, string? Axis = null, double Ratio = 0.5, Dto? First = null, Dto? Second = null);
    private sealed record Document(int Version, Dto? Root);
    private sealed class BadLayout(string message) : Exception(message);

    private static readonly JsonSerializerOptions Options = new() { UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow, WriteIndented = true };

    public static string Write(DockNode? root) => JsonSerializer.Serialize(new Document(Version, ToDto(root)), Options);

    private static Dto? ToDto(DockNode? node) => node switch
    {
        Tabs t => new Dto("tabs", [.. t.Ids], t.Active),
        Split s => new Dto("split", Axis: s.Axis.ToString(), Ratio: s.Ratio, First: ToDto(s.First), Second: ToDto(s.Second)),
        _ => null
    };

    /// <summary>Never throws for a bad file. Ids the app no longer knows are dropped; panels the file lacks are added as tabs, so none is ever lost.</summary>
    public static DockResult Read(string json, IReadOnlyList<string> known)
    {
        try
        {
            var doc = JsonSerializer.Deserialize<Document>(json, Options) ?? throw new BadLayout("The file is empty.");
            if (doc.Version != Version) throw new BadLayout($"Layout version {doc.Version} is not supported (this app reads version {Version}).");
            var root = FromDto(doc.Root);
            if (DockLayout.Panels(root).Count() != DockLayout.Panels(root).Distinct().Count()) throw new BadLayout("A panel appears twice.");
            foreach (var id in DockLayout.Panels(root).Except(known).ToList()) root = DockLayout.Remove(root, id); // the app dropped this panel
            foreach (var id in known.Except(DockLayout.Panels(root)))
                root = root is null ? new Tabs([id]) : DockLayout.Dock(root, id, DockLayout.Panels(root).First(), DockSide.Center); // the app added this panel
            return new DockResult(root, null);
        }
        catch (Exception e) when (e is JsonException or BadLayout) { return new DockResult(null, $"Could not read the layout: {e.Message}"); }
    }

    private static DockNode? FromDto(Dto? d) => d switch
    {
        null => null,
        { Kind: "tabs", Ids: { Length: > 0 } ids } => new Tabs(ids, d.Active >= 0 && d.Active < ids.Length ? d.Active : 0), // a bad index is repaired, not fatal
        { Kind: "split", First: not null, Second: not null } when d.Ratio is > 0 and < 1 && Enum.TryParse<DockAxis>(d.Axis, out var axis)
            => new Split(axis, d.Ratio, FromDto(d.First)!, FromDto(d.Second)!),
        _ => throw new BadLayout($"Unknown or incomplete node \"{d.Kind}\".")
    };
}
