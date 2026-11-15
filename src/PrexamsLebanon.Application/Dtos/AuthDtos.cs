using System.ComponentModel.DataAnnotations;
using PrexamsLebanon.Domain.Enums;

namespace PrexamsLebanon.Application.Dtos;

public sealed record RegisterRequest(
    [Required, StringLength(100, MinimumLength = 2)] string FullName,
    [Required, StringLength(30, MinimumLength = 3),
        RegularExpression(@"^[A-Za-z0-9_.]+$", ErrorMessage = "Username may only contain letters, digits, '_' and '.'.")] string Username,
    [Required, EmailAddress, StringLength(256)] string Email,
    [Required, StringLength(100, MinimumLength = 8),
        RegularExpression(@"^(?=.*[A-Za-z])(?=.*\d).+$", ErrorMessage = "Password must contain at least one letter and one digit.")] string Password,
    int? UniversityId,
    int? MajorId,
    [Range(1990, 2045)] int? GraduationYear);

public sealed record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password);

public sealed record AuthResponse(string Token, DateTime ExpiresAtUtc, UserDto User);

/// <summary>The signed-in user's own view of their account.</summary>
public sealed record UserDto(
    int Id,
    string Email,
    string FullName,
    string Username,
    UserRole Role,
    string? Bio,
    bool IsProfilePrivate,
    int? UniversityId,
    int? MajorId,
    int? GraduationYear,
    DateTime CreatedAtUtc);

public sealed record IssuedToken(string Token, string Jti, DateTime ExpiresAtUtc);
