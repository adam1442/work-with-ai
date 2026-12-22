using OpenTK.Mathematics;

namespace TreeMaker.Rendering;

// The viewport is drawn by OpenGL, so it cannot use XAML brushes. The same
// light/dark decision lives here as plain numbers, which also makes it testable.
public static class ScenePalette
{
    public static Vector3 Background(bool dark)
        => dark ? new Vector3(0.12f, 0.13f, 0.16f) : new Vector3(0.93f, 0.94f, 0.96f);
}
