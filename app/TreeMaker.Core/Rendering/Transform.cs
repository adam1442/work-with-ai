using OpenTK.Mathematics;

namespace TreeMaker.Rendering;

/// <summary>Where one object sits in the world. Pure math (no GL), so it is unit-testable. Added in lesson 3.</summary>
public sealed class Transform
{
    public Vector3 Position { get; set; } = Vector3.Zero;
    public float YawDegrees { get; set; }   // rotation around the Y axis (a tree stands up)
    public Vector3 Scale { get; set; } = Vector3.One;

    // OpenTK uses row vectors: v * S * R * T applies Scale first, then Rotation, then Translation.
    public Matrix4 ToMatrix()
        => Matrix4.CreateScale(Scale)
         * Matrix4.CreateRotationY(MathHelper.DegreesToRadians(YawDegrees))
         * Matrix4.CreateTranslation(Position);

    // Normals are not moved like points: they must stay perpendicular to the surface. The recipe is "inverse, then transpose" of the 3x3 part.
    public static Matrix3 NormalMatrixOf(Matrix4 model) => Matrix3.Transpose(Matrix3.Invert(new Matrix3(model))); // right even when Scale is not the same on every axis

    public Matrix3 NormalMatrix() => NormalMatrixOf(ToMatrix());
}
