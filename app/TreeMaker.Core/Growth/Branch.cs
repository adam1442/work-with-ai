using OpenTK.Mathematics;

namespace TreeMaker.Growth;

/// <summary>One straight piece of the tree: where it starts, where it ends and how many forks it is away from the trunk. Added in lesson 16.</summary>
public readonly record struct Branch(Vector3 Start, Vector3 End, int Depth);
