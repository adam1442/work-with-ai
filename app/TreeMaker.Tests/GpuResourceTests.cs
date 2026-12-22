using System.Runtime.CompilerServices;
using Microsoft.Extensions.DependencyInjection;
using TreeMaker.Diagnostics;
using TreeMaker.ViewModels;

namespace TreeMaker.Tests;

public class GpuResourceTests
{
    private sealed class Fake(GpuLedger ledger, string kind = "mesh") : GpuResource(kind, ledger)
    {
        public int Releases;
        protected override void Release() => Releases++;
    }

    [Fact]
    public void Dispose_Twice_ReleasesOnce()
    {
        var fake = new Fake(new GpuLedger());

        fake.Dispose();
        fake.Dispose();

        Assert.Equal(1, fake.Releases); // a second glDeleteBuffers could delete a buffer that now belongs to someone else
    }

    [Fact]
    public void Ledger_CountsWhatIsAliveByKind()
    {
        var ledger = new GpuLedger();
        var a = new Fake(ledger, "mesh");
        var b = new Fake(ledger, "mesh");
        var c = new Fake(ledger, "texture");

        a.Dispose();
        a.Dispose(); // the second call must not count again

        Assert.Equal(2, ledger.Live);
        Assert.Equal(1, ledger.LiveOf("mesh"));
        Assert.Equal(1, ledger.LiveOf("texture"));
        GC.KeepAlive(b); GC.KeepAlive(c);
    }

    [MethodImpl(MethodImplOptions.NoInlining)] // so no local variable of the test keeps the object alive
    private static void MakeAndForget(GpuLedger ledger, bool dispose) { var fake = new Fake(ledger); if (dispose) fake.Dispose(); }

    private static void CollectEverything() { GC.Collect(); GC.WaitForPendingFinalizers(); GC.Collect(); }

    [Fact]
    public void ForgottenResource_IsReportedByTheFinalizer_AndStaysLive()
    {
        var ledger = new GpuLedger();
        MakeAndForget(ledger, dispose: false);

        CollectEverything();

        Assert.Equal(1, ledger.Leaked);
        Assert.Equal(1, ledger.Live); // the finalizer cannot delete the GL object (no context on that thread), so it still exists on the GPU
    }

    [Fact]
    public void DisposedResource_IsNotReported()
    {
        var ledger = new GpuLedger();
        MakeAndForget(ledger, dispose: true);

        CollectEverything();

        Assert.Equal(0, ledger.Leaked);
        Assert.Equal(0, ledger.Live);
    }

    [Fact]
    public void Slot_FreesTheOldOneOnlyAfterTheNewOneExists()
    {
        var ledger = new GpuLedger();
        using var slot = new GpuSlot<Fake>();
        slot.Replace(() => new Fake(ledger));
        var first = slot.Value!;
        int liveWhileCreating = 0;

        slot.Replace(() => { liveWhileCreating = ledger.Live; return new Fake(ledger); });

        Assert.Equal(1, liveWhileCreating); // the old one still existed while the new one was being made
        Assert.Equal(1, first.Releases);
        Assert.Equal(1, ledger.Live);
    }

    [Fact]
    public void Slot_WhenCreateThrows_KeepsTheOldOne()
    {
        var ledger = new GpuLedger();
        using var slot = new GpuSlot<Fake>();
        slot.Replace(() => new Fake(ledger));
        var old = slot.Value!;

        Assert.Throws<InvalidOperationException>(() => slot.Replace(() => throw new InvalidOperationException("shader error")));

        Assert.Same(old, slot.Value);
        Assert.Equal(0, old.Releases);
    }

    [Fact]
    public void Slot_Dispose_FreesTheValue_AndAcceptsNull()
    {
        var ledger = new GpuLedger();
        var slot = new GpuSlot<Fake>();
        slot.Replace(() => new Fake(ledger));
        var value = slot.Value!;

        slot.Dispose();
        slot.Replace(() => null);

        Assert.Null(slot.Value);
        Assert.Equal(1, value.Releases);
    }

    private sealed class Listener { public void OnChanged(object? sender, System.ComponentModel.PropertyChangedEventArgs e) { } }

    [MethodImpl(MethodImplOptions.NoInlining)]
    private static WeakReference Subscribe(SceneViewModel vm, bool unsubscribeAgain)
    {
        var listener = new Listener();
        vm.PropertyChanged += listener.OnChanged;
        if (unsubscribeAgain) vm.PropertyChanged -= listener.OnChanged;
        return new WeakReference(listener);
    }

    [Fact]
    public void ASubscriber_StaysAliveAsLongAsThePublisherDoes_UntilItUnsubscribes()
    {
        using var provider = CompositionRoot.Build();
        var vm = provider.GetRequiredService<SceneViewModel>(); // lives as long as the app
        var subscribed = Subscribe(vm, unsubscribeAgain: false);
        var unsubscribed = Subscribe(vm, unsubscribeAgain: true);

        CollectEverything();

        Assert.True(subscribed.IsAlive); // the event holds the window's handler, so it holds the window
        Assert.False(unsubscribed.IsAlive);
        GC.KeepAlive(vm);
    }
}
