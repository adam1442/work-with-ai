using OpenTK.Graphics.OpenGL4;
using TreeMaker.Diagnostics;

namespace TreeMaker.Rendering;

/// <summary>Uploads a TextureData to the GPU. Added in lesson 25. Create it only while the GL context is current.</summary>
public sealed class Texture2D : GpuResource
{
    private readonly int _handle;

    public Texture2D(TextureData data) : base("texture")
    {
        _handle = GL.GenTexture();
        GL.BindTexture(TextureTarget.Texture2D, _handle);
        GL.TexImage2D(TextureTarget.Texture2D, 0, PixelInternalFormat.Rgba8, data.Width, data.Height, 0,
            PixelFormat.Rgba, PixelType.UnsignedByte, data.Rgba);
        GL.GenerateMipmap(GenerateMipmapTarget.Texture2D); // the smaller copies; required by the min filter below
        GL.TexParameter(TextureTarget.Texture2D, TextureParameterName.TextureWrapS, (int)TextureWrapMode.Repeat);
        GL.TexParameter(TextureTarget.Texture2D, TextureParameterName.TextureWrapT, (int)TextureWrapMode.Repeat);
        GL.TexParameter(TextureTarget.Texture2D, TextureParameterName.TextureMinFilter, (int)TextureMinFilter.LinearMipmapLinear);
        GL.TexParameter(TextureTarget.Texture2D, TextureParameterName.TextureMagFilter, (int)TextureMagFilter.Linear);
    }

    public void Bind(int unit = 0)
    {
        GL.ActiveTexture(TextureUnit.Texture0 + unit); // pick the slot, then put the texture in it
        GL.BindTexture(TextureTarget.Texture2D, _handle);
    }

    protected override void Release() => GL.DeleteTexture(_handle);
}
