using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Dtos;

namespace PrexamsLebanon.API.Controllers;

[ApiController]
[Route("api/contact")]
public sealed class ContactController(IContactService contact) : ControllerBase
{
    [HttpPost, AllowAnonymous, EnableRateLimiting("contact")]
    public async Task<IActionResult> Submit(CreateContactMessageRequest request, CancellationToken ct)
    {
        await contact.SubmitAsync(request, ct);
        return Accepted();
    }
}
