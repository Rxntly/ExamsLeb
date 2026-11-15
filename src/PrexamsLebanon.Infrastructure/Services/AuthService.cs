using Microsoft.EntityFrameworkCore;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Application.Dtos;
using PrexamsLebanon.Domain.Entities;
using PrexamsLebanon.Domain.Enums;
using PrexamsLebanon.Infrastructure.Persistence;

namespace PrexamsLebanon.Infrastructure.Services;

internal static class UserMapping
{
    public static UserDto ToDto(this User u) =>
        new(u.Id, u.Email, u.FullName, u.Username, u.Role, u.Bio, u.IsProfilePrivate, u.UniversityId, u.MajorId, u.GraduationYear, u.CreatedAtUtc);
}

internal static class UsernameRules
{
    // Reserved so they can't shadow static routes such as /users/top.
    public static readonly HashSet<string> Reserved = new(StringComparer.OrdinalIgnoreCase) { "top", "me", "new", "api" };

    public static async Task ValidateAffiliationAsync(AppDbContext db, int? universityId, int? majorId, CancellationToken ct)
    {
        if (universityId is int uniId && !await db.Universities.AnyAsync(u => u.Id == uniId, ct))
            throw new ValidationException("The selected university does not exist.");
        if (majorId is int mId)
        {
            var major = await db.Majors.AsNoTracking().FirstOrDefaultAsync(m => m.Id == mId, ct)
                        ?? throw new ValidationException("The selected major does not exist.");
            if (universityId is null || major.UniversityId != universityId)
                throw new ValidationException("The selected major does not belong to the selected university.");
        }
    }
}

internal sealed class AuthService(
    AppDbContext db,
    IPasswordHasher hasher,
    IJwtTokenService tokens,
    ICurrentUser currentUser) : IAuthService
{
    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct = default)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        if (await db.Users.AnyAsync(u => u.Email == email, ct))
            throw new ConflictException("An account with this email already exists.");

        var username = request.Username.Trim().ToLowerInvariant();
        if (UsernameRules.Reserved.Contains(username))
            throw new ValidationException("That username is reserved.");
        if (await db.Users.AnyAsync(u => u.Username == username, ct))
            throw new ConflictException("That username is already taken.");
        await UsernameRules.ValidateAffiliationAsync(db, request.UniversityId, request.MajorId, ct);

        // Instant registration: no email verification step, account is active immediately.
        var user = new User
        {
            Email = email,
            FullName = request.FullName.Trim(),
            Username = username,
            UniversityId = request.UniversityId,
            MajorId = request.MajorId,
            GraduationYear = request.GraduationYear,
            PasswordHash = hasher.Hash(request.Password),
            Role = UserRole.Student,
            LastLoginAtUtc = DateTime.UtcNow
        };
        db.Users.Add(user);

        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateException) { throw new ConflictException("An account with this email or username already exists."); }

        return Build(user);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == email, ct);

        if (user is null || !hasher.Verify(request.Password, user.PasswordHash))
            throw new UnauthorizedException("Invalid email or password.");
        if (!user.IsActive)
            throw new ForbiddenException("This account has been deactivated.");

        user.LastLoginAtUtc = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        return Build(user);
    }

    public async Task LogoutAsync(CancellationToken ct = default)
    {
        if (currentUser.TokenId is null || currentUser.TokenExpiresAtUtc is null) return;

        var now = DateTime.UtcNow;
        // Opportunistic cleanup of tokens that have expired anyway.
        await db.RevokedTokens.Where(t => t.ExpiresAtUtc < now).ExecuteDeleteAsync(ct);

        if (!await db.RevokedTokens.AnyAsync(t => t.Jti == currentUser.TokenId, ct))
        {
            db.RevokedTokens.Add(new RevokedToken { Jti = currentUser.TokenId, ExpiresAtUtc = currentUser.TokenExpiresAtUtc.Value });
            await db.SaveChangesAsync(ct);
        }
    }

    private AuthResponse Build(User user)
    {
        var issued = tokens.Issue(user);
        return new AuthResponse(issued.Token, issued.ExpiresAtUtc, user.ToDto());
    }
}

internal sealed class TokenStatusService(AppDbContext db) : ITokenStatusService
{
    public async Task<bool> IsTokenValidAsync(int userId, string? jti, string? role, CancellationToken ct = default)
    {
        if (string.IsNullOrEmpty(jti)) return false;
        if (await db.RevokedTokens.AnyAsync(t => t.Jti == jti, ct)) return false;
        // Role is baked into the JWT, so a role change (e.g. admin demotion) invalidates old tokens.
        if (!Enum.TryParse<UserRole>(role, out var parsedRole)) return false;
        return await db.Users.AnyAsync(u => u.Id == userId && u.IsActive && u.Role == parsedRole, ct);
    }
}

