using ECGenius.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ECGenius.API.Data.Configurations;

internal sealed class RoleConfiguration : IEntityTypeConfiguration<Role>
{
    public void Configure(EntityTypeBuilder<Role> builder)
    {
        builder.ToTable("roles");
        builder.HasKey(role => role.RoleId);

        builder.Property(role => role.RoleName).HasMaxLength(40);
        builder.Property(role => role.Description).HasMaxLength(250);
        builder.HasIndex(role => role.RoleName).IsUnique();
    }
}
