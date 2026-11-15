using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Application.Dtos;
using PrexamsLebanon.Domain.Enums;

namespace PrexamsLebanon.API.Controllers;

public sealed class UploadDocumentForm
{
    [Required] public IFormFile? File { get; set; }
    [Required, StringLength(200, MinimumLength = 3)] public string Title { get; set; } = "";
    [StringLength(2000)] public string? Description { get; set; }
    [Range(1, int.MaxValue)] public int CourseId { get; set; }
    [EnumDataType(typeof(ExamType))] public ExamType ExamType { get; set; }
    [EnumDataType(typeof(Semester))] public Semester Semester { get; set; }
    [Range(1990, 2100)] public int Year { get; set; }
    [StringLength(150)] public string? ProfessorName { get; set; }

    /// <summary>Hide my name on this upload. Guests are always anonymous.</summary>
    public bool IsAnonymous { get; set; }
}

[ApiController]
[Route("api/documents")]
public sealed class DocumentsController(IDocumentService documents) : ControllerBase
{
    private const long MaxRequestBytes = 30 * 1024 * 1024;

    /// <summary>Browse/search documents. Filters: universityId, majorId, courseId, examType, semester, year, professor, search; sort = newest|oldest|popular.</summary>
    [HttpGet, AllowAnonymous]
    public async Task<ActionResult<PagedResult<DocumentSummaryDto>>> Search([FromQuery] DocumentQuery query, CancellationToken ct) =>
        Ok(await documents.SearchAsync(query, ct));

    /// <summary>Values for building filter dropdowns (years and professors that actually exist, optionally for one course).</summary>
    [HttpGet("filters"), AllowAnonymous]
    public async Task<ActionResult<DocumentFilterOptions>> Filters([FromQuery] int? courseId, CancellationToken ct) =>
        Ok(await documents.GetFilterOptionsAsync(courseId, ct));

    [HttpGet("{id:int}"), AllowAnonymous]
    public async Task<ActionResult<DocumentDetailDto>> Get(int id, CancellationToken ct) =>
        Ok(await documents.GetAsync(id, ct));

    [HttpGet("{id:int}/download"), AllowAnonymous]
    public async Task<IActionResult> Download(int id, CancellationToken ct)
    {
        var file = await documents.DownloadAsync(id, countDownload: true, ct);
        return File(file.Content, file.ContentType, file.FileName);
    }

    /// <summary>Inline rendering for in-browser preview (PDF/images). Does not count as a download.</summary>
    [HttpGet("{id:int}/preview"), AllowAnonymous]
    public async Task<IActionResult> Preview(int id, CancellationToken ct)
    {
        var file = await documents.DownloadAsync(id, countDownload: false, ct);
        var previewable = file.ContentType == "application/pdf" || file.ContentType.StartsWith("image/");
        if (!previewable)
        {
            await file.Content.DisposeAsync();
            return StatusCode(StatusCodes.Status415UnsupportedMediaType, new ProblemDetails
            {
                Status = 415, Title = "No preview", Detail = "This file type cannot be previewed in the browser. Download it instead."
            });
        }
        return File(file.Content, file.ContentType); // no file name => Content-Disposition: inline
    }

    [HttpPost("{id:int}/report"), AllowAnonymous, EnableRateLimiting("contact")]
    public async Task<IActionResult> Report(int id, ReportDocumentRequest request, CancellationToken ct)
    {
        await documents.ReportAsync(id, request, ct);
        return Accepted();
    }

    /// <summary>Instant upload for members and guests (send a bearer token to upload as a member).</summary>
    [HttpPost, AllowAnonymous, EnableRateLimiting("upload")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(MaxRequestBytes), RequestFormLimits(MultipartBodyLengthLimit = MaxRequestBytes)]
    public async Task<ActionResult<DocumentDetailDto>> Upload([FromForm] UploadDocumentForm form, CancellationToken ct)
    {
        if (form.File is null || form.File.Length == 0)
            throw new PrexamsLebanon.Application.Common.ValidationException("A non-empty file is required.");

        var command = new UploadDocumentCommand(
            form.Title, form.Description, form.CourseId, form.ExamType, form.Semester,
            form.Year, form.ProfessorName, form.IsAnonymous);

        await using var stream = form.File.OpenReadStream();
        var created = await documents.UploadAsync(command, stream, form.File.FileName, ct);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}"), Authorize]
    public async Task<ActionResult<DocumentDetailDto>> Update(int id, UpdateDocumentRequest request, CancellationToken ct) =>
        Ok(await documents.UpdateAsync(id, request, ct));

    [HttpDelete("{id:int}"), Authorize]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        await documents.DeleteAsync(id, ct);
        return NoContent();
    }
}
