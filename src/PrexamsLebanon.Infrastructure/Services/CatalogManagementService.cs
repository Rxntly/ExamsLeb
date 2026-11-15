using Microsoft.EntityFrameworkCore;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Application.Dtos;
using PrexamsLebanon.Domain.Entities;
using PrexamsLebanon.Infrastructure.Persistence;

namespace PrexamsLebanon.Infrastructure.Services;

internal sealed class CatalogManagementService(AppDbContext db) : ICatalogManagementService
{
    // ---- Universities ----
    public async Task<UniversityDto> CreateUniversityAsync(UniversityRequest r, CancellationToken ct = default)
    {
        var shortName = r.ShortName.Trim();
        if (await db.Universities.AnyAsync(u => u.ShortName == shortName, ct))
            throw new ConflictException($"A university with acronym '{shortName}' already exists.");

        var uni = new University { Name = r.Name.Trim(), ShortName = shortName, City = DocumentService.Clean(r.City), Website = DocumentService.Clean(r.Website) };
        db.Universities.Add(uni);
        await db.SaveChangesAsync(ct);
        return await GetUniversity(uni.Id, ct);
    }

    public async Task<UniversityDto> UpdateUniversityAsync(int id, UniversityRequest r, CancellationToken ct = default)
    {
        var uni = await db.Universities.FirstOrDefaultAsync(u => u.Id == id, ct) ?? throw new NotFoundException("University not found.");
        var shortName = r.ShortName.Trim();
        if (await db.Universities.AnyAsync(u => u.ShortName == shortName && u.Id != id, ct))
            throw new ConflictException($"A university with acronym '{shortName}' already exists.");

        uni.Name = r.Name.Trim();
        uni.ShortName = shortName;
        uni.City = DocumentService.Clean(r.City);
        uni.Website = DocumentService.Clean(r.Website);
        await db.SaveChangesAsync(ct);
        return await GetUniversity(id, ct);
    }

    public async Task DeleteUniversityAsync(int id, CancellationToken ct = default)
    {
        var uni = await db.Universities.FirstOrDefaultAsync(u => u.Id == id, ct) ?? throw new NotFoundException("University not found.");
        var docs = await db.Documents.CountAsync(d => d.Course!.Major!.UniversityId == id, ct);
        if (docs > 0) throw new ConflictException($"Cannot delete: {docs} document(s) belong to this university. Delete or move them first.");

        // Users keep working accounts; their affiliation is simply cleared (FKs are NoAction, so do it explicitly).
        await db.Users.Where(u => u.UniversityId == id).ExecuteUpdateAsync(s => s.SetProperty(u => u.UniversityId, (int?)null).SetProperty(u => u.MajorId, (int?)null), ct);
        db.Universities.Remove(uni);
        await db.SaveChangesAsync(ct);
    }

    // ---- Majors ----
    public async Task<MajorDto> CreateMajorAsync(MajorRequest r, CancellationToken ct = default)
    {
        if (!await db.Universities.AnyAsync(u => u.Id == r.UniversityId, ct)) throw new ValidationException("The selected university does not exist.");
        var name = r.Name.Trim();
        if (await db.Majors.AnyAsync(m => m.UniversityId == r.UniversityId && m.Name == name, ct))
            throw new ConflictException("This university already has a major with that name.");

        var major = new Major { Name = name, UniversityId = r.UniversityId };
        db.Majors.Add(major);
        await db.SaveChangesAsync(ct);
        return await GetMajor(major.Id, ct);
    }

    public async Task<MajorDto> UpdateMajorAsync(int id, MajorRequest r, CancellationToken ct = default)
    {
        var major = await db.Majors.FirstOrDefaultAsync(m => m.Id == id, ct) ?? throw new NotFoundException("Major not found.");
        if (r.UniversityId != major.UniversityId) throw new ValidationException("A major cannot be moved to another university.");
        var name = r.Name.Trim();
        if (await db.Majors.AnyAsync(m => m.UniversityId == major.UniversityId && m.Name == name && m.Id != id, ct))
            throw new ConflictException("This university already has a major with that name.");

        major.Name = name;
        await db.SaveChangesAsync(ct);
        return await GetMajor(id, ct);
    }

