using Microsoft.EntityFrameworkCore;
using System.Linq.Expressions;
using PrexamsLebanon.Application.Dtos;
using PrexamsLebanon.Domain.Entities;

namespace PrexamsLebanon.Infrastructure.Services;

/// <summary>Shared EF-translatable filters and projections for documents.</summary>
internal static class DocumentQueries
{
    public const string AnonymousLabel = "Anonymous";

    public static IQueryable<Document> ApplyFilters(this IQueryable<Document> q, DocumentQuery f)
    {
        if (f.CourseId is int courseId) q = q.Where(d => d.CourseId == courseId);
        if (f.MajorId is int majorId) q = q.Where(d => d.Course!.MajorId == majorId);
        if (f.UniversityId is int uniId) q = q.Where(d => d.Course!.Major!.UniversityId == uniId);
        if (f.ExamType is { } examType) q = q.Where(d => d.ExamType == examType);
        if (f.Semester is { } semester) q = q.Where(d => d.Semester == semester);
        if (f.Year is int year) q = q.Where(d => d.Year == year);

        if (!string.IsNullOrWhiteSpace(f.Professor))
        {
            var p = QueryExtensions.ContainsPattern(f.Professor);
            q = q.Where(d => EF.Functions.Like(d.ProfessorName, p, "\\"));
        }

        if (!string.IsNullOrWhiteSpace(f.Search))
        {
            var p = QueryExtensions.ContainsPattern(f.Search);
            q = q.Where(d =>
                EF.Functions.Like(d.Title, p, "\\") ||
                EF.Functions.Like(d.Description, p, "\\") ||
                EF.Functions.Like(d.ProfessorName, p, "\\") ||
                EF.Functions.Like(d.Course!.Code, p, "\\") ||
                EF.Functions.Like(d.Course!.Name, p, "\\") ||
                EF.Functions.Like(d.Course!.Major!.University!.ShortName, p, "\\") ||
                EF.Functions.Like(d.Course!.Major!.University!.Name, p, "\\"));
        }

        return f.Sort?.ToLowerInvariant() switch
        {
            "oldest" => q.OrderBy(d => d.CreatedAtUtc).ThenBy(d => d.Id),
            "popular" => q.OrderByDescending(d => d.DownloadCount).ThenByDescending(d => d.Id),
            _ => q.OrderByDescending(d => d.CreatedAtUtc).ThenByDescending(d => d.Id)
        };
    }

    /// <summary>
    /// A document is shown anonymously when the upload itself is flagged anonymous, it was a guest upload,
    /// or the uploader has switched on global profile privacy (applies retroactively to all their uploads).
    /// </summary>
    public static readonly Expression<Func<Document, bool>> IsDisplayedAnonymous =
        d => d.IsAnonymous || d.Uploader == null || d.Uploader.IsProfilePrivate;

    public static readonly Expression<Func<Document, DocumentSummaryDto>> ToSummary = d => new DocumentSummaryDto(
        d.Id, d.Title, d.CourseId, d.Course!.Code, d.Course.Name,
        d.Course.Major!.University!.ShortName,
        d.ExamType, d.Semester, d.Year, d.ProfessorName,
        (d.IsAnonymous || d.Uploader == null || d.Uploader.IsProfilePrivate) ? AnonymousLabel : d.Uploader!.FullName,
        (d.IsAnonymous || d.Uploader == null || d.Uploader.IsProfilePrivate) ? null : d.Uploader!.Username,
        d.ContentType, d.FileSizeBytes, d.DownloadCount, d.CreatedAtUtc);

    public static readonly Expression<Func<Document, DocumentDetailDto>> ToDetail = d => new DocumentDetailDto(
        d.Id, d.Title, d.Description, d.CourseId, d.Course!.Code, d.Course.Name,
        d.Course.MajorId, d.Course.Major!.Name,
        d.Course.Major.UniversityId, d.Course.Major.University!.Name, d.Course.Major.University.ShortName,
        d.ExamType, d.Semester, d.Year, d.ProfessorName,
        (d.IsAnonymous || d.Uploader == null || d.Uploader.IsProfilePrivate) ? AnonymousLabel : d.Uploader!.FullName,
        (d.IsAnonymous || d.Uploader == null || d.Uploader.IsProfilePrivate) ? null : d.Uploader!.Username,
        d.OriginalFileName, d.ContentType, d.FileSizeBytes, d.DownloadCount, d.CreatedAtUtc, d.UpdatedAtUtc);

    public static readonly Expression<Func<Document, AdminDocumentDto>> ToAdmin = d => new AdminDocumentDto(
        d.Id, d.Title, d.Description, d.CourseId, d.Course!.Code,
        d.Course.Major!.University!.ShortName,
        d.ExamType, d.Semester, d.Year, d.ProfessorName,
        d.IsAnonymous,
        d.IsAnonymous || d.Uploader == null || d.Uploader.IsProfilePrivate,
        d.UploaderId, d.Uploader != null ? d.Uploader.Email : null, d.Uploader != null ? d.Uploader.FullName : null,
        d.Uploader != null ? d.Uploader.Username : null,
        d.OriginalFileName, d.ContentType, d.FileSizeBytes, d.DownloadCount,
        d.Reports.Count(r => !r.IsResolved), d.CreatedAtUtc, d.UpdatedAtUtc);
}

