namespace TreeMaker.Growth;

/// <summary>The recursive tree of lessons 16 and 17, now behind the interface. It adds no new maths. Added in lesson 19.</summary>
public sealed class ForkingGrowth : IGrowthStrategy
{
    public string Name => "Forking";

    public IReadOnlyList<Branch> Grow(GrowthSettings settings) => TreeGrower.Grow(settings);
}
