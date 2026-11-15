namespace PrexamsLebanon.Application.Abstractions;

public interface IFileStorageService
{
    /// <summary>Saves the stream under the given sub-folder and returns the public relative URL (e.g. /uploads/exams/abc.pdf).</summary>
    Task<string> SaveAsync(Stream content, string originalFileName, string? subFolder = null, CancellationToken ct = default);

    Task<bool> DeleteAsync(string relativeUrl, CancellationToken ct = default);

    Task<Stream?> OpenReadAsync(string relativeUrl, CancellationToken ct = default);
}
