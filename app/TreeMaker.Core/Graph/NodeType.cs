using OpenTK.Mathematics;

namespace TreeMaker.Graph;

public enum PortType { Number, Vector3 }

public sealed record PortDef(string Name, PortType Type, double Default = 0) // Default: what an unplugged input reads (lesson 30)
{
    // One number is enough: a Vector3 port fills x, y and z with it (like GLSL's vec3(x)).
    public PortValue DefaultValue => Type == PortType.Vector3 ? new PortValue(new Vector3((float)Default)) : new PortValue(Default);
}

/// <summary>What a kind of node looks like: its name, its ports and (lesson 30) how it computes. Added in lesson 29.</summary>
public sealed record NodeType(string Name, IReadOnlyList<PortDef> Inputs, IReadOnlyList<PortDef> Outputs, Func<double, PortValue[], PortValue>? Compute = null);

public static class NodeTypes
{
    private static readonly PortDef[] NoPorts = [];

    public static readonly NodeType Number = new("Number", NoPorts, [new("Value", PortType.Number)], Compute: (value, _) => value);
    public static readonly NodeType Add = new("Add", [new("A", PortType.Number), new("B", PortType.Number)], [new("Sum", PortType.Number)], Compute: (_, i) => i[0].Number + i[1].Number);
    public static readonly NodeType Multiply = new("Multiply", [new("A", PortType.Number, 1), new("B", PortType.Number, 1)], [new("Product", PortType.Number)], Compute: (_, i) => i[0].Number * i[1].Number); // unplugged = 1, so it does not zero the result
    public static readonly NodeType Output = new("Output", [new("Depth", PortType.Number, 4), new("Spread", PortType.Number, 30)], NoPorts); // defaults = GrowthSettings

    public static readonly NodeType Vector = new("Vector", [new("X", PortType.Number), new("Y", PortType.Number), new("Z", PortType.Number)], [new("Vector", PortType.Vector3)],
        Compute: (_, i) => new Vector3((float)i[0].Number, (float)i[1].Number, (float)i[2].Number));
    public static readonly NodeType Length = new("Length", [new("Vector", PortType.Vector3)], [new("Length", PortType.Number)], Compute: (_, i) => i[0].Vector.Length);

    public static readonly IReadOnlyList<NodeType> All = [Number, Add, Multiply, Vector, Length, Output];
}
