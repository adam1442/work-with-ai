using Microsoft.Extensions.DependencyInjection;

namespace TreeMaker.Growth;

/// <summary>The only place that lists the strategies. A new shape of tree = a new class + one line here. Added in lesson 19; since lesson 22 the list is a container registration.</summary>
public static class GrowthStrategies
{
    public static IServiceCollection AddGrowthStrategies(this IServiceCollection services) => services
        .AddTransient<IGrowthStrategy, ForkingGrowth>()
        .AddTransient<IGrowthStrategy, PineGrowth>();
}
