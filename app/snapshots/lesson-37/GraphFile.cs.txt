using System.Text.Json;
using TreeMaker.Graph;

namespace TreeMaker.Persistence;

// The file's shape. Plain data with names a human can read; NOT the model's own types (those hold lambdas).
public sealed record NodeDto(int Id, string Type, double Value, double X, double Y);
public sealed record EdgeDto(int From, string FromPort, int To, string ToPort); // version 2: ports by NAME
public sealed record GraphDocument(int Version, List<NodeDto> Nodes, List<EdgeDto> Edges);

/// <summary>What reading a file gives back: a graph with its places, or the reason it could not be read.</summary>
public sealed record LoadResult(NodeGraph? Graph, IReadOnlyDictionary<int, Point2> Places, string? Error)
{
    public static LoadResult Fail(string error) => new(null, new Dictionary<int, Point2>(), error);
}

/// <summary>Graph &lt;-&gt; JSON text. Pure: no files, so it tests on any OS. Added in lesson 36.</summary>
public static class GraphFile
{
    public const int CurrentVersion = 2;

    // One reader per file version we still understand. Old readers end in the CURRENT document type.
    private static readonly Dictionary<int, Func<string, GraphDocument?>> Readers = new()
    {
        [1] = json => JsonSerializer.Deserialize<GraphDocumentV1>(json, Options)?.ToCurrent(),
        [2] = json => JsonSerializer.Deserialize<GraphDocument>(json, Options),
    };

    public static IReadOnlyCollection<int> SupportedVersions => Readers.Keys;

    private static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web)
    {
        WriteIndented = true,        // a diff in git stays readable
        RespectNullableAnnotations = true, // "nodes": null is an error, not a surprise later
        RespectRequiredConstructorParameters = true, // a missing constructor argument is an error too
    };

    public static string Write(NodeGraph graph, IReadOnlyDictionary<int, Point2> places)
    {
        var nodes = graph.Nodes.Select(n => new NodeDto(n.Id, n.Type.Name, n.Value, places[n.Id].X, places[n.Id].Y)).ToList();
        var edges = graph.Edges.Select(e => new EdgeDto(e.FromNode, graph.Find(e.FromNode)!.Type.Outputs[e.FromPort].Name,
                                                        e.ToNode, graph.Find(e.ToNode)!.Type.Inputs[e.ToPort].Name)).ToList();
        return JsonSerializer.Serialize(new GraphDocument(CurrentVersion, nodes, edges), Options);
    }

    public static LoadResult Read(string json)
    {
        try
        {
            int version = PeekVersion(json);
            if (!Readers.TryGetValue(version, out var read))
                return LoadResult.Fail(version > CurrentVersion ? $"This file is version {version}, newer than this program ({CurrentVersion}). Update TreeMaker." : $"File version {version} is not supported.");
            var doc = read(json);
            return doc is null ? LoadResult.Fail("The file is empty.") : Build(doc);
        }
        catch (JsonException e) { return LoadResult.Fail($"Not a graph file: {e.Message}"); } // a bad file is expected, not a crash
    }

    private static int PeekVersion(string json) // look at the version only; the real reader is chosen by it
    {
        using var doc = JsonDocument.Parse(json);
        if (doc.RootElement is { ValueKind: JsonValueKind.Object } root && root.TryGetProperty("version", out var v) && v.ValueKind == JsonValueKind.Number && v.TryGetInt32(out int version)) return version;
        throw new JsonException("The file has no version number.");
    }

    private static LoadResult Build(GraphDocument doc)
    {
        var graph = new NodeGraph();
        var places = new Dictionary<int, Point2>();
        foreach (var n in doc.Nodes)
        {
            var type = NodeTypes.All.FirstOrDefault(t => t.Name == n.Type);
            if (type is null) return LoadResult.Fail($"Unknown node type '{n.Type}'.");
            if (!graph.Restore(new Node(n.Id, type, n.Value))) return LoadResult.Fail($"Node id {n.Id} is invalid or repeated.");
            places[n.Id] = new Point2(n.X, n.Y);
        }
        foreach (var e in doc.Edges)
        {
            int from = IndexOf(graph.Find(e.From)?.Type.Outputs, e.FromPort), to = IndexOf(graph.Find(e.To)?.Type.Inputs, e.ToPort); // names back to positions
            var result = from < 0 || to < 0 ? ConnectResult.UnknownPort : graph.Connect(e.From, from, e.To, to); // the same guardian as the editor
            if (result != ConnectResult.Ok) return LoadResult.Fail($"Wire {e.From} -> {e.To}: {ConnectMessages.Describe(result)}");
        }
        return new LoadResult(graph, places, null);
    }

    private static int IndexOf(IReadOnlyList<PortDef>? ports, string name)
    {
        for (int i = 0; i < (ports?.Count ?? 0); i++) if (ports![i].Name == name) return i;
        return -1;
    }
}
