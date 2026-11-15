using Microsoft.EntityFrameworkCore;
using PrexamsLebanon.Application.Common;

namespace PrexamsLebanon.Infrastructure.Services;

internal static class QueryExtensions
{
    /// <summary>Builds a LIKE pattern that matches the term literally (escapes %, _ and [).</summary>
    public static string ContainsPattern(string term)
    {
        var escaped = term.Trim().Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_").Replace("[", "\\[");
        return $"%{escaped}%";
    }
    public static async Task<PagedResult<T>> ToPagedAsync<T>(this IQueryable<T> query, PageRequest page, CancellationToken ct)
    {
        var total = await query.CountAsync(ct);
        var items = await query
            .Skip((page.NormalizedPage - 1) * page.NormalizedPageSize)
            .Take(page.NormalizedPageSize)
            .ToListAsync(ct);
        return new PagedResult<T>(items, page.NormalizedPage, page.NormalizedPageSize, total);
    }
}
