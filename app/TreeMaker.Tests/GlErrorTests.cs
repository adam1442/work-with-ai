using TreeMaker.Diagnostics;

namespace TreeMaker.Tests;

public class GlErrorTests
{
    [Theory]
    [InlineData(0x0000, "NO_ERROR")]
    [InlineData(0x0500, "INVALID_ENUM")]
    [InlineData(0x0501, "INVALID_VALUE")]
    [InlineData(0x0502, "INVALID_OPERATION")]
    [InlineData(0x0503, "STACK_OVERFLOW")]
    [InlineData(0x0504, "STACK_UNDERFLOW")]
    [InlineData(0x0505, "OUT_OF_MEMORY")]
    [InlineData(0x0506, "INVALID_FRAMEBUFFER_OPERATION")]
    public void EveryCodeInTheSpec_HasItsName(int code, string name) => Assert.StartsWith(name, GlError.Describe(code));

    [Fact]
    public void AnUnknownCode_IsShownInHex_NotHidden() => Assert.Equal("UNKNOWN (0x0507)", GlError.Describe(0x0507));
}
