using Microsoft.EntityFrameworkCore;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Application.Dtos;
using PrexamsLebanon.Domain.Entities;
using PrexamsLebanon.Infrastructure.Persistence;

namespace PrexamsLebanon.Infrastructure.Services;

internal sealed class ContactService(AppDbContext db) : IContactService
{
    public async Task SubmitAsync(CreateContactMessageRequest request, CancellationToken ct = default)
    {
        db.ContactMessages.Add(new ContactMessage
        {
            Name = request.Name.Trim(),
            Email = request.Email.Trim().ToLowerInvariant(),
            Subject = request.Subject.Trim(),
            Message = request.Message.Trim()
        });
        await db.SaveChangesAsync(ct);
    }

    public Task<PagedResult<ContactMessageDto>> SearchAsync(ContactMessageQuery query, CancellationToken ct = default)
    {
        var q = db.ContactMessages.AsNoTracking().AsQueryable();
        if (query.IsRead is bool read) q = q.Where(m => m.IsRead == read);
        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var p = QueryExtensions.ContainsPattern(query.Search);
            q = q.Where(m => EF.Functions.Like(m.Name, p, "\\") || EF.Functions.Like(m.Email, p, "\\")
                             || EF.Functions.Like(m.Subject, p, "\\") || EF.Functions.Like(m.Message, p, "\\"));
        }

        return q.OrderByDescending(m => m.CreatedAtUtc)
            .Select(m => new ContactMessageDto(m.Id, m.Name, m.Email, m.Subject, m.Message, m.IsRead, m.CreatedAtUtc))
            .ToPagedAsync(query, ct);
    }

    public async Task<ContactMessageDto> SetReadStateAsync(int id, SetReadStateRequest request, CancellationToken ct = default)
    {
        var m = await db.ContactMessages.FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException("Message not found.");
        m.IsRead = request.IsRead;
        await db.SaveChangesAsync(ct);
        return new ContactMessageDto(m.Id, m.Name, m.Email, m.Subject, m.Message, m.IsRead, m.CreatedAtUtc);
    }

    public async Task DeleteAsync(int id, CancellationToken ct = default)
    {
        var deleted = await db.ContactMessages.Where(m => m.Id == id).ExecuteDeleteAsync(ct);
        if (deleted == 0) throw new NotFoundException("Message not found.");
    }
}
