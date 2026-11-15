using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Infrastructure.Persistence.Seeding;

namespace PrexamsLebanon.Infrastructure.Persistence;

internal sealed class DatabaseInitializer(
    AppDbContext dbContext,
    DatabaseSeeder seeder,
    ILogger<DatabaseInitializer> logger) : IDatabaseInitializer
{
    public async Task InitializeAsync(CancellationToken ct = default)
    {
        logger.LogInformation("Applying database migrations...");
        await dbContext.Database.MigrateAsync(ct);
        await seeder.SeedAsync(ct);
    }
}
