using System.Text.RegularExpressions;

namespace TreeMaker.Tests;

// The XAML compiler checks property and type names, but NOT resource keys.
// These tests read the .xaml files as plain text (no WPF needed, so they run on Linux too).
public class XamlResourceTests
{
    internal static IReadOnlyList<string> MissingKeys(IEnumerable<string> xaml)
    {
        var texts = xaml.Select(t => Regex.Replace(t, "<!--.*?-->", "", RegexOptions.Singleline)).ToList();
        var defined = texts.SelectMany(t => Regex.Matches(t, "x:Key=\"([^\"]+)\"").Select(m => m.Groups[1].Value));
        var used = texts.SelectMany(t => Regex.Matches(t, @"\{(?:Static|Dynamic)Resource\s+([^\s{}]+)\}").Select(m => m.Groups[1].Value));
        return used.Except(defined).Distinct().ToList();
    }

    internal static string AppDir()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(dir.FullName, "TreeMaker", "App.xaml"))) dir = dir.Parent!;
        return Path.Combine(dir.FullName, "TreeMaker");
    }

    internal static IEnumerable<string> AppXaml()
        => Directory.EnumerateFiles(AppDir(), "*.xaml", SearchOption.AllDirectories)
            .Where(f => !f.Contains($"{Path.DirectorySeparatorChar}obj{Path.DirectorySeparatorChar}"))
            .Select(File.ReadAllText);

    internal static IEnumerable<string> DefinedKeys(string xaml)
        => Regex.Matches(xaml, "x:Key=\"([^\"]+)\"").Select(m => m.Groups[1].Value);

    [Fact]
    public void EveryResourceReference_HasADefinition() => Assert.Empty(MissingKeys(AppXaml()));

    [Fact]
    public void ATypoInAKey_IsReported()
    {
        const string xaml = "<R><Brush x:Key=\"Brush.Accent\"/><B Foreground=\"{StaticResource Brush.Acent}\"/></R>";

        Assert.Equal(new[] { "Brush.Acent" }, MissingKeys(new[] { xaml }));
    }

    [Fact]
    public void CommentedOutReferences_AreIgnored()
        => Assert.Empty(MissingKeys(new[] { "<!-- {StaticResource Nope} --><R/>" }));

    [Fact]
    public void LightAndDarkThemes_DefineExactlyTheSameKeys()
    {
        var light = DefinedKeys(File.ReadAllText(Path.Combine(AppDir(), "Themes", "Light.xaml"))).Order().ToList();
        var dark = DefinedKeys(File.ReadAllText(Path.Combine(AppDir(), "Themes", "Dark.xaml"))).Order().ToList();

        Assert.NotEmpty(light);
        Assert.Equal(light, dark);
    }
}
