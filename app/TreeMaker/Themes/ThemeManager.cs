using System.Windows;

namespace TreeMaker.Themes;

public static class ThemeManager
{
    // MergedDictionaries[0] is always the theme (see App.xaml), so we replace exactly that item.
    public static void Apply(bool dark)
    {
        var uri = new Uri($"Themes/{(dark ? "Dark" : "Light")}.xaml", UriKind.Relative);
        Application.Current.Resources.MergedDictionaries[0] = new ResourceDictionary { Source = uri };
    }
}
