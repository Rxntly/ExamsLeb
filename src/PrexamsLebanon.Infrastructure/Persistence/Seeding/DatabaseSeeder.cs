using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using PrexamsLebanon.Application.Abstractions;
using PrexamsLebanon.Domain.Entities;
using PrexamsLebanon.Domain.Enums;

namespace PrexamsLebanon.Infrastructure.Persistence.Seeding;

/// <summary>Idempotent: only inserts rows whose natural key is missing; never updates or deletes existing data.</summary>
internal sealed class DatabaseSeeder(
    AppDbContext db,
    IPasswordHasher hasher,
    IOptions<SeedOptions> options,
    ILogger<DatabaseSeeder> logger)
{
    public async Task SeedAsync(CancellationToken ct = default)
    {
        await SeedUniversitiesAsync(ct);
        await SeedAdminAsync(ct);
    }

    private async Task SeedUniversitiesAsync(CancellationToken ct)
    {
        var existing = await db.Universities
            .Include(u => u.Majors).ThenInclude(m => m.Courses)
            .ToDictionaryAsync(u => u.ShortName, StringComparer.OrdinalIgnoreCase, ct);

        int addedUni = 0, addedMajors = 0, addedCourses = 0;

        foreach (var seed in LebaneseUniversitySeedData.Universities)
        {
            if (!existing.TryGetValue(seed.ShortName, out var uni))
            {
                uni = new University { Name = seed.Name, ShortName = seed.ShortName, City = seed.City, Website = string.IsNullOrEmpty(seed.Website) ? null : seed.Website };
                db.Universities.Add(uni);
                addedUni++;
            }

            foreach (var majorSeed in seed.Majors)
            {
                var major = uni.Majors.FirstOrDefault(m => string.Equals(m.Name, majorSeed.Name, StringComparison.OrdinalIgnoreCase));
                if (major is null)
                {
                    major = new Major { Name = majorSeed.Name };
                    uni.Majors.Add(major);
                    addedMajors++;
                }

                foreach (var courseSeed in majorSeed.Courses)
                {
                    if (major.Courses.Any(c => string.Equals(c.Code, courseSeed.Code, StringComparison.OrdinalIgnoreCase)))
                        continue;
                    major.Courses.Add(new Course { Code = courseSeed.Code, Name = courseSeed.Name });
                    addedCourses++;
                }
            }
        }

        if (db.ChangeTracker.HasChanges())
            await db.SaveChangesAsync(ct);

        logger.LogInformation("Seed: +{Universities} universities, +{Majors} majors, +{Courses} courses.", addedUni, addedMajors, addedCourses);
    }

    private async Task SeedAdminAsync(CancellationToken ct)
    {
        var opt = options.Value;
        var email = opt.AdminEmail.Trim().ToLowerInvariant();

        if (await db.Users.AnyAsync(u => u.Email == email || u.Username == "admin", ct))
            return;

        db.Users.Add(new User
        {
            Email = email,
            FullName = opt.AdminFullName,
            Username = "admin",
            PasswordHash = hasher.Hash(opt.AdminPassword),
            Role = UserRole.Admin
        });
        await db.SaveChangesAsync(ct);
        logger.LogWarning("Seeded default admin account {Email}. Change this password before deploying to production.", email);
    }
}
