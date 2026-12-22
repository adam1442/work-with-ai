namespace TreeMaker.Rendering;

/// <summary>GLSL sources kept in one place. Added in lesson 2.</summary>
internal static class Shaders
{
    // Lesson 41: the lean of a tree, shared by both vertex shaders. $$ = a doubled brace {{x}} is a C# hole; a single { is GLSL.
    private const string WindGlsl = """
        uniform vec3 uBend;    // how far the TOP of the tree leans (model space); (0,0,0) = straight
        uniform float uHeight; // height of the tree; 0 = this object does not sway
        vec3 sway(vec3 p)
        {
            float t = uHeight > 0.0 ? clamp(p.y / uHeight, 0.0, 1.0) : 0.0;
            return p + uBend * (t * t); // the same formula as Bending.Weight
        }
        """;

    public const string ColoredVertex = $$"""
        #version 330 core
        layout(location = 0) in vec3 aPos;
        layout(location = 1) in vec3 aColor;
        uniform mat4 uMvp;
        {{WindGlsl}}
        out vec3 vColor;
        void main()
        {
            vColor = aColor;
            gl_Position = vec4(sway(aPos), 1.0) * uMvp;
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
    public const string LitVertex = $$"""
        #version 330 core
        layout(location = 0) in vec3 aPos;
        layout(location = 1) in vec3 aNormal;
        layout(location = 2) in vec2 aUv;
        uniform mat4 uMvp;
        uniform mat3 uNormalMatrix; // lesson 41: inverse + transpose of the model's 3x3; right for any scale
        uniform float uTime;        // seconds of simulated time
        uniform float uFlutter;     // size of the leaf flutter; 0 = none
        {{WindGlsl}}
        out vec3 vNormal;
        out vec2 vUv;
        void main()
        {
            vUv = aUv; // the GPU interpolates it across each triangle
            vNormal = aNormal * uNormalMatrix; // the normal stays perpendicular to the surface
            vec3 flap = aNormal * sin(uTime * 7.0 + dot(aPos, vec3(1.7, 2.3, 1.1))) * uFlutter; // the phase comes from the place: neighbours differ
            gl_Position = vec4(sway(aPos) + flap, 1.0) * uMvp;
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

    // Lesson 51: the coloured shader again, but every instance brings its own model matrix (a mat4 input takes locations 2, 3, 4 and 5).
    public const string ColoredInstancedVertex = $$"""
        #version 330 core
        layout(location = 0) in vec3 aPos;
        layout(location = 1) in vec3 aColor;
        layout(location = 2) in mat4 aInstance; // OpenTK's rows arrive as GLSL columns: the matrix is transposed, so it multiplies from the LEFT
        uniform mat4 uMvp; // here view * projection only: the model matrix is aInstance
        {{WindGlsl}}
        out vec3 vColor;
        void main()
        {
            vColor = aColor;
            vec3 world = (aInstance * vec4(aPos, 1.0)).xyz + (sway(aPos) - aPos); // the wind blows in the world: add the lean AFTER the instance has turned the tree
            gl_Position = vec4(world, 1.0) * uMvp;
        }
        """;

    // Lesson 51: the lit shader with one matrix per instance (locations 3, 4, 5 and 6). It has no uNormalMatrix: rotation and uniform scale need none.
    public const string LitInstancedVertex = $$"""
        #version 330 core
        layout(location = 0) in vec3 aPos;
        layout(location = 1) in vec3 aNormal;
        layout(location = 2) in vec2 aUv;
        layout(location = 3) in mat4 aInstance;
        uniform mat4 uMvp;
        uniform float uTime;
        uniform float uFlutter;
        {{WindGlsl}}
        out vec3 vNormal;
        out vec2 vUv;
        void main()
        {
            vUv = aUv;
            vNormal = mat3(aInstance) * aNormal; // the fragment shader normalizes, so a uniform scale does no harm
            vec3 flap = aNormal * sin(uTime * 7.0 + dot(aPos, vec3(1.7, 2.3, 1.1))) * uFlutter;
            vec3 world = (aInstance * vec4(aPos + flap, 1.0)).xyz + (sway(aPos) - aPos);
            gl_Position = vec4(world, 1.0) * uMvp;
        }
        """;
}
