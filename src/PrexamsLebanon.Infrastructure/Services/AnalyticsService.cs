using Microsoft.EntityFrameworkCore;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Dtos;
using PrexamsLebanon.Infrastructure.Persistence;

namespace PrexamsLebanon.Infrastructure.Services;

internal sealed class AnalyticsService(AppDbContext db) : IAnalyticsService
{
    private const int Days = 30;

    public async Task<AnalyticsDto> GetAsync(CancellationToken ct = default)
    {
        var since = DateTime.UtcNow.Date.AddDays(-(Days - 1));
        var docs = db.Documents.AsNoTracking();

        // Sequential awaits: a DbContext does not support concurrent queries.
        var totalUsers = await db.Users.CountAsync(ct);
        var newUsers = await db.Users.CountAsync(u => u.CreatedAtUtc >= since, ct);
        var totalDocs = await docs.CountAsync(ct);
        var guestDocs = await docs.CountAsync(d => d.UploaderId == null, ct);
        var anonDocs = await docs.CountAsync(d => d.IsAnonymous || d.UploaderId == null || d.Uploader!.IsProfilePrivate, ct);
        var downloads = await docs.SumAsync(d => (int?)d.DownloadCount, ct) ?? 0;
        var unread = await db.ContactMessages.CountAsync(m => !m.IsRead, ct);

        var byUni = await docs.GroupBy(d => d.Course!.Major!.University!.ShortName)
            .Select(g => new { g.Key, Count = g.Count() }).OrderByDescending(x => x.Count).ToListAsync(ct);
        var byType = await docs.GroupBy(d => d.ExamType)
            .Select(g => new { g.Key, Count = g.Count() }).OrderByDescending(x => x.Count).ToListAsync(ct);
        var topCourses = await docs.GroupBy(d => new { d.Course!.Code, Uni = d.Course.Major!.University!.ShortName })
            .Select(g => new { g.Key.Code, g.Key.Uni, Count = g.Count() })
            .OrderByDescending(x => x.Count).Take(10).ToListAsync(ct);

        var uploadDates = await docs.Where(d => d.CreatedAtUtc >= since).Select(d => d.CreatedAtUtc).ToListAsync(ct);
        var signUpDates = await db.Users.AsNoTracking().Where(u => u.CreatedAtUtc >= since).Select(u => u.CreatedAtUtc).ToListAsync(ct);

        return new AnalyticsDto(
            totalUsers, newUsers, totalDocs, guestDocs, anonDocs, downloads, unread,
            byUni.Select(x => new LabelCount(x.Key, x.Count)).ToList(),
            byType.Select(x => new LabelCount(x.Key.ToString(), x.Count)).ToList(),
            topCourses.Select(x => new LabelCount($"{x.Uni} {x.Code}", x.Count)).ToList(),
            Fill(uploadDates, since), Fill(signUpDates, since));
    }

    /// <summary>Daily series with zero-filled gaps so charts have a continuous axis.</summary>
    private static List<DailyCount> Fill(List<DateTime> dates, DateTime since)
    {
        var counts = dates.GroupBy(d => DateOnly.FromDateTime(d)).ToDictionary(g => g.Key, g => g.Count());
        return Enumerable.Range(0, Days)
            .Select(i => DateOnly.FromDateTime(since.AddDays(i)))
            .Select(d => new DailyCount(d, counts.GetValueOrDefault(d)))
            .ToList();
    }
}
