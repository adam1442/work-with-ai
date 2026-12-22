namespace TreeMaker.Docking;

/// <summary>Operations on the layout tree. Nothing is changed in place: every method returns a NEW tree (null = no panels). Added in lesson 47.</summary>
public static class DockLayout
{
    public static IEnumerable<string> Panels(DockNode? node) => node switch
    {
        Tabs t => t.Ids,
        Split s => Panels(s.First).Concat(Panels(s.Second)),
        _ => []
    };

    public static DockNode? Remove(DockNode? node, string id)
    {
        switch (node)
        {
            case Tabs t when !t.Ids.Contains(id): return t;
            case Tabs t: return t.Ids.Count == 1 ? null : new Tabs(t.Ids.Where(x => x != id).ToList(), 0); // an empty group must not survive
            case Split s:
                var (first, second) = (Remove(s.First, id), Remove(s.Second, id));
                if (first is null || second is null) return first ?? second; // one half is gone: the other takes the whole space
                return s with { First = first, Second = second };
            default: return null;
        }
    }

    public static DockNode? Dock(DockNode? root, string id, string target, DockSide side)
    {
        if (id == target) return root; // docking a panel onto itself changes nothing
        if (!Panels(root).Contains(target)) throw new ArgumentException($"Panel \"{target}\" is not in the layout.", nameof(target));
        var rest = Remove(root, id); // moving = remove, then add: a panel can never be in two places
        return Replace(rest!, target, group => side == DockSide.Center
            ? new Tabs(group.Ids.Append(id).ToList(), group.Ids.Count) // the new tab, and it is the visible one
            : Beside(group, new Tabs([id]), side));
    }

    private static DockNode Beside(Tabs group, Tabs added, DockSide side) => side switch
    {
        DockSide.Left => new Split(DockAxis.Horizontal, 0.5, added, group),
        DockSide.Right => new Split(DockAxis.Horizontal, 0.5, group, added),
        DockSide.Top => new Split(DockAxis.Vertical, 0.5, added, group),
        _ => new Split(DockAxis.Vertical, 0.5, group, added)
    };

    private static DockNode Replace(DockNode node, string target, Func<Tabs, DockNode> change) => node switch
    {
        Tabs t when t.Ids.Contains(target) => change(t),
        Split s => s with { First = Replace(s.First, target, change), Second = Replace(s.Second, target, change) },
        _ => node
    };

    /// <summary>The tree as one readable line, e.g. <c>H(viewport | V([scene,*tree]))</c>. Tests and the lesson's demo use it.</summary>
    public static string Describe(DockNode? node) => node switch
    {
        Tabs t => "[" + string.Join(",", t.Ids.Select((id, i) => t.Ids.Count > 1 && i == t.Active ? "*" + id : id)) + "]",
        Split s => $"{(s.Axis == DockAxis.Horizontal ? "H" : "V")}{(s.Ratio == 0.5 ? "" : s.Ratio.ToString("0.##", System.Globalization.CultureInfo.InvariantCulture))}({Describe(s.First)} | {Describe(s.Second)})",
        _ => "(empty)"
    };
}
