namespace PrexamsLebanon.Application.Abstractions;

/// <summary>Applies migrations and seeds reference data. Safe to run on every startup.</summary>
public interface IDatabaseInitializer
{
    Task InitializeAsync(CancellationToken ct = default);
}
