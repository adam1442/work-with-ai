namespace TreeMaker.Rendering;

/// <summary>CPU-side geometry: what to draw, not how. Vertices are x,y,z,nx,ny,nz (6 floats); no GL here. Added in lesson 4.</summary>
public sealed record MeshData(float[] Vertices, uint[] Indices);
