import { useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { useStore } from '@/store';
import { Sidebar } from '@/components/layout/Sidebar';
import { Button } from '@/components/ui/Button';

const TITLES: Record<string, { title: string; subtitle: string }> = {
  dashboard: { title: 'Обзор', subtitle: 'Сводка по заявкам и задачам на день' },
  requests: { title: 'Заявки', subtitle: 'Приём, обработка и контроль обращений' },
  clients: { title: 'Клиенты', subtitle: 'База клиентов и история обращений' },
  reminders: { title: 'Напоминания', subtitle: 'Задачи и контроль сроков контактов' },
  ai: { title: 'ИИ-помощник', subtitle: 'Анализ обращений и подготовка ответов' },
  settings: { title: 'Настройки', subtitle: 'Данные и параметры приложения' },
};

export function Topbar() {
  const { route, navigate } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const meta = TITLES[route.page] ?? TITLES.dashboard!;

  return (
    <>
      <header className="sticky top-0 z-30 bg-graphite-950/90 backdrop-blur border-b border-graphite-700/60">
        <div className="flex items-center gap-3 h-16 px-4 sm:px-6">
          <button
            onClick={() => setMenuOpen(true)}
            className="lg:hidden p-2 -ml-2 text-ink-muted hover:text-ink rounded-lg"
            aria-label="Открыть меню"
          >
            <Menu size={20} />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-base sm:text-lg font-semibold text-ink leading-tight truncate">{meta.title}</h1>
            <p className="text-xs text-ink-faint truncate">{meta.subtitle}</p>
          </div>
          {route.page === 'requests' && !route.requestId && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate({ page: 'requests', focusRequestId: 'new' })}
            >
              <Plus size={15} />
              <span className="hidden sm:inline">Новая заявка</span>
              <span className="sm:hidden">Заявка</span>
            </Button>
          )}
        </div>
      </header>

      {/* Мобильное off-canvas меню */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/60 animate-fade-in" onClick={() => setMenuOpen(false)} />
          <Sidebar mobileOpen onClose={() => setMenuOpen(false)} />
        </div>
      )}
    </>
  );
}
