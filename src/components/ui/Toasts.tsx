import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

const ICONS = {
  success: { Icon: CheckCircle2, cls: 'text-status-done' },
  error: { Icon: AlertCircle, cls: 'text-status-canceled' },
  info: { Icon: Info, cls: 'text-accent-400' },
} as const;

/** Стек всплывающих уведомлений в правом нижнем углу */
export function Toasts() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-[calc(100vw-2rem)] sm:max-w-sm">
      {toasts.map((t) => {
        const { Icon, cls } = ICONS[t.kind];
        return (
          <div
            key={t.id}
            role="status"
            className={cn(
              'animate-toast-in flex items-start gap-2.5 px-4 py-3 rounded-xl border shadow-lg shadow-black/30',
              'bg-graphite-850 border-graphite-600',
            )}
          >
            <Icon size={17} className={cn('mt-0.5 shrink-0', cls)} />
            <p className="text-sm text-ink leading-snug flex-1">{t.text}</p>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-ink-faint hover:text-ink shrink-0"
              aria-label="Закрыть уведомление"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
