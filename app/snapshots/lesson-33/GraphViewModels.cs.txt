using System.Collections.ObjectModel;
using System.ComponentModel;
using CommunityToolkit.Mvvm.ComponentModel;
using TreeMaker.Graph;

namespace TreeMaker.ViewModels;

/// <summary>One socket on a node. Plain: it never changes, only its position does (and that comes from the node). Added in lesson 31.</summary>
public sealed class PortViewModel(NodeViewModel node, PortDef def, int index, bool isInput)
{
    public NodeViewModel Node { get; } = node;
    public string Name { get; } = def.Name;
    public PortType Type { get; } = def.Type;
    public int Index { get; } = index;
    public bool IsInput { get; } = isInput;

    public Point2 Anchor => IsInput ? GraphGeometry.InputAnchor(Node.X, Node.Y, Index) : GraphGeometry.OutputAnchor(Node.X, Node.Y, Index);
}

public partial class NodeViewModel : ObservableObject
{
    public NodeViewModel(Node node, Point2 position)
    {
        Id = node.Id;
        Caption = node.Type == NodeTypes.Number ? $"Number = {node.Value:G}" : node.Type.Name;
        X = position.X;
        Y = position.Y;
        Inputs = node.Type.Inputs.Select((p, i) => new PortViewModel(this, p, i, isInput: true)).ToList();
        Outputs = node.Type.Outputs.Select((p, i) => new PortViewModel(this, p, i, isInput: false)).ToList();
    }

    public int Id { get; }
    public string Caption { get; }

    public void MoveBy(double dx, double dy) // never past the top-left corner of the canvas
    {
        X = Math.Max(0, X + dx);
        Y = Math.Max(0, Y + dy);
    }
    public IReadOnlyList<PortViewModel> Inputs { get; }
    public IReadOnlyList<PortViewModel> Outputs { get; }

    [ObservableProperty]
    public partial double X { get; set; } // canvas position; the View moves the node when it changes

    [ObservableProperty]
    public partial double Y { get; set; }
}

public partial class EdgeViewModel : ObservableObject
{
    public EdgeViewModel(PortViewModel from, PortViewModel to)
    {
        From = from;
        To = to;
        Refresh();
    }

    public PortViewModel From { get; }
    public PortViewModel To { get; }

    [ObservableProperty]
    public partial string PathData { get; set; } = ""; // the curve, as text; Path.Data converts it

    public bool Touches(NodeViewModel node) => From.Node == node || To.Node == node;

    public void Refresh() => PathData = GraphGeometry.Wire(From.Anchor, To.Anchor);
}

/// <summary>The editor's state. It owns the rules for what a mouse gesture means; the View only reports the gestures. Added in lesson 31, edited in 32.</summary>
public sealed partial class GraphViewModel : ObservableObject
{
    private readonly NodeGraph _graph;
    private PortViewModel? _wireStart; // the port a wire is being dragged from; null = no drag

    public ObservableCollection<NodeViewModel> Nodes { get; } = [];
    public ObservableCollection<EdgeViewModel> Edges { get; } = [];

    [ObservableProperty]
    public partial string Status { get; set; } = "Drag from a port to another port to connect them.";

    [ObservableProperty]
    public partial string PendingPath { get; set; } = GraphGeometry.NoWire; // the wire in the air

    public GraphViewModel(NodeGraph graph)
    {
        _graph = graph;
        var places = GraphLayout.Place(graph);
        foreach (var node in graph.Nodes)
        {
            var vm = new NodeViewModel(node, places[node.Id]);
            vm.PropertyChanged += OnNodePropertyChanged; // a moving node must drag its wires along
            Nodes.Add(vm);
        }
        foreach (var e in graph.Edges)
            Edges.Add(new EdgeViewModel(Nodes.Single(n => n.Id == e.FromNode).Outputs[e.FromPort], Nodes.Single(n => n.Id == e.ToNode).Inputs[e.ToPort]));
    }

    private void OnNodePropertyChanged(object? sender, PropertyChangedEventArgs e)
    {
        if (e.PropertyName is not (nameof(NodeViewModel.X) or nameof(NodeViewModel.Y))) return;
        foreach (var edge in Edges.Where(x => x.Touches((NodeViewModel)sender!))) edge.Refresh();
    }

    public bool TryConnect(PortViewModel a, PortViewModel b)
    {
        if (a.IsInput == b.IsInput) { Status = ConnectMessages.SameSide; return false; }
        var (from, to) = a.IsInput ? (b, a) : (a, b); // the user may drag in either direction
        var result = _graph.Connect(from.Node.Id, from.Index, to.Node.Id, to.Index); // the model decides; we only report
        Status = ConnectMessages.Describe(result);
        if (result != ConnectResult.Ok) return false;
        Edges.Add(new EdgeViewModel(from, to));
        return true;
    }

    public bool Disconnect(PortViewModel input)
    {
        var wire = Edges.FirstOrDefault(e => e.To == input);
        if (wire is null || !_graph.Disconnect(new Edge(wire.From.Node.Id, wire.From.Index, input.Node.Id, input.Index))) return false;
        Edges.Remove(wire);
        Status = "Wire removed.";
        return true;
    }

    public void BeginWire(PortViewModel start)
    {
        _wireStart = start;
        MoveWire(start.Anchor);
    }

    public void MoveWire(Point2 cursor)
    {
        if (_wireStart is not { } s) return;
        PendingPath = s.IsInput ? GraphGeometry.Wire(cursor, s.Anchor) : GraphGeometry.Wire(s.Anchor, cursor); // always drawn left-to-right in meaning
    }

    public bool EndWire(PortViewModel? target)
    {
        var start = _wireStart;
        _wireStart = null;
        PendingPath = GraphGeometry.NoWire;
        if (start is null) return false;
        if (target is null) { Status = ConnectMessages.Dropped; return false; }
        return TryConnect(start, target);
    }
}
