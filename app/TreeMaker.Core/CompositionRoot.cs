using Microsoft.Extensions.DependencyInjection;
using TreeMaker.Growth;
using TreeMaker.ViewModels;

namespace TreeMaker;

/// <summary>Where the object graph is described: who gets created and how long it lives. Added in lesson 22.</summary>
public static class CompositionRoot
{
    public static IServiceCollection AddTreeMakerCore(this IServiceCollection services)
        => services.AddLogging().AddGrowthStrategies().AddTransient<TreeBuilder>().AddSingleton<SceneViewModel>();

    // ValidateOnBuild: a missing or mis-wired service fails HERE, at start-up, not at the first click.
    public static ServiceProvider Build(Action<IServiceCollection>? configure = null)
    {
        var services = new ServiceCollection().AddTreeMakerCore();
        configure?.Invoke(services);
        return services.BuildServiceProvider(new ServiceProviderOptions { ValidateScopes = true, ValidateOnBuild = true });
    }
}
