using System.Text.Json;
using ECGenius.API.Models;
using Microsoft.EntityFrameworkCore;

namespace ECGenius.API.Data;

public sealed class ECGeniusDbContext(DbContextOptions<ECGeniusDbContext> options) : DbContext(options)
{
    public DbSet<AiAnalysis> AiAnalyses => Set<AiAnalysis>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<Doctor> Doctors => Set<Doctor>();
    public DbSet<DoctorPatient> DoctorPatients => Set<DoctorPatient>();
    public DbSet<DoctorReview> DoctorReviews => Set<DoctorReview>();
    public DbSet<EcgDevice> EcgDevices => Set<EcgDevice>();
    public DbSet<EcgFile> EcgFiles => Set<EcgFile>();
    public DbSet<Examination> Examinations => Set<Examination>();
    public DbSet<Facility> Facilities => Set<Facility>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<Patient> Patients => Set<Patient>();
    public DbSet<Report> Reports => Set<Report>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ECGeniusDbContext).Assembly);

        foreach (var entityType in modelBuilder.Model.GetEntityTypes())
        {
            foreach (var property in entityType.GetProperties())
            {
                property.SetColumnName(JsonNamingPolicy.SnakeCaseLower.ConvertName(property.Name));
            }
        }
    }
}
