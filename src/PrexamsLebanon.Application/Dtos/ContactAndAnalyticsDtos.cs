using System.ComponentModel.DataAnnotations;
using PrexamsLebanon.Application.Common;

namespace PrexamsLebanon.Application.Dtos;

public sealed record CreateContactMessageRequest(
    [Required, StringLength(100, MinimumLength = 2)] string Name,
    [Required, EmailAddress, StringLength(256)] string Email,
    [Required, StringLength(150, MinimumLength = 3)] string Subject,
    [Required, StringLength(4000, MinimumLength = 10)] string Message);

public sealed record ContactMessageDto(int Id, string Name, string Email, string Subject, string Message, bool IsRead, DateTime CreatedAtUtc);

public sealed record ContactMessageQuery : PageRequest
{
    public bool? IsRead { get; init; }
    public string? Search { get; init; }
}

public sealed record SetReadStateRequest(bool IsRead);

public sealed record LabelCount(string Label, int Count);
public sealed record DailyCount(DateOnly Date, int Count);

public sealed record AnalyticsDto(
    int TotalUsers,
    int NewUsersLast30Days,
    int TotalDocuments,
    int GuestDocuments,
    int AnonymousDocuments,
    int TotalDownloads,
    int UnreadContactMessages,
    IReadOnlyList<LabelCount> DocumentsByUniversity,
    IReadOnlyList<LabelCount> DocumentsByExamType,
    IReadOnlyList<LabelCount> TopCourses,
    IReadOnlyList<DailyCount> UploadsLast30Days,
    IReadOnlyList<DailyCount> SignUpsLast30Days);
