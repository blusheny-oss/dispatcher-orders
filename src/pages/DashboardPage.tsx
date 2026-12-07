import { useStore } from '@/store';
import { StatTiles, Panel } from '@/components/dashboard/StatTiles';
import { WeekChart } from '@/components/dashboard/WeekChart';
import { RecentRequests, TodayTasks } from '@/components/dashboard/DashboardBlocks';
import { ArrowRight } from 'lucide-react';

/** Главная панель: статистика, график за 7 дней, последние обращения, задачи на сегодня */
export function DashboardPage() {
  const { navigate, isDemoData } = useStore();

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      {isDemoData && (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-accent-500/25 bg-accent-500/10 px-4 py-2.5 text-xs text-accent-300">
          Загружен демонстрационный набор данных. Изменения сохранятся после первой операции.
        </div>
      )}

      <StatTiles />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Поступление заявок за 7 дней">
          <WeekChart />
        </Panel>

        <Panel title="Задачи и напоминания на сегодня">
          <TodayTasks />
        </Panel>
      </div>

      <Panel
        title="Последние обращения"
        action={
          <button
            onClick={() => navigate('requests')}
            className="inline-flex items-center gap-1 text-xs text-accent-400 hover:text-accent-300"
          >
            Все заявки
            <ArrowRight size={13} />
          </button>
        }
      >
        <RecentRequests />
      </Panel>
    </div>
  );
}
