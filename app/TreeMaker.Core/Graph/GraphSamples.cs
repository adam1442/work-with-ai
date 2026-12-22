namespace TreeMaker.Graph;

public static class GraphSamples
{
    // Depth = 2 + 3, Spread = 45. Something to look at when the editor opens.
    public static NodeGraph Tree()
    {
        var g = new NodeGraph();
        var two = g.AddNode(NodeTypes.Number, 2);
        var three = g.AddNode(NodeTypes.Number, 3);
        var add = g.AddNode(NodeTypes.Add);
        var spread = g.AddNode(NodeTypes.Number, 45);
        var output = g.AddNode(NodeTypes.Output);
        g.Connect(two.Id, 0, add.Id, 0);
        g.Connect(three.Id, 0, add.Id, 1);
        g.Connect(add.Id, 0, output.Id, 0);
        g.Connect(spread.Id, 0, output.Id, 1);
        return g;
    }
}
