using PrexamsLebanon.Domain.Common;

namespace PrexamsLebanon.Domain.Entities;

public class University : BaseEntity
{
    public required string Name { get; set; }
    public required string ShortName { get; set; }
    public string? City { get; set; }
    public string? Website { get; set; }

    public ICollection<Major> Majors { get; set; } = new List<Major>();
}
