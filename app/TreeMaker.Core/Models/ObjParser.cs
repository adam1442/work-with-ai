using System.Globalization;
using System.Text;
using OpenTK.Mathematics;

namespace TreeMaker.Models;

/// <summary>One corner of a face: indexes into the lists, 0-based. -1 = the file did not say. Added in lesson 42.</summary>
public readonly record struct ObjCorner(int Position, int Uv, int Normal);

public sealed record ObjData(IReadOnlyList<Vector3> Positions, IReadOnlyList<Vector2> Uvs, IReadOnlyList<Vector3> Normals, IReadOnlyList<ObjCorner[]> Faces);

/// <summary>Data or a message that names the line. A bad file is a result, not an exception (like LoadResult, lesson 36).</summary>
public sealed record ObjResult(ObjData? Data, string? Error)
{
    public static ObjResult Fail(int line, string message) => new(null, $"Line {line}: {message}");
}

/// <summary>Reads the text of a Wavefront .obj file: v, vt, vn and f. Everything else is skipped on purpose.</summary>
public static class ObjParser
{
    public static ObjResult Parse(string text)
    {
        var positions = new List<Vector3>(); var uvs = new List<Vector2>(); var normals = new List<Vector3>();
        var faces = new List<ObjCorner[]>(); var faceLines = new List<int>();
        foreach (var (number, line) in Lines(text))
        {
            var t = line.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries); // any run of spaces or tabs
            if (t.Length == 0) continue;
            switch (t[0])
            {
                case "v": if (!Floats(t, 3, out var p)) return ObjResult.Fail(number, "v needs 3 numbers."); positions.Add(new(p[0], p[1], p[2])); break; // a 4th number (w) is ignored
                case "vt": if (!Floats(t, 1, out var u)) return ObjResult.Fail(number, "vt needs a number."); uvs.Add(new(u[0], u.Length > 1 ? u[1] : 0f)); break; // v defaults to 0
                case "vn": if (!Floats(t, 3, out var n)) return ObjResult.Fail(number, "vn needs 3 numbers."); normals.Add(new(n[0], n[1], n[2])); break;
                case "f":
                    if (t.Length < 4) return ObjResult.Fail(number, "a face needs at least 3 corners.");
                    var corners = new ObjCorner[t.Length - 1];
                    for (int i = 1; i < t.Length; i++)
                        if (!Corner(t[i], positions.Count, uvs.Count, normals.Count, out corners[i - 1])) return ObjResult.Fail(number, $"bad face corner '{t[i]}'.");
                    faces.Add(corners); faceLines.Add(number);
                    break;
            }
        }
        for (int f = 0; f < faces.Count; f++) // positive numbers may point forward, so they are checked when the whole file is known
            foreach (var c in faces[f])
                if (c.Position >= positions.Count || c.Uv >= uvs.Count || c.Normal >= normals.Count)
                    return ObjResult.Fail(faceLines[f], "a face points past the end of a list.");
        return new ObjResult(new ObjData(positions, uvs, normals, faces), null);
    }

    private static bool Floats(string[] t, int min, out float[] values)
    {
        values = new float[Math.Max(0, t.Length - 1)];
        for (int i = 1; i < t.Length; i++)
            if (!float.TryParse(t[i], NumberStyles.Float, CultureInfo.InvariantCulture, out values[i - 1]) || !float.IsFinite(values[i - 1])) return false; // "1,5" and "NaN" are not numbers
        return values.Length >= min;
    }

    private static bool Corner(string token, int pCount, int uvCount, int nCount, out ObjCorner corner)
    {
        corner = default;
        var parts = token.Split('/');
        if (parts.Length > 3 || !Index(parts[0], pCount, out int p) || p < 0) return false; // the position is required
        int uv = -1, n = -1;
        if (parts.Length > 1 && parts[1].Length > 0 && !Index(parts[1], uvCount, out uv)) return false;
        if (parts.Length > 2 && parts[2].Length > 0 && !Index(parts[2], nCount, out n)) return false;
        corner = new ObjCorner(p, uv, n);
        return true;
    }

    // 1 = the first item; -1 = the item just above this line (counted back from NOW); 0 is not allowed.
    private static bool Index(string s, int count, out int index)
    {
        index = -1;
        if (!int.TryParse(s, NumberStyles.AllowLeadingSign, CultureInfo.InvariantCulture, out int i) || i == 0) return false;
        index = i > 0 ? i - 1 : count + i;
        return index >= 0;
    }

    // Comments are cut off, and a line that ends with \ continues on the next one. The number is the FIRST physical line.
    private static IEnumerable<(int Number, string Text)> Lines(string text)
    {
        var buffer = new StringBuilder();
        int first = 0, number = 0;
        foreach (var raw in text.Split('\n'))
        {
            number++;
            if (buffer.Length == 0) first = number;
            int hash = raw.IndexOf('#');
            var line = (hash >= 0 ? raw[..hash] : raw).TrimEnd('\r', ' ', '\t');
            if (line.EndsWith('\\')) { buffer.Append(line.AsSpan(0, line.Length - 1)).Append(' '); continue; }
            yield return (first, buffer.Append(line).ToString());
            buffer.Clear();
        }
        if (buffer.Length > 0) yield return (first, buffer.ToString());
    }
}
