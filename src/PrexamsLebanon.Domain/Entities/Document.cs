using PrexamsLebanon.Domain.Common;
using PrexamsLebanon.Domain.Enums;

namespace PrexamsLebanon.Domain.Entities;

public class Document : BaseEntity
{
    public required string Title { get; set; }
    public string? Description { get; set; }

    public int CourseId { get; set; }
    public Course? Course { get; set; }

    public ExamType ExamType { get; set; }
    public Semester Semester { get; set; }
    public int Year { get; set; }
    public string? ProfessorName { get; set; }
    public ICollection<DocumentReport> Reports { get; set; } = new List<DocumentReport>();

    /// <summary>Null for guest uploads (or after the uploader's account was deleted).</summary>
    public int? UploaderId { get; set; }
    public User? Uploader { get; set; }

    /// <summary>Per-upload flag chosen by the uploader. Combined with the uploader's global privacy setting at read time.</summary>
    public bool IsAnonymous { get; set; }

    public required string FileUrl { get; set; }
    public required string OriginalFileName { get; set; }
    public required string ContentType { get; set; }
    public long FileSizeBytes { get; set; }
    public int DownloadCount { get; set; }
    public DateTime? UpdatedAtUtc { get; set; }
}
