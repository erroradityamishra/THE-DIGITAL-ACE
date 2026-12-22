export interface DailyHours {
  day: string;
  hours: number;
  label: string;
}

export interface WeeklyActivityChartProps {
  data: DailyHours[];
  totalHours: number;
}

export function WeeklyActivityChart({ data, totalHours }: WeeklyActivityChartProps) {
  const maxHours = Math.max(...data.map(d => d.hours), 1);

  return (
    <article className="bg-surface border border-border rounded-card p-6 flex flex-col gap-5" aria-label="Weekly activity">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-headline-md font-semibold text-text">Weekly activity</h2>
          <p className="text-body-sm text-muted">Study hours logged per day (Mon–Sun)</p>
        </div>
        <span className="text-mono-sm font-medium tabular-nums text-emerald-primary">
          {totalHours} hrs total
        </span>
      </div>

      <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4 border-b border-border pb-2" role="img" aria-label={`Weekly study hours: ${data.map(d => `${d.label} ${d.hours}h`).join(', ')}`}>
        {data.map((dayData, index) => {
          const percentage = maxHours > 0 ? (dayData.hours / maxHours) * 100 : 0;
          const isEmpty = dayData.hours === 0;

          return (
            <div
              key={index}
              className="flex flex-col items-center gap-2 h-full justify-end"
              style={{ height: '100%' }}
            >
              <span className="text-mono-sm font-medium tabular-nums text-muted" aria-hidden="true">
                {dayData.hours === 0 ? '0h' : `${dayData.hours}h`}
              </span>
              <div
                className="w-full max-w-[36px] rounded-t-md transition-all duration-500 ease-out"
                style={{
                  height: `${Math.max(percentage, isEmpty ? 4 : 0)}%`,
                  minHeight: isEmpty ? '4%' : '0',
                  backgroundColor: isEmpty ? 'var(--surface-variant)' : 'var(--emerald-primary)',
                }}
                role="img"
                aria-label={`${dayData.label}: ${dayData.hours} hours`}
              />
              <span className="text-label-sm font-medium text-muted">{dayData.label}</span>
            </div>
          );
        })}
      </div>
    </article>
  );
}

export function useMockWeeklyData(): WeeklyActivityChartProps {
  const mockData: DailyHours[] = [
    { day: 'monday', hours: 1.5, label: 'Mon' },
    { day: 'tuesday', hours: 2.0, label: 'Tue' },
    { day: 'wednesday', hours: 1.0, label: 'Wed' },
    { day: 'thursday', hours: 1.5, label: 'Thu' },
    { day: 'friday', hours: 2.5, label: 'Fri' },
    { day: 'saturday', hours: 0, label: 'Sat' },
    { day: 'sunday', hours: 0, label: 'Sun' },
  ];

  const totalHours = mockData.reduce((sum, d) => sum + d.hours, 0);

  return { data: mockData, totalHours };
}