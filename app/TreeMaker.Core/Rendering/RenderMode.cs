namespace TreeMaker.Rendering;

/// <summary>How the scene is shown: shading is one choice, not the only one. Replaces the bool ShowUv of lesson 24. Added in lesson 27.</summary>
public enum RenderMode { Lit, Unlit, Normals, Uv, Wireframe }

public static class RenderModes
{
    /// <summary>The number the fragment shader switches on (uMode). Wireframe shades like Lit: only the rasterization changes.</summary>
    public static int ShaderCode(RenderMode mode) => mode switch
    {
        RenderMode.Lit or RenderMode.Wireframe => 0,
        RenderMode.Unlit => 1,
        RenderMode.Normals => 2,
        RenderMode.Uv => 3,
        _ => throw new ArgumentOutOfRangeException(nameof(mode), mode, "A new RenderMode needs a shader code."),
    };

    public static bool IsWireframe(RenderMode mode) => mode == RenderMode.Wireframe;
}
