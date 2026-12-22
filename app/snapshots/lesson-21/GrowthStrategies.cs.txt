namespace TreeMaker.Growth;

/// <summary>The only place that lists the strategies. A new shape of tree = a new class + one line here. Added in lesson 19.</summary>
public static class GrowthStrategies
{
    public static IReadOnlyList<IGrowthStrategy> All { get; } = new IGrowthStrategy[] { new ForkingGrowth(), new PineGrowth() };
}
