using System.Globalization;

namespace TreeMaker.Graph;

public readonly record struct Point2(double X, double Y);

/// <summary>Where things sit on the canvas. Nodes have a fixed width and fixed row height, so every position is plain arithmetic. Added in lesson 31.</summary>
public static class GraphGeometry
{
    public const double NodeWidth = 150, HeaderHeight = 28, RowHeight = 24, ColumnGap = 70, RowGap = 24;

    public const string NoWire = "M 0,0"; // a path that draws nothing: the idle value of the wire in the air

    public static double NodeHeight(NodeType type) => HeaderHeight + RowHeight * Math.Max(type.Inputs.Count, type.Outputs.Count);

    // The middle of a port row, on the left edge (inputs) or the right edge (outputs) of the node.
    public static Point2 InputAnchor(double x, double y, int index) => new(x, y + HeaderHeight + RowHeight * (index + 0.5));
    public static Point2 OutputAnchor(double x, double y, int index) => new(x + NodeWidth, y + HeaderHeight + RowHeight * (index + 0.5));

    // A Bezier curve in WPF's path mini-language. InvariantCulture: "1,5" in some locales would break the string.
    public static string Wire(Point2 a, Point2 b)
    {
        double pull = Math.Max(40, Math.Abs(b.X - a.X) / 2); // the handles stick out sideways: the wire leaves and enters horizontally
        return string.Create(CultureInfo.InvariantCulture, $"M {a.X},{a.Y} C {a.X + pull},{a.Y} {b.X - pull},{b.Y} {b.X},{b.Y}");
    }
}
