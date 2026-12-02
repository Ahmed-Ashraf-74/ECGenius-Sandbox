using System.ComponentModel.DataAnnotations.Schema;
using ECGenius.API.Models.Enums;

namespace ECGenius.API.Models;

public class Doctor
{
    public Guid DoctorId { get; set; }
    public Guid UserId { get; set; }
    public Guid? FacilityId { get; set; }
    public string? RequestedFacilityName { get; set; }
    public string Specialization { get; set; } = string.Empty;
    public string LicenseNumber { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }

    public DoctorLicenseVerificationStatus LicenseVerificationStatus { get; set; }
        = DoctorLicenseVerificationStatus.Pending;
    public Guid? ReviewedByUserId { get; set; }
    public DateTime? ReviewedAt { get; set; }
    public string? VerificationNotes { get; set; }

    [InverseProperty(nameof(User.Doctor))]
    public User User { get; set; } = null!;
    public User? ReviewedByUser { get; set; }
    public Facility? Facility { get; set; }
    public ICollection<DoctorPatient> DoctorPatients { get; set; } = new List<DoctorPatient>();
    public ICollection<Examination> Examinations { get; set; } = new List<Examination>();
    public ICollection<Report> Reports { get; set; } = new List<Report>();
    public ICollection<DoctorReview> DoctorReviews { get; set; } = new List<DoctorReview>();
}