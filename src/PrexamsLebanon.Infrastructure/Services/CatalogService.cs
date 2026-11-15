using Microsoft.EntityFrameworkCore;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Application.Dtos;
using PrexamsLebanon.Domain.Entities;
using PrexamsLebanon.Infrastructure.Persistence;

namespace PrexamsLebanon.Infrastructure.Services;

internal sealed class CatalogService(AppDbContext db) : ICatalogService
{
    public async Task<IReadOnlyList<UniversityDto>> GetUniversitiesAsync(CancellationToken ct = default) =>
        await db.Universities.AsNoTracking()
            .OrderBy(u => u.Name)
            .Select(CatalogProjections.ToUniversity(db))
            .ToListAsync(ct);

    public async Task<IReadOnlyList<MajorDto>> GetMajorsAsync(int universityId, CancellationToken ct = default)
    {
        if (!await db.Universities.AnyAsync(u => u.Id == universityId, ct))
            throw new NotFoundException("University not found.");

        return await db.Majors.AsNoTracking()
            .Where(m => m.UniversityId == universityId)
            .OrderBy(m => m.Name)
            .Select(CatalogProjections.ToMajor(db))
            .ToListAsync(ct);
    }

    public async Task<IReadOnlyList<CourseDto>> GetCoursesAsync(CourseQuery query, CancellationToken ct = default)
    {
        var q = db.Courses.AsNoTracking().AsQueryable();
        if (query.MajorId is int majorId) q = q.Where(c => c.MajorId == majorId);
        if (query.UniversityId is int uniId) q = q.Where(c => c.Major!.UniversityId == uniId);
        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var p = QueryExtensions.ContainsPattern(query.Search);
            q = q.Where(c => EF.Functions.Like(c.Code, p, "\\") || EF.Functions.Like(c.Name, p, "\\"));
        }

        var ordered = query.Sort?.ToLowerInvariant() == "popular"
            ? q.OrderByDescending(c => db.Documents.Count(d => d.CourseId == c.Id)).ThenBy(c => c.Code)
            : q.OrderBy(c => c.Code);

        return await ordered
            .Take(Math.Clamp(query.Take ?? 500, 1, 500))
            .Select(CatalogProjections.ToCourse(db))
            .ToListAsync(ct);
    }

    public async Task<CourseDto> GetCourseAsync(int courseId, CancellationToken ct = default) =>
        await db.Courses.AsNoTracking()
            .Where(c => c.Id == courseId)
            .Select(CatalogProjections.ToCourse(db))
            .FirstOrDefaultAsync(ct)
        ?? throw new NotFoundException("Course not found.");
}

/// <summary>Shared projections; take the context so document counts translate to correlated subqueries.</summary>
internal static class CatalogProjections
{
    public static System.Linq.Expressions.Expression<Func<University, UniversityDto>> ToUniversity(AppDbContext db) =>
        u => new UniversityDto(
            u.Id, u.Name, u.ShortName, u.ShortName.ToLower(), u.City, u.Website,
            u.Majors.Count,
            u.Majors.Sum(m => m.Courses.Count),
            db.Documents.Count(d => d.Course!.Major!.UniversityId == u.Id));

    public static System.Linq.Expressions.Expression<Func<Major, MajorDto>> ToMajor(AppDbContext db) =>
        m => new MajorDto(
            m.Id, m.Name, m.UniversityId, m.University!.ShortName,
            m.Courses.Count,
            db.Documents.Count(d => d.Course!.MajorId == m.Id));

    public static System.Linq.Expressions.Expression<Func<Course, CourseDto>> ToCourse(AppDbContext db) =>
        c => new CourseDto(
            c.Id, c.Code, c.Name, c.MajorId, c.Major!.Name,
            c.Major.UniversityId, c.Major.University!.ShortName,
            db.Documents.Count(d => d.CourseId == c.Id));
}
