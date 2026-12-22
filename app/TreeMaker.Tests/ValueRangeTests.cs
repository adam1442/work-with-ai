namespace TreeMaker.Tests;

public class ValueRangeTests
{
    [Theory]
    [InlineData(5, 0, 7, 5)]      // inside: untouched
    [InlineData(-3, 0, 7, 0)]     // below: the minimum
    [InlineData(9, 0, 7, 7)]      // above: the maximum
    [InlineData(2, 5, 1, 5)]      // upside-down range: the minimum wins
    [InlineData(double.NaN, 1, 7, 1)]
    public void Coerce_KeepsTheValueInsideTheRange(double value, double min, double max, double expected)
        => Assert.Equal(expected, ValueRange.Coerce(value, min, max));

    [Fact]
    public void Coerce_NeverThrows_EvenForAnUpsideDownRange()
        => Assert.Equal(3, ValueRange.Coerce(100, 3, -50));
}
