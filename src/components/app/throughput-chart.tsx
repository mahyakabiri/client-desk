import type { ThroughputDay } from "@/lib/domain/stats";

function formatShortDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

/**
 * Server-rendered SVG bar chart — no charting library, no client JS. The SVG is
 * `aria-hidden`; the real accessible representation is the table beneath it.
 */
export function ThroughputChart({ days }: { days: ThroughputDay[] }) {
  const width = 700;
  const height = 160;
  const baseline = height - 24;
  const max = Math.max(1, ...days.map((d) => d.completed));
  const gap = 4;
  const barWidth = (width - gap * (days.length - 1)) / days.length;

  const today = days[days.length - 1];
  const labelIndexes = new Set([0, Math.floor(days.length / 2), days.length - 1]);

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-40 w-full" aria-hidden="true">
        <line x1={0} y1={baseline} x2={width} y2={baseline} className="stroke-border" strokeWidth={1} />
        {days.map((day, i) => {
          const barHeight = (day.completed / max) * (baseline - 8);
          const x = i * (barWidth + gap);
          const y = baseline - barHeight;
          return (
            <rect key={day.date} x={x} y={y} width={barWidth} height={barHeight} rx={2} className="fill-primary" />
          );
        })}
        {days.map((day, i) =>
          labelIndexes.has(i) ? (
            <text
              key={day.date}
              x={i * (barWidth + gap) + barWidth / 2}
              y={height - 4}
              textAnchor="middle"
              className="fill-muted-foreground text-[10px]"
            >
              {i === days.length - 1 ? "Today" : formatShortDate(day.date)}
            </text>
          ) : null,
        )}
      </svg>

      <table className="sr-only">
        <caption>Tasks completed per day, {formatShortDate(days[0].date)} through {today ? "today" : ""}</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Tasks completed</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.date}>
              <td>{day.date}</td>
              <td>{day.completed}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
