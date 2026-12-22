using System.Diagnostics;
using OpenTK.Graphics.OpenGL4;
using TreeMaker.Diagnostics;

namespace TreeMaker.Rendering;

/// <summary>Asks OpenGL what went wrong, in Debug builds only. Added in lesson 52.</summary>
internal static class GlCheck
{
    [Conditional("DEBUG")] // in a Release build the call, and its argument, are not compiled at all
    public static void Errors(string where)
    {
        ErrorCode code;
        while ((code = GL.GetError()) != ErrorCode.NoError) // several flags can be set: read until it says NoError
            Debug.WriteLine($"GL error after {where}: {GlError.Describe((int)code)}");
    }
}
