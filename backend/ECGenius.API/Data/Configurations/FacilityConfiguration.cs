using ECGenius.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ECGenius.API.Data.Configurations;

internal sealed class FacilityConfiguration : IEntityTypeConfiguration<Facility>
{
    public void Configure(EntityTypeBuilder<Facility> builder)
    {
        builder.ToTable("facilities");
        builder.HasKey(facility => facility.FacilityId);

        builder.Property(facility => facility.FacilityName).HasMaxLength(200);
        builder.Property(facility => facility.Address).HasMaxLength(300);
        builder.Property(facility => facility.Phone).HasMaxLength(30);
        builder.Property(facility => facility.Email).HasMaxLength(256);
    }
}
