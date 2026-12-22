using System.Windows;
using System.Windows.Controls;

namespace TreeMaker.Controls;

/// <summary>A label, a slider and a number. Looks come from the template in Themes/Generic.xaml; this class holds only the data. Lesson 21.</summary>
public class LabeledSlider : Control
{
    static LabeledSlider()
        => DefaultStyleKeyProperty.OverrideMetadata(typeof(LabeledSlider), new FrameworkPropertyMetadata(typeof(LabeledSlider)));

    public static readonly DependencyProperty LabelProperty = DependencyProperty.Register(
        nameof(Label), typeof(string), typeof(LabeledSlider), new PropertyMetadata(""));

    public static readonly DependencyProperty MinimumProperty = DependencyProperty.Register(
        nameof(Minimum), typeof(double), typeof(LabeledSlider), new PropertyMetadata(0.0, OnRangeChanged));

    public static readonly DependencyProperty MaximumProperty = DependencyProperty.Register(
        nameof(Maximum), typeof(double), typeof(LabeledSlider), new PropertyMetadata(1.0, OnRangeChanged));

    public static readonly DependencyProperty StepProperty = DependencyProperty.Register(
        nameof(Step), typeof(double), typeof(LabeledSlider), new PropertyMetadata(0.01)); // 0.01 = "almost smooth"

    public static readonly DependencyProperty ValueProperty = DependencyProperty.Register(
        nameof(Value), typeof(double), typeof(LabeledSlider),
        new FrameworkPropertyMetadata(0.0, FrameworkPropertyMetadataOptions.BindsTwoWayByDefault, null, CoerceValue));

    public string Label { get => (string)GetValue(LabelProperty); set => SetValue(LabelProperty, value); }
    public double Minimum { get => (double)GetValue(MinimumProperty); set => SetValue(MinimumProperty, value); }
    public double Maximum { get => (double)GetValue(MaximumProperty); set => SetValue(MaximumProperty, value); }
    public double Step { get => (double)GetValue(StepProperty); set => SetValue(StepProperty, value); }
    public double Value { get => (double)GetValue(ValueProperty); set => SetValue(ValueProperty, value); }

    private static object CoerceValue(DependencyObject d, object baseValue)
    {
        var s = (LabeledSlider)d;
        return ValueRange.Coerce((double)baseValue, s.Minimum, s.Maximum); // the rule is in Core; this is glue
    }

    // The limits moved: ask WPF to run CoerceValue again. WPF still remembers the value you originally set.
    private static void OnRangeChanged(DependencyObject d, DependencyPropertyChangedEventArgs e)
        => d.CoerceValue(ValueProperty);
}
