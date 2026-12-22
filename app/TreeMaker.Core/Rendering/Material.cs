using OpenTK.Mathematics;

namespace TreeMaker.Rendering;

public enum TextureKind { None, Bark, Leaf }

/// <summary>How a surface looks, as plain data: no GL handles, no code. Added in lesson 28.</summary>
public sealed record Material(string Name, Vector3 Color, TextureKind Texture = TextureKind.None, Vector2? UvScale = null, float AlphaCutoff = 0f)
{
    /// <summary>The material as the render mode needs it. Wireframe keeps every pixel, or the outline of a transparent card would be cut away.</summary>
    public Material ForMode(RenderMode mode) => RenderModes.IsWireframe(mode) ? this with { AlphaCutoff = 0f } : this;

    public Vector2 Scale => UvScale ?? Vector2.One;
}

public static class Materials
{
    public static readonly Material Cube = new("Cube", new(0.35f, 0.75f, 0.45f));
    public static readonly Material Bark = new("Bark", new(0.55f, 0.38f, 0.22f), TextureKind.Bark, new Vector2(3f, 1f)); // 3 times around the trunk
    public static readonly Material Leaf = new("Leaf", new(0.3f, 0.8f, 0.3f), TextureKind.Leaf, AlphaCutoff: 0.5f);

    public static IReadOnlyList<Material> All { get; } = new[] { Cube, Bark, Leaf };
}
