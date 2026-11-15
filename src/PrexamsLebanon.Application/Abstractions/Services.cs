using PrexamsLebanon.Application.Common;
using PrexamsLebanon.Application.Dtos;
using PrexamsLebanon.Domain.Entities;

namespace PrexamsLebanon.Application.Abstractions;

/// <summary>The caller resolved from the current HTTP request. Anonymous callers have a null UserId.</summary>
public interface ICurrentUser
{
    int? UserId { get; }
    bool IsAuthenticated { get; }
    bool IsAdmin { get; }
    string? TokenId { get; }
    DateTime? TokenExpiresAtUtc { get; }
}

public interface IJwtTokenService
{
    IssuedToken Issue(User user);
}

/// <summary>Used by the JWT middleware to reject signed-out tokens and deactivated accounts.</summary>
public interface ITokenStatusService
{
    Task<bool> IsTokenValidAsync(int userId, string? jti, string? role, CancellationToken ct = default);
}

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct = default);
    Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken ct = default);
    Task LogoutAsync(CancellationToken ct = default);
}

public interface ICatalogService
{
    Task<IReadOnlyList<UniversityDto>> GetUniversitiesAsync(CancellationToken ct = default);
    Task<IReadOnlyList<MajorDto>> GetMajorsAsync(int universityId, CancellationToken ct = default);
    Task<IReadOnlyList<CourseDto>> GetCoursesAsync(CourseQuery query, CancellationToken ct = default);
    Task<CourseDto> GetCourseAsync(int courseId, CancellationToken ct = default);
}

public interface IDocumentService
{
    Task<PagedResult<DocumentSummaryDto>> SearchAsync(DocumentQuery query, CancellationToken ct = default);
    Task<DocumentDetailDto> GetAsync(int id, CancellationToken ct = default);
    Task<DocumentFilterOptions> GetFilterOptionsAsync(int? courseId, CancellationToken ct = default);
    Task<DocumentDetailDto> UploadAsync(UploadDocumentCommand command, Stream file, string fileName, CancellationToken ct = default);
    Task<DocumentDetailDto> UpdateAsync(int id, UpdateDocumentRequest request, CancellationToken ct = default);
    Task DeleteAsync(int id, CancellationToken ct = default);
    Task<DocumentFile> DownloadAsync(int id, bool countDownload = true, CancellationToken ct = default);
    Task ReportAsync(int id, ReportDocumentRequest request, CancellationToken ct = default);
}

public interface IDocumentAdminService
{
    Task<PagedResult<AdminDocumentDto>> SearchAsync(AdminDocumentQuery query, CancellationToken ct = default);
    Task<AdminDocumentDto> GetAsync(int id, CancellationToken ct = default);
    Task<IReadOnlyList<DocumentReportDto>> GetReportsAsync(int documentId, CancellationToken ct = default);
    Task<DocumentReportDto> SetReportResolvedAsync(int reportId, SetResolvedRequest request, CancellationToken ct = default);
    Task<AdminDocumentDto> UpdateAsync(int id, UpdateDocumentRequest request, CancellationToken ct = default);
    Task DeleteAsync(int id, CancellationToken ct = default);
}

public interface IProfileService
{
    Task<UserDto> GetMeAsync(CancellationToken ct = default);
    Task<UserDto> UpdateProfileAsync(UpdateProfileRequest request, CancellationToken ct = default);
    Task<UserDto> SetPrivacyAsync(UpdatePrivacyRequest request, CancellationToken ct = default);
    Task ChangePasswordAsync(ChangePasswordRequest request, CancellationToken ct = default);
    Task<PagedResult<DocumentSummaryDto>> GetMyDocumentsAsync(PageRequest page, CancellationToken ct = default);
    Task<PublicProfileDto> GetPublicProfileAsync(string username, CancellationToken ct = default);
    Task<PagedResult<DocumentSummaryDto>> GetPublicDocumentsAsync(string username, DocumentQuery query, CancellationToken ct = default);
}

public interface IUserManagementService
{
    Task<PagedResult<AdminUserDto>> SearchAsync(AdminUserQuery query, CancellationToken ct = default);
    Task<AdminUserDto> GetAsync(int id, CancellationToken ct = default);
    Task<AdminUserDto> SetRoleAsync(int id, UpdateUserRoleRequest request, CancellationToken ct = default);
    Task<AdminUserDto> SetStatusAsync(int id, UpdateUserStatusRequest request, CancellationToken ct = default);
    Task DeleteAsync(int id, CancellationToken ct = default);
}

public interface IContactService
{
    Task SubmitAsync(CreateContactMessageRequest request, CancellationToken ct = default);
    Task<PagedResult<ContactMessageDto>> SearchAsync(ContactMessageQuery query, CancellationToken ct = default);
    Task<ContactMessageDto> SetReadStateAsync(int id, SetReadStateRequest request, CancellationToken ct = default);
    Task DeleteAsync(int id, CancellationToken ct = default);
}

public interface IAnalyticsService
{
    Task<AnalyticsDto> GetAsync(CancellationToken ct = default);
}


public interface ICommunityService
{
    Task<StatsDto> GetStatsAsync(CancellationToken ct = default);
    Task<IReadOnlyList<TopContributorDto>> GetTopContributorsAsync(int take, CancellationToken ct = default);
    Task<PagedResult<PublicUserCardDto>> SearchUsersAsync(PublicUserQuery query, CancellationToken ct = default);
}

public interface ICatalogManagementService
{
    /// <summary>Returns the existing course when the code already exists under the major, otherwise creates it.</summary>
    Task<CourseDto> GetOrCreateCourseAsync(CourseRequest request, CancellationToken ct = default);

    Task<UniversityDto> CreateUniversityAsync(UniversityRequest request, CancellationToken ct = default);
    Task<UniversityDto> UpdateUniversityAsync(int id, UniversityRequest request, CancellationToken ct = default);
    Task DeleteUniversityAsync(int id, CancellationToken ct = default);

    Task<MajorDto> CreateMajorAsync(MajorRequest request, CancellationToken ct = default);
    Task<MajorDto> UpdateMajorAsync(int id, MajorRequest request, CancellationToken ct = default);
    Task DeleteMajorAsync(int id, CancellationToken ct = default);

    Task<CourseDto> UpdateCourseAsync(int id, CourseRequest request, CancellationToken ct = default);
    Task DeleteCourseAsync(int id, CancellationToken ct = default);
}
