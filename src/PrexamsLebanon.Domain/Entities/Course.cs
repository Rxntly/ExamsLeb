using PrexamsLebanon.Domain.Common;

namespace PrexamsLebanon.Domain.Entities;

public class Course : BaseEntity
{
    /// <summary>Official catalog code, e.g. "CMPS 200".</summary>
    public required string Code { get; set; }
    public required string Name { get; set; }
    public int MajorId { get; set; }
    public Major? Major { get; set; }
}
