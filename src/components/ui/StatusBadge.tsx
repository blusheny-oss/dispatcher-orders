import type { RequestStatus } from '@/types';
import { STATUS_MAP, STATUS_ORDER, statusMeta } from '@/lib/statuses';
import { cn } from '@/lib/utils';

/** Цветная точка + подпись статуса */
export function StatusBadge({ status, className }: { status: RequestStatus; className?: string }) {
  const meta = statusMeta(status);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap',
        meta.badge,
        className,
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full', meta.dot)} />
      {meta.label}
    </span>
  );
}

/** Выпадающий список статусов для карточки заявки */
export function StatusSelect({ value, onChange }: { value: RequestStatus; onChange: (s: RequestStatus) => void }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as RequestStatus)}
      className="h-8 px-2.5 pr-7 rounded-lg text-xs font-medium bg-graphite-850 border border-graphite-600 text-ink cursor-pointer appearance-none focus:border-accent-500 focus:outline-none"
      aria-label="Изменить статус"
    >
      {STATUS_ORDER.map((s) => (
        <option key={s} value={s}>
          {STATUS_MAP[s].label}
        </option>
      ))}
    </select>
  );
}
