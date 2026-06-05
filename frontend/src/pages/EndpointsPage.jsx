import { useEffect, useState } from "react";
import { Plus, Save } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select } from "../components/ui/select";
import { EndpointTable } from "../components/endpoints/EndpointTable";
import { api } from "../lib/api";

const initialForm = {
  name: "",
  url: "",
  method: "GET",
  status: "running",
  expectedStatus: 200,
  intervalSeconds: 60,
  timeoutMs: 5000,
  webhookEnabled: true
};

export function EndpointsPage() {
  const [endpoints, setEndpoints] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const load = async () => {
    try {
      const payload = await api.endpoints();
      setEndpoints(payload.endpoints);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateForm = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setIsBusy(true);

    try {
      await api.createEndpoint({
        ...form,
        expectedStatus: Number(form.expectedStatus),
        intervalSeconds: Number(form.intervalSeconds),
        timeoutMs: Number(form.timeoutMs)
      });
      setForm(initialForm);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBusy(false);
    }
  };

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-muted-foreground">Service inventory</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-normal">Endpoints</h1>
        </div>
        <Button type="submit" form="endpoint-form" disabled={isBusy}>
          <Plus className="h-4 w-4" />
          Add endpoint
        </Button>
      </div>

      {error ? <div className="rounded-md border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-200">{error}</div> : null}

      <Card>
        <CardHeader>
          <CardTitle>New endpoint</CardTitle>
          <CardDescription>Define the target, expected response and check cadence.</CardDescription>
        </CardHeader>
        <CardContent>
          <form id="endpoint-form" className="grid gap-4 lg:grid-cols-12" onSubmit={submit}>
            <div className="space-y-2 lg:col-span-3">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(event) => updateForm("name", event.target.value)}
                placeholder="API Users"
                required
              />
            </div>
            <div className="space-y-2 lg:col-span-5">
              <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                type="url"
                value={form.url}
                onChange={(event) => updateForm("url", event.target.value)}
                placeholder="https://api.example.com/health"
                required
              />
            </div>
            <div className="space-y-2 lg:col-span-2">
              <Label htmlFor="method">Method</Label>
              <Select id="method" value={form.method} onChange={(event) => updateForm("method", event.target.value)}>
                {["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"].map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2 lg:col-span-2">
              <Label htmlFor="status">State</Label>
              <Select id="status" value={form.status} onChange={(event) => updateForm("status", event.target.value)}>
                <option value="running">running</option>
                <option value="paused">paused</option>
              </Select>
            </div>
            <div className="space-y-2 lg:col-span-2">
              <Label htmlFor="expectedStatus">Expected</Label>
              <Input
                id="expectedStatus"
                type="number"
                min="100"
                max="599"
                value={form.expectedStatus}
                onChange={(event) => updateForm("expectedStatus", event.target.value)}
              />
            </div>
            <div className="space-y-2 lg:col-span-2">
              <Label htmlFor="intervalSeconds">Interval</Label>
              <Input
                id="intervalSeconds"
                type="number"
                min="30"
                max="3600"
                value={form.intervalSeconds}
                onChange={(event) => updateForm("intervalSeconds", event.target.value)}
              />
            </div>
            <div className="space-y-2 lg:col-span-2">
              <Label htmlFor="timeoutMs">Timeout</Label>
              <Input
                id="timeoutMs"
                type="number"
                min="1000"
                max="30000"
                value={form.timeoutMs}
                onChange={(event) => updateForm("timeoutMs", event.target.value)}
              />
            </div>
            <label className="flex h-10 items-center gap-3 rounded-md border px-3 text-sm lg:col-span-3 lg:self-end">
              <input
                type="checkbox"
                checked={form.webhookEnabled}
                onChange={(event) => updateForm("webhookEnabled", event.target.checked)}
              />
              n8n alert enabled
            </label>
            <div className="lg:col-span-3 lg:self-end">
              <Button className="w-full" type="submit" disabled={isBusy}>
                <Save className="h-4 w-4" />
                Save endpoint
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Monitored endpoints</CardTitle>
          <CardDescription>Manual checks and pause controls for the MVP.</CardDescription>
        </CardHeader>
        <CardContent>
          <EndpointTable
            endpoints={endpoints}
            onCheck={runCheck}
            onTogglePause={togglePause}
            onDelete={deleteEndpoint}
            isBusy={isBusy}
          />
        </CardContent>
      </Card>
    </div>
  );
}

