using TreeMaker.Growth;

namespace TreeMaker.Graph;

/// <summary>Runs the graph: every node once, producers before consumers. Added in lesson 30.</summary>
public static class GraphEvaluator
{
    public static Dictionary<(int Node, int Port), PortValue> Evaluate(NodeGraph graph)
    {
        var values = new Dictionary<(int Node, int Port), PortValue>();
        var order = GraphOrder.Sort(graph.Nodes, graph.Edges) ?? throw new InvalidOperationException("The graph has a cycle."); // Connect prevents it
        foreach (var node in order)
            if (node.Type.Compute is { } compute)
                values[(node.Id, 0)] = compute(node.Value, InputsOf(graph, node, values)); // one output per node, for now
        return values;
    }

    public static PortValue[] InputsOf(NodeGraph graph, Node node, Dictionary<(int Node, int Port), PortValue> values)
        => node.Type.Inputs.Select((port, i) =>
            graph.Edges.FirstOrDefault(e => e.ToNode == node.Id && e.ToPort == i) is { } wire
                ? values[(wire.FromNode, wire.FromPort)] // plugged: the producer ran earlier, thanks to the order
                : port.DefaultValue).ToArray();           // unplugged: the port's own default

    public static GrowthSettings ToSettings(NodeGraph graph)
    {
        var output = graph.Nodes.FirstOrDefault(n => n.Type == NodeTypes.Output);
        if (output is null) return new GrowthSettings();
        var inputs = InputsOf(graph, output, Evaluate(graph));
        return new GrowthSettings(MaxDepth: Math.Clamp((int)Math.Round(inputs[0].Number, MidpointRounding.AwayFromZero), 0, 7),
            SpreadDegrees: (float)Math.Clamp(inputs[1].Number, 10, 60)); // the same ranges as the sliders
    }
}
