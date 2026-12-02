using System.ComponentModel.DataAnnotations.Schema;
using ECGenius.API.Models.Enums;

namespace ECGenius.API.Models;

public class User
{
    public Guid UserId { get; set; }
    public int RoleId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public AccountStatus AccountStatus { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public Role Role { get; set; } = null!;
    public Doctor? Doctor { get; set; }
    [InverseProperty(nameof(Patient.User))]
    public Patient? Patient { get; set; }
}