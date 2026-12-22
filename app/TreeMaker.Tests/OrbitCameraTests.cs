using OpenTK.Mathematics;
using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class OrbitCameraTests
{
    [Fact]
    public void Position_WithZeroAngles_IsOnPositiveZ()
    {
        var cam = new OrbitCamera { Yaw = 0, Pitch = 0, Distance = 4 };
        Assert.Equal(new Vector3(0f, 0.5f, 4f), cam.Position);
    }

    [Fact]
    public void View_PutsTargetStraightAheadAtDistance()
    {
        var cam = new OrbitCamera { Yaw = 0.6f, Pitch = 0.4f, Distance = 4 };
        var p = new Vector4(cam.Target, 1f) * cam.View; // row vector, like the shader
        Assert.Equal(0f, p.X, 1e-4f);
        Assert.Equal(0f, p.Y, 1e-4f);
        Assert.Equal(-4f, p.Z, 1e-4f); // OpenGL looks down -Z
    }

    [Theory]
    [InlineData(-100000f)]
    [InlineData(100000f)]
    public void Orbit_ClampsPitch(float dy)
    {
        var cam = new OrbitCamera();
        cam.Orbit(0f, dy);
        Assert.InRange(cam.Pitch, -1.5f, 1.5f);
    }

    [Fact]
    public void Zoom_OneTickShrinksDistanceBy10Percent()
    {
        var cam = new OrbitCamera { Distance = 4f };
        cam.Zoom(1f);
        Assert.Equal(3.6f, cam.Distance, 1e-4f);
    }
}
