export interface CompletedItem {
  id: string;
  title: string;
  stage: string;
  date: string;
  hours: number;
}

export interface RecentlyCompletedProps {
  items: CompletedItem[];
}

export function RecentlyCompleted({ items }: RecentlyCompletedProps) {
  return (
    <article className="bg-surface border border-border rounded-card p-6 flex flex-col gap-4" aria-label="Recently completed">
      <h2 className="text-headline-md font-semibold text-text">Recently completed</h2>
      <ul className="divide-y divide-border" role="list">
        {items.map((item) => (
          <li key={item.id} className="py-3 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-emerald-primary text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                check_circle
              </span>
              <div className="min-w-0">
                <span className="text-label-md font-medium block truncate">{item.title}</span>
                <span className="text-body-sm text-muted">{item.stage} · {item.date}</span>
              </div>
            </div>
            <span className="text-mono-sm font-medium tabular-nums text-muted shrink-0">
              {item.hours}h
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}

export function useMockCompletedItems(): CompletedItem[] {
  return [
    {
      id: '1',
      title: 'Excel Pivot Tables Assessment',
      stage: 'Stage 1',
      date: 'Yesterday',
      hours: 1.5,
    },
    {
      id: '2',
      title: 'SQL GROUP BY & HAVING Lab',
      stage: 'Stage 2',
      date: 'Dec 19',
      hours: 2.0,
    },
    {
      id: '3',
      title: 'Data Cleaning with XLOOKUP',
      stage: 'Stage 1',
      date: 'Dec 17',
      hours: 1.0,
    },
  ];
}