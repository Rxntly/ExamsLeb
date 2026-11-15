using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Application.Dtos;

namespace PrexamsLebanon.API.Controllers;

[ApiController]
public sealed class ProfileController(IProfileService profiles) : ControllerBase
{
    [HttpGet("api/profile/me"), Authorize]
    public async Task<ActionResult<UserDto>> Me(CancellationToken ct) => Ok(await profiles.GetMeAsync(ct));

    [HttpPut("api/profile/me"), Authorize]
    public async Task<ActionResult<UserDto>> Update(UpdateProfileRequest request, CancellationToken ct) =>
        Ok(await profiles.UpdateProfileAsync(request, ct));

    /// <summary>Global privacy toggle: hides the profile and shows all of the user's uploads as "Anonymous".</summary>
    [HttpPut("api/profile/me/privacy"), Authorize]
    public async Task<ActionResult<UserDto>> SetPrivacy(UpdatePrivacyRequest request, CancellationToken ct) =>
        Ok(await profiles.SetPrivacyAsync(request, ct));

    [HttpPut("api/profile/me/password"), Authorize]
    public async Task<IActionResult> ChangePassword(ChangePasswordRequest request, CancellationToken ct)
    {
        await profiles.ChangePasswordAsync(request, ct);
        return NoContent();
    }

    [HttpGet("api/profile/me/documents"), Authorize]
    public async Task<ActionResult<PagedResult<DocumentSummaryDto>>> MyDocuments([FromQuery] PageRequest page, CancellationToken ct) =>
        Ok(await profiles.GetMyDocumentsAsync(page, ct));

    /// <summary>Public profile. Private profiles return isPrivate=true with no identifying data (except to the owner and admins).</summary>
    [HttpGet("api/users/{username}"), AllowAnonymous]
    public async Task<ActionResult<PublicProfileDto>> PublicProfile(string username, CancellationToken ct) =>
        Ok(await profiles.GetPublicProfileAsync(username, ct));

    /// <summary>Documents attributed to this user (anonymous uploads excluded). Filter with courseId / examType.</summary>
    [HttpGet("api/users/{username}/documents"), AllowAnonymous]
    public async Task<ActionResult<PagedResult<DocumentSummaryDto>>> PublicDocuments(string username, [FromQuery] DocumentQuery query, CancellationToken ct) =>
        Ok(await profiles.GetPublicDocumentsAsync(username, query, ct));
}
