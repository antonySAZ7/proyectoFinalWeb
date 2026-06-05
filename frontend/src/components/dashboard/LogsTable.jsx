import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { StatusBadge } from "../endpoints/StatusBadge";

const formatDate = (value) =>
  new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).format(new Date(value));

export function LogsTable({ logs }) {
  if (!logs?.length) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        No checks recorded.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Endpoint</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Code</TableHead>
          <TableHead>Response</TableHead>
          <TableHead>Error</TableHead>
          <TableHead>Checked at</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {logs.map((log) => (
          <TableRow key={log.id}>
            <TableCell>
              <div className="min-w-0">
                <p className="truncate font-medium">{log.endpoint?.name ?? "Endpoint"}</p>
                <p className="max-w-xs truncate text-xs text-muted-foreground">{log.endpoint?.url}</p>
              </div>
            </TableCell>
            <TableCell>
              <StatusBadge status={log.status} />
            </TableCell>
            <TableCell>{log.statusCode ?? "-"}</TableCell>
            <TableCell>{log.responseTime ? `${log.responseTime} ms` : "-"}</TableCell>
            <TableCell className="max-w-xs truncate text-muted-foreground">
              {log.errorMessage ?? "-"}
            </TableCell>
            <TableCell className="text-muted-foreground">{formatDate(log.checkedAt)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

