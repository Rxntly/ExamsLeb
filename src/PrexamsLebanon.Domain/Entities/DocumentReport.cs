using PrexamsLebanon.Domain.Common;

namespace PrexamsLebanon.Domain.Entities;

/// <summary>A user/guest flag on a document (copyright, wrong content, spam...). Reviewed in the admin panel.</summary>
public class DocumentReport : BaseEntity
{
    public int DocumentId { get; set; }
    public Document? Document { get; set; }

    public int? ReporterId { get; set; }
    public User? Reporter { get; set; }

    public required string Reason { get; set; }
    public string? Details { get; set; }
    public bool IsResolved { get; set; }
}
