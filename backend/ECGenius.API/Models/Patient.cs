using ECGenius.API.Models.Enums;

namespace ECGenius.API.Models;

public class Patient
{
    public Guid PatientId { get; set; }
    public Guid UserId { get; set; }
    public Guid? RegisteredByUserId { get; set; }
    public DateOnly DateOfBirth { get; set; }
    public PatientGender Gender { get; set; }
    public string? Address { get; set; }
    public string? BloodType { get; set; }
    public PatientProfileStatus ProfileStatus { get; set; }
    public DateTime CreatedAt { get; set; }

    public User User { get; set; } = null!;
    public User? RegisteredByUser { get; set; }
    public ICollection<DoctorPatient> DoctorPatients { get; set; } = new List<DoctorPatient>();
    public ICollection<Examination> Examinations { get; set; } = new List<Examination>();
}