using Microsoft.EntityFrameworkCore;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Application.Dtos;
using PrexamsLebanon.Infrastructure.Persistence;

namespace PrexamsLebanon.Infrastructure.Services;

internal sealed class DocumentAdminService(AppDbContext db, IFileStorageService storage) : IDocumentAdminService
{
    public Task<PagedResult<AdminDocumentDto>> SearchAsync(AdminDocumentQuery query, CancellationToken ct = default)
    {
        // The free-text search is applied below so it can also match the real uploader (hidden from the public).
        var q = db.Documents.AsNoTracking().ApplyFilters(query with { Search = null });
        if (query.IsGuest is bool guest) q = q.Where(d => (d.UploaderId == null) == guest);
        if (query.UploaderId is int uploaderId) q = q.Where(d => d.UploaderId == uploaderId);
        if (query.IsReported is bool reported) q = q.Where(d => d.Reports.Any(r => !r.IsResolved) == reported);
        if (query.CreatedFrom is DateTime from) q = q.Where(d => d.CreatedAtUtc >= from);
        if (query.CreatedTo is DateTime to) q = q.Where(d => d.CreatedAtUtc < to.Date.AddDays(1));

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var p = QueryExtensions.ContainsPattern(query.Search);
            q = q.Where(d => EF.Functions.Like(d.Title, p, "\\") || EF.Functions.Like(d.Description, p, "\\")
                    || EF.Functions.Like(d.ProfessorName, p, "\\") || EF.Functions.Like(d.OriginalFileName, p, "\\")
                    || EF.Functions.Like(d.Course!.Code, p, "\\") || EF.Functions.Like(d.Course!.Name, p, "\\")
                    || (d.Uploader != null && (EF.Functions.Like(d.Uploader.Email, p, "\\") || EF.Functions.Like(d.Uploader.FullName, p, "\\"))));
        }

        return q.Select(DocumentQueries.ToAdmin).ToPagedAsync(query, ct);
    }

    public async Task<AdminDocumentDto> GetAsync(int id, CancellationToken ct = default) =>
        await db.Documents.AsNoTracking().Where(d => d.Id == id).Select(DocumentQueries.ToAdmin).FirstOrDefaultAsync(ct)
        ?? throw new NotFoundException("Document not found.");

    public async Task<IReadOnlyList<DocumentReportDto>> GetReportsAsync(int documentId, CancellationToken ct = default) =>
        await db.DocumentReports.AsNoTracking().Where(r => r.DocumentId == documentId)
            .OrderBy(r => r.IsResolved).ThenByDescending(r => r.CreatedAtUtc)
            .Select(r => new DocumentReportDto(r.Id, r.DocumentId, r.Reason, r.Details,
                r.Reporter != null ? r.Reporter.Email : null, r.IsResolved, r.CreatedAtUtc))
            .ToListAsync(ct);

    public async Task<DocumentReportDto> SetReportResolvedAsync(int reportId, SetResolvedRequest request, CancellationToken ct = default)
    {
        var r = await db.DocumentReports.Include(x => x.Reporter).FirstOrDefaultAsync(x => x.Id == reportId, ct)
                ?? throw new NotFoundException("Report not found.");
        r.IsResolved = request.IsResolved;
        await db.SaveChangesAsync(ct);
        return new DocumentReportDto(r.Id, r.DocumentId, r.Reason, r.Details, r.Reporter?.Email, r.IsResolved, r.CreatedAtUtc);
    }

    public async Task<AdminDocumentDto> UpdateAsync(int id, UpdateDocumentRequest request, CancellationToken ct = default)
    {
        var doc = await db.Documents.FirstOrDefaultAsync(d => d.Id == id, ct) ?? throw new NotFoundException("Document not found.");
        if (request.Year > DateTime.UtcNow.Year + 1) throw new ValidationException("Year cannot be in the future.");
        if (doc.CourseId != request.CourseId && !await db.Courses.AnyAsync(c => c.Id == request.CourseId, ct))
            throw new ValidationException("The selected course does not exist.");

        DocumentMetadata.Apply(doc, request);
        await db.SaveChangesAsync(ct);
        return await GetAsync(id, ct);
    }

    public async Task DeleteAsync(int id, CancellationToken ct = default)
    {
        var doc = await db.Documents.FirstOrDefaultAsync(d => d.Id == id, ct) ?? throw new NotFoundException("Document not found.");
        db.Documents.Remove(doc);
        await db.SaveChangesAsync(ct);
        await storage.DeleteAsync(doc.FileUrl, CancellationToken.None);
    }
}
