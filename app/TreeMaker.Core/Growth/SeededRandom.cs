namespace TreeMaker.Growth;

/// <summary>SplitMix64: a tiny generator whose output we own, so one seed always gives one sequence. Added in lesson 17.</summary>
public sealed class SeededRandom
{
    private ulong _state;

    public SeededRandom(ulong seed) => _state = seed; // any value is a valid seed, even 0

    public ulong NextULong()
    {
        ulong z = _state += 0x9E3779B97F4A7C15UL;
        z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9UL;
        z = (z ^ (z >> 27)) * 0x94D049BB133111EBUL;
        return z ^ (z >> 31);
    }

    public float NextFloat() => (NextULong() >> 40) * (1f / (1 << 24)); // top 24 bits: exact in a float, range [0, 1)

    public float Range(float min, float max) => min + (max - min) * NextFloat();
}
