import { useEffect, useState } from "react";
import { Activity, Gauge, Timer, TriangleAlert } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { EndpointTable } from "../components/endpoints/EndpointTable";
import { LogsTable } from "../components/dashboard/LogsTable";
import { ResponseTimeChart } from "../components/dashboard/ResponseTimeChart";
import { StatCard } from "../components/dashboard/StatCard";
import { api } from "../lib/api";

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const load = async () => {
    try {
      const payload = await api.summary();
      setData(payload);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const runCheck = async (id) => {
    setIsBusy(true);
    try {
      await api.checkNow(id);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBusy(false);
    }
  };

  const togglePause = async (endpoint) => {
    setIsBusy(true);
    try {
      await api.updateEndpoint(endpoint.id, {
        status: endpoint.status === "paused" ? "running" : "paused"
      });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBusy(false);
    }
  };

  const deleteEndpoint = async (id) => {
    setIsBusy(true);
    try {
      await api.deleteEndpoint(id);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBusy(false);
    }
  };

  const summary = data?.summary ?? {
    totalEndpoints: 0,
    running: 0,
    failed: 0,
    paused: 0,
    uptime: 100,
    averageResponseTime: 0
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">SaaS monitoring workspace</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-normal">Dashboard</h1>
      </div>

      {error ? <div className="rounded-md border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-200">{error}</div> : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Endpoints" value={summary.totalEndpoints} icon={Activity} />
        <StatCard title="Uptime" value={`${summary.uptime}%`} icon={Gauge} tone="emerald" />
        <StatCard title="Failed" value={summary.failed} icon={TriangleAlert} tone="red" />
        <StatCard
          title="Avg response"
          value={`${summary.averageResponseTime} ms`}
          icon={Timer}
          tone="amber"
          helper={`${summary.paused} paused`}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Endpoint status</CardTitle>
            <CardDescription>Current state and last known response for monitored APIs.</CardDescription>
          </CardHeader>
          <CardContent>
            <EndpointTable
              endpoints={data?.endpoints ?? []}
              onCheck={runCheck}
              onTogglePause={togglePause}
              onDelete={deleteEndpoint}
              isBusy={isBusy}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Response time</CardTitle>
            <CardDescription>Latest successful and failed checks with measured latency.</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponseTimeChart logs={data?.recentChecks ?? []} />
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Recent logs</CardTitle>
          <CardDescription>Check history stored by the backend worker.</CardDescription>
        </CardHeader>
        <CardContent>
          <LogsTable logs={data?.recentChecks ?? []} />
        </CardContent>
      </Card>
    </div>
  );
}
