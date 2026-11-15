using System.Text;
using System.Text.RegularExpressions;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using PrexamsLebanon.Application.Abstractions;

namespace PrexamsLebanon.Infrastructure.Storage;

public sealed partial class LocalFileStorageService : IFileStorageService
{
    private const int MaxBaseNameLength = 80;

    private readonly StorageOptions _options;
    private readonly string _rootFullPath;

    public LocalFileStorageService(IOptions<StorageOptions> options, IHostEnvironment env)
    {
        _options = options.Value;
        _rootFullPath = Path.GetFullPath(Path.Combine(env.ContentRootPath, _options.RootPath));
        Directory.CreateDirectory(_rootFullPath);
    }

    public async Task<string> SaveAsync(Stream content, string originalFileName, string? subFolder = null, CancellationToken ct = default)
    {
        var extension = Path.GetExtension(originalFileName ?? string.Empty).ToLowerInvariant();
        if (!_options.AllowedExtensions.Contains(extension))
            throw new InvalidOperationException($"File type '{extension}' is not allowed.");

        var safeName = $"{Guid.NewGuid():N}_{SanitizeBaseName(Path.GetFileNameWithoutExtension(originalFileName ?? string.Empty))}{extension}";
        var folder = ResolveSafePath(SanitizeSubFolder(subFolder));
        Directory.CreateDirectory(folder);

        var fullPath = Path.Combine(folder, safeName);
        long written = 0;
        try
        {
            await using var target = new FileStream(fullPath, FileMode.CreateNew, FileAccess.Write, FileShare.None, 81920, useAsync: true);
            var buffer = new byte[81920];
            int read;
            while ((read = await content.ReadAsync(buffer, ct)) > 0)
            {
                written += read;
                if (written > _options.MaxFileSizeBytes)
                    throw new InvalidOperationException($"File exceeds the {_options.MaxFileSizeBytes / (1024 * 1024)} MB limit.");
                await target.WriteAsync(buffer.AsMemory(0, read), ct);
            }
        }
        catch
        {
            if (File.Exists(fullPath)) File.Delete(fullPath);
            throw;
        }

        var relative = Path.GetRelativePath(_rootFullPath, fullPath).Replace('\\', '/');
        return $"{_options.RequestPath.TrimEnd('/')}/{relative}";
    }

    public Task<bool> DeleteAsync(string relativeUrl, CancellationToken ct = default)
    {
        var path = TryResolveUrl(relativeUrl);
        if (path is null || !File.Exists(path)) return Task.FromResult(false);
        File.Delete(path);
        return Task.FromResult(true);
    }

    public Task<Stream?> OpenReadAsync(string relativeUrl, CancellationToken ct = default)
    {
        var path = TryResolveUrl(relativeUrl);
        Stream? stream = path is not null && File.Exists(path)
            ? new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read, 81920, useAsync: true)
            : null;
        return Task.FromResult(stream);
    }

    private string? TryResolveUrl(string relativeUrl)
    {
        var prefix = _options.RequestPath.TrimEnd('/') + "/";
        if (string.IsNullOrWhiteSpace(relativeUrl) || !relativeUrl.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
            return null;
        try { return ResolveSafePath(Uri.UnescapeDataString(relativeUrl[prefix.Length..])); }
        catch (InvalidOperationException) { return null; }
    }

    /// <summary>Combines with the storage root and guarantees the result stays inside it (blocks ../ traversal).</summary>
    private string ResolveSafePath(string relative)
    {
        var full = Path.GetFullPath(Path.Combine(_rootFullPath, relative));
        var rootWithSep = _rootFullPath.TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar;
        if (full != _rootFullPath && !full.StartsWith(rootWithSep, StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("Invalid storage path.");
        return full;
    }

    private static string SanitizeSubFolder(string? subFolder)
    {
        if (string.IsNullOrWhiteSpace(subFolder)) return string.Empty;
        var parts = subFolder.Split(['/', '\\'], StringSplitOptions.RemoveEmptyEntries)
            .Select(SanitizeBaseName)
            .Where(p => p.Length > 0);
        return string.Join(Path.DirectorySeparatorChar, parts);
    }

    /// <summary>Keeps only ASCII letters, digits, '-' and '_'; everything else becomes '_'.</summary>
    internal static string SanitizeBaseName(string name)
    {
        var normalized = name.Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder(normalized.Length);
        foreach (var c in normalized)
        {
            if (char.IsAsciiLetterOrDigit(c) || c is '-' or '_') sb.Append(c);
            else if (System.Globalization.CharUnicodeInfo.GetUnicodeCategory(c) == System.Globalization.UnicodeCategory.NonSpacingMark) continue;
            else sb.Append('_');
        }
        var cleaned = MultiUnderscore().Replace(sb.ToString(), "_").Trim('_', '.');
        if (cleaned.Length > MaxBaseNameLength) cleaned = cleaned[..MaxBaseNameLength];
        return cleaned.Length == 0 ? "file" : cleaned;
    }

    [GeneratedRegex("_{2,}")]
    private static partial Regex MultiUnderscore();
}
