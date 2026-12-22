using TreeMaker.Growth;

namespace TreeMaker.Tests;

public class SeededRandomTests
{
    [Fact]
    public void Seed0_MatchesTheReferenceImplementation()
    {
        // Expected values computed by an independent implementation of the reference C code (prng.di.unimi.it/splitmix64.c).
        var r = new SeededRandom(0);
        Assert.Equal(0xE220A8397B1DCDAFUL, r.NextULong());
        Assert.Equal(0x6E789E6AA1B965F4UL, r.NextULong());
        Assert.Equal(0x06C45D188009454FUL, r.NextULong());
    }

    [Fact]
    public void SameSeed_GivesTheSameSequence()
    {
        var (a, b) = (new SeededRandom(42), new SeededRandom(42));
        for (int i = 0; i < 100; i++) Assert.Equal(a.NextULong(), b.NextULong());
    }

    [Fact]
    public void DifferentSeeds_GiveDifferentSequences()
        => Assert.NotEqual(new SeededRandom(1).NextULong(), new SeededRandom(2).NextULong());

    [Fact]
    public void NextFloat_StaysInZeroToOne_AndRangeInsideItsBounds()
    {
        var r = new SeededRandom(7);
        for (int i = 0; i < 10_000; i++)
        {
            Assert.InRange(r.NextFloat(), 0f, 0.99999994f); // the largest float below 1
            Assert.InRange(r.Range(-2f, 3f), -2f, 3f);
        }
    }
}
