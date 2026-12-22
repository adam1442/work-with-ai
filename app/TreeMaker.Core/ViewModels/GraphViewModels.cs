using System.Collections.ObjectModel;
using System.ComponentModel;
using System.Text;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using TreeMaker.Graph;
using TreeMaker.Persistence;
using TreeMaker.Undo;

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
        _typeName = node.Type.Name;
        IsNumber = node.Type == NodeTypes.Number;
        Value = node.Value;
        X = position.X;
        Y = position.Y;
        Inputs = node.Type.Inputs.Select((p, i) => new PortViewModel(this, p, i, isInput: true)).ToList();
        Outputs = node.Type.Outputs.Select((p, i) => new PortViewModel(this, p, i, isInput: false)).ToList();
    }

    private readonly string _typeName;

    public int Id { get; }
    public bool IsNumber { get; } // only a Number node has a value to edit
    public string Caption => IsNumber ? $"Number = {Value:G}" : _typeName;

    [ObservableProperty]
    [NotifyPropertyChangedFor(nameof(Caption))]
    public partial double Value { get; set; }

    public Point2 Moved(double dx, double dy) => new(Math.Max(0, X + dx), Math.Max(0, Y + dy)); // never past the top-left corner
    public void MoveBy(double dx, double dy) => PlaceAt(Moved(dx, dy));
    public void PlaceAt(Point2 place) { X = place.X; Y = place.Y; }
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
    private NodeGraph _graph; // replaced when a file is loaded
    private readonly GraphStorage? _storage;
    private readonly SceneViewModel? _scene; // who receives Apply; null = an editor with no scene (tests, previews)
    private readonly UndoStack _history = new(); // one history per editor (lesson 34)
    private PortViewModel? _wireStart; // the port a wire is being dragged from; null = no drag

    public ObservableCollection<NodeViewModel> Nodes { get; } = [];
    public ObservableCollection<EdgeViewModel> Edges { get; } = [];

    [ObservableProperty]
    public partial string Status { get; set; } = "Drag from a port to another port to connect them.";

    [ObservableProperty]
    public partial string PendingPath { get; set; } = GraphGeometry.NoWire; // the wire in the air

    public GraphViewModel(NodeGraph graph, GraphStorage? storage = null, SceneViewModel? scene = null) // no storage = a graph that cannot be saved (tests, previews)
    {
        (_graph, _storage, _scene) = (graph, storage, scene);
        Show(graph, GraphLayout.Place(graph));
        _history.Changed += (_, _) => { UndoCommand.NotifyCanExecuteChanged(); RedoCommand.NotifyCanExecuteChanged(); };
    }

    private void Show(NodeGraph graph, IReadOnlyDictionary<int, Point2> places) // (re)build the view from a model
    {
        Nodes.Clear();
        Edges.Clear();
        foreach (var node in graph.Nodes)
        {
            var vm = new NodeViewModel(node, places[node.Id]);
            vm.PropertyChanged += OnNodePropertyChanged; // a moving node must drag its wires along
            Nodes.Add(vm);
        }
        foreach (var e in graph.Edges)
            Edges.Add(new EdgeViewModel(Nodes.Single(n => n.Id == e.FromNode).Outputs[e.FromPort], Nodes.Single(n => n.Id == e.ToNode).Inputs[e.ToPort]));
    }

    [RelayCommand]
    private void ApplyToScene()
    {
        if (_scene is null) return;
        _scene.Apply(GraphEvaluator.ToSettings(_graph)); // the same ranges as the sliders: ToSettings clamps
        Status = "Applied to the scene.";
    }

    public string ToJson() => GraphFile.Write(_graph, Nodes.ToDictionary(n => n.Id, n => new Point2(n.X, n.Y)));

    public bool TryLoad(string json)
    {
        var result = GraphFile.Read(json); // everything is checked BEFORE we touch the editor
        if (result.Graph is null) { Status = result.Error!; return false; }
        (_graph, _wireStart) = (result.Graph, null);
        Show(_graph, result.Places);
        _history.Clear();
        Status = "Loaded.";
        return true;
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
        var result = _graph.Check(from.Node.Id, from.Index, to.Node.Id, to.Index); // ask first: nothing changes yet
        Status = ConnectMessages.Describe(result);
        if (result != ConnectResult.Ok) return false; // a refused wire is not an action: nothing to undo
        _history.Execute(new UndoableCommand("Connect", () => AddWire(from, to), () => RemoveWire(from, to)));
        return true;
    }

    public bool Disconnect(PortViewModel input)
    {
        var wire = Edges.FirstOrDefault(e => e.To == input);
        if (wire is null) return false;
        var (from, to) = (wire.From, wire.To);
        _history.Execute(new UndoableCommand("Disconnect", () => RemoveWire(from, to), () => AddWire(from, to))); // the opposite pair
        Status = "Wire removed.";
        return true;
    }

    private void AddWire(PortViewModel from, PortViewModel to) // the one place that adds a wire to model AND view
    {
        var result = _graph.Connect(from.Node.Id, from.Index, to.Node.Id, to.Index);
        if (result != ConnectResult.Ok) throw new InvalidOperationException($"Replaying a wire failed: {result}."); // history and model disagree: a bug
        Edges.Add(new EdgeViewModel(from, to));
    }

    private void RemoveWire(PortViewModel from, PortViewModel to)
    {
        _graph.Disconnect(new Edge(from.Node.Id, from.Index, to.Node.Id, to.Index));
        Edges.Remove(Edges.First(e => e.From == from && e.To == to));
    }

    public void MoveNode(NodeViewModel node, double dx, double dy)
    {
        var (from, to) = (new Point2(node.X, node.Y), node.Moved(dx, dy)); // absolute places, not the delta
        if (to == from) return; // pushed against the corner: nothing happened, so nothing to undo
        _history.Execute(new PropertyEdit<Point2>("Move node", node, node.PlaceAt, from, to));
    }

    public void SetValue(NodeViewModel node, double value)
    {
        if (!node.IsNumber || node.Value == value) return; // the Slider also reports changes WE make (Undo): ignore echoes
        _history.Execute(new PropertyEdit<double>("Change value", node, v => ApplyValue(node, v), node.Value, value));
    }

    private void ApplyValue(NodeViewModel node, double value)
    {
        _graph.SetValue(node.Id, value);
        node.Value = value;
    }

    public void EndGesture() => _history.Seal(); // the View calls this when the mouse is released

    [RelayCommand]
    private async Task SaveAsync(CancellationToken ct)
    {
        if (_storage is null) return;
        try
        {
            Status = "Saving...";
            await _storage.SaveAsync(ToJson(), ct); // the text is made NOW; edits while the disk works do not leak into the file
            Status = "Saved."; // still on the UI thread here: this ViewModel does not use ConfigureAwait(false)
        }
        catch (OperationCanceledException) { Status = "Save cancelled. The old file is untouched."; }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { Status = $"Could not save: {e.Message}"; }
    }

    [RelayCommand]
    private async Task OpenAsync(CancellationToken ct)
    {
        if (_storage is null) return;
        try
        {
            Status = "Opening...";
            string? json = await _storage.ReadAsync(ct);
            if (json is null) Status = "No saved graph yet.";
            else TryLoad(json); // sets its own Status, good or bad
        }
        catch (OperationCanceledException) { Status = "Open cancelled."; }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException or DecoderFallbackException) { Status = $"Could not open: {e.Message}"; }
    }

    [RelayCommand]
    private void Cancel()
    {
        SaveCommand.Cancel(); // each one only signals ITS token; a command that is not running ignores it
        OpenCommand.Cancel();
    }

    public bool CanUndo => _history.CanUndo;
    public bool CanRedo => _history.CanRedo;

    [RelayCommand(CanExecute = nameof(CanUndo))]
    private void Undo()
    {
        string? name = _history.UndoName;
        if (_history.Undo()) Status = $"Undone: {name}";
    }

    [RelayCommand(CanExecute = nameof(CanRedo))]
    private void Redo()
    {
        string? name = _history.RedoName;
        if (_history.Redo()) Status = $"Redone: {name}";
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
