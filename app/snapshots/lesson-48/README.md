# Snapshot: ShaderProgram.cs as it was at the end of lesson 48

Lesson 52 replaced `GL.GetUniformLocation(_handle, name)` in every setter with a cached `Location(name)`.
Lesson 41 shows the old line (`GL.UniformMatrix3(GL.GetUniformLocation(...))`), so this copy keeps it checkable (`tools/check-site.mjs`).
Not part of the build (the `.txt` suffix).
