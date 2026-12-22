using OpenTK.Mathematics;
using TreeMaker.Rendering;

namespace TreeMaker.Tests;

public class MaterialTests
{
    [Fact]
    public void EveryMaterial_HasAUniqueName_AValidCutoff_AndAPositiveScale()
    {
        Assert.Equal(Materials.All.Count, Materials.All.Select(m => m.Name).Distinct().Count());
        Assert.All(Materials.All, m =>
        {
            Assert.InRange(m.AlphaCutoff, 0f, 1f);
            Assert.True(m.Scale.X > 0f && m.Scale.Y > 0f);
        });
    }

    [Fact]
    public void EveryTextureKindExceptNone_HasAPicture_AndEveryMaterialsPictureExists()
    {
        foreach (var kind in Enum.GetValues<TextureKind>().Where(k => k != TextureKind.None))
            Assert.NotEmpty(ProceduralTextures.For(kind).Rgba);
        Assert.Throws<ArgumentOutOfRangeException>(() => ProceduralTextures.For(TextureKind.None));
        Assert.All(Materials.All.Where(m => m.Texture != TextureKind.None), m => ProceduralTextures.For(m.Texture));
    }

    [Fact]
    public void ACutoutMaterial_NeedsAPicture_BecauseAFlatColourHasNoAlphaToCut()
        => Assert.All(Materials.All.Where(m => m.AlphaCutoff > 0f), m => Assert.NotEqual(TextureKind.None, m.Texture));

    [Fact]
    public void Wireframe_DropsTheCutoff_ButOtherModesKeepIt_AndTheOriginalIsNotChanged()
    {
        var wire = Materials.Leaf.ForMode(RenderMode.Wireframe);
        Assert.Equal(0f, wire.AlphaCutoff);
        Assert.Equal(0.5f, Materials.Leaf.AlphaCutoff);          // 'with' made a copy
        Assert.Same(Materials.Leaf, Materials.Leaf.ForMode(RenderMode.Lit));
        Assert.Equal(Materials.Leaf.Texture, wire.Texture);
    }

    [Fact]
    public void TheDefaultScale_IsOne()
        => Assert.Equal(Vector2.One, Materials.Cube.Scale);
}
