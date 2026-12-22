using OpenTK.Mathematics;

namespace TreeMaker.Growth;

/// <summary>Directions on a cone around +Y. Shared by leaves (lesson 18) and pine branches (lesson 19).</summary>
public static class Cone
{
    // angle = degrees away from straight up (0 = up, 90 = flat); yaw = which way it leans, around Y.
    public static Vector3 Direction(float yawDegrees, float angleDegrees)
    {
        float yaw = MathHelper.DegreesToRadians(yawDegrees), a = MathHelper.DegreesToRadians(angleDegrees);
        return new Vector3(MathF.Sin(a) * MathF.Cos(yaw), MathF.Cos(a), MathF.Sin(a) * MathF.Sin(yaw));
    }
}
