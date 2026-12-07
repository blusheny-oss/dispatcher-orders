import { LayoutDashboard, ClipboardList, Users, BellRing, Sparkles, Settings, X } from 'lucide-react';
import { useStore, type Page } from '@/store';
import { cn } from '@/lib/utils';

const NAV: Array<{ page: Page; label: string; icon: typeof LayoutDashboard }> = [
  { page: 'dashboard', label: 'Обзор', icon: LayoutDashboard },
  { page: 'requests', label: 'Заявки', icon: ClipboardList },
  { page: 'clients', label: 'Клиенты', icon: Users },
  { page: 'reminders', label: 'Напоминания', icon: BellRing },
  { page: 'ai', label: 'ИИ-помощник', icon: Sparkles },
  { page: 'settings', label: 'Настройки', icon: Settings },
];

export function Sidebar({ mobileOpen, onClose }: { mobileOpen?: boolean; onClose?: () => void }) {
  const { route, navigate, data } = useStore();
  const today = new Date().toISOString().slice(0, 10);
  const remindersDue = data.reminders.filter((r) => !r.done && r.dueAt.slice(0, 10) <= today).length;

  return (
    <aside
      className={cn(
        'bg-graphite-900 border-r border-graphite-700/60 flex flex-col',
        // На мобильных — off-canvas
        'fixed inset-y-0 left-0 z-40 w-72 transition-transform duration-200 lg:static lg:translate-x-0 lg:w-64',
        mobileOpen ? 'translate-x-0' : '-translate-x-full',
      )}
      aria-label="Основная навигация"
    >
      {/* Логотип */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-graphite-700/60">
        <div className="w-9 h-9 rounded-xl bg-accent-500/15 border border-accent-500/30 flex items-center justify-center shrink-0">
          <ClipboardList size={18} className="text-accent-400" />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-ink leading-tight">Диспетчер заявок</div>
          <div className="text-[11px] text-ink-faint">Рабочее место диспетчера</div>
        </div>
        {mobileOpen && (
          <button
            onClick={onClose}
            className="ml-auto lg:hidden p-2 text-ink-muted hover:text-ink"
            aria-label="Закрыть меню"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Навигация */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV.map(({ page, label, icon: Icon }) => {
          const active = route.page === page;
          return (
            <button
              key={page}
              onClick={() => {
                navigate(page);
                onClose?.();
              }}
              className={cn(
                'w-full flex items-center gap-3 px-3 h-10 rounded-xl text-sm font-medium',
                active
                  ? 'bg-accent-500/15 text-accent-300 border border-accent-500/25'
                  : 'text-ink-muted border border-transparent hover:bg-graphite-800 hover:text-ink',
              )}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={17} className="shrink-0" />
              <span className="flex-1 text-left">{label}</span>
              {page === 'reminders' && remindersDue > 0 && (
                <span className="px-1.5 h-5 min-w-5 inline-flex items-center justify-center rounded-full bg-status-unprocessed/20 text-[#e3b45c] text-[11px] font-semibold">
                  {remindersDue}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-graphite-700/60 text-[11px] text-ink-faint leading-relaxed">
        Версия 0.1.0 · MVP
      </div>
    </aside>
  );
}
