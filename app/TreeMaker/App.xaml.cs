using System.Windows;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace TreeMaker;

public partial class App : Application
{
    private ServiceProvider? _services;

    protected override void OnStartup(StartupEventArgs e)
    {
        base.OnStartup(e);
        _services = CompositionRoot.Build(s =>
        {
            s.AddSingleton<MainWindow>().AddTransient<GraphWindow>();
            s.AddLogging(b => b.AddDebug().SetMinimumLevel(LogLevel.Debug)); // lines appear in the Visual Studio Output window
        }); // the one place that knows every piece
        _services.GetRequiredService<MainWindow>().Show(); // resolved once, here: not a service locator
        _services.GetRequiredService<GraphWindow>().Show(); // the node editor, in its own window (lesson 31)
    }

    protected override void OnExit(ExitEventArgs e)
    {
        _services?.Dispose(); // the container disposes the IDisposable singletons it created
        base.OnExit(e);
    }
}
