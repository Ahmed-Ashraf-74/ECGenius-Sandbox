namespace ECGenius.API.Models;

public class Facility
{
    public Guid FacilityId { get; set; }
    public string FacilityName { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public DateTime CreatedAt { get; set; }
    public ICollection<Doctor> Doctors { get; set; } = new List<Doctor>();
    public ICollection<EcgDevice> EcgDevices { get; set; } = new List<EcgDevice>();
}