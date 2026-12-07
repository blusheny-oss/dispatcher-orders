import { useStore } from '@/store';

/** Заглушка раздела до его этапа разработки */
export function PagePlaceholder({ title, note }: { title: string; note: string }) {
  const { data } = useStore();
  return (
    <div className="max-w-2xl mx-auto mt-16 text-center px-4">
      <h2 className="text-xl font-semibold text-ink">{title}</h2>
      <p className="mt-3 text-sm text-ink-muted leading-relaxed">{note}</p>
      <p className="mt-6 text-xs text-ink-faint">
        В базе: {data.requests.length} заявок, {data.clients.length} клиентов, {data.reminders.length} напоминаний
      </p>
    </div>
  );
}
