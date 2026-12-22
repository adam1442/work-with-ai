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
        uniform mat4 uMvp;
        uniform mat4 uModel;
        out vec3 vNormal;
        void main()
        {
            vNormal = aNormal * mat3(uModel); // rotate the normal with the object
            gl_Position = vec4(aPos, 1.0) * uMvp;
        }
        """;

    public const string LitFragment = """
        #version 330 core
        in vec3 vNormal;
        uniform vec3 uToLight;
        uniform vec3 uColor;
        out vec4 FragColor;
        void main()
        {
            vec3 n = normalize(vNormal);
            if (!gl_FrontFacing) n = -n; // seen from behind (a leaf card): flip the normal, so both sides are lit
            float diffuse = max(dot(n, uToLight), 0.0);
            FragColor = vec4(uColor * (0.25 + 0.75 * diffuse), 1.0); // 0.25 = ambient
        }
        """;
}
