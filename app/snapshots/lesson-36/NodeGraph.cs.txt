namespace TreeMaker.Graph;

/// <summary>One box in the graph. A value: to "change" it, replace it (see SetValue). Added in lesson 29.</summary>
public sealed record Node(int Id, NodeType Type, double Value = 0);

/// <summary>A wire from an output port to an input port. Ports are named by (node id, index), not by object reference.</summary>
public sealed record Edge(int FromNode, int FromPort, int ToNode, int ToPort);

public enum ConnectResult { Ok, UnknownPort, SameNode, TypeMismatch, InputTaken, WouldCreateCycle }

/// <summary>The only place that may add an edge, so the only place that has to check the rules.</summary>
public sealed class NodeGraph
{
    private readonly List<Node> _nodes = [];
    private readonly List<Edge> _edges = [];
    private int _nextId = 1;

    public IReadOnlyList<Node> Nodes => _nodes;
    public IReadOnlyList<Edge> Edges => _edges;

    public Node AddNode(NodeType type, double value = 0)
    {
        var node = new Node(_nextId++, type, value); // ids are never reused, even after RemoveNode
        _nodes.Add(node);
        return node;
    }

    /// <summary>Put back a node that already has an id (loading a file, lesson 36). False if the id is invalid or taken.</summary>
    public bool Restore(Node node)
    {
        if (node.Id < 1 || Find(node.Id) is not null) return false;
        _nodes.Add(node);
        _nextId = Math.Max(_nextId, node.Id + 1); // later AddNode calls must not reuse a loaded id
        return true;
    }

    public Node? Find(int id) => _nodes.Find(n => n.Id == id);

    public void SetValue(int id, double value)
    {
        int i = _nodes.FindIndex(n => n.Id == id);
        if (i >= 0) _nodes[i] = _nodes[i] with { Value = value }; // same id, so the edges still point at it
    }

    /// <summary>Would this wire be accepted? Answers without changing anything. Added in lesson 34.</summary>
    public ConnectResult Check(int fromNode, int fromPort, int toNode, int toPort)
    {
        var from = Find(fromNode)?.Type.Outputs.ElementAtOrDefault(fromPort); // an OUTPUT port: the direction is in the parameters
        var to = Find(toNode)?.Type.Inputs.ElementAtOrDefault(toPort);        // an INPUT port
        if (from is null || to is null) return ConnectResult.UnknownPort;
        if (fromNode == toNode) return ConnectResult.SameNode;
        if (from.Type != to.Type) return ConnectResult.TypeMismatch;
        if (_edges.Any(e => e.ToNode == toNode && e.ToPort == toPort)) return ConnectResult.InputTaken; // one wire per input; an output may fan out
        var edge = new Edge(fromNode, fromPort, toNode, toPort);
        if (GraphOrder.Sort(_nodes, _edges.Append(edge)) is null) return ConnectResult.WouldCreateCycle; // would the graph still have an order?
        return ConnectResult.Ok;
    }

    public ConnectResult Connect(int fromNode, int fromPort, int toNode, int toPort)
    {
        var result = Check(fromNode, fromPort, toNode, toPort);
        if (result == ConnectResult.Ok) _edges.Add(new Edge(fromNode, fromPort, toNode, toPort));
        return result;
    }

    public bool Disconnect(Edge edge) => _edges.Remove(edge); // records compare by value

    public bool RemoveNode(int id)
    {
        _edges.RemoveAll(e => e.FromNode == id || e.ToNode == id); // no wire may outlive its node
        return _nodes.RemoveAll(n => n.Id == id) > 0;
    }
}
