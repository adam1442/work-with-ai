namespace TreeMaker.Graph;

/// <summary>A first, automatic place for every node: left to right, a node always right of everything that feeds it. Added in lesson 31.</summary>
public static class GraphLayout
{
    public static Dictionary<int, int> Columns(NodeGraph graph)
    {
        var column = new Dictionary<int, int>();
        foreach (var node in GraphOrder.Sort(graph.Nodes, graph.Edges)!) // producers come first, so their columns are already known
            column[node.Id] = graph.Edges.Where(e => e.ToNode == node.Id).Select(e => column[e.FromNode] + 1).DefaultIfEmpty(0).Max();
        return column;
    }

    public static Dictionary<int, Point2> Place(NodeGraph graph)
    {
        var column = Columns(graph);
        var nextY = new Dictionary<int, double>(); // the next free height in each column
        var places = new Dictionary<int, Point2>();
        foreach (var node in graph.Nodes)
        {
            double y = nextY.GetValueOrDefault(column[node.Id]);
            places[node.Id] = new Point2(column[node.Id] * (GraphGeometry.NodeWidth + GraphGeometry.ColumnGap), y);
            nextY[column[node.Id]] = y + GraphGeometry.NodeHeight(node.Type) + GraphGeometry.RowGap;
        }
        return places;
    }
}
