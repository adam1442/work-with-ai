namespace TreeMaker.Rendering;

/// <summary>GLSL sources kept in one place. Added in lesson 2.</summary>
internal static class Shaders
{
    public const string ColoredVertex = """
        #version 330 core
        layout(location = 0) in vec3 aPos;
        layout(location = 1) in vec3 aColor;
        uniform mat4 uMvp;
        out vec3 vColor;
        void main()
        {
            vColor = aColor;
            gl_Position = vec4(aPos, 1.0) * uMvp;
        }
        """;

    public const string ColoredFragment = """
        #version 330 core
        in vec3 vColor;
        out vec4 FragColor;
        void main()
        {
            FragColor = vec4(vColor, 1.0);
        }
        """;

    // Lesson 4: a light that comes from one direction (uToLight points TOWARD the light).
    public const string LitVertex = """
        #version 330 core
        layout(location = 0) in vec3 aPos;
        layout(location = 1) in vec3 aNormal;
        layout(location = 2) in vec2 aUv;
        uniform mat4 uMvp;
        uniform mat4 uModel;
        out vec3 vNormal;
        out vec2 vUv;
        void main()
        {
            vUv = aUv; // the GPU interpolates it across each triangle
            vNormal = aNormal * mat3(uModel); // rotate the normal with the object
            gl_Position = vec4(aPos, 1.0) * uMvp;
        }
        """;

    public const string LitFragment = """
        #version 330 core
        in vec3 vNormal;
        in vec2 vUv;
        uniform vec3 uToLight;
        uniform vec3 uColor;
        uniform int uMode;   // 0 lit, 1 unlit, 2 normals, 3 uv: see RenderModes.ShaderCode
        uniform sampler2D uTex; // the picture, read from texture unit 0
        uniform int uUseTex;    // 1: colour from the picture; 0: the flat uColor
        uniform vec2 uUvScale;  // 3 = repeat the picture three times
        uniform float uCutoff;  // pixels with alpha below this are not drawn at all (0 = keep everything)
        out vec4 FragColor;
        void main()
        {
            vec3 n = normalize(vNormal);
            if (!gl_FrontFacing) n = -n; // seen from behind (a leaf card): flip the normal, so both sides are lit
            float diffuse = max(dot(n, uToLight), 0.0);
            vec4 tex = uUseTex == 1 ? texture(uTex, vUv * uUvScale) : vec4(uColor, 1.0);
            if (tex.a < uCutoff) discard; // cutout: no colour and no depth, as if the pixel were not there
            vec3 baseColor = tex.rgb;
            if (uMode == 2) { FragColor = vec4(n * 0.5 + 0.5, 1.0); return; } // -1..1 becomes 0..1: a colour you can see
            if (uMode == 3) { FragColor = vec4(vUv, 0.0, 1.0); return; }     // u red, v green
            float light = uMode == 1 ? 1.0 : 0.25 + 0.75 * diffuse; // unlit: the picture's own colour, no shading
            FragColor = vec4(baseColor * light, 1.0); // 0.25 = ambient
        }
        """;
}
