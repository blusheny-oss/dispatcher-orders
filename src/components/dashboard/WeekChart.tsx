import { buildLast7Days } from '@/lib/selectors';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

/** Столбчатый график поступления заявок за последние 7 дней (чистый CSS) */
export function WeekChart() {
  const { data } = useStore();
  const days = buildLast7Days(data.requests);
  const max = Math.max(1, ...days.map((d) => d.count));
  const total = days.reduce((acc, d) => acc + d.count, 0);

  return (
    <div>
      <div className="flex items-end gap-2 sm:gap-3 h-36" role="img" aria-label={`Заявки за последние 7 дней: ${total}`}>
        {days.map((d, i) => {
          const isToday = i === days.length - 1;
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
              <span className="text-[11px] text-ink-muted tabular-nums">{d.count > 0 ? d.count : ''}</span>
              <div className="w-full flex items-end justify-center" style={{ height: '88px' }}>
                <div
                  className={cn(
                    'w-full max-w-10 rounded-t-md',
                    isToday ? 'bg-accent-500' : d.count > 0 ? 'bg-accent-600/60' : 'bg-graphite-700/50',
                  )}
                  style={{ height: `${Math.max(d.count > 0 ? 8 : 3, (d.count / max) * 88)}px` }}
                  title={d.label}
                />
              </div>
              <span
                className={cn(
                  'text-[10px] sm:text-[11px] truncate w-full text-center',
                  isToday ? 'text-ink font-medium' : 'text-ink-faint',
                )}
              >
                {d.label.split(',')[0]}
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 pt-3 border-t border-graphite-700/50 text-xs text-ink-muted">
        Поступило за 7 дней: <span className="text-ink font-medium tabular-nums">{total}</span>
      </p>
    </div>
  );
}
