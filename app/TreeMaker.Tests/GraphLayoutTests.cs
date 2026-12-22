using System.Globalization;
using TreeMaker.Graph;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

public class GraphLayoutTests
{
    [Fact]
    public void Columns_AreTheLongestPathFromASource()
    {
        var g = GraphSamples.Tree();
        Assert.Equal([0, 0, 1, 0, 2], g.Nodes.Select(n => GraphLayout.Columns(g)[n.Id]));
    }

    [Fact]
    public void AShortcut_DoesNotPullANodeLeft()
    {
        var g = new NodeGraph();
        var a = g.AddNode(NodeTypes.Number);
        var b = g.AddNode(NodeTypes.Add);
        var c = g.AddNode(NodeTypes.Add);
        Assert.Equal(ConnectResult.Ok, g.Connect(a.Id, 0, b.Id, 0));
        Assert.Equal(ConnectResult.Ok, g.Connect(b.Id, 0, c.Id, 0));
        Assert.Equal(ConnectResult.Ok, g.Connect(a.Id, 0, c.Id, 1)); // a -> c directly, although a -> b -> c is longer
        Assert.Equal(2, GraphLayout.Columns(g)[c.Id]);
    }

    [Fact]
    public void Place_NeverOverlapsTwoNodes()
    {
        var g = GraphSamples.Tree();
        foreach (var t in NodeTypes.All) g.AddNode(t);
        var p = GraphLayout.Place(g);
        foreach (var a in g.Nodes)
            foreach (var b in g.Nodes.Where(b => b.Id > a.Id))
            {
                bool apartX = Math.Abs(p[a.Id].X - p[b.Id].X) >= GraphGeometry.NodeWidth;
                bool apartY = p[a.Id].Y + GraphGeometry.NodeHeight(a.Type) <= p[b.Id].Y || p[b.Id].Y + GraphGeometry.NodeHeight(b.Type) <= p[a.Id].Y;
                Assert.True(apartX || apartY, $"{a.Id} and {b.Id} overlap");
            }
    }

    [Fact]
    public void EveryPortAnchor_SitsOnTheNodeBorder_InsideItsHeight()
    {
        foreach (var t in NodeTypes.All)
        {
            for (int i = 0; i < t.Inputs.Count; i++)
            {
                var a = GraphGeometry.InputAnchor(10, 20, i);
                Assert.Equal(10, a.X);
                Assert.InRange(a.Y, 20 + GraphGeometry.HeaderHeight, 20 + GraphGeometry.NodeHeight(t));
            }
            for (int i = 0; i < t.Outputs.Count; i++)
                Assert.Equal(10 + GraphGeometry.NodeWidth, GraphGeometry.OutputAnchor(10, 20, i).X);
        }
    }

    [Fact]
    public void Wire_StartsAndEndsAtTheAnchors_WhateverTheCulture()
    {
        var comma = (CultureInfo)CultureInfo.InvariantCulture.Clone();
        comma.NumberFormat.NumberDecimalSeparator = ","; // like de-DE or fa-IR, without needing ICU on the test machine
        var old = CultureInfo.CurrentCulture;
        try
        {
            CultureInfo.CurrentCulture = comma;
            var path = GraphGeometry.Wire(new Point2(1.5, 2.5), new Point2(100.25, 40));
            Assert.StartsWith("M 1.5,2.5 C ", path);
            Assert.EndsWith(" 100.25,40", path);
        }
        finally { CultureInfo.CurrentCulture = old; }
    }

    [Fact]
    public void TheViewModel_HasOneNodePerNode_OneWirePerEdge_AndEachWireEndsAtItsPorts()
    {
        var g = GraphSamples.Tree();
        var vm = new GraphViewModel(g);
        Assert.Equal(g.Nodes.Count, vm.Nodes.Count);
        Assert.Equal(g.Edges.Count, vm.Edges.Count);
        foreach (var e in vm.Edges)
            Assert.EndsWith($" {e.To.Anchor.X},{e.To.Anchor.Y}", e.PathData);
    }

    [Fact]
    public void MovingANode_BendsTheWiresAttachedToIt_AndOnlyThose()
    {
        var vm = new GraphViewModel(GraphSamples.Tree());
        var add = vm.Nodes.Single(n => n.Caption == "Add");
        var before = vm.Edges.ToDictionary(e => e, e => e.PathData);
        add.X += 30;
        foreach (var e in vm.Edges)
            Assert.Equal(!e.Touches(add), before[e] == e.PathData);
    }
}
