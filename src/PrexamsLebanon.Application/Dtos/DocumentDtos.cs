using System.ComponentModel.DataAnnotations;
using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Domain.Enums;

namespace PrexamsLebanon.Application.Dtos;

public record DocumentQuery : PageRequest
{
    public int? UniversityId { get; init; }
    public int? MajorId { get; init; }
    public int? CourseId { get; init; }
    public ExamType? ExamType { get; init; }
    public Semester? Semester { get; init; }
    public int? Year { get; init; }
    public string? Professor { get; init; }
    public string? Search { get; init; }

    /// <summary>newest (default) | oldest | popular</summary>
    public string? Sort { get; init; }
}

public sealed record DocumentSummaryDto(
    int Id,
    string Title,
    int CourseId,
    string CourseCode,
    string CourseName,
    string UniversityShortName,
    ExamType ExamType,
    Semester Semester,
    int Year,
    string? ProfessorName,
    string UploaderName,
    string? UploaderUsername,
    string ContentType,
    long FileSizeBytes,
    int DownloadCount,
    DateTime CreatedAtUtc);

public sealed record DocumentDetailDto(
    int Id,
    string Title,
    string? Description,
    int CourseId,
    string CourseCode,
    string CourseName,
    int MajorId,
    string MajorName,
    int UniversityId,
    string UniversityName,
    string UniversityShortName,
    ExamType ExamType,
    Semester Semester,
    int Year,
    string? ProfessorName,
    string UploaderName,
    string? UploaderUsername,
    string OriginalFileName,
    string ContentType,
    long FileSizeBytes,
    int DownloadCount,
    DateTime CreatedAtUtc,
    DateTime? UpdatedAtUtc);

public sealed record UploadDocumentCommand(
    [Required, StringLength(200, MinimumLength = 3)] string Title,
    [StringLength(2000)] string? Description,
    [Range(1, int.MaxValue)] int CourseId,
    ExamType ExamType,
    Semester Semester,
    [Range(1990, 2100)] int Year,
    [StringLength(150)] string? ProfessorName,
    bool IsAnonymous);

public sealed record UpdateDocumentRequest(
    [Required, StringLength(200, MinimumLength = 3)] string Title,
    [StringLength(2000)] string? Description,
    [Range(1, int.MaxValue)] int CourseId,
    ExamType ExamType,
    Semester Semester,
    [Range(1990, 2100)] int Year,
    [StringLength(150)] string? ProfessorName,
    bool IsAnonymous);

public sealed record DocumentFile(Stream Content, string FileName, string ContentType);

public sealed record DocumentFilterOptions(
    IReadOnlyList<string> ExamTypes,
    IReadOnlyList<string> Semesters,
    IReadOnlyList<int> Years,
    IReadOnlyList<string> Professors);

public sealed record ReportDocumentRequest(
    [Required, StringLength(50, MinimumLength = 3)] string Reason,
    [StringLength(1000)] string? Details);

public sealed record DocumentReportDto(
    int Id, int DocumentId, string Reason, string? Details, string? ReporterEmail, bool IsResolved, DateTime CreatedAtUtc);

public sealed record SetResolvedRequest(bool IsResolved);

/// <summary>Admin view: includes the real uploader even when the upload is displayed as anonymous.</summary>
public sealed record AdminDocumentDto(
    int Id,
    string Title,
    string? Description,
    int CourseId,
    string CourseCode,
    string UniversityShortName,
    ExamType ExamType,
    Semester Semester,
    int Year,
    string? ProfessorName,
    bool IsAnonymous,
    bool DisplayedAsAnonymous,
    int? UploaderId,
    string? UploaderEmail,
    string? UploaderName,
    string? UploaderUsername,
    string OriginalFileName,
    string ContentType,
    long FileSizeBytes,
    int DownloadCount,
    int OpenReportCount,
    DateTime CreatedAtUtc,
    DateTime? UpdatedAtUtc);

public sealed record AdminDocumentQuery : DocumentQuery
{
    /// <summary>true = guest uploads only, false = member uploads only.</summary>
    public bool? IsGuest { get; init; }
    public int? UploaderId { get; init; }
    public bool? IsReported { get; init; }
    public DateTime? CreatedFrom { get; init; }
    public DateTime? CreatedTo { get; init; }
}
