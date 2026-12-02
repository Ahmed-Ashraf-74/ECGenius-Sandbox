using ECGenius.API.Models.Enums;

namespace ECGenius.API.Models;

public class EcgDevice
{
    public Guid DeviceId { get; set; }
    public Guid? FacilityId { get; set; }
    public string DeviceName { get; set; } = string.Empty;
    public string SerialNumber { get; set; } = string.Empty;
    public string Manufacturer { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string ConnectionType { get; set; } = string.Empty;
    public EcgDeviceStatus Status { get; set; }
    public DateTime? LastConnectedAt { get; set; }
    public Facility? Facility { get; set; }
    public ICollection<Examination> Examinations { get; set; } = new List<Examination>();
}