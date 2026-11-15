using System.ComponentModel.DataAnnotations;
using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Domain.Enums;

namespace PrexamsLebanon.Application.Dtos;

public sealed record UpdateProfileRequest(
    [Required, StringLength(100, MinimumLength = 2)] string FullName,
    [Required, StringLength(30, MinimumLength = 3),
        RegularExpression(@"^[A-Za-z0-9_.]+$", ErrorMessage = "Username may only contain letters, digits, '_' and '.'.")] string Username,
    [StringLength(500)] string? Bio,
    int? UniversityId,
    int? MajorId,
    [Range(1990, 2045)] int? GraduationYear);

public sealed record UpdatePrivacyRequest(bool IsProfilePrivate);

public sealed record ChangePasswordRequest(
    [Required] string CurrentPassword,
    [Required, StringLength(100, MinimumLength = 8),
        RegularExpression(@"^(?=.*[A-Za-z])(?=.*\d).+$", ErrorMessage = "Password must contain at least one letter and one digit.")] string NewPassword);

/// <summary>
/// What other visitors see. For private profiles viewed by others, <see cref="IsPrivate"/> is true and every
/// identifying field is null. Never exposes email.
/// </summary>
public sealed record PublicProfileDto(
    string Username,
    bool IsPrivate,
    string? FullName,
    string? Bio,
    string? UniversityShortName,
    string? MajorName,
    int? GraduationYear,
    int UploadCount,
    int TotalDownloads,
    DateTime? JoinedAtUtc);

public sealed record PublicUserQuery : PageRequest
{
    public string? Search { get; init; }
    public int? UniversityId { get; init; }
}

public sealed record PublicUserCardDto(
    string Username, string FullName, string? UniversityShortName, string? Bio, int UploadCount, DateTime JoinedAtUtc);

/// <summary>Leaderboard row. Private users appear as "Anonymous Student" with a null username (no profile link).</summary>
public sealed record TopContributorDto(string? Username, string DisplayName, string? UniversityShortName, int UploadCount, int TotalDownloads);

public sealed record StatsDto(int Universities, int Courses, int Documents, int Contributors, int Downloads);

public sealed record AdminUserDto(
    int Id, string Email, string FullName, string Username, UserRole Role, bool IsActive, bool IsProfilePrivate,
    int DocumentCount, DateTime CreatedAtUtc, DateTime? LastLoginAtUtc);

public sealed record AdminUserQuery : PageRequest
{
    public string? Search { get; init; }
    public UserRole? Role { get; init; }
    public bool? IsActive { get; init; }
}

public sealed record UpdateUserRoleRequest(UserRole Role);
public sealed record UpdateUserStatusRequest(bool IsActive);
