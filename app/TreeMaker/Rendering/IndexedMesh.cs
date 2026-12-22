using OpenTK.Graphics.OpenGL4;
using TreeMaker.Diagnostics;

namespace TreeMaker.Rendering;

/// <summary>Uploads MeshData (position + normal + uv, indexed) to the GPU and draws it. Added in lesson 4.</summary>
public sealed class IndexedMesh : GpuResource
{
    private const int Stride = MeshData.FloatsPerVertex * sizeof(float);
    private const int InstanceLocation = 3; // locations 0, 1, 2 are position, normal, uv
    private readonly int _vao, _vbo, _ebo, _indexCount;
    private int _instancedVao, _instanceCount; // lesson 51: a second VAO, which also reads the instance matrices

    public IndexedMesh(MeshData data) : base("mesh")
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
        SetVertexAttributes();
    }

    private static void SetVertexAttributes() // reads from the buffer bound to ArrayBuffer right now
    {
        GL.VertexAttribPointer(0, 3, VertexAttribPointerType.Float, false, Stride, 0);                 // position
        GL.VertexAttribPointer(1, 3, VertexAttribPointerType.Float, false, Stride, 3 * sizeof(float)); // normal
        GL.VertexAttribPointer(2, 2, VertexAttribPointerType.Float, false, Stride, 6 * sizeof(float)); // uv
        GL.EnableVertexAttribArray(0);
        GL.EnableVertexAttribArray(1);
        GL.EnableVertexAttribArray(2);
    }

    /// <summary>Lesson 51: connect the matrices of a forest (or null to disconnect). The VAO remembers ONE buffer, so call this again whenever either side is new.</summary>
    public void UseInstances(InstanceBuffer? instances)
    {
        if (_instancedVao != 0) GL.DeleteVertexArray(_instancedVao); // it still points at the old buffer
        _instancedVao = 0;
        _instanceCount = 0;
        if (instances is null) return;
        _instancedVao = GL.GenVertexArray();
        GL.BindVertexArray(_instancedVao);
        GL.BindBuffer(BufferTarget.ArrayBuffer, _vbo);
        GL.BindBuffer(BufferTarget.ElementArrayBuffer, _ebo);
        SetVertexAttributes(); // the same three inputs as always
        instances.SetAttributes(InstanceLocation); // plus the matrix: locations 3, 4, 5, 6
        _instanceCount = instances.Count;
    }

    public void Draw()
    {
        TreeMakerMetrics.DrawCalls.Add(1);
        GL.BindVertexArray(_vao);
        GL.DrawElements(PrimitiveType.Triangles, _indexCount, DrawElementsType.UnsignedInt, 0);
    }

    public void DrawInstanced()
    {
        if (_instancedVao == 0) throw new InvalidOperationException("Call UseInstances first.");
        TreeMakerMetrics.DrawCalls.Add(1); // one call, however many trees
        GL.BindVertexArray(_instancedVao);
        GL.DrawElementsInstanced(PrimitiveType.Triangles, _indexCount, DrawElementsType.UnsignedInt, IntPtr.Zero, _instanceCount);
    }

    protected override void Release()
    {
        if (_instancedVao != 0) GL.DeleteVertexArray(_instancedVao);
        GL.DeleteBuffer(_ebo);
        GL.DeleteBuffer(_vbo);
        GL.DeleteVertexArray(_vao);
    }
}
