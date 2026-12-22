using TreeMaker.Docking;

namespace TreeMaker.Tests;

public class DockGeometryTests
{
    [Theory]
    [InlineData(100, 100, 50, 50, DockSide.Center)]
    [InlineData(100, 100, 10, 50, DockSide.Left)]
    [InlineData(100, 100, 90, 50, DockSide.Right)]
    [InlineData(100, 100, 50, 10, DockSide.Top)]
    [InlineData(100, 100, 50, 90, DockSide.Bottom)]
    [InlineData(400, 100, 30, 50, DockSide.Left)]    // a wide group: 30 of 400 is the left edge, even though 50 of 100 is the middle vertically
    [InlineData(100, 100, 5, 5, DockSide.Left)]      // a corner: equal distances, Left wins by the documented order
    public void TheNearestEdge_OrTheMiddle_Wins(float w, float h, float x, float y, DockSide expected) =>
        Assert.Equal(expected, DockGeometry.SideAt(w, h, x, y));

    [Theory]
    [InlineData(-1, 50)]
    [InlineData(101, 50)]
    [InlineData(50, 101)]
    public void OutsideTheGroup_IsNotADropTarget(float x, float y) => Assert.Null(DockGeometry.SideAt(100, 100, x, y));

    [Fact]
    public void AnEmptyGroup_IsNotADropTarget() => Assert.Null(DockGeometry.SideAt(0, 100, 0, 0));

    [Fact]
    public void ThePreview_IsHalfTheGroup_OrAllOfItForATab()
    {
        Assert.Equal(new Box(50, 0, 50, 80), DockGeometry.Preview(100, 80, DockSide.Right));
        Assert.Equal(new Box(0, 40, 100, 40), DockGeometry.Preview(100, 80, DockSide.Bottom));
        Assert.Equal(new Box(0, 0, 100, 80), DockGeometry.Preview(100, 80, DockSide.Center));
    }

    [Fact]
    public void TheSideAndThePreview_AgreeOnWhereThePointIs()
    {
        var side = DockGeometry.SideAt(200, 100, 20, 40)!.Value;
        var box = DockGeometry.Preview(200, 100, side);

        Assert.True(20 >= box.X && 20 <= box.X + box.Width && 40 >= box.Y && 40 <= box.Y + box.Height); // you drop INSIDE the blue box
    }
}
