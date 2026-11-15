using PrexamsLebanon.Domain.Common;

namespace PrexamsLebanon.Domain.Entities;

public class ContactMessage : BaseEntity
{
    public required string Name { get; set; }
    public required string Email { get; set; }
    public required string Subject { get; set; }
    public required string Message { get; set; }
    public bool IsRead { get; set; }
}
