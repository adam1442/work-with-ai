using System.Globalization;
using OpenTK.Mathematics;
using TreeMaker.Models;

namespace TreeMaker.Tests;

public class ObjParserTests
{
    private const string Square = "# a square\nv 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nvt 0 0\nvt 1 0\nvt 1 1\nvt 0 1\nvn 0 0 1\nf 1/1/1 2/2/1 3/3/1 4/4/1\n";

    private static ObjData Ok(string text)
    {
        var r = ObjParser.Parse(text);
        Assert.Null(r.Error);
        return r.Data!;
    }

    private static string Err(string text) => ObjParser.Parse(text).Error!;

    [Fact]
    public void ASquare_HasFourPositions_AndOneFaceWithFourCorners()
    {
        var d = Ok(Square);
        Assert.Equal(4, d.Positions.Count);
        Assert.Equal(new Vector3(1f, 1f, 0f), d.Positions[2]);
        Assert.Equal(4, Assert.Single(d.Faces).Length); // a quad stays a quad: cutting into triangles is lesson 43's job
        Assert.Equal(new ObjCorner(2, 2, 0), d.Faces[0][2]); // "3/3/1" is 1-based in the file, 0-based here
    }

    [Theory]
    [InlineData("f 1 2 3", 0, -1, -1)]
    [InlineData("f 1/1 2/1 3/1", 0, 0, -1)]
    [InlineData("f 1//1 2//1 3//1", 0, -1, 0)]
    [InlineData("f 1/1/1 2/1/1 3/1/1", 0, 0, 0)]
    public void TheFourFaceForms_AreRead(string face, int p, int uv, int n)
    {
        var d = Ok("v 0 0 0\nv 1 0 0\nv 0 1 0\nvt 0 0\nvn 0 0 1\n" + face);
        Assert.Equal(new ObjCorner(p, uv, n), d.Faces[0][0]);
    }

    [Fact]
    public void NegativeNumbers_CountBackFromTheFace()
    {
        var d = Ok("v 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nf -4 -3 -2\nf -3 -2 -1");
        Assert.Equal([0, 1, 2], d.Faces[0].Select(c => c.Position));
        Assert.Equal([1, 2, 3], d.Faces[1].Select(c => c.Position));
    }

    [Fact]
    public void ADecimalComma_IsNotUsed_EvenInAFrenchLikeCulture()
    {
        var old = CultureInfo.CurrentCulture;
        var comma = (CultureInfo)CultureInfo.InvariantCulture.Clone();
        comma.NumberFormat.NumberDecimalSeparator = ","; // a made-up culture: no dependence on ICU
        try
        {
            CultureInfo.CurrentCulture = comma;
            Assert.Equal(1.5f, Ok("v 1.5 0 0").Positions[0].X);
            Assert.Contains("Line 1", Err("v 1,5 0 0"));
        }
        finally { CultureInfo.CurrentCulture = old; }
    }

    [Fact]
    public void Comments_UnknownKeywords_BlankLinesAndWindowsLineEndings_AreFine()
    {
        var d = Ok("# hi\r\no tree\r\n\r\ng leaves\r\ns off\r\nmtllib a.mtl\r\nusemtl bark\r\nv 1 2 3  # trailing comment\r\nv\t4 5 6\r\n");
        Assert.Equal(2, d.Positions.Count);
        Assert.Equal(new Vector3(4f, 5f, 6f), d.Positions[1]);
    }

    [Fact]
    public void ABackslash_ContinuesTheLine_AndErrorsNameTheFirstLine()
    {
        var d = Ok("v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 \\\n 2 \\\n 3\n");
        Assert.Equal(3, d.Faces[0].Length);
        Assert.StartsWith("Line 3:", Err("# c\nv 0 0 0\nv 1 \\\n 2")); // "v 1 2": two numbers, on lines 3 and 4
    }

    [Theory]
    [InlineData("v 1 2", "Line 1")]
    [InlineData("v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2", "Line 4")]
    [InlineData("v 0 0 0\nv 1 0 0\nv 0 1 0\nf 0 1 2", "Line 4")]
    [InlineData("v 0 0 0\nf -2 1 1", "Line 2")]
    [InlineData("v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 4", "Line 4")]
    [InlineData("v NaN 0 0", "Line 1")]
    [InlineData("v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1/x 2 3", "Line 4")]
    public void ABadFile_ReturnsAMessageWithTheLine(string text, string expectedStart)
        => Assert.StartsWith(expectedStart, Err(text));

    [Fact]
    public void IndexZero_IsRejectedAsABadCorner_BecauseNumbersStartAtOne()
        => Assert.Equal("Line 4: bad face corner '0'.", Err("v 0 0 0\nv 1 0 0\nv 0 1 0\nf 0 1 2"));

    [Fact]
    public void AForwardReference_IsAllowed_BecauseNumbersAreGlobal()
        => Assert.Equal(3, Ok("f 1 2 3\nv 0 0 0\nv 1 0 0\nv 0 1 0").Faces[0].Length);

    [Fact]
    public void AVtWithOnlyU_GetsVEqualZero_AndAFourthNumberOfVIsIgnored()
    {
        var d = Ok("vt 0.25\nv 1 2 3 1");
        Assert.Equal(new Vector2(0.25f, 0f), d.Uvs[0]);
        Assert.Equal(new Vector3(1f, 2f, 3f), d.Positions[0]);
    }
}
