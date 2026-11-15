using Microsoft.EntityFrameworkCore;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Application.Dtos;
using PrexamsLebanon.Domain.Entities;
using PrexamsLebanon.Domain.Enums;
using PrexamsLebanon.Infrastructure.Persistence;

namespace PrexamsLebanon.Infrastructure.Services;

internal sealed class UserManagementService(AppDbContext db, ICurrentUser currentUser) : IUserManagementService
{
    public Task<PagedResult<AdminUserDto>> SearchAsync(AdminUserQuery query, CancellationToken ct = default)
    {
        var q = db.Users.AsNoTracking().AsQueryable();
        if (query.Role is { } role) q = q.Where(u => u.Role == role);
        if (query.IsActive is bool active) q = q.Where(u => u.IsActive == active);
        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var p = QueryExtensions.ContainsPattern(query.Search);
            q = q.Where(u => EF.Functions.Like(u.Email, p, "\\") || EF.Functions.Like(u.FullName, p, "\\") || EF.Functions.Like(u.Username, p, "\\"));
        }

        return q.OrderByDescending(u => u.CreatedAtUtc).Select(ToDto).ToPagedAsync(query, ct);
    }

    public async Task<AdminUserDto> GetAsync(int id, CancellationToken ct = default) =>
        await db.Users.AsNoTracking().Where(u => u.Id == id).Select(ToDto).FirstOrDefaultAsync(ct)
        ?? throw new NotFoundException("User not found.");

    public async Task<AdminUserDto> SetRoleAsync(int id, UpdateUserRoleRequest request, CancellationToken ct = default)
    {
        var user = await Find(id, ct);
        if (user.Role == UserRole.Admin && request.Role != UserRole.Admin)
            await GuardAdminLossAsync(user, "demote", ct);

        user.Role = request.Role;
        await db.SaveChangesAsync(ct);
        return await GetAsync(id, ct);
    }

    public async Task<AdminUserDto> SetStatusAsync(int id, UpdateUserStatusRequest request, CancellationToken ct = default)
    {
        var user = await Find(id, ct);
        if (!request.IsActive && user.Role == UserRole.Admin)
            await GuardAdminLossAsync(user, "deactivate", ct);

        user.IsActive = request.IsActive;
        await db.SaveChangesAsync(ct);
        return await GetAsync(id, ct);
    }

    public async Task DeleteAsync(int id, CancellationToken ct = default)
    {
        var user = await Find(id, ct);
        if (user.Role == UserRole.Admin) await GuardAdminLossAsync(user, "delete", ct);

        // Uploads are kept and become orphaned (displayed as Anonymous) via FK SET NULL.
        db.Users.Remove(user);
        await db.SaveChangesAsync(ct);
    }

    /// <summary>Prevents admins from locking themselves out or removing the last active admin.</summary>
    private async Task GuardAdminLossAsync(User target, string action, CancellationToken ct)
    {
        if (target.Id == currentUser.UserId)
            throw new ConflictException($"You cannot {action} your own admin account.");
        var otherAdmins = await db.Users.CountAsync(u => u.Role == UserRole.Admin && u.IsActive && u.Id != target.Id, ct);
        if (otherAdmins == 0)
            throw new ConflictException($"Cannot {action} the last active administrator.");
    }

    private async Task<User> Find(int id, CancellationToken ct) =>
        await db.Users.FirstOrDefaultAsync(u => u.Id == id, ct) ?? throw new NotFoundException("User not found.");

    private static readonly System.Linq.Expressions.Expression<Func<User, AdminUserDto>> ToDto = u => new AdminUserDto(
        u.Id, u.Email, u.FullName, u.Username, u.Role, u.IsActive, u.IsProfilePrivate,
        u.Documents.Count, u.CreatedAtUtc, u.LastLoginAtUtc);
}
