import { Eye, Pause, Play, RotateCcw, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { StatusBadge } from "./StatusBadge";

const formatDate = (value) => {
  if (!value) return "Never";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
};

export function EndpointTable({ endpoints, onCheck, onTogglePause, onDelete, isBusy }) {
  if (endpoints.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        No endpoints yet.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Last check</TableHead>
          <TableHead>Response</TableHead>
          <TableHead>Expected</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {endpoints.map((endpoint) => (
          <TableRow key={endpoint.id}>
            <TableCell>
              <div className="min-w-0">
                <p className="truncate font-medium">{endpoint.name}</p>
                <p className="max-w-xs truncate text-xs text-muted-foreground">{endpoint.url}</p>
              </div>
            </TableCell>
            <TableCell>
              <StatusBadge status={endpoint.status} />
            </TableCell>
            <TableCell className="text-muted-foreground">
              {formatDate(endpoint.lastCheckedAt)}
            </TableCell>
            <TableCell>
              {endpoint.lastResponseTime ? `${endpoint.lastResponseTime} ms` : "Pending"}
            </TableCell>
            <TableCell>{endpoint.expectedStatus}</TableCell>
            <TableCell>
              <div className="flex justify-end gap-2">
                <Button asChild variant="ghost" size="icon" title="Open details" aria-label="Open details">
                  <Link to={`/endpoints/${endpoint.id}`}>
                    <Eye className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Check now"
                  aria-label="Check now"
                  disabled={isBusy}
                  onClick={() => onCheck(endpoint.id)}
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title={endpoint.status === "paused" ? "Resume" : "Pause"}
                  aria-label={endpoint.status === "paused" ? "Resume" : "Pause"}
                  disabled={isBusy}
                  onClick={() => onTogglePause(endpoint)}
                >
                  {endpoint.status === "paused" ? (
                    <Play className="h-4 w-4" />
                  ) : (
                    <Pause className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Delete"
                  aria-label="Delete"
                  disabled={isBusy}
                  onClick={() => onDelete(endpoint.id)}
                >
                  <Trash2 className="h-4 w-4 text-red-300" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

