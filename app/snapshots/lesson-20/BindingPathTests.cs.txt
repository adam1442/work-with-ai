using System.Text.RegularExpressions;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

// The XAML compiler does not check {Binding Path}; a typo fails silently at run time. This test reads the XAML text instead.
public class BindingPathTests
{
    internal static IEnumerable<string> FirstPaths(string xaml)
        => Regex.Matches(xaml, @"\{Binding\s+([A-Za-z_]\w*)").Select(m => m.Groups[1].Value);

    [Fact]
    public void EveryBindingInTheAppXaml_NamesARealViewModelProperty()
    {
        var known = typeof(SceneViewModel).GetProperties().Select(p => p.Name).ToHashSet();
        var missing = XamlResourceTests.AppXaml().SelectMany(FirstPaths).Distinct().Where(p => !known.Contains(p));
        Assert.Empty(missing);
    }

    [Fact]
    public void ATypoInABindingPath_IsReported()
        => Assert.Equal(new[] { "CubeSped" }, FirstPaths("<TextBlock Text=\"{Binding CubeSped}\" />"));
}
