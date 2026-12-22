namespace TreeMaker.Rendering;

/// <summary>A picture on the CPU: RGBA, 4 bytes per pixel, row 0 first (row 0 is v = 0 in OpenGL). No GL here. Added in lesson 25.</summary>
public sealed record TextureData(int Width, int Height, byte[] Rgba)
{
    public int Offset(int x, int y) => (y * Width + x) * 4; // index of the red byte of pixel (x, y)
}
