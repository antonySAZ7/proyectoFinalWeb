import { Badge } from "../ui/badge";

export function StatusBadge({ status }) {
  const normalized = status ?? "paused";
  const variant =
    normalized === "running" ? "success" : normalized === "failed" ? "destructive" : "warning";

  return <Badge variant={variant}>{normalized}</Badge>;
}

