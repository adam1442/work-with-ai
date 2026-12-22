using OpenTK.Mathematics;

namespace TreeMaker.Graph;

/// <summary>What travels along a wire: a number or a vector, never both, never anything else. A C# 15 union. Added in lesson 33.</summary>
public union PortValue(double, Vector3)
{
    // Connect already refused mismatched wires, so asking for the wrong case here is a bug: say so loudly.
    public double Number => this is double d ? d : throw new InvalidOperationException($"Expected a Number, but the value is {this}.");
    public Vector3 Vector => this is Vector3 v ? v : throw new InvalidOperationException($"Expected a Vector3, but the value is {this}.");

    public override string ToString() => this switch
    {
        double d => $"{d:G}",
        Vector3 v => $"({v.X:G}, {v.Y:G}, {v.Z:G})",
        null => "(empty)", // default(PortValue) holds nothing; without this arm ToString throws
    };
}
