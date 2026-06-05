import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

export function StatCard({ title, value, icon: Icon, tone = "cyan", helper }) {
  const toneClass = {
    cyan: "bg-cyan-400/10 text-cyan-200",
    emerald: "bg-emerald-400/10 text-emerald-200",
    red: "bg-red-400/10 text-red-200",
    amber: "bg-amber-400/10 text-amber-200"
  }[tone];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={`flex h-9 w-9 items-center justify-center rounded-md ${toneClass}`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold tracking-normal">{value}</div>
        {helper ? <p className="mt-1 text-xs text-muted-foreground">{helper}</p> : null}
      </CardContent>
    </Card>
  );
}

