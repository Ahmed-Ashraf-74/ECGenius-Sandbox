using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace ECGenius.API.Data;

public sealed class ECGeniusDbContextFactory : IDesignTimeDbContextFactory<ECGeniusDbContext>
{
    public ECGeniusDbContext CreateDbContext(string[] args)
    {
        // Model scaffolding needs the provider but does not need a connection string.
        var options = new DbContextOptionsBuilder<ECGeniusDbContext>()
            .UseSqlServer()
            .Options;

        return new ECGeniusDbContext(options);
    }
}
