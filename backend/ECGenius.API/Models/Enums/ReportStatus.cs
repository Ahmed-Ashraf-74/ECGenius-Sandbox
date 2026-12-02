namespace ECGenius.API.Models.Enums;

// Unspecified is an unset value. A finalized record requires an explicit state.
public enum ReportStatus
{
    Unspecified = 0,
    PendingReview,
    RevisionRequested,
    Approved,
    Rejected
}
