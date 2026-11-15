namespace PrexamsLebanon.Infrastructure.Security;

public sealed class JwtOptions
{
    public const string SectionName = "Jwt";

    /// <summary>HMAC-SHA256 signing key; at least 32 characters. Supply via user-secrets / env var, never commit a real one.</summary>
    public string Key { get; set; } = string.Empty;
    public string Issuer { get; set; } = "PrexamsLebanon";
    public string Audience { get; set; } = "PrexamsLebanon.Clients";
    public int ExpiryMinutes { get; set; } = 60 * 24 * 7;
}
