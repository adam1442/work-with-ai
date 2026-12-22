using Microsoft.Extensions.Logging;

namespace TreeMaker.Tests;

// A logger that remembers what it was told, so a test can ask "what was logged?". ILogger is only an interface.
internal class CapturingLogger : ILogger
{
    internal sealed record Entry(LogLevel Level, string Message, IReadOnlyDictionary<string, object?> Values);

    public List<Entry> Entries { get; } = new();

    public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;

    public bool IsEnabled(LogLevel logLevel) => true; // a factory filters BEFORE it reaches us; a direct test wants everything

    public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception, Func<TState, Exception?, string> formatter)
    {
        Dictionary<string, object?> values = state is IEnumerable<KeyValuePair<string, object?>> pairs
            ? pairs.ToDictionary(p => p.Key, p => p.Value) : new();
        Entries.Add(new Entry(logLevel, formatter(state, exception), values));
    }
}

internal sealed class CapturingLogger<T> : CapturingLogger, ILogger<T>;

internal sealed class CapturingProvider(CapturingLogger sink) : ILoggerProvider
{
    public ILogger CreateLogger(string categoryName) => sink;

    public void Dispose() { }
}
