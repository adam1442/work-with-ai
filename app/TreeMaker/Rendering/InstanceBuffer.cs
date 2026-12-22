using OpenTK.Graphics.OpenGL4;
using TreeMaker.Diagnostics;

namespace TreeMaker.Rendering;

/// <summary>One matrix per instance, on the GPU. A mesh drawn with it appears once per matrix, in a single draw call. Added in lesson 51.</summary>
public sealed class InstanceBuffer : GpuResource
{
    private const int FloatsPerMatrix = 16;
    private readonly int _vbo;
    public int Count { get; }

    public InstanceBuffer(float[] matrices) : base("instances")
    {
        if (matrices.Length % FloatsPerMatrix != 0) throw new ArgumentException("A matrix is 16 floats.", nameof(matrices));
        Count = matrices.Length / FloatsPerMatrix;
        _vbo = GL.GenBuffer();
        GL.BindBuffer(BufferTarget.ArrayBuffer, _vbo);
        GL.BufferData(BufferTarget.ArrayBuffer, matrices.Length * sizeof(float), matrices, BufferUsageHint.StaticDraw);
    }

    // A mat4 input takes FOUR attribute locations, one per column. Divisor 1: the value moves on once per instance, not once per vertex.
    public void SetAttributes(int firstLocation)
    {
        GL.BindBuffer(BufferTarget.ArrayBuffer, _vbo);
        for (int column = 0; column < 4; column++)
        {
            GL.VertexAttribPointer(firstLocation + column, 4, VertexAttribPointerType.Float, false, FloatsPerMatrix * sizeof(float), column * 4 * sizeof(float));
            GL.EnableVertexAttribArray(firstLocation + column);
            GL.VertexAttribDivisor(firstLocation + column, 1);
        }
    }

    protected override void Release() => GL.DeleteBuffer(_vbo);
}
