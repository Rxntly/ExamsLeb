using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Application.Dtos;

namespace PrexamsLebanon.API.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/admin")]
public sealed class AdminController(
    IAnalyticsService analytics,
    IDocumentAdminService documents,
    IUserManagementService users,
    IContactService contact,
    ICatalogManagementService catalog) : ControllerBase
{
    // ---- Analytics ----
    [HttpGet("analytics")]
    public async Task<ActionResult<AnalyticsDto>> Analytics(CancellationToken ct) => Ok(await analytics.GetAsync(ct));

    // ---- Uploads management ----
    /// <summary>Searchable uploads list (title, course, professor, file name, uploader name/email) with the public filters plus isGuest/uploaderId.</summary>
    [HttpGet("documents")]
    public async Task<ActionResult<PagedResult<AdminDocumentDto>>> Documents([FromQuery] AdminDocumentQuery query, CancellationToken ct) =>
        Ok(await documents.SearchAsync(query, ct));

    [HttpGet("documents/{id:int}")]
    public async Task<ActionResult<AdminDocumentDto>> GetDocument(int id, CancellationToken ct) =>
        Ok(await documents.GetAsync(id, ct));

    [HttpPut("documents/{id:int}")]
    public async Task<ActionResult<AdminDocumentDto>> UpdateDocument(int id, UpdateDocumentRequest request, CancellationToken ct) =>
        Ok(await documents.UpdateAsync(id, request, ct));

    [HttpGet("documents/{id:int}/reports")]
    public async Task<ActionResult<IReadOnlyList<DocumentReportDto>>> DocumentReports(int id, CancellationToken ct) =>
        Ok(await documents.GetReportsAsync(id, ct));

    [HttpPut("reports/{reportId:int}/resolved")]
    public async Task<ActionResult<DocumentReportDto>> SetReportResolved(int reportId, SetResolvedRequest request, CancellationToken ct) =>
        Ok(await documents.SetReportResolvedAsync(reportId, request, ct));

    [HttpDelete("documents/{id:int}")]
    public async Task<IActionResult> DeleteDocument(int id, CancellationToken ct)
    {
        await documents.DeleteAsync(id, ct);
        return NoContent();
    }

    // ---- User management ----
    [HttpGet("users")]
    public async Task<ActionResult<PagedResult<AdminUserDto>>> Users([FromQuery] AdminUserQuery query, CancellationToken ct) =>
        Ok(await users.SearchAsync(query, ct));

    [HttpGet("users/{id:int}")]
    public async Task<ActionResult<AdminUserDto>> GetUser(int id, CancellationToken ct) => Ok(await users.GetAsync(id, ct));

    [HttpPut("users/{id:int}/role")]
    public async Task<ActionResult<AdminUserDto>> SetRole(int id, UpdateUserRoleRequest request, CancellationToken ct) =>
        Ok(await users.SetRoleAsync(id, request, ct));

    [HttpPut("users/{id:int}/status")]
    public async Task<ActionResult<AdminUserDto>> SetStatus(int id, UpdateUserStatusRequest request, CancellationToken ct) =>
        Ok(await users.SetStatusAsync(id, request, ct));

    [HttpDelete("users/{id:int}")]
    public async Task<IActionResult> DeleteUser(int id, CancellationToken ct)
    {
        await users.DeleteAsync(id, ct);
        return NoContent();
    }

    // ---- University / major / course manager ----
    [HttpPost("universities")]
    public async Task<ActionResult<UniversityDto>> CreateUniversity(UniversityRequest r, CancellationToken ct) => Ok(await catalog.CreateUniversityAsync(r, ct));

    [HttpPut("universities/{id:int}")]
    public async Task<ActionResult<UniversityDto>> UpdateUniversity(int id, UniversityRequest r, CancellationToken ct) => Ok(await catalog.UpdateUniversityAsync(id, r, ct));

    [HttpDelete("universities/{id:int}")]
    public async Task<IActionResult> DeleteUniversity(int id, CancellationToken ct) { await catalog.DeleteUniversityAsync(id, ct); return NoContent(); }

    [HttpPost("majors")]
    public async Task<ActionResult<MajorDto>> CreateMajor(MajorRequest r, CancellationToken ct) => Ok(await catalog.CreateMajorAsync(r, ct));

    [HttpPut("majors/{id:int}")]
    public async Task<ActionResult<MajorDto>> UpdateMajor(int id, MajorRequest r, CancellationToken ct) => Ok(await catalog.UpdateMajorAsync(id, r, ct));

    [HttpDelete("majors/{id:int}")]
    public async Task<IActionResult> DeleteMajor(int id, CancellationToken ct) { await catalog.DeleteMajorAsync(id, ct); return NoContent(); }

    [HttpPost("courses")]
    public async Task<ActionResult<CourseDto>> CreateCourse(CourseRequest r, CancellationToken ct) => Ok(await catalog.GetOrCreateCourseAsync(r, ct));

    [HttpPut("courses/{id:int}")]
    public async Task<ActionResult<CourseDto>> UpdateCourse(int id, CourseRequest r, CancellationToken ct) => Ok(await catalog.UpdateCourseAsync(id, r, ct));

    [HttpDelete("courses/{id:int}")]
    public async Task<IActionResult> DeleteCourse(int id, CancellationToken ct) { await catalog.DeleteCourseAsync(id, ct); return NoContent(); }

    // ---- Contact form submissions ----
    [HttpGet("contact-messages")]
    public async Task<ActionResult<PagedResult<ContactMessageDto>>> ContactMessages([FromQuery] ContactMessageQuery query, CancellationToken ct) =>
        Ok(await contact.SearchAsync(query, ct));

    [HttpPut("contact-messages/{id:int}/read")]
    public async Task<ActionResult<ContactMessageDto>> SetRead(int id, SetReadStateRequest request, CancellationToken ct) =>
        Ok(await contact.SetReadStateAsync(id, request, ct));

    [HttpDelete("contact-messages/{id:int}")]
    public async Task<IActionResult> DeleteContactMessage(int id, CancellationToken ct)
    {
        await contact.DeleteAsync(id, ct);
        return NoContent();
    }
}
