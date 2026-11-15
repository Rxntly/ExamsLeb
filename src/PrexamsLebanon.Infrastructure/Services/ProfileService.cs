using Microsoft.EntityFrameworkCore;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Application.Dtos;
using PrexamsLebanon.Domain.Entities;
using PrexamsLebanon.Infrastructure.Persistence;

namespace PrexamsLebanon.Infrastructure.Services;

internal sealed class ProfileService(AppDbContext db, ICurrentUser currentUser, IPasswordHasher hasher) : IProfileService
{
    public async Task<UserDto> GetMeAsync(CancellationToken ct = default) => (await LoadMeAsync(ct)).ToDto();

    public async Task<UserDto> UpdateProfileAsync(UpdateProfileRequest request, CancellationToken ct = default)
    {
        var user = await LoadMeAsync(ct);

        var username = request.Username.Trim().ToLowerInvariant();
        if (username != user.Username)
        {
            if (UsernameRules.Reserved.Contains(username)) throw new ValidationException("That username is reserved.");
            if (await db.Users.AnyAsync(u => u.Username == username && u.Id != user.Id, ct))
                throw new ConflictException("That username is already taken.");
        }
        await UsernameRules.ValidateAffiliationAsync(db, request.UniversityId, request.MajorId, ct);

        user.FullName = request.FullName.Trim();
        user.Username = username;
        user.Bio = DocumentService.Clean(request.Bio);
        user.UniversityId = request.UniversityId;
        user.MajorId = request.MajorId;
        user.GraduationYear = request.GraduationYear;
        await db.SaveChangesAsync(ct);
        return user.ToDto();
    }

    public async Task<UserDto> SetPrivacyAsync(UpdatePrivacyRequest request, CancellationToken ct = default)
    {
        var user = await LoadMeAsync(ct);
        user.IsProfilePrivate = request.IsProfilePrivate;
        await db.SaveChangesAsync(ct);
        return user.ToDto();
    }

    public async Task ChangePasswordAsync(ChangePasswordRequest request, CancellationToken ct = default)
    {
        var user = await LoadMeAsync(ct);
        if (!hasher.Verify(request.CurrentPassword, user.PasswordHash))
            throw new ValidationException("Current password is incorrect.");
        user.PasswordHash = hasher.Hash(request.NewPassword);
        await db.SaveChangesAsync(ct);
    }

    public async Task<PagedResult<DocumentSummaryDto>> GetMyDocumentsAsync(PageRequest page, CancellationToken ct = default)
    {
        var id = RequireUserId();
        // The owner sees their own uploads' real display state (an "Anonymous" upload still shows as such).
        return await db.Documents.AsNoTracking()
            .Where(d => d.UploaderId == id)
            .OrderByDescending(d => d.CreatedAtUtc)
            .Select(DocumentQueries.ToSummary)
            .ToPagedAsync(page, ct);
    }

    public async Task<PublicProfileDto> GetPublicProfileAsync(string username, CancellationToken ct = default)
    {
        var name = username.Trim().ToLowerInvariant();
        var user = await db.Users.AsNoTracking()
            .Where(u => u.Username == name && u.IsActive)
            .Select(u => new
            {
                u.Id, u.Username, u.FullName, u.Bio, u.IsProfilePrivate, u.GraduationYear, u.CreatedAtUtc,
                University = u.UniversityId == null ? null : db.Universities.Where(x => x.Id == u.UniversityId).Select(x => x.ShortName).FirstOrDefault(),
                Major = u.MajorId == null ? null : db.Majors.Where(x => x.Id == u.MajorId).Select(x => x.Name).FirstOrDefault(),
                Uploads = u.Documents.Count(d => !d.IsAnonymous),
                Downloads = u.Documents.Where(d => !d.IsAnonymous).Sum(d => (int?)d.DownloadCount) ?? 0
            })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException("User not found.");

        if (user.IsProfilePrivate && !CanSeePrivate(user.Id))
            return new PublicProfileDto(user.Username, true, null, null, null, null, null, 0, 0, null);

        return new PublicProfileDto(user.Username, user.IsProfilePrivate, user.FullName, user.Bio, user.University, user.Major,
            user.GraduationYear, user.Uploads, user.Downloads, user.CreatedAtUtc);
    }

    public async Task<PagedResult<DocumentSummaryDto>> GetPublicDocumentsAsync(string username, DocumentQuery query, CancellationToken ct = default)
    {
        var name = username.Trim().ToLowerInvariant();
        var user = await db.Users.AsNoTracking().Where(u => u.Username == name && u.IsActive)
            .Select(u => new { u.Id, u.IsProfilePrivate }).FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException("User not found.");

        if (user.IsProfilePrivate && !CanSeePrivate(user.Id))
            return new PagedResult<DocumentSummaryDto>([], query.NormalizedPage, query.NormalizedPageSize, 0);

        // Anonymous uploads never appear on a public profile.
        return await db.Documents.AsNoTracking()
            .Where(d => d.UploaderId == user.Id && !d.IsAnonymous)
            .ApplyFilters(query)
            .Select(DocumentQueries.ToSummary)
            .ToPagedAsync(query, ct);
    }

    private bool CanSeePrivate(int ownerId) => currentUser.UserId == ownerId || currentUser.IsAdmin;

    private int RequireUserId() => currentUser.UserId ?? throw new UnauthorizedException("Sign in required.");

    private async Task<User> LoadMeAsync(CancellationToken ct)
    {
        var id = RequireUserId();
        return await db.Users.FirstOrDefaultAsync(u => u.Id == id, ct) ?? throw new UnauthorizedException("Account no longer exists.");
    }
}
