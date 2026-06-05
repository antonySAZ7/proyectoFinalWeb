import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { LogsTable } from "../components/dashboard/LogsTable";
import { api } from "../lib/api";

export function LogsPage() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const payload = await api.logs();
        setLogs(payload.logs);
      } catch (err) {
        setError(err.message);
      }
    }

    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Historical checks</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-normal">Logs</h1>
      </div>

      {error ? <div className="rounded-md border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-200">{error}</div> : null}

      <Card>
        <CardHeader>
          <CardTitle>Check log</CardTitle>
          <CardDescription>Latest 100 checks across your monitored services.</CardDescription>
        </CardHeader>
        <CardContent>
          <LogsTable logs={logs} />
        </CardContent>
      </Card>
    </div>
  );
}

