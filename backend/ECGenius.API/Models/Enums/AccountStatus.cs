namespace ECGenius.API.Models.Enums;

// Unspecified is an unset value. A finalized record requires an explicit state.
public enum AccountStatus
{
    Unspecified = 0,
    PendingApproval,
    Active,
    Suspended,
    Rejected
}
