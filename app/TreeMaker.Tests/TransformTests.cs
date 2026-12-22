using OpenTK.Mathematics;
using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class TransformTests
{
    [Fact]
    public void Default_IsIdentity() => Assert.Equal(Matrix4.Identity, new Transform().ToMatrix());

    [Fact]
    public void Translation_MovesAPoint()
    {
        var t = new Transform { Position = new(1f, 2f, 3f) };
        var p = new Vector4(0f, 0f, 0f, 1f) * t.ToMatrix();
        Assert.Equal(new Vector4(1f, 2f, 3f, 1f), p);
    }

    [Fact]
    public void ScaleHappensBeforeTranslation()
    {
        var t = new Transform { Scale = new(2f, 2f, 2f), Position = new(1f, 0f, 0f) };
        var p = new Vector4(1f, 0f, 0f, 1f) * t.ToMatrix();
        Assert.Equal(3f, p.X, 1e-5f); // 1*2 + 1. If translation came first: (1+1)*2 = 4.
    }

    [Fact]
    public void Yaw90_TurnsPlusXIntoMinusZ()
    {
        var t = new Transform { YawDegrees = 90f };
        var p = new Vector4(1f, 0f, 0f, 1f) * t.ToMatrix();
        Assert.Equal(0f, p.X, 1e-5f);
        Assert.Equal(-1f, p.Z, 1e-5f);
    }

    [Fact]
    public void ReversedOrder_GivesADifferentResult()
    {
        var s = Matrix4.CreateScale(2f);
        var t = Matrix4.CreateTranslation(1f, 0f, 0f);
        var p = new Vector4(1f, 0f, 0f, 1f);
        Assert.NotEqual((p * s * t).X, (p * t * s).X); // 3 vs 4
    }
}
