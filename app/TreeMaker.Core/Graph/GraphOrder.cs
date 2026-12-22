namespace TreeMaker.Graph;

/// <summary>Which node must be computed before which. Added in lesson 30.</summary>
public static class GraphOrder
{
    // Kahn's algorithm: repeatedly take a node whose inputs are all done. Null = a cycle, so no order exists.
    public static IReadOnlyList<Node>? Sort(IReadOnlyList<Node> nodes, IEnumerable<Edge> edges)
    {
        var wires = edges.ToList();
        var byId = nodes.ToDictionary(n => n.Id);
        var waiting = nodes.ToDictionary(n => n.Id, n => wires.Count(e => e.ToNode == n.Id)); // wires whose source has not run yet
        var ready = new Queue<Node>(nodes.Where(n => waiting[n.Id] == 0));
        var order = new List<Node>();
        while (ready.TryDequeue(out var node))
        {
            order.Add(node);
            foreach (var e in wires.Where(e => e.FromNode == node.Id))
                if (--waiting[e.ToNode] == 0) ready.Enqueue(byId[e.ToNode]); // its last missing input just arrived
        }
        return order.Count == nodes.Count ? order : null; // someone is still waiting: they wait for each other
    }
}
