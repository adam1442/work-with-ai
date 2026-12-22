namespace TreeMaker.Docking;

public enum DockAxis { Horizontal, Vertical } // Horizontal: the two halves sit side by side

public enum DockSide { Center, Left, Right, Top, Bottom }

/// <summary>One node of the layout tree. Closed on purpose: only Tabs and Split exist. Added in lesson 47.</summary>
public abstract record DockNode
{
    private protected DockNode() { } // nobody outside this library can add a third kind
}

/// <summary>A group of panels shown as tabs; Active is the index of the visible one.</summary>
public sealed record Tabs(IReadOnlyList<string> Ids, int Active = 0) : DockNode;

/// <summary>Two nodes side by side (or one over the other). Ratio is the share of the first, between 0 and 1.</summary>
public sealed record Split(DockAxis Axis, double Ratio, DockNode First, DockNode Second) : DockNode;
