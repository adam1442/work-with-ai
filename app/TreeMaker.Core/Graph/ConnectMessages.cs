namespace TreeMaker.Graph;

/// <summary>What to tell the user when a wire is refused. Text lives here, not in NodeGraph. Added in lesson 32.</summary>
public static class ConnectMessages
{
    public const string SameSide = "Connect an output port to an input port.";
    public const string Dropped = "The wire was dropped on nothing.";

    public static string Describe(ConnectResult result) => result switch
    {
        ConnectResult.Ok => "Connected.",
        ConnectResult.UnknownPort => "That port does not exist.",
        ConnectResult.SameNode => "A node cannot feed itself.",
        ConnectResult.TypeMismatch => "These ports carry different kinds of values.",
        ConnectResult.InputTaken => "That input already has a wire. Double-click it to remove the wire.",
        ConnectResult.WouldCreateCycle => "That wire would make a loop.",
        _ => throw new ArgumentOutOfRangeException(nameof(result)), // a new ConnectResult without a message fails a test, not the user
    };
}
