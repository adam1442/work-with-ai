using OpenTK.Graphics.OpenGL4;
using OpenTK.Mathematics;

namespace TreeMaker.Rendering;

/// <summary>Compiles + links a vertex/fragment shader pair and owns the GPU program handle.</summary>
public sealed class ShaderProgram : IDisposable
{
    private readonly int _handle;

    public ShaderProgram(string vertexSource, string fragmentSource)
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
        int location = GL.GetUniformLocation(_handle, name);
        GL.UniformMatrix4(location, true, ref value); // OpenTK is row-major, GLSL column-major
    }

    // Added in lesson 41: the normal matrix is 3x3.
    public void SetMatrix3(string name, Matrix3 value)
        => GL.UniformMatrix3(GL.GetUniformLocation(_handle, name), true, ref value);

    // Added in lesson 4: for light direction and color.
    public void SetVector3(string name, Vector3 value)
        => GL.Uniform3(GL.GetUniformLocation(_handle, name), value);

    // Added in lesson 24: switches and (lesson 25) texture units.
    public void SetInt(string name, int value)
        => GL.Uniform1(GL.GetUniformLocation(_handle, name), value);

    public void SetFloat(string name, float value)
        => GL.Uniform1(GL.GetUniformLocation(_handle, name), value);

    public void SetVector2(string name, Vector2 value)
        => GL.Uniform2(GL.GetUniformLocation(_handle, name), value);

    public void Dispose() => GL.DeleteProgram(_handle);
}
