using System.Text.RegularExpressions;

namespace TreeMaker.Tests;

// The XAML compiler does not check the NAME inside {TemplateBinding X}. A typo shows an empty label at run time.
public class ControlTemplateTests
{
    internal static IEnumerable<string> TemplateNames(string xaml)
    {
        var tb = Regex.Matches(xaml, @"\{TemplateBinding\s+(\w+)\}").Select(m => m.Groups[1].Value);
        var rs = Regex.Matches(xaml, @"\{Binding\s+(\w+),\s*RelativeSource=\{RelativeSource TemplatedParent\}").Select(m => m.Groups[1].Value);
        return tb.Concat(rs).Distinct();
    }

    internal static IEnumerable<string> DeclaredDependencyProperties(string cs)
        => Regex.Matches(cs, @"DependencyProperty\.Register\(\s*nameof\((\w+)\)").Select(m => m.Groups[1].Value);

    [Fact]
    public void EveryTemplateBinding_NamesADependencyPropertyOfLabeledSlider()
    {
        var xaml = File.ReadAllText(Path.Combine(XamlResourceTests.AppDir(), "Themes", "Generic.xaml"));
        var cs = File.ReadAllText(Path.Combine(XamlResourceTests.AppDir(), "Controls", "LabeledSlider.cs"));

        Assert.Empty(TemplateNames(xaml).Except(DeclaredDependencyProperties(cs)));
    }

    [Fact]
    public void ATypoInATemplateBinding_IsReported()
        => Assert.Equal(new[] { "Lable" }, TemplateNames("<TextBlock Text=\"{TemplateBinding Lable}\" />"));
}
