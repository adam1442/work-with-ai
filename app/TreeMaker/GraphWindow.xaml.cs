using System.Windows;
using TreeMaker.ViewModels;

namespace TreeMaker;

public partial class GraphWindow : Window
{
    public GraphWindow(GraphViewModel vm) // handed in by the container, like MainWindow's ViewModel
    {
        InitializeComponent();
        DataContext = vm;
    }
}
