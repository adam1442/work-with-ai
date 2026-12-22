using OpenTK.Graphics.OpenGL4;

namespace TreeMaker.Rendering;

/// <summary>Uploads MeshData (position + normal + uv, indexed) to the GPU and draws it. Added in lesson 4.</summary>
public sealed class IndexedMesh : IDisposable
{
    private const int Stride = MeshData.FloatsPerVertex * sizeof(float);
    private readonly int _vao, _vbo, _ebo, _indexCount;

    public IndexedMesh(MeshData data)
    {
        _indexCount = data.Indices.Length;
        _vao = GL.GenVertexArray();
        _vbo = GL.GenBuffer();
        _ebo = GL.GenBuffer();
        GL.BindVertexArray(_vao); // bind the VAO FIRST: it owns the element-buffer binding
        GL.BindBuffer(BufferTarget.ArrayBuffer, _vbo);
        GL.BufferData(BufferTarget.ArrayBuffer, data.Vertices.Length * sizeof(float), data.Vertices, BufferUsageHint.StaticDraw);
        GL.BindBuffer(BufferTarget.ElementArrayBuffer, _ebo);
        GL.BufferData(BufferTarget.ElementArrayBuffer, data.Indices.Length * sizeof(uint), data.Indices, BufferUsageHint.StaticDraw);
        GL.VertexAttribPointer(0, 3, VertexAttribPointerType.Float, false, Stride, 0);                 // position
        GL.VertexAttribPointer(1, 3, VertexAttribPointerType.Float, false, Stride, 3 * sizeof(float)); // normal
        GL.VertexAttribPointer(2, 2, VertexAttribPointerType.Float, false, Stride, 6 * sizeof(float)); // uv
        GL.EnableVertexAttribArray(0);
        GL.EnableVertexAttribArray(1);
        GL.EnableVertexAttribArray(2);
    }

    public void Draw()
    {
        GL.BindVertexArray(_vao);
        GL.DrawElements(PrimitiveType.Triangles, _indexCount, DrawElementsType.UnsignedInt, 0);
    }

    public void Dispose()
    {
        GL.DeleteBuffer(_ebo);
        GL.DeleteBuffer(_vbo);
        GL.DeleteVertexArray(_vao);
    }
}
