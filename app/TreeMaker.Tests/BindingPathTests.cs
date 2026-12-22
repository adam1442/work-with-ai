using System.Text.RegularExpressions;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

// The XAML compiler does not check {Binding Path}; a typo fails silently at run time. This test reads the XAML text instead.
public class BindingPathTests
{
    // Lesson 21: a Binding that names {RelativeSource ...} reads a control, not the ViewModel, so it is skipped.
    internal static IEnumerable<string> FirstPaths(string xaml)
        => Regex.Matches(xaml, @"\{Binding\s+(?![^{}]*\{RelativeSource)([A-Za-z_]\w*)").Select(m => m.Groups[1].Value);

    [Fact]
    public void EveryBindingInTheAppXaml_NamesARealViewModelProperty()
    {
        var known = new[] { typeof(SceneViewModel), typeof(GraphViewModel), typeof(NodeViewModel), typeof(EdgeViewModel), typeof(PortViewModel) }
            .SelectMany(t => t.GetProperties()).Select(p => p.Name).ToHashSet(); // a path is checked against ANY ViewModel (lesson 31)
        var missing = XamlResourceTests.AppXaml().SelectMany(FirstPaths).Distinct().Where(p => !known.Contains(p));
        Assert.Empty(missing);
    }

    [Fact]
    public void ATypoInABindingPath_IsReported()
        => Assert.Equal(new[] { "CubeSped" }, FirstPaths("<TextBlock Text=\"{Binding CubeSped}\" />"));

    [Fact]
    public void ABindingToTheTemplatedParent_IsNotAViewModelPath()
        => Assert.Empty(FirstPaths("<TextBlock Text=\"{Binding Value, RelativeSource={RelativeSource TemplatedParent}}\" />"));
}
