# Lesson 1 snapshot

`/app/TreeMaker` holds the code as it is **after lesson 2**. The files here are the
lesson-1 versions of the files that lesson 2 changes or removes. They end in `.txt`
so they are never compiled by accident.

| File here | State in /app/TreeMaker after lesson 2 |
|---|---|
| `MainWindow.xaml.cs.txt` | rewritten (camera, grid, mouse input) |
| `TriangleRenderer.cs.txt` | deleted, replaced by `ColoredMesh` + `MeshFactory` + `Shaders` |
| *(not copied)* `ShaderProgram.cs` | identical, except lesson 2 adds `SetMatrix` (marked with a comment) and `using OpenTK.Mathematics;` |
| `MainWindow.xaml.txt` | lesson 2 adds `x:Name="Viewport"`, `Background="Transparent"` and 3 mouse events on the Grid |

Better than copying: tag the repo. `git tag lesson-1-done` after lesson 1,
then `git checkout lesson-1-done` shows the exact state.