    public async Task DeleteMajorAsync(int id, CancellationToken ct = default)
    {
        var major = await db.Majors.FirstOrDefaultAsync(m => m.Id == id, ct) ?? throw new NotFoundException("Major not found.");
        var docs = await db.Documents.CountAsync(d => d.Course!.MajorId == id, ct);
        if (docs > 0) throw new ConflictException($"Cannot delete: {docs} document(s) belong to this major. Delete or move them first.");

        await db.Users.Where(u => u.MajorId == id).ExecuteUpdateAsync(s => s.SetProperty(u => u.MajorId, (int?)null), ct);
        db.Majors.Remove(major);
        await db.SaveChangesAsync(ct);
    }

    // ---- Courses ----
    public async Task<CourseDto> GetOrCreateCourseAsync(CourseRequest r, CancellationToken ct = default)
    {
        if (!await db.Majors.AnyAsync(m => m.Id == r.MajorId, ct)) throw new ValidationException("The selected major does not exist.");
        var code = NormalizeCode(r.Code);

        var existing = await db.Courses.Where(c => c.MajorId == r.MajorId && c.Code == code).Select(c => c.Id).FirstOrDefaultAsync(ct);
        if (existing != 0) return await GetCourse(existing, ct);

        var course = new Course { Code = code, Name = r.Name.Trim(), MajorId = r.MajorId };
        db.Courses.Add(course);
        await db.SaveChangesAsync(ct);
        return await GetCourse(course.Id, ct);
    }

    public async Task<CourseDto> UpdateCourseAsync(int id, CourseRequest r, CancellationToken ct = default)
    {
        var course = await db.Courses.FirstOrDefaultAsync(c => c.Id == id, ct) ?? throw new NotFoundException("Course not found.");
        if (!await db.Majors.AnyAsync(m => m.Id == r.MajorId, ct)) throw new ValidationException("The selected major does not exist.");
        var code = NormalizeCode(r.Code);
        if (await db.Courses.AnyAsync(c => c.MajorId == r.MajorId && c.Code == code && c.Id != id, ct))
            throw new ConflictException("That major already has a course with this code.");

        course.MajorId = r.MajorId;
        course.Code = code;
        course.Name = r.Name.Trim();
        await db.SaveChangesAsync(ct);
        return await GetCourse(id, ct);
    }

    public async Task DeleteCourseAsync(int id, CancellationToken ct = default)
    {
        var course = await db.Courses.FirstOrDefaultAsync(c => c.Id == id, ct) ?? throw new NotFoundException("Course not found.");
        var docs = await db.Documents.CountAsync(d => d.CourseId == id, ct);
        if (docs > 0) throw new ConflictException($"Cannot delete: {docs} document(s) belong to this course. Delete or move them first.");
        db.Courses.Remove(course);
        await db.SaveChangesAsync(ct);
    }

    private static string NormalizeCode(string code) =>
        System.Text.RegularExpressions.Regex.Replace(code.Trim().ToUpperInvariant(), @"\s+", " ");

    private async Task<UniversityDto> GetUniversity(int id, CancellationToken ct) =>
        await db.Universities.AsNoTracking().Where(u => u.Id == id).Select(CatalogProjections.ToUniversity(db)).FirstAsync(ct);

    private async Task<MajorDto> GetMajor(int id, CancellationToken ct) =>
        await db.Majors.AsNoTracking().Where(m => m.Id == id).Select(CatalogProjections.ToMajor(db)).FirstAsync(ct);

    private async Task<CourseDto> GetCourse(int id, CancellationToken ct) =>
        await db.Courses.AsNoTracking().Where(c => c.Id == id).Select(CatalogProjections.ToCourse(db)).FirstAsync(ct);
}
