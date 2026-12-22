namespace TreeMaker.Docking;

public readonly record struct Box(float X, float Y, float Width, float Height);

/// <summary>Where would a panel land if it were dropped here? Plain numbers, no WPF: so it can be tested. Added in lesson 48.</summary>
public static class DockGeometry
{
    /// <summary>The middle half of the group means "as a tab"; elsewhere the nearest edge wins. null = outside the group.</summary>
    public static DockSide? SideAt(float width, float height, float x, float y)
    {
        if (width <= 0 || height <= 0 || x < 0 || y < 0 || x > width || y > height) return null;
        float nx = x / width, ny = y / height; // 0..1 in both directions: a wide group and a tall group behave alike
        if (nx is >= 0.25f and <= 0.75f && ny is >= 0.25f and <= 0.75f) return DockSide.Center;
        var distances = new[] { (nx, DockSide.Left), (1 - nx, DockSide.Right), (ny, DockSide.Top), (1 - ny, DockSide.Bottom) };
        return distances.MinBy(d => d.Item1).Item2; // MinBy keeps the first of equal values: Left, Right, Top, Bottom
    }

    /// <summary>The blue rectangle shown while dragging: half of the group on that side, or all of it for a tab.</summary>
    public static Box Preview(float width, float height, DockSide side) => side switch
    {
        DockSide.Left => new(0, 0, width / 2, height),
        DockSide.Right => new(width / 2, 0, width / 2, height),
        DockSide.Top => new(0, 0, width, height / 2),
        DockSide.Bottom => new(0, height / 2, width, height / 2),
        _ => new(0, 0, width, height)
    };
}
