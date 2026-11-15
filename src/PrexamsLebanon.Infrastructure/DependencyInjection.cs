using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Infrastructure.Persistence;
using PrexamsLebanon.Infrastructure.Persistence.Seeding;
using PrexamsLebanon.Infrastructure.Security;
using PrexamsLebanon.Infrastructure.Services;
using PrexamsLebanon.Infrastructure.Storage;

namespace PrexamsLebanon.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");

        services.AddDbContext<AppDbContext>(o => o.UseSqlServer(connectionString,
            sql => sql.MigrationsAssembly(typeof(AppDbContext).Assembly.FullName)));

        services.Configure<StorageOptions>(configuration.GetSection(StorageOptions.SectionName));
        services.Configure<SeedOptions>(configuration.GetSection(SeedOptions.SectionName));
        services.AddOptions<JwtOptions>()
            .Bind(configuration.GetSection(JwtOptions.SectionName))
            .Validate(o => o.Key.Length >= 32, "Jwt:Key must be configured and at least 32 characters long.")
            .ValidateOnStart();

        services.AddSingleton<IPasswordHasher, Pbkdf2PasswordHasher>();
        services.AddSingleton<IFileStorageService, LocalFileStorageService>();
        services.AddSingleton<IJwtTokenService, JwtTokenService>();

        services.AddScoped<DatabaseSeeder>();
        services.AddScoped<IDatabaseInitializer, DatabaseInitializer>();

        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<ITokenStatusService, TokenStatusService>();
        services.AddScoped<ICatalogService, CatalogService>();
        services.AddScoped<IDocumentService, DocumentService>();
        services.AddScoped<IDocumentAdminService, DocumentAdminService>();
        services.AddScoped<IProfileService, ProfileService>();
        services.AddScoped<IUserManagementService, UserManagementService>();
        services.AddScoped<IContactService, ContactService>();
        services.AddScoped<IAnalyticsService, AnalyticsService>();
        services.AddScoped<ICommunityService, CommunityService>();
        services.AddScoped<ICatalogManagementService, CatalogManagementService>();

        return services;
    }
}
