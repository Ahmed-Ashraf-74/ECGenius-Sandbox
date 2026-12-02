using ECGenius.API.Models.Enums;

namespace ECGenius.API.Models;

public class DoctorPatient
{
    public Guid DoctorPatientId { get; set; }
    public Guid DoctorId { get; set; }
    public Guid PatientId { get; set; }
    public DateTime AssignedAt { get; set; }
    public DoctorPatientRelationshipStatus RelationshipStatus { get; set; }

    public Doctor Doctor { get; set; } = null!;
    public Patient Patient { get; set; } = null!;
}