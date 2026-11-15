namespace PrexamsLebanon.Infrastructure.Storage;

public sealed class StorageOptions
{
    public const string SectionName = "Storage";

    /// <summary>Folder relative to the content root.</summary>
    public string RootPath { get; set; } = Path.Combine("wwwroot", "uploads");

    /// <summary>Public URL prefix that maps to <see cref="RootPath"/>.</summary>
    public string RequestPath { get; set; } = "/uploads";

    public long MaxFileSizeBytes { get; set; } = 25 * 1024 * 1024;

    public string[] AllowedExtensions { get; set; } =
        [".pdf", ".doc", ".docx", ".ppt", ".pptx", ".png", ".jpg", ".jpeg", ".webp", ".zip"];
}
