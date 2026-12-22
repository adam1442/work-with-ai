using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Input;
using System.Windows.Media;
using TreeMaker.Graph;
using TreeMaker.ViewModels;

namespace TreeMaker.Controls;

public partial class GraphView : UserControl
{
    private GraphViewModel Vm => (GraphViewModel)DataContext; // set by the window; the View only forwards what the mouse did

    public GraphView() => InitializeComponent();

    private void OnNodeDragDelta(object sender, DragDeltaEventArgs e)
    {
        if (((FrameworkElement)sender).DataContext is NodeViewModel node) Vm.MoveNode(node, e.HorizontalChange, e.VerticalChange);
    }

    private void OnGestureCompleted(object sender, RoutedEventArgs e) => Vm.EndGesture(); // mouse released or focus left: close the gesture

    private void OnSliderChanged(object sender, RoutedPropertyChangedEventArgs<double> e)
    {
        if (sender is not Slider { DataContext: NodeViewModel node } slider) return;
        if (slider.IsMouseCaptureWithin || slider.IsKeyboardFocusWithin) Vm.SetValue(node, e.NewValue); // only the user's own moves, not binding updates
    }

    private void OnPortMouseDown(object sender, MouseButtonEventArgs e)
    {
        if (((FrameworkElement)sender).DataContext is not PortViewModel port) return;
        e.Handled = true;
        if (e.ClickCount == 2) { if (port.IsInput) Vm.Disconnect(port); return; } // double-click an input: remove its wire
        Vm.BeginWire(port);
        CaptureMouse(); // every mouse event now comes to this control until we release
    }

    protected override void OnMouseMove(MouseEventArgs e)
    {
        base.OnMouseMove(e);
        if (IsMouseCaptured) Vm.MoveWire(ToPoint2(e.GetPosition(Surface)));
    }

    protected override void OnMouseLeftButtonUp(MouseButtonEventArgs e)
    {
        base.OnMouseLeftButtonUp(e);
        if (!IsMouseCaptured) return;
        var hit = VisualTreeHelper.HitTest(Surface, e.GetPosition(Surface))?.VisualHit as FrameworkElement; // what is under the pointer?
        ReleaseMouseCapture();
        Vm.EndWire(hit?.DataContext as PortViewModel); // a port row, or null = dropped on nothing
    }

    private static Point2 ToPoint2(Point p) => new(p.X, p.Y);
}
