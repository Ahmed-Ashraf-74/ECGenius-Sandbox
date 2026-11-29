export function formatRelativeTime(isoDate?: string | null): string {
  if (!isoDate) return "Not Available";
  const timestamp = new Date(isoDate).getTime();
  if (!Number.isFinite(timestamp)) return "Not Available";

  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;

  return new Date(timestamp).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatClinicalDate(isoDate?: string | null): string {
  if (!isoDate) return "Not Available";
  const d = new Date(isoDate);
  if (!Number.isFinite(d.getTime())) return "Not Available";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
