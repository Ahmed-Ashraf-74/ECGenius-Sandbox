using ECGenius.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ECGenius.API.Data.Configurations;

internal sealed class EcgDeviceConfiguration : IEntityTypeConfiguration<EcgDevice>
{
    public void Configure(EntityTypeBuilder<EcgDevice> builder)
    {
        builder.ToTable("ecg_devices");
        builder.HasKey(device => device.DeviceId);

        builder.Property(device => device.DeviceName).HasMaxLength(150);
        builder.Property(device => device.SerialNumber).HasMaxLength(100);
        builder.Property(device => device.Manufacturer).HasMaxLength(100);
        builder.Property(device => device.Model).HasMaxLength(100);
        builder.Property(device => device.ConnectionType).HasMaxLength(80);
        builder.Property(device => device.Status).HasConversion<string>().HasMaxLength(32);

        builder.HasIndex(device => device.SerialNumber).IsUnique();

        builder.HasOne(device => device.Facility)
            .WithMany(facility => facility.EcgDevices)
            .HasForeignKey(device => device.FacilityId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
