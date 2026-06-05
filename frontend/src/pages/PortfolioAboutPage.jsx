import { BadgeCheck, Boxes, Rocket, ShieldCheck, Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";

const stack = [
  "React",
  "Vite",
  "TailwindCSS",
  "shadcn/ui",
  "Express",
  "Prisma",
  "PostgreSQL",
  "Docker",
  "n8n"
];

const notes = [
  {
    title: "Audience",
    icon: Rocket,
    body: "Startups technical teams and SaaS companies looking for a junior developer who can connect product UX with backend ownership."
  },
  {
    title: "Architecture",
    icon: Boxes,
    body: "The app keeps monitoring logic in the backend, persistence in PostgreSQL and external automation in n8n through webhooks."
  },
  {
    title: "Risk",
    icon: Sparkles,
    body: "The main risk was shipping a real full stack flow with periodic jobs, auth and automation while keeping scope small."
  },
  {
    title: "Safe choices",
    icon: ShieldCheck,
    body: "JWT auth, Prisma models, Docker Compose and a focused CRUD surface keep the MVP understandable and demo-friendly."
  }
];

export function PortfolioAboutPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Portfolio project</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-normal">API Pulse</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Junior full stack SaaS monitor</CardTitle>
          <CardDescription>
            A practical monitoring product built to show architecture, UX judgment and automation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {stack.map((item) => (
              <Badge key={item} variant="muted">
                {item}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-4 md:grid-cols-2">
        {notes.map((note) => (
          <Card key={note.title}>
            <CardHeader className="flex flex-row items-start gap-3 space-y-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-cyan-400/10 text-cyan-200">
                <note.icon className="h-4 w-4" />
              </div>
              <div>
                <CardTitle>{note.title}</CardTitle>
                <CardDescription>{note.body}</CardDescription>
              </div>
            </CardHeader>
          </Card>
        ))}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Project reflection</CardTitle>
          <CardDescription>Scope choices for a university final project.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm leading-6 text-muted-foreground md:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center gap-2 text-foreground">
              <BadgeCheck className="h-4 w-4 text-emerald-300" />
              What I did not build
            </div>
            <p>
              I did not build a visual automation builder. n8n already solves that problem, so API Pulse
              focuses on monitoring and sends clean alert payloads to n8n.
            </p>
          </div>
          <div>
            <div className="mb-2 flex items-center gap-2 text-foreground">
              <Rocket className="h-4 w-4 text-cyan-300" />
              One more week
            </div>
            <p>
              I would add incident acknowledgements, email verification, test coverage around the scheduler
              and a hosted demo with seeded endpoints.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

