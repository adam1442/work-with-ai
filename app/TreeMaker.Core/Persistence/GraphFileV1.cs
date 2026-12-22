namespace TreeMaker.Persistence;

public sealed record EdgeDtoV1(int From, int FromPort, int To, int ToPort);

/// <summary>FROZEN: file version 1 exactly as lesson 36 wrote it (wires named ports by position). Do not "improve" this type. Added in lesson 37.</summary>
public sealed record GraphDocumentV1(int Version, List<NodeDto> Nodes, List<EdgeDtoV1> Edges)
{
    // What "port 0" meant in version 1. A copy on purpose: NodeTypes may change later, this table never.
    private static readonly Dictionary<string, (string[] In, string[] Out)> Ports = new()
    {
        ["Number"] = ([], ["Value"]), ["Add"] = (["A", "B"], ["Sum"]), ["Multiply"] = (["A", "B"], ["Product"]),
        ["Output"] = (["Depth", "Spread"], []), ["Vector"] = (["X", "Y", "Z"], ["Vector"]), ["Length"] = (["Vector"], ["Length"]),
    };

    public GraphDocument ToCurrent()
    {
        string TypeOf(int id) => Nodes.FirstOrDefault(n => n.Id == id)?.Type ?? "";
        string Name(string[] names, int i) => i >= 0 && i < names.Length ? names[i] : $"#{i}"; // "#5" matches no port: Build refuses it cleanly
        var edges = Edges.Select(e => new EdgeDto(e.From, Name(Ports.GetValueOrDefault(TypeOf(e.From)).Out ?? [], e.FromPort),
                                                  e.To, Name(Ports.GetValueOrDefault(TypeOf(e.To)).In ?? [], e.ToPort))).ToList();
        return new GraphDocument(2, Nodes, edges);
    }
}
