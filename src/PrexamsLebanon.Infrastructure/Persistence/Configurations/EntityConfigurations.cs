using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PrexamsLebanon.Domain.Entities;

namespace PrexamsLebanon.Infrastructure.Persistence.Configurations;

internal sealed class UniversityConfiguration : IEntityTypeConfiguration<University>
{
    public void Configure(EntityTypeBuilder<University> b)
    {
        b.Property(x => x.Name).HasMaxLength(200).IsRequired();
        b.Property(x => x.ShortName).HasMaxLength(20).IsRequired();
        b.Property(x => x.City).HasMaxLength(100);
        b.Property(x => x.Website).HasMaxLength(200);
        b.HasIndex(x => x.ShortName).IsUnique();
    }
}

internal sealed class MajorConfiguration : IEntityTypeConfiguration<Major>
{
    public void Configure(EntityTypeBuilder<Major> b)
    {
        b.Property(x => x.Name).HasMaxLength(200).IsRequired();
        b.HasOne(x => x.University).WithMany(u => u.Majors)
            .HasForeignKey(x => x.UniversityId).OnDelete(DeleteBehavior.Cascade);
        b.HasIndex(x => new { x.UniversityId, x.Name }).IsUnique();
    }
}

internal sealed class CourseConfiguration : IEntityTypeConfiguration<Course>
{
    public void Configure(EntityTypeBuilder<Course> b)
    {
        b.Property(x => x.Code).HasMaxLength(30).IsRequired();
        b.Property(x => x.Name).HasMaxLength(250).IsRequired();
        b.HasOne(x => x.Major).WithMany(m => m.Courses)
            .HasForeignKey(x => x.MajorId).OnDelete(DeleteBehavior.Cascade);
        b.HasIndex(x => new { x.MajorId, x.Code }).IsUnique();
    }
}

internal sealed class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> b)
    {
        b.Property(x => x.Email).HasMaxLength(256).IsRequired();
        b.Property(x => x.FullName).HasMaxLength(200).IsRequired();
        b.Property(x => x.PasswordHash).HasMaxLength(512).IsRequired();
        b.Property(x => x.Bio).HasMaxLength(500);
        b.Property(x => x.Role).HasConversion<string>().HasMaxLength(20);
        b.Property(x => x.Username).HasMaxLength(30).IsRequired();
        b.HasIndex(x => x.Email).IsUnique();
        b.HasIndex(x => x.Username).IsUnique();

        // NoAction: University -> Major already cascades; avoids SQL Server multiple-cascade-path errors.
        b.HasOne<University>().WithMany().HasForeignKey(x => x.UniversityId).OnDelete(DeleteBehavior.NoAction);
        b.HasOne<Major>().WithMany().HasForeignKey(x => x.MajorId).OnDelete(DeleteBehavior.NoAction);
    }
}

internal sealed class DocumentConfiguration : IEntityTypeConfiguration<Document>
{
    public void Configure(EntityTypeBuilder<Document> b)
    {
        b.Property(x => x.Title).HasMaxLength(200).IsRequired();
        b.Property(x => x.Description).HasMaxLength(2000);
        b.Property(x => x.ProfessorName).HasMaxLength(150);
        b.Property(x => x.FileUrl).HasMaxLength(500).IsRequired();
        b.Property(x => x.OriginalFileName).HasMaxLength(260).IsRequired();
        b.Property(x => x.ContentType).HasMaxLength(100).IsRequired();
        b.Property(x => x.ExamType).HasConversion<string>().HasMaxLength(20);
        b.Property(x => x.Semester).HasConversion<string>().HasMaxLength(20);

        b.HasOne(x => x.Course).WithMany().HasForeignKey(x => x.CourseId).OnDelete(DeleteBehavior.Restrict);
        // Deleting a user keeps their uploads (as guest/orphaned uploads).
        b.HasOne(x => x.Uploader).WithMany(u => u.Documents).HasForeignKey(x => x.UploaderId).OnDelete(DeleteBehavior.SetNull);

        b.HasIndex(x => new { x.CourseId, x.ExamType, x.Semester, x.Year });
        b.HasIndex(x => x.ProfessorName);
        b.HasIndex(x => x.UploaderId);
        b.HasIndex(x => x.CreatedAtUtc);
    }
}

internal sealed class DocumentReportConfiguration : IEntityTypeConfiguration<DocumentReport>
{
    public void Configure(EntityTypeBuilder<DocumentReport> b)
    {
        b.Property(x => x.Reason).HasMaxLength(50).IsRequired();
        b.Property(x => x.Details).HasMaxLength(1000);
        b.HasOne(x => x.Document).WithMany(d => d.Reports).HasForeignKey(x => x.DocumentId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.Reporter).WithMany().HasForeignKey(x => x.ReporterId).OnDelete(DeleteBehavior.SetNull);
        b.HasIndex(x => new { x.DocumentId, x.IsResolved });
    }
}

internal sealed class ContactMessageConfiguration : IEntityTypeConfiguration<ContactMessage>
{
    public void Configure(EntityTypeBuilder<ContactMessage> b)
    {
        b.Property(x => x.Name).HasMaxLength(100).IsRequired();
        b.Property(x => x.Email).HasMaxLength(256).IsRequired();
        b.Property(x => x.Subject).HasMaxLength(150).IsRequired();
        b.Property(x => x.Message).HasMaxLength(4000).IsRequired();
        b.HasIndex(x => x.IsRead);
    }
}

internal sealed class RevokedTokenConfiguration : IEntityTypeConfiguration<RevokedToken>
{
    public void Configure(EntityTypeBuilder<RevokedToken> b)
    {
        b.HasKey(x => x.Jti);
        b.Property(x => x.Jti).HasMaxLength(64);
        b.HasIndex(x => x.ExpiresAtUtc);
    }
}
