import { Bell, Container, Database, Webhook } from "lucide-react";
import { API_URL } from "../lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Badge } from "../components/ui/badge";

const settings = [
  {
    title: "Backend API",
    value: API_URL,
    icon: Container
  },
  {
    title: "PostgreSQL",
    value: "postgres:5432/api_pulse",
    icon: Database
  },
  {
    title: "n8n webhook",
    value: "http://n8n:5678/webhook/api-alert",
    icon: Webhook
  },
  {
    title: "Alert channel",
    value: "Discord or email from n8n",
    icon: Bell
  }
];

export function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Runtime configuration</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-normal">Settings</h1>
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        {settings.map((item) => (
          <Card key={item.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>{item.title}</CardTitle>
                <CardDescription>Docker Compose environment</CardDescription>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-muted text-cyan-200">
                <item.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <Label>{item.title}</Label>
              <Input className="mt-2 font-mono text-xs" value={item.value} readOnly />
            </CardContent>
          </Card>
        ))}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>n8n workflow MVP</CardTitle>
          <CardDescription>Webhook trigger plus one notification action.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 text-sm text-muted-foreground md:grid-cols-3">
          <div className="flex items-start gap-3">
            <Badge>1</Badge>
            <div>
              <p className="text-foreground">Webhook trigger</p>
              <p className="mt-1">Path: api-alert</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Badge variant="warning">2</Badge>
            <div>
              <p className="text-foreground">Format message</p>
              <p className="mt-1">Use endpointName, statusCode and errorMessage.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Badge variant="success">3</Badge>
            <div>
              <p className="text-foreground">Send alert</p>
              <p className="mt-1">Discord channel or email inbox.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
