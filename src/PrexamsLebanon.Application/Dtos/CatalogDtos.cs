using System.ComponentModel.DataAnnotations;

namespace PrexamsLebanon.Application.Dtos;

public sealed record UniversityDto(int Id, string Name, string ShortName, string Slug, string? City, string? Website, int MajorCount, int CourseCount, int DocumentCount);

public sealed record MajorDto(int Id, string Name, int UniversityId, string UniversityShortName, int CourseCount, int DocumentCount);

public sealed record CourseDto(
    int Id, string Code, string Name,
    int MajorId, string MajorName,
    int UniversityId, string UniversityShortName,
    int DocumentCount);

public sealed record CourseQuery
{
    public int? UniversityId { get; init; }
    public int? MajorId { get; init; }
    public string? Search { get; init; }

    /// <summary>name (default: by code) | popular (most documents first)</summary>
    public string? Sort { get; init; }
    public int? Take { get; init; }
}

public sealed record UniversityRequest(
    [Required, StringLength(200, MinimumLength = 3)] string Name,
    [Required, StringLength(20, MinimumLength = 2), RegularExpression(@"^[A-Za-z0-9]+$", ErrorMessage = "Acronym must be letters/digits only.")] string ShortName,
    [StringLength(100)] string? City,
    [StringLength(200), Url] string? Website);

public sealed record MajorRequest(
    [Range(1, int.MaxValue)] int UniversityId,
    [Required, StringLength(200, MinimumLength = 2)] string Name);

public sealed record CourseRequest(
    [Range(1, int.MaxValue)] int MajorId,
    [Required, StringLength(30, MinimumLength = 2)] string Code,
    [Required, StringLength(250, MinimumLength = 3)] string Name);
