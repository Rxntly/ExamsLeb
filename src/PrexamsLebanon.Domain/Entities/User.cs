using PrexamsLebanon.Domain.Common;
using PrexamsLebanon.Domain.Enums;

namespace PrexamsLebanon.Domain.Entities;

public class User : BaseEntity
{
    public required string Email { get; set; }
    public required string FullName { get; set; }
    public required string Username { get; set; }
    public int? GraduationYear { get; set; }
    public required string PasswordHash { get; set; }
    public UserRole Role { get; set; } = UserRole.Student;
    public bool IsActive { get; set; } = true;

    public string? Bio { get; set; }

    /// <summary>When true, the user's name/profile is hidden and all their uploads display as "Anonymous".</summary>
    public bool IsProfilePrivate { get; set; }

    public int? UniversityId { get; set; }
    public int? MajorId { get; set; }
    public DateTime? LastLoginAtUtc { get; set; }

    public ICollection<Document> Documents { get; set; } = new List<Document>();
}
