export function ResponseTimeChart({ logs }) {
  const data = [...(logs ?? [])]
    .reverse()
    .filter((log) => log.responseTime)
    .slice(-12)
    .map((log) => ({
      name: new Intl.DateTimeFormat("en", {
        hour: "2-digit",
        minute: "2-digit"
      }).format(new Date(log.checkedAt)),
      responseTime: log.responseTime
    }));

  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
        Waiting for response time data.
      </div>
    );
  }

  const chartWidth = 640;
  const chartHeight = 240;
  const padding = { top: 18, right: 18, bottom: 34, left: 46 };
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;
  const maxValue = Math.max(100, ...data.map((item) => item.responseTime));
  const points = data.map((item, index) => {
    const x = padding.left + (index / Math.max(data.length - 1, 1)) * innerWidth;
    const y = padding.top + innerHeight - (item.responseTime / maxValue) * innerHeight;
    return { ...item, x, y };
  });

  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  const areaPath = `${linePath} L ${points.at(-1).x} ${padding.top + innerHeight} L ${points[0].x} ${
    padding.top + innerHeight
  } Z`;

  return (
    <div className="h-64 w-full">
      <svg
        className="h-full w-full overflow-visible"
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        role="img"
        aria-label="Response time chart"
      >
        <defs>
          <linearGradient id="response-time-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
          const y = padding.top + innerHeight - tick * innerHeight;
          const label = Math.round(tick * maxValue);

          return (
            <g key={tick}>
              <line
                x1={padding.left}
                x2={chartWidth - padding.right}
                y1={y}
                y2={y}
                stroke="rgba(255,255,255,0.08)"
                strokeDasharray="4 4"
              />
              <text x={8} y={y + 4} fill="rgba(226,232,240,0.58)" fontSize="11">
                {label}
              </text>
            </g>
          );
        })}
        <path d={areaPath} fill="url(#response-time-fill)" />
        <path d={linePath} fill="none" stroke="#22d3ee" strokeWidth="2.5" />
        {points.map((point) => (
          <g key={`${point.name}-${point.responseTime}`}>
            <circle cx={point.x} cy={point.y} r="4" fill="#22d3ee" />
            <title>{`${point.name}: ${point.responseTime} ms`}</title>
          </g>
        ))}
        {points.map((point, index) =>
          index === 0 || index === points.length - 1 || index % 3 === 0 ? (
            <text
              key={`${point.name}-${index}`}
              x={point.x}
              y={chartHeight - 8}
              textAnchor="middle"
              fill="rgba(226,232,240,0.58)"
              fontSize="11"
            >
              {point.name}
            </text>
          ) : null
        )}
      </svg>
    </div>
  );
}
