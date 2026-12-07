import { ArrowRight, ChevronRight } from 'lucide-react';
import { useStore } from '@/store';
import { recentRequests } from '@/lib/selectors';
import { statusMeta } from '@/lib/statuses';
import { formatDateTime, cn, pluralize } from '@/lib/utils';

/** Блок «Последние обращения» для главной панели */
export function RecentRequests() {
  const { data, navigate, getClient } = useStore();
  const list = recentRequests(data.requests, 5);

  if (list.length === 0) {
    return <EmptyHint text="Обращений пока нет. Создайте первую заявку в разделе «Заявки»." />;
  }

  return (
    <ul className="divide-y divide-graphite-700/50 -mx-5">
      {list.map((r) => {
        const client = getClient(r.clientId);
        const meta = statusMeta(r.status);
        return (
          <li key={r.id}>
            <button
              onClick={() => navigate({ page: 'requests', requestId: r.id })}
              className="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-graphite-800/60 transition-colors group"
            >
              <span className={cn('w-2 h-2 rounded-full shrink-0', meta.dot)} />
              <div className="min-w-0 flex-1">
                <div className="text-sm text-ink font-medium truncate">{client?.name ?? 'Клиент удалён'}</div>
                <div className="text-xs text-ink-faint truncate">
                  {r.category} · {formatDateTime(r.createdAt)}
                </div>
              </div>
              <span className={cn('text-xs px-2 py-1 rounded-full border shrink-0 hidden sm:inline-flex', meta.badge)}>
                {meta.label}
              </span>
              <ChevronRight size={15} className="text-ink-faint group-hover:text-ink-muted shrink-0" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Блок «Задачи на сегодня» для главной панели */
export function TodayTasks() {
  const { data, navigate, getClient, completeReminder, pushToast } = useStore();
  const today = new Date().toISOString().slice(0, 10);
  const list = data.reminders
    .filter((r) => !r.done && r.dueAt.slice(0, 10) <= today)
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt))
    .slice(0, 5);

  if (list.length === 0) {
    return <EmptyHint text="На сегодня срочных задач нет. Хороший день!" />;
  }

  const overdueCount = list.filter((r) => new Date(r.dueAt) < new Date()).length;

  return (
    <div>
      {overdueCount > 0 && (
        <p className="mb-2 text-xs text-[#e3b45c]">
          {overdueCount} {pluralize(overdueCount, ['задача просрочена', 'задачи просрочены', 'задач просрочено'])}
        </p>
      )}
      <ul className="space-y-2">
        {list.map((r) => {
          const overdue = new Date(r.dueAt) < new Date();
          return (
            <li
              key={r.id}
              className="flex items-start gap-3 bg-graphite-850 border border-graphite-700/50 rounded-xl px-3 py-2.5"
            >
              <button
                onClick={() => {
                  completeReminder(r.id);
                  pushToast('success', 'Задача отмечена выполненной');
                }}
                className="mt-0.5 w-4 h-4 rounded-full border-2 border-graphite-500 hover:border-status-done shrink-0"
                aria-label="Отметить выполненной"
                title="Отметить выполненной"
              />
              <div className="min-w-0 flex-1">
                <div className={cn('text-sm leading-snug', overdue ? 'text-[#e3b45c]' : 'text-ink')}>{r.text}</div>
                <div className="mt-0.5 text-xs text-ink-faint">
                  {r.clientId && (
                    <button
                      className="hover:text-accent-300"
                      onClick={() => navigate({ page: 'clients', clientId: r.clientId! })}
                    >
                      {getClient(r.clientId)?.name}
                    </button>
                  )}
                  {r.clientId && ' · '}
                  {overdue ? 'просрочено' : 'сегодня'} ·{' '}
                  {new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(new Date(r.dueAt))}
                </div>
              </div>
              {r.requestId && (
                <button
                  onClick={() => navigate({ page: 'requests', requestId: r.requestId! })}
                  className="text-ink-faint hover:text-accent-300 shrink-0"
                  aria-label="Открыть заявку"
                  title="Открыть заявку"
                >
                  <ArrowRight size={14} />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function EmptyHint({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-graphite-600 px-4 py-6 text-center text-sm text-ink-faint">
      {text}
    </div>
  );
}
