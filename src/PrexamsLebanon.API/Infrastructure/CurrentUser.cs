using PrexamsLebanon.Application.Abstractions;

namespace PrexamsLebanon.API.Infrastructure;

/// <summary>Reads the caller's identity from the validated JWT claims (inbound claim mapping is disabled, so raw JWT names are used).</summary>
public sealed class CurrentUser(IHttpContextAccessor accessor) : ICurrentUser
{
    private System.Security.Claims.ClaimsPrincipal? Principal => accessor.HttpContext?.User;

    public int? UserId => int.TryParse(Principal?.FindFirst("sub")?.Value, out var id) ? id : null;
    public bool IsAuthenticated => Principal?.Identity?.IsAuthenticated == true && UserId is not null;
    public bool IsAdmin => Principal?.IsInRole("Admin") == true;
    public string? TokenId => Principal?.FindFirst("jti")?.Value;

    public DateTime? TokenExpiresAtUtc =>
        long.TryParse(Principal?.FindFirst("exp")?.Value, out var exp)
            ? DateTimeOffset.FromUnixTimeSeconds(exp).UtcDateTime
            : null;
}
