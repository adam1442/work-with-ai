using System.Globalization;
using System.Windows;
using System.Windows.Data;
using System.Windows.Media;

namespace TreeMaker.Converters;

// View-only translation: "how fast" (a number) -> "which color" (a Brush).
public sealed class SpeedToBrushConverter : IValueConverter
{
    private static readonly Brush Calm = Frozen(Colors.SeaGreen);
    private static readonly Brush Busy = Frozen(Colors.DarkOrange);
    private static readonly Brush Wild = Frozen(Colors.Crimson);

    public object? Convert(object? value, Type targetType, object? parameter, CultureInfo culture)
    {
        if (value is not double speed) return DependencyProperty.UnsetValue;
        return speed >= 120 ? Wild : speed >= 60 ? Busy : Calm;
    }

    public object? ConvertBack(object? value, Type targetType, object? parameter, CultureInfo culture)
        => throw new NotSupportedException("SpeedToBrushConverter is one-way.");

    private static Brush Frozen(Color color)
    {
        var brush = new SolidColorBrush(color);
        brush.Freeze(); // frozen brushes are cheaper and safe to share
        return brush;
    }
}
