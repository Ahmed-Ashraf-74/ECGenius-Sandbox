using ECGenius.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ECGenius.API.Data.Configurations;

internal sealed class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable("users");
        builder.HasKey(user => user.UserId);

        builder.Property(user => user.FullName).HasMaxLength(150);
        builder.Property(user => user.Email).HasMaxLength(256).UseCollation("Latin1_General_100_CI_AS_SC");
        builder.Property(user => user.PasswordHash).HasMaxLength(512);
        builder.Property(user => user.Phone).HasMaxLength(30);
        builder.Property(user => user.AccountStatus).HasConversion<string>().HasMaxLength(32);

        builder.HasIndex(user => user.Email).IsUnique();

        builder.HasOne(user => user.Role)
            .WithMany(role => role.Users)
            .HasForeignKey(user => user.RoleId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
