namespace PrexamsLebanon.Infrastructure.Persistence.Seeding;

public sealed class SeedOptions
{
    public const string SectionName = "Seed";

    public string AdminEmail { get; set; } = "admin@prexams.lb";
    public string AdminPassword { get; set; } = "Admin123!";
    public string AdminFullName { get; set; } = "Prexams Administrator";
}
