using OpenTK.Mathematics;

namespace TreeMaker.Rendering;

/// <summary>A camera that circles a target point. Pure math: no GL calls, so it is unit-testable.</summary>
public sealed class OrbitCamera
{
    public float Yaw { get; set; } = 0.6f;      // radians, around the Y axis
    public float Pitch { get; set; } = 0.4f;    // radians, up/down
    public float Distance { get; set; } = 4f;
    public float FovDegrees { get; set; } = 50f;
    public Vector3 Target { get; set; } = new(0f, 0.5f, 0f);

    public Vector3 Position => Target + Distance * new Vector3(
        MathF.Cos(Pitch) * MathF.Sin(Yaw),
        MathF.Sin(Pitch),
        MathF.Cos(Pitch) * MathF.Cos(Yaw));

    public Matrix4 View => Matrix4.LookAt(Position, Target, Vector3.UnitY);

    public Matrix4 Projection(float aspect) => Matrix4.CreatePerspectiveFieldOfView(
        MathHelper.DegreesToRadians(FovDegrees), aspect, 0.1f, 100f);

    public void Orbit(float dxPixels, float dyPixels)
    {
        Yaw -= dxPixels * 0.01f;
        // Stay below +-90 degrees (1.5708 rad): looking straight up/down breaks LookAt with UnitY.
        Pitch = Math.Clamp(Pitch + dyPixels * 0.01f, -1.5f, 1.5f);
    }

    public void Zoom(float wheelTicks)
        => Distance = Math.Clamp(Distance * MathF.Pow(0.9f, wheelTicks), 0.5f, 50f);
}
