namespace TreeMaker.Diagnostics;

/// <summary>Turns the number glGetError returns into words. Pure, so a test can check it; the GL call itself is in the WPF project. Added in lesson 52.</summary>
public static class GlError
{
    public static string Describe(int code) => code switch
    {
        0x0000 => "NO_ERROR",
        0x0500 => "INVALID_ENUM: an enum argument is not allowed in this call",
        0x0501 => "INVALID_VALUE: a number is out of range (a negative size? a texture unit that does not exist?)",
        0x0502 => "INVALID_OPERATION: not allowed in the current state (wrong program or VAO bound? no buffer bound?)",
        0x0503 => "STACK_OVERFLOW",
        0x0504 => "STACK_UNDERFLOW",
        0x0505 => "OUT_OF_MEMORY: after this the GL state is undefined",
        0x0506 => "INVALID_FRAMEBUFFER_OPERATION: the framebuffer is not complete",
        _ => $"UNKNOWN (0x{code:X4})"
    };
}
