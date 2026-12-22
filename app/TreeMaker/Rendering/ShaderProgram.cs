using System.Diagnostics;
using OpenTK.Graphics.OpenGL4;
using OpenTK.Mathematics;
using TreeMaker.Diagnostics;

namespace TreeMaker.Rendering;

/// <summary>Compiles + links a vertex/fragment shader pair and owns the GPU program handle.</summary>
public sealed class ShaderProgram : GpuResource
{
    private readonly int _handle;
    private readonly Dictionary<string, int> _locations = new(); // lesson 52: asking the driver for a name every frame is wasted work

    public ShaderProgram(string vertexSource, string fragmentSource) : base("program")
    {
        int vs = Compile(ShaderType.VertexShader, vertexSource);
        int fs = Compile(ShaderType.FragmentShader, fragmentSource);

        _handle = GL.CreateProgram();
        GL.AttachShader(_handle, vs);
        GL.AttachShader(_handle, fs);
        GL.LinkProgram(_handle);
        GL.GetProgram(_handle, GetProgramParameterName.LinkStatus, out int ok);
        if (ok == 0) throw new InvalidOperationException(GL.GetProgramInfoLog(_handle));

        GL.DetachShader(_handle, vs);
        GL.DetachShader(_handle, fs);
        GL.DeleteShader(vs);
        GL.DeleteShader(fs);
    }

    private static int Compile(ShaderType type, string source)
    {
        int shader = GL.CreateShader(type);
        GL.ShaderSource(shader, source);
        GL.CompileShader(shader);
        GL.GetShader(shader, ShaderParameter.CompileStatus, out int ok);
        if (ok == 0) throw new InvalidOperationException($"{type}: {GL.GetShaderInfoLog(shader)}");
        return shader;
    }

    public void Use() => GL.UseProgram(_handle);

    // Added in lesson 2. Call Use() first: glUniform* affects the CURRENT program.
    public void SetMatrix(string name, Matrix4 value)
    {
        int location = Location(name);
        GL.UniformMatrix4(location, true, ref value); // OpenTK is row-major, GLSL column-major
    }

    // Added in lesson 41: the normal matrix is 3x3.
    public void SetMatrix3(string name, Matrix3 value)
        => GL.UniformMatrix3(Location(name), true, ref value);

    // Added in lesson 4: for light direction and color.
    public void SetVector3(string name, Vector3 value)
        => GL.Uniform3(Location(name), value);

    // Added in lesson 24: switches and (lesson 25) texture units.
    public void SetInt(string name, int value)
        => GL.Uniform1(Location(name), value);

    public void SetFloat(string name, float value)
        => GL.Uniform1(Location(name), value);

    public void SetVector2(string name, Vector2 value)
        => GL.Uniform2(Location(name), value);

    // Lesson 52: GL ignores a call whose location is -1 (a misspelt name, or a uniform the compiler removed). Say so once, in Debug.
    private int Location(string name)
    {
        if (_locations.TryGetValue(name, out int location)) return location;
        location = GL.GetUniformLocation(_handle, name);
        if (location < 0) Debug.WriteLine($"Shader uniform \"{name}\" was not found: calls that set it are silently ignored.");
        return _locations[name] = location;
    }

    protected override void Release() => GL.DeleteProgram(_handle);
}
