import type { ReactNode } from 'react';
import { Inbox, CircleDot, Wrench, CheckCircle2, AlertTriangle, type LucideIcon } from 'lucide-react';
import { useStore } from '@/store';
import { computeStatusCounts } from '@/lib/selectors';
import { cn } from '@/lib/utils';

interface Tile {
  label: string;
  value: number;
  icon: LucideIcon;
  iconCls: string;
  /** Плитка кликабельна — ведёт в раздел «Заявки» с фильтром */
  filter?: 'all' | 'new' | 'in_progress' | 'done' | 'attention';
}

/** Строка плиток статистики для главной панели */
export function StatTiles() {
  const { data, navigate } = useStore();
  const counts = computeStatusCounts(data.requests);

  const tiles: Tile[] = [
    { label: 'Всего заявок', value: counts.total, icon: Inbox, iconCls: 'text-ink-muted', filter: 'all' },
    { label: 'Новые', value: counts.new, icon: CircleDot, iconCls: 'text-status-new', filter: 'new' },
    { label: 'В работе', value: counts.in_progress, icon: Wrench, iconCls: 'text-status-progress', filter: 'in_progress' },
    { label: 'Завершены', value: counts.done, icon: CheckCircle2, iconCls: 'text-status-done', filter: 'done' },
    {
      label: 'Требуют внимания',
      value: counts.attention,
      icon: AlertTriangle,
      iconCls: 'text-status-unprocessed',
      filter: 'attention',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
      {tiles.map((t) => (
        <button
          key={t.label}
          onClick={() => navigate({ page: 'requests', focusRequestId: `filter:${t.filter}` })}
          className="group text-left bg-graphite-900 border border-graphite-700/60 rounded-2xl p-4 hover:border-graphite-500 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-ink-muted">{t.label}</span>
            <t.icon size={16} className={cn('shrink-0', t.iconCls)} />
          </div>
          <div className="mt-2 text-2xl font-semibold text-ink tabular-nums group-hover:text-accent-300 transition-colors">
            {t.value}
          </div>
        </button>
      ))}
    </div>
  );
}

/** Обёртка блока панели с заголовком */
export function Panel({
  title,
  action,
  children,
  className,
}: {
  title: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('bg-graphite-900 border border-graphite-700/60 rounded-2xl', className)}>
      <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
        <h2 className="text-sm font-semibold text-ink tracking-wide">{title}</h2>
        {action}
      </div>
      <div className="px-5 pb-5">{children}</div>
    </section>
  );
}
