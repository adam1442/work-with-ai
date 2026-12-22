using OpenTK.Graphics.OpenGL4;

namespace TreeMaker.Rendering;

/// <summary>Vertices laid out as x,y,z,r,g,b (6 floats each). Extracted from lesson 1's TriangleRenderer.</summary>
public sealed class ColoredMesh : IDisposable
{
    private const int FloatsPerVertex = 6;
    private readonly int _vao, _vbo, _count;
    private readonly PrimitiveType _mode;

    public ColoredMesh(PrimitiveType mode, float[] data)
    {
        _mode = mode;
        _count = data.Length / FloatsPerVertex;
        _vao = GL.GenVertexArray();
        _vbo = GL.GenBuffer();
        GL.BindVertexArray(_vao);
        GL.BindBuffer(BufferTarget.ArrayBuffer, _vbo);
        GL.BufferData(BufferTarget.ArrayBuffer, data.Length * sizeof(float), data, BufferUsageHint.StaticDraw);
        SetAttribute(0, 0); // position
        SetAttribute(1, 3); // color
    }

    private static void SetAttribute(int index, int offsetInFloats)
    {
        GL.VertexAttribPointer(index, 3, VertexAttribPointerType.Float, false,
            FloatsPerVertex * sizeof(float), offsetInFloats * sizeof(float));
        GL.EnableVertexAttribArray(index);
    }

    public void Draw()
    {
        GL.BindVertexArray(_vao);
        GL.DrawArrays(_mode, 0, _count);
    }

    public void Dispose()
    {
        GL.DeleteBuffer(_vbo);
        GL.DeleteVertexArray(_vao);
    }
}
