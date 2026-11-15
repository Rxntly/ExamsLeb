namespace PrexamsLebanon.Domain.Entities;

/// <summary>A JWT id (jti) invalidated by sign-out. Rows can be purged once <see cref="ExpiresAtUtc"/> has passed.</summary>
public class RevokedToken
{
    public required string Jti { get; set; }
    public DateTime ExpiresAtUtc { get; set; }
}
