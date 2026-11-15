using Microsoft.EntityFrameworkCore;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Application.Dtos;
using PrexamsLebanon.Domain.Entities;
using PrexamsLebanon.Domain.Enums;
using PrexamsLebanon.Infrastructure.Persistence;

namespace PrexamsLebanon.Infrastructure.Services;

internal sealed class DocumentService(
    AppDbContext db,
    IFileStorageService storage,
    ICurrentUser currentUser) : IDocumentService
{
    // Content type is derived from the (whitelisted) extension, never trusted from the client.
    private static readonly Dictionary<string, string> ContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        [".pdf"] = "application/pdf",
        [".doc"] = "application/msword",
        [".docx"] = "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        [".ppt"] = "application/vnd.ms-powerpoint",
        [".pptx"] = "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        [".png"] = "image/png",
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".webp"] = "image/webp",
        [".zip"] = "application/zip"
    };

    public Task<PagedResult<DocumentSummaryDto>> SearchAsync(DocumentQuery query, CancellationToken ct = default) =>
        db.Documents.AsNoTracking().ApplyFilters(query).Select(DocumentQueries.ToSummary).ToPagedAsync(query, ct);

    public async Task<DocumentDetailDto> GetAsync(int id, CancellationToken ct = default) =>
        await db.Documents.AsNoTracking().Where(d => d.Id == id).Select(DocumentQueries.ToDetail).FirstOrDefaultAsync(ct)
        ?? throw new NotFoundException("Document not found.");

    public async Task<DocumentFilterOptions> GetFilterOptionsAsync(int? courseId, CancellationToken ct = default)
    {
        var docs = db.Documents.AsNoTracking();
        if (courseId is int cid) docs = docs.Where(d => d.CourseId == cid);

        var years = await docs.Select(d => d.Year).Distinct().OrderByDescending(y => y).ToListAsync(ct);
        var professors = await docs.Where(d => d.ProfessorName != null)
            .Select(d => d.ProfessorName!).Distinct().OrderBy(p => p).Take(200).ToListAsync(ct);

        return new DocumentFilterOptions(
            Enum.GetNames<ExamType>(), Enum.GetNames<Semester>(), years, professors);
    }

    public async Task<DocumentDetailDto> UploadAsync(UploadDocumentCommand command, Stream file, string fileName, CancellationToken ct = default)
    {
        ValidateMetadata(command.Year);
        if (!await db.Courses.AnyAsync(c => c.Id == command.CourseId, ct))
            throw new ValidationException("The selected course does not exist.");

        var extension = Path.GetExtension(fileName).ToLowerInvariant();
        if (!ContentTypes.TryGetValue(extension, out var contentType))
            throw new ValidationException($"File type '{extension}' is not allowed.");

        string url;
        try { url = await storage.SaveAsync(file, fileName, "documents", ct); }
        catch (InvalidOperationException ex) { throw new ValidationException(ex.Message); }

        var size = await GetStoredSizeAsync(url, ct);
        var doc = new Document
        {
            Title = command.Title.Trim(),
            Description = Clean(command.Description),
            CourseId = command.CourseId,
            ExamType = command.ExamType,
            Semester = command.Semester,
            Year = command.Year,
            ProfessorName = Clean(command.ProfessorName),
            UploaderId = currentUser.UserId,
            // Guests have no identity to show, so their uploads are always anonymous.
            IsAnonymous = currentUser.UserId is null || command.IsAnonymous,
            FileUrl = url,
            OriginalFileName = Path.GetFileName(fileName).Length > 260 ? Path.GetFileName(fileName)[..260] : Path.GetFileName(fileName),
            ContentType = contentType,
            FileSizeBytes = size
        };

        try
        {
            db.Documents.Add(doc);
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            await storage.DeleteAsync(url, CancellationToken.None); // don't orphan the file
            throw;
        }

        return await GetAsync(doc.Id, ct);
    }

    public async Task<DocumentDetailDto> UpdateAsync(int id, UpdateDocumentRequest request, CancellationToken ct = default)
    {
        var doc = await db.Documents.FirstOrDefaultAsync(d => d.Id == id, ct) ?? throw new NotFoundException("Document not found.");
        EnsureCanModify(doc);
        ValidateMetadata(request.Year);

        if (doc.CourseId != request.CourseId && !await db.Courses.AnyAsync(c => c.Id == request.CourseId, ct))
            throw new ValidationException("The selected course does not exist.");

        DocumentMetadata.Apply(doc, request);
        await db.SaveChangesAsync(ct);
        return await GetAsync(id, ct);
    }

    public async Task DeleteAsync(int id, CancellationToken ct = default)
    {
        var doc = await db.Documents.FirstOrDefaultAsync(d => d.Id == id, ct) ?? throw new NotFoundException("Document not found.");
        EnsureCanModify(doc);
        db.Documents.Remove(doc);
        await db.SaveChangesAsync(ct);
        await storage.DeleteAsync(doc.FileUrl, CancellationToken.None);
    }

    public async Task<DocumentFile> DownloadAsync(int id, bool countDownload = true, CancellationToken ct = default)
    {
        var doc = await db.Documents.AsNoTracking().FirstOrDefaultAsync(d => d.Id == id, ct)
                  ?? throw new NotFoundException("Document not found.");
        var stream = await storage.OpenReadAsync(doc.FileUrl, ct) ?? throw new NotFoundException("The file is no longer available.");

        if (countDownload)
            await db.Documents.Where(d => d.Id == id)
                .ExecuteUpdateAsync(s => s.SetProperty(d => d.DownloadCount, d => d.DownloadCount + 1), ct);

        return new DocumentFile(stream, doc.OriginalFileName, doc.ContentType);
    }

    public async Task ReportAsync(int id, ReportDocumentRequest request, CancellationToken ct = default)
    {
        if (!await db.Documents.AnyAsync(d => d.Id == id, ct)) throw new NotFoundException("Document not found.");
        db.DocumentReports.Add(new DocumentReport
        {
            DocumentId = id,
            ReporterId = currentUser.UserId,
            Reason = request.Reason.Trim(),
            Details = Clean(request.Details)
        });
        await db.SaveChangesAsync(ct);
    }

    private void EnsureCanModify(Document doc)
    {
        if (currentUser.UserId is null) throw new UnauthorizedException("Sign in to modify documents.");
        if (!currentUser.IsAdmin && doc.UploaderId != currentUser.UserId)
            throw new ForbiddenException("You can only modify your own uploads.");
    }

    private static void ValidateMetadata(int year)
    {
        if (year > DateTime.UtcNow.Year + 1)
            throw new ValidationException("Year cannot be in the future.");
    }

    private async Task<long> GetStoredSizeAsync(string url, CancellationToken ct)
    {
        await using var s = await storage.OpenReadAsync(url, ct);
        return s?.Length ?? 0;
    }

    internal static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}

internal static class DocumentMetadata
{
    public static void Apply(Document doc, UpdateDocumentRequest r)
    {
        doc.Title = r.Title.Trim();
        doc.Description = DocumentService.Clean(r.Description);
        doc.CourseId = r.CourseId;
        doc.ExamType = r.ExamType;
        doc.Semester = r.Semester;
        doc.Year = r.Year;
        doc.ProfessorName = DocumentService.Clean(r.ProfessorName);
        // Guest uploads (no uploader) can never be made attributable.
        doc.IsAnonymous = doc.UploaderId is null || r.IsAnonymous;
        doc.UpdatedAtUtc = DateTime.UtcNow;
    }
}

