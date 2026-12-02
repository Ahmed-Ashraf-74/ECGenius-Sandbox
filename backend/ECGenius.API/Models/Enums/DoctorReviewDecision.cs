namespace ECGenius.API.Models.Enums;

// Unspecified is an unset value. A finalized record requires an explicit state.
public enum DoctorReviewDecision
{
    Unspecified = 0,
    Approved,
    Rejected,
    RevisionRequested
}
