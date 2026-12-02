export interface ChartDay {
  key: string;
  label: string;
  minutes: number;
  isToday?: boolean;
}

/** Barras de minutos por día. Las que llegan al objetivo van en índigo intenso. */
export function WeekChart({ days, goal, height = 200, showValues = false }: { days: ChartDay[]; goal: number; height?: number; showValues?: boolean }) {
  const max = Math.max(goal, ...days.map((d) => d.minutes), 1);
  return (
    <div className="chart" style={{ height }}>
      {days.map((d) => (
        <div className="chart-col" key={d.key} title={`${d.minutes} min`}>
          <div className="chart-bar-wrap">
            {showValues && d.minutes > 0 && <span className="chart-val">{d.minutes} min</span>}
            <div className={'chart-bar' + (d.minutes >= goal ? ' full' : d.minutes > 0 ? '' : ' empty')} style={{ height: d.minutes ? `${Math.max(6, (d.minutes / max) * 100)}%` : 6 }} />
          </div>
          <span className={'chart-label' + (d.isToday ? ' today' : '')}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}
