using OpenTK.Graphics.OpenGL4;

namespace TreeMaker.Rendering;

/// <summary>Builds the small test shapes for the scene. Added in lesson 2.</summary>
public static class MeshFactory
{
    public static ColoredMesh Triangle() => new(PrimitiveType.Triangles, new float[]
    {
        // x     y    z     r     g     b
        -0.5f, 0.0f, 0f,  1.0f, 0.3f, 0.3f,
         0.5f, 0.0f, 0f,  0.3f, 1.0f, 0.3f,
         0.0f, 1.0f, 0f,  0.3f, 0.5f, 1.0f,
    });

    public static ColoredMesh Grid(int half = 5)
    {
        var v = new List<float>();
        for (int i = -half; i <= half; i++)
        {
            float c = i == 0 ? 0.7f : 0.3f; // the center lines are brighter
            v.AddRange(new float[] { -half, 0, i, c, c, c,  half, 0, i, c, c, c }); // along X
            v.AddRange(new float[] { i, 0, -half, c, c, c,  i, 0, half, c, c, c }); // along Z
        }
        return new ColoredMesh(PrimitiveType.Lines, v.ToArray());
    }
}
