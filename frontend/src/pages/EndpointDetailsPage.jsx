import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { LogsTable } from "../components/dashboard/LogsTable";
import { ResponseTimeChart } from "../components/dashboard/ResponseTimeChart";
import { StatusBadge } from "../components/endpoints/StatusBadge";
import { api } from "../lib/api";

export function EndpointDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [endpoints, setEndpoints] = useState([]);
  const [checks, setChecks] = useState([]);
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const endpoint = useMemo(() => endpoints.find((item) => item.id === id), [endpoints, id]);

  const load = async () => {
    try {
      const [endpointPayload, checkPayload] = await Promise.all([
        api.endpoints(),
        api.endpointChecks(id)
      ]);
      setEndpoints(endpointPayload.endpoints);
      setChecks(checkPayload.checks.map((check) => ({ ...check, endpoint: endpointPayload.endpoints.find((item) => item.id === id) })));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const runCheck = async () => {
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

  const togglePause = async () => {
    if (!endpoint) return;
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="outline" size="icon" title="Back" aria-label="Back" onClick={() => navigate("/endpoints")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0">
            <p className="truncate text-sm text-muted-foreground">{endpoint?.url ?? "Endpoint"}</p>
            <h1 className="mt-1 truncate text-2xl font-semibold tracking-normal">
              {endpoint?.name ?? "Endpoint details"}
            </h1>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" disabled={isBusy} onClick={togglePause}>
            {endpoint?.status === "paused" ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            {endpoint?.status === "paused" ? "Resume" : "Pause"}
          </Button>
          <Button disabled={isBusy} onClick={runCheck}>
            <RotateCcw className="h-4 w-4" />
            Check now
          </Button>
        </div>
      </div>

      {error ? <div className="rounded-md border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-200">{error}</div> : null}

      <section className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusBadge status={endpoint?.status} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Status code</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{endpoint?.lastStatusCode ?? "-"}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Response</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {endpoint?.lastResponseTime ? `${endpoint.lastResponseTime} ms` : "-"}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Interval</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{endpoint?.intervalSeconds ?? "-"}s</CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Response time</CardTitle>
            <CardDescription>Last checks for this endpoint.</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponseTimeChart logs={checks} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
            <CardDescription>Runtime settings stored in PostgreSQL.</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Method</dt>
                <dd>{endpoint?.method ?? "-"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Expected status</dt>
                <dd>{endpoint?.expectedStatus ?? "-"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Timeout</dt>
                <dd>{endpoint?.timeoutMs ?? "-"} ms</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">n8n alert</dt>
                <dd>{endpoint?.webhookEnabled ? "enabled" : "disabled"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Last error</dt>
                <dd className="max-w-xs truncate text-right">{endpoint?.lastError ?? "-"}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Check history</CardTitle>
          <CardDescription>Status code, latency, timestamp and error details.</CardDescription>
        </CardHeader>
        <CardContent>
          <LogsTable logs={checks} />
        </CardContent>
      </Card>
    </div>
  );
}

