namespace TreeMaker;

/// <summary>The rule "keep a value inside [min, max]". Pure, so a test can check it; LabeledSlider only calls it. Added in lesson 21.</summary>
public static class ValueRange
{
    // Upside-down range (max < min): the minimum wins, and nothing throws. NaN counts as "no value": minimum.
    public static double Coerce(double value, double min, double max)
        => double.IsNaN(value) ? min : Math.Clamp(value, min, Math.Max(min, max));
}
