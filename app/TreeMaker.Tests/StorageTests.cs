using System.Text;
using TreeMaker.Graph;
using TreeMaker.Persistence;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

public sealed class StorageTests : IDisposable
{
    private readonly string _dir = Path.Combine(Path.GetTempPath(), "treemaker-" + Guid.NewGuid().ToString("N"));
    private string FilePath => Path.Combine(_dir, "sub", "graph.json"); // a folder that does not exist yet

    public void Dispose() { if (Directory.Exists(_dir)) Directory.Delete(_dir, recursive: true); }

    private GraphViewModel Editor() => new(GraphSamples.Tree(), new GraphStorage(FilePath));

    [Fact]
    public async Task SaveThenRead_GivesTheTextBack_AndCreatesTheFolder()
    {
        var storage = new GraphStorage(FilePath);
        Assert.Null(await storage.ReadAsync(CancellationToken.None)); // nothing saved yet
        await storage.SaveAsync("{ \"é\": 1 }", CancellationToken.None);
        Assert.Equal("{ \"é\": 1 }", await storage.ReadAsync(CancellationToken.None));
        Assert.Equal(["graph.json"], Directory.GetFiles(Path.GetDirectoryName(FilePath)!).Select(Path.GetFileName)); // no .tmp left
    }

    [Fact]
    public async Task ACancelledSave_LeavesTheOldFileWhole()
    {
        var storage = new GraphStorage(FilePath);
        await storage.SaveAsync("old", CancellationToken.None);
        using var cts = new CancellationTokenSource();
        await cts.CancelAsync();
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => storage.SaveAsync("new", cts.Token));
        Assert.Equal("old", await storage.ReadAsync(CancellationToken.None));
        Assert.Single(Directory.GetFiles(Path.GetDirectoryName(FilePath)!));
    }

    [Fact]
    public async Task AFailureInTheMiddleOfWriting_LeavesTheOldFileWhole()
    {
        var storage = new GraphStorage(FilePath);
        await storage.SaveAsync("old", CancellationToken.None);
        await Assert.ThrowsAsync<EncoderFallbackException>(() => storage.SaveAsync("half \uD800 lone surrogate", CancellationToken.None));
        Assert.Equal("old", await storage.ReadAsync(CancellationToken.None));
        Assert.Single(Directory.GetFiles(Path.GetDirectoryName(FilePath)!)); // and no half-written side file
    }

    [Fact]
    public async Task Editor_SavesAndOpensItsOwnWork()
    {
        var one = Editor();
        one.MoveNode(one.Nodes[0], 33, 44);
        await one.SaveCommand.ExecuteAsync(null);
        Assert.Equal("Saved.", one.Status);
        var two = Editor();
        two.MoveNode(two.Nodes[0], 5, 5);
        await two.OpenCommand.ExecuteAsync(null);
        Assert.Equal((33, 44), (two.Nodes[0].X, two.Nodes[0].Y));
        Assert.False(two.CanUndo);
    }

    [Fact]
    public async Task OpeningBeforeAnythingWasSaved_SaysSo_AndChangesNothing()
    {
        var vm = Editor();
        string before = vm.ToJson();
        await vm.OpenCommand.ExecuteAsync(null);
        Assert.Equal("No saved graph yet.", vm.Status);
        Assert.Equal(before, vm.ToJson());
    }

    [Fact]
    public async Task ACorruptFile_IsReportedInTheStatusBar_NotAsACrash()
    {
        Directory.CreateDirectory(Path.GetDirectoryName(FilePath)!);
        await File.WriteAllTextAsync(FilePath, "{ this is not json", TestContext.Current.CancellationToken);
        var vm = Editor();
        string before = vm.ToJson();
        await vm.OpenCommand.ExecuteAsync(null);
        Assert.StartsWith("Not a graph file", vm.Status);
        Assert.Equal(before, vm.ToJson());
    }

    [Fact]
    public async Task ASaveThatCannotHappen_IsReported_NotThrown()
    {
        Directory.CreateDirectory(FilePath); // the file's name is taken by a FOLDER
        var vm = Editor();
        await vm.SaveCommand.ExecuteAsync(null);
        Assert.StartsWith("Could not save", vm.Status);
    }

    [Fact]
    public void Cancel_WhenNothingRuns_IsHarmless()
    {
        var vm = Editor();
        vm.CancelCommand.Execute(null);
        Assert.DoesNotContain("cancelled", vm.Status);
    }

    [Fact]
    public async Task AnEditorWithoutStorage_JustIgnoresSave()
    {
        var vm = new GraphViewModel(GraphSamples.Tree());
        string status = vm.Status;
        await vm.SaveCommand.ExecuteAsync(null);
        Assert.Equal(status, vm.Status);
    }
}
