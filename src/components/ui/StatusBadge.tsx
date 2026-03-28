export function StatusBadge({ status }: { status: string }) {
  const cls =
    status === "ready"
      ? "badge-ready"
      : status === "processing"
        ? "badge-processing"
        : "badge-pending";
  return <span className={`badge ${cls}`}>{status}</span>;
}
