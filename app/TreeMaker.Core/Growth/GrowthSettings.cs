namespace TreeMaker.Growth;

/// <summary>The numbers that decide the shape of a tree. Plain data: no behaviour, no GL. Added in lesson 16.</summary>
public sealed record GrowthSettings(
    int MaxDepth = 4,           // 0 = only the trunk
    int Children = 2,           // branches born at the end of each branch
    float TrunkLength = 1.5f,
    float LengthFactor = 0.7f,  // each generation is this much shorter
    float SpreadDegrees = 30f,  // angle between a child and its parent
    int Seed = 0,               // same seed + same settings = same tree
    float Jitter = 0f,          // 0 = perfectly regular; 1 = spread and length vary by up to 100% / 50%
    int LeavesPerTip = 3,       // leaf cards on the end of every tip branch; 0 = bare tree
    float LeafSize = 0.3f);     // side length of one square card
