using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Dtos;

namespace PrexamsLebanon.API.Controllers;

[ApiController]
[Route("api")]
public sealed class CatalogController(ICatalogService catalog, ICatalogManagementService management) : ControllerBase
{
    [HttpGet("universities"), AllowAnonymous]
    public async Task<ActionResult<IReadOnlyList<UniversityDto>>> Universities(CancellationToken ct) =>
        Ok(await catalog.GetUniversitiesAsync(ct));

    [HttpGet("universities/{universityId:int}/majors"), AllowAnonymous]
    public async Task<ActionResult<IReadOnlyList<MajorDto>>> Majors(int universityId, CancellationToken ct) =>
        Ok(await catalog.GetMajorsAsync(universityId, ct));

    /// <summary>Courses filtered by universityId and/or majorId, with optional code/name search.</summary>
    [HttpGet("courses"), AllowAnonymous]
    public async Task<ActionResult<IReadOnlyList<CourseDto>>> Courses([FromQuery] CourseQuery query, CancellationToken ct) =>
        Ok(await catalog.GetCoursesAsync(query, ct));

    /// <summary>Quick-add from the upload form. Returns the existing course if the code already exists in that major.</summary>
    [HttpPost("courses"), Authorize, Microsoft.AspNetCore.RateLimiting.EnableRateLimiting("upload")]
    public async Task<ActionResult<CourseDto>> AddCourse(CourseRequest request, CancellationToken ct) =>
        Ok(await management.GetOrCreateCourseAsync(request, ct));

    [HttpGet("courses/{courseId:int}"), AllowAnonymous]
    public async Task<ActionResult<CourseDto>> Course(int courseId, CancellationToken ct) =>
        Ok(await catalog.GetCourseAsync(courseId, ct));
}
