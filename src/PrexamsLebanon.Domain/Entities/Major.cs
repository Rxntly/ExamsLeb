using PrexamsLebanon.Domain.Common;

namespace PrexamsLebanon.Domain.Entities;

public class Major : BaseEntity
{
    public required string Name { get; set; }
    public int UniversityId { get; set; }
    public University? University { get; set; }

    public ICollection<Course> Courses { get; set; } = new List<Course>();
}
