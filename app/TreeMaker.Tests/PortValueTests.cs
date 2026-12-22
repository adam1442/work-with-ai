using OpenTK.Mathematics;
using TreeMaker.Graph;

namespace TreeMaker.Tests;

public class PortValueTests
{
    [Fact]
    public void AUnion_HoldsOneCaseAtATime_AndAMatchSeesWhich()
    {
        PortValue a = 2.5;                    // a double converts implicitly
        PortValue b = new Vector3(1, 2, 3);   // so does a Vector3
        Assert.Equal("number", a switch { double => "number", Vector3 => "vector" });
        Assert.Equal("vector", b switch { double => "number", Vector3 => "vector" });
        Assert.Equal(2.5, a.Number);
        Assert.Equal(new Vector3(1, 2, 3), b.Vector);
    }

    [Fact]
    public void AskingForTheWrongCase_IsALoudBug_NotASilentZero()
    {
        PortValue number = 1;
        PortValue vector = Vector3.One;
        Assert.Throws<InvalidOperationException>(() => number.Vector);
        Assert.Throws<InvalidOperationException>(() => vector.Number);
    }

    [Fact]
    public void ToString_ShowsTheCase()
    {
        Assert.Equal("1.5", new PortValue(1.5).ToString());
        Assert.Equal("(1, 2, 3)", new PortValue(new Vector3(1, 2, 3)).ToString());
    }

    [Fact]
    public void Evaluate_CarriesAVectorThroughTheGraph_AndBackToANumber()
    {
        var g = new NodeGraph();
        var xs = new[] { g.AddNode(NodeTypes.Number, 1), g.AddNode(NodeTypes.Number, 2), g.AddNode(NodeTypes.Number, 2) };
        var vector = g.AddNode(NodeTypes.Vector);
        var length = g.AddNode(NodeTypes.Length);
        for (int i = 0; i < 3; i++) Assert.Equal(ConnectResult.Ok, g.Connect(xs[i].Id, 0, vector.Id, i));
        Assert.Equal(ConnectResult.Ok, g.Connect(vector.Id, 0, length.Id, 0));
        var values = GraphEvaluator.Evaluate(g);
        Assert.Equal(new Vector3(1, 2, 2), values[(vector.Id, 0)].Vector);
        Assert.Equal(3, values[(length.Id, 0)].Number, 1e-6);
    }

    [Fact]
    public void ANumberCannotFeedAVectorInput_AndTheOtherWayRound()
    {
        var g = new NodeGraph();
        var number = g.AddNode(NodeTypes.Number);
        var vector = g.AddNode(NodeTypes.Vector);
        var length = g.AddNode(NodeTypes.Length);
        var add = g.AddNode(NodeTypes.Add);
        Assert.Equal(ConnectResult.TypeMismatch, g.Connect(number.Id, 0, length.Id, 0));
        Assert.Equal(ConnectResult.TypeMismatch, g.Connect(vector.Id, 0, add.Id, 0));
    }

    [Fact]
    public void UnpluggedPorts_ReadTheirDefault_AVectorPortFillsAllThreeComponents()
    {
        var g = new NodeGraph();
        var length = g.AddNode(NodeTypes.Length);
        var vector = g.AddNode(NodeTypes.Vector);
        var values = GraphEvaluator.Evaluate(g);
        Assert.Equal(0, values[(length.Id, 0)].Number);
        Assert.Equal(Vector3.Zero, values[(vector.Id, 0)].Vector);
        Assert.Equal(new Vector3(2), new PortDef("V", PortType.Vector3, 2).DefaultValue.Vector);
    }

    [Fact]
    public void EveryNodeType_ComputesTheKindOfValueItsOutputPortPromises()
    {
        foreach (var t in NodeTypes.All.Where(t => t.Compute is not null))
        {
            var result = t.Compute!(0, t.Inputs.Select(p => p.DefaultValue).ToArray());
            bool isNumber = result is double;
            Assert.Equal(t.Outputs[0].Type == PortType.Number, isNumber);
        }
    }

    [Fact]
    public void ADefaultUnion_HasNoCase_AndSaysSoInsteadOfPretendingToBeZero()
    {
        PortValue none = default;
        Assert.Null(none.Value);
        Assert.Equal("(empty)", none.ToString());
        Assert.Throws<InvalidOperationException>(() => none.Number);
    }
}
