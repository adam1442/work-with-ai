using Microsoft.Extensions.DependencyInjection;
using TreeMaker.Growth;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

public class DependencyInjectionTests
{
    private sealed class NeedsAMissingService(IDisposable missing) { public IDisposable Missing { get; } = missing; }
    private sealed class Scoped;
    private sealed class Captor(Scoped captured) { public Scoped Captured { get; } = captured; }

    [Fact]
    public void TheContainer_BuildsTheViewModelWithEveryRegisteredStrategy()
    {
        using var provider = CompositionRoot.Build();

        var vm = provider.GetRequiredService<SceneViewModel>();

        Assert.Equal(provider.GetServices<IGrowthStrategy>().Count(), vm.Strategies.Count);
        Assert.Same(vm, provider.GetRequiredService<SceneViewModel>()); // singleton: one shared instance
    }

    [Fact]
    public void AViewModelWithNoStrategies_IsRejected()
        => Assert.Throws<ArgumentException>(() => new SceneViewModel(Array.Empty<IGrowthStrategy>()));

    [Fact]
    public void ATestCanHandInAFakeStrategy_WithoutTheContainer()
    {
        var fake = new PineGrowth(); // any IGrowthStrategy will do; the ViewModel only knows the interface
        var vm = new SceneViewModel(new[] { fake });

        Assert.Same(fake, vm.SelectedStrategy);
    }

    [Fact]
    public void ValidateOnBuild_ReportsAMissingDependency_AtStartUp()
        => Assert.Throws<AggregateException>(() => CompositionRoot.Build(s => s.AddSingleton<NeedsAMissingService>()));

    [Fact]
    public void ScopeValidation_ReportsACaptiveDependency()
    {
        var ex = Assert.Throws<AggregateException>(() => CompositionRoot.Build(s => s.AddScoped<Scoped>().AddSingleton<Captor>()));

        Assert.Contains("scoped", ex.ToString(), StringComparison.OrdinalIgnoreCase);
    }
}
