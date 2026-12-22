namespace TreeMaker.Growth;

/// <summary>One way to grow a tree. The app talks to this interface only; each shape of tree is a class. Added in lesson 19.</summary>
public interface IGrowthStrategy
{
    string Name { get; } // shown in the UI
    IReadOnlyList<Branch> Grow(GrowthSettings settings);
}
