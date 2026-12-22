using Microsoft.Extensions.DependencyInjection;
using TreeMaker.Growth;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

// The tests use the same container as the app, so a forgotten registration fails here too.
internal static class TestHost
{
    private static readonly ServiceProvider Provider = CompositionRoot.Build();

    public static IReadOnlyList<IGrowthStrategy> Strategies { get; } = Provider.GetServices<IGrowthStrategy>().ToList();

    public static SceneViewModel NewVm() => new(Strategies); // a fresh one per test: the container's is a singleton
}
