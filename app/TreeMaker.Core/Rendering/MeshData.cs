namespace TreeMaker.Rendering;

/// <summary>CPU-side geometry: what to draw, not how. Vertices are x,y,z,nx,ny,nz,u,v (8 floats; u,v added in lesson 24); no GL here. Added in lesson 4.</summary>
public sealed record MeshData(float[] Vertices, uint[] Indices)
{
    public const int FloatsPerVertex = 8; // the one place that knows the layout
    public int VertexCount => Vertices.Length / FloatsPerVertex;
}
