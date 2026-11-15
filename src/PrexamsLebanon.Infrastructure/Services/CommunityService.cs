using Microsoft.EntityFrameworkCore;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Application.Dtos;
using PrexamsLebanon.Infrastructure.Persistence;

namespace PrexamsLebanon.Infrastructure.Services;

internal sealed class CommunityService(AppDbContext db) : ICommunityService
{
    public async Task<StatsDto> GetStatsAsync(CancellationToken ct = default)
    {
        // Sequential: a DbContext does not allow concurrent queries.
        var universities = await db.Universities.CountAsync(ct);
        var courses = await db.Courses.CountAsync(ct);
        var documents = await db.Documents.CountAsync(ct);
        var contributors = await db.Users.CountAsync(u => u.IsActive && u.Documents.Any(), ct);
        var downloads = await db.Documents.SumAsync(d => (int?)d.DownloadCount, ct) ?? 0;
        return new StatsDto(universities, courses, documents, contributors, downloads);
    }

    public async Task<IReadOnlyList<TopContributorDto>> GetTopContributorsAsync(int take, CancellationToken ct = default)
    {
        take = Math.Clamp(take, 1, 20);
        // Ranking counts only what is publicly attributable; private users are ranked on everything but fully masked.
        var rows = await db.Users.AsNoTracking()
            .Where(u => u.IsActive)
            .Select(u => new
            {
                u.Username, u.FullName, u.IsProfilePrivate,
                University = u.UniversityId == null ? null : db.Universities.Where(x => x.Id == u.UniversityId).Select(x => x.ShortName).FirstOrDefault(),
                Uploads = u.Documents.Count(d => u.IsProfilePrivate || !d.IsAnonymous),
                Downloads = u.Documents.Where(d => u.IsProfilePrivate || !d.IsAnonymous).Sum(d => (int?)d.DownloadCount) ?? 0
            })
            .Where(x => x.Uploads > 0)
            .OrderByDescending(x => x.Uploads).ThenByDescending(x => x.Downloads)
            .Take(take)
            .ToListAsync(ct);

        return rows.Select(x => x.IsProfilePrivate
                ? new TopContributorDto(null, "Anonymous Student", null, x.Uploads, x.Downloads)
                : new TopContributorDto(x.Username, x.FullName, x.University, x.Uploads, x.Downloads))
            .ToList();
    }

    public Task<PagedResult<PublicUserCardDto>> SearchUsersAsync(PublicUserQuery query, CancellationToken ct = default)
    {
        // Private and deactivated profiles are omitted from the directory entirely.
        var q = db.Users.AsNoTracking().Where(u => u.IsActive && !u.IsProfilePrivate);

        if (query.UniversityId is int uniId) q = q.Where(u => u.UniversityId == uniId);
        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var p = QueryExtensions.ContainsPattern(query.Search);
            q = q.Where(u => EF.Functions.Like(u.FullName, p, "\\") || EF.Functions.Like(u.Username, p, "\\"));
        }

        return q.OrderByDescending(u => u.Documents.Count(d => !d.IsAnonymous)).ThenBy(u => u.FullName)
            .Select(u => new PublicUserCardDto(
                u.Username, u.FullName,
                u.UniversityId == null ? null : db.Universities.Where(x => x.Id == u.UniversityId).Select(x => x.ShortName).FirstOrDefault(),
                u.Bio, u.Documents.Count(d => !d.IsAnonymous), u.CreatedAtUtc))
            .ToPagedAsync(query, ct);
    }
}
