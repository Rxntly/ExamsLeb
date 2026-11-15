using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Application.Dtos;

namespace PrexamsLebanon.API.Controllers;

[ApiController]
[AllowAnonymous]
[Route("api")]
public sealed class CommunityController(ICommunityService community) : ControllerBase
{
    /// <summary>Platform totals for the home page stats bar.</summary>
    [HttpGet("stats")]
    public async Task<ActionResult<StatsDto>> Stats(CancellationToken ct) => Ok(await community.GetStatsAsync(ct));

    /// <summary>Leaderboard. Private users are returned as "Anonymous Student" with no username.</summary>
    [HttpGet("users/top")]
    public async Task<ActionResult<IReadOnlyList<TopContributorDto>>> Top([FromQuery] int take = 5, CancellationToken ct = default) =>
        Ok(await community.GetTopContributorsAsync(take, ct));

    /// <summary>Community directory. Private profiles are omitted.</summary>
    [HttpGet("users")]
    public async Task<ActionResult<PagedResult<PublicUserCardDto>>> Users([FromQuery] PublicUserQuery query, CancellationToken ct) =>
        Ok(await community.SearchUsersAsync(query, ct));
}
