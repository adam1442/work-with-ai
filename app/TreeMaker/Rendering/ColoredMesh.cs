using OpenTK.Graphics.OpenGL4;
using TreeMaker.Diagnostics;

namespace TreeMaker.Rendering;

/// <summary>Vertices laid out as x,y,z,r,g,b (6 floats each). Extracted from lesson 1's TriangleRenderer.</summary>
public sealed class ColoredMesh : GpuResource
{
    private const int FloatsPerVertex = 6;
    private const int InstanceLocation = 2; // locations 0 and 1 are position and colour
    private readonly int _vao, _vbo, _count;
    private readonly PrimitiveType _mode;
    private int _instancedVao, _instanceCount; // lesson 51, as in IndexedMesh

    public ColoredMesh(PrimitiveType mode, float[] data) : base("mesh")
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

    public void UseInstances(InstanceBuffer? instances)
    {
        if (_instancedVao != 0) GL.DeleteVertexArray(_instancedVao);
        _instancedVao = 0;
        _instanceCount = 0;
        if (instances is null) return;
        _instancedVao = GL.GenVertexArray();
        GL.BindVertexArray(_instancedVao);
        GL.BindBuffer(BufferTarget.ArrayBuffer, _vbo);
        SetAttribute(0, 0);
        SetAttribute(1, 3);
        instances.SetAttributes(InstanceLocation);
        _instanceCount = instances.Count;
    }

    public void Draw()
    {
        TreeMakerMetrics.DrawCalls.Add(1);
        GL.BindVertexArray(_vao);
        GL.DrawArrays(_mode, 0, _count);
    }

    public void DrawInstanced()
    {
        if (_instancedVao == 0) throw new InvalidOperationException("Call UseInstances first.");
        TreeMakerMetrics.DrawCalls.Add(1);
        GL.BindVertexArray(_instancedVao);
        GL.DrawArraysInstanced(_mode, 0, _count, _instanceCount);
    }

    protected override void Release()
    {
        if (_instancedVao != 0) GL.DeleteVertexArray(_instancedVao);
        GL.DeleteBuffer(_vbo);
        GL.DeleteVertexArray(_vao);
    }
}
