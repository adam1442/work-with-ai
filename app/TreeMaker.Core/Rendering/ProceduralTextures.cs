using TreeMaker.Growth;

namespace TreeMaker.Rendering;

/// <summary>Pictures made by code, so the project needs no image file and the result is the same on every machine. Added in lesson 25.</summary>
public static class ProceduralTextures
{
    /// <summary>One brightness per column, blurred with its two neighbours. % wraps, so the left edge matches the right edge.</summary>
    public static float[] Grooves(int size, SeededRandom rng)
    {
        var raw = Enumerable.Range(0, size).Select(_ => rng.NextFloat()).ToArray();
        return Enumerable.Range(0, size).Select(x => (raw[(x + size - 1) % size] + raw[x] + raw[(x + 1) % size]) / 3f).ToArray();
    }

    /// <summary>The picture a material asks for. A new TextureKind needs one more arm here. Added in lesson 28.</summary>
    public static TextureData For(TextureKind kind) => kind switch
    {
        TextureKind.Bark => Bark(),
        TextureKind.Leaf => Leaf(),
        _ => throw new ArgumentOutOfRangeException(nameof(kind), kind, "No picture for this kind."),
    };

    public static TextureData Bark(int size = 64, ulong seed = 1)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(size, 2);
        var rng = new SeededRandom(seed);
        var grooves = Grooves(size, rng);
        var rgba = new byte[size * size * 4];
        for (int y = 0; y < size; y++)
            for (int x = 0; x < size; x++)
            {
                float shade = 0.3f + 0.55f * grooves[x] + 0.1f * rng.NextFloat(); // grooves run up the trunk, grain is per pixel
                int o = (y * size + x) * 4;
                (rgba[o], rgba[o + 1], rgba[o + 2], rgba[o + 3]) = (Byte(shade), Byte(shade * 0.7f), Byte(shade * 0.45f), 255);
            }
        return new TextureData(size, size, rgba);
    }

    /// <summary>A pointed leaf: opaque inside the outline, alpha 0 outside. The transparent pixels keep the leaf colour on purpose. Added in lesson 26.</summary>
    public static TextureData Leaf(int size = 64)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(size, 2);
        var rgba = new byte[size * size * 4];
        for (int y = 0; y < size; y++)
            for (int x = 0; x < size; x++)
            {
                float u = (x + 0.5f) / size, v = (y + 0.5f) / size;       // the middle of the pixel, in 0..1
                float halfWidth = 0.45f * MathF.Sin(MathF.PI * v);        // 0 at both tips, widest in the middle
                bool inside = MathF.Abs(u - 0.5f) < halfWidth;
                float vein = MathF.Abs(u - 0.5f) < 0.02f ? 0.2f : 0f;     // a lighter midrib
                int o = (y * size + x) * 4;
                (rgba[o], rgba[o + 1], rgba[o + 2], rgba[o + 3]) = (Byte(0.2f + vein), Byte(0.65f + vein), Byte(0.2f + vein), (byte)(inside ? 255 : 0));
            }
        return new TextureData(size, size, rgba);
    }

    private static byte Byte(float v) => (byte)(Math.Clamp(v, 0f, 1f) * 255f + 0.5f); // 0..1 to 0..255, rounded
}
