using OpenTK.Mathematics;
using TreeMaker.Physics;
using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class BendingTests
{
    [Theory]
    [InlineData(0f, 0f)]
    [InlineData(1f, 0.25f)]  // half way up: only a quarter of the lean
    [InlineData(2f, 1f)]
    [InlineData(5f, 1f)]     // above the top: clamped
    [InlineData(-1f, 0f)]    // below the ground: clamped
    public void TheWeight_GrowsSlowlyAtFirst(float y, float expected)
        => Assert.Equal(expected, Bending.Weight(y, 2f), 1e-6f);

    [Fact]
    public void AnObjectWithNoHeight_DoesNotSway()
        => Assert.Equal(0f, Bending.Weight(1f, 0f)); // also what the shader does when uHeight is 0

    [Fact]
    public void TheTop_MovesByTheWholeBend_TheGroundNotAtAll()
    {
        var bend = new Vector3(0.3f, 0f, 0.1f);
        Assert.Equal(bend, Bending.Offset(new Vector3(0f, 2f, 0f), bend, 2f));
        Assert.Equal(Vector3.Zero, Bending.Offset(Vector3.Zero, bend, 2f));
    }

    [Fact]
    public void TheSceneBend_PointsAlongTheWind()
    {
        var scene = TestHost.NewVm();
        for (int i = 0; i < 600; i++) scene.Advance(1f / 60f, Vector3.Zero);
        Assert.True(Vector3.Dot(scene.BendVector, scene.CurrentWind.Heading) > 0.05f);
    }
}

public class NormalMatrixTests
{
    private static Transform Squashed() => new() { Scale = new Vector3(1f, 3f, 1f), YawDegrees = 30f };

    [Fact]
    public void ANormal_StaysPerpendicularToTheSurface_WhenScaleIsNotUniform()
    {
        var t = Squashed();
        var tangent = new Vector3(1f, 1f, 0f);  // lies in the surface
        var normal = new Vector3(1f, -1f, 0f);  // perpendicular to it
        var movedTangent = tangent * new Matrix3(t.ToMatrix());
        var movedNormal = normal * t.NormalMatrix();
        Assert.Equal(0f, Vector3.Dot(movedTangent, movedNormal), 1e-4f);
    }

    [Fact]
    public void MultiplyingTheNormalByTheModel_IsWrongWhenScaleIsNotUniform()
    {
        var t = Squashed();
        var wrong = new Vector3(1f, -1f, 0f) * new Matrix3(t.ToMatrix());
        Assert.True(Math.Abs(Vector3.Dot(new Vector3(1f, 1f, 0f) * new Matrix3(t.ToMatrix()), wrong)) > 1f);
    }

    [Fact]
    public void ForARotationOnly_ItIsTheSameAsTheModel()
    {
        var t = new Transform { YawDegrees = 40f };
        var n = new Vector3(0.3f, 0.5f, 0.8f);
        var a = n * t.NormalMatrix();
        var b = n * new Matrix3(t.ToMatrix());
        Assert.Equal(b.X, a.X, 1e-5f); Assert.Equal(b.Y, a.Y, 1e-5f); Assert.Equal(b.Z, a.Z, 1e-5f);
    }
}
