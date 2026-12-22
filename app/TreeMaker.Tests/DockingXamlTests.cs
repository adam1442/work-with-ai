using System.Text.RegularExpressions;

namespace TreeMaker.Tests;

// AvalonDock needs Windows to run, but its layout is plain XAML and its versions are plain text: both can be checked anywhere (lesson 46).
public class DockingXamlTests
{
    private static string MainWindowXaml() => File.ReadAllText(Path.Combine(XamlResourceTests.AppDir(), "MainWindow.xaml"));

    private static IReadOnlyList<string> Panels(string xaml) =>
        Regex.Matches(xaml, @"<avalonDock:Layout(?:Anchorable|Document)\s[^>]*>").Select(m => m.Value).ToList();

    [Fact]
    public void EveryPanel_HasAUniqueContentId()
    {
        var ids = Panels(MainWindowXaml()).Select(p => Regex.Match(p, "ContentId=\"([^\"]+)\"").Groups[1].Value).ToList();

        Assert.Equal(3, ids.Count);          // viewport, scene, tree
        Assert.DoesNotContain("", ids);      // a saved layout finds its panel again by this id
        Assert.Equal(ids.Count, ids.Distinct().Count());
    }

    [Fact]
    public void TheViewport_CannotBeClosedOrFloated()
    {
        var viewport = Panels(MainWindowXaml()).Single(p => p.Contains("ContentId=\"viewport\""));

        Assert.Contains("CanClose=\"False\"", viewport); // closed, the scene would be gone until a restart
        Assert.Contains("CanFloat=\"False\"", viewport); // the GL control stays in the main window
    }

    [Fact]
    public void AvalonDockPackages_AreAllPinnedToOneExactVersion()
    {
        var csproj = File.ReadAllText(Path.Combine(XamlResourceTests.AppDir(), "TreeMaker.csproj"));

        var versions = Regex.Matches(csproj, "Include=\"Dirkster\\.AvalonDock[^\"]*\" Version=\"([^\"]+)\"").Select(m => m.Groups[1].Value).ToList();

        Assert.True(versions.Count >= 3, "core, theme and serializer");     // since 5.0 the XML serializer is its own package
        Assert.Single(versions.Distinct());
        Assert.Matches(@"^\d+\.\d+\.\d+$", versions[0]);                    // no *, no ranges
    }
}
