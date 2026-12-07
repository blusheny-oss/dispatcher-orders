/** Селекторы: производные данные для панелей (Этап 2). */
import type { AppData, Reminder, ServiceRequest } from '@/types';
import { dayStart } from '@/lib/utils';

export interface StatusCounts {
  total: number;
  new: number;
  unprocessed: number;
  in_progress: number;
  waiting: number;
  done: number;
  canceled: number;
  /** Требуют внимания: новые + не обработаны + просрочен следующий контакт */
  attention: number;
}

export function computeStatusCounts(requests: ServiceRequest[], now = new Date()): StatusCounts {
  let newN = 0;
  let unprocessed = 0;
  let inProgress = 0;
  let waiting = 0;
  let done = 0;
  let canceled = 0;
  let attention = 0;

  for (const r of requests) {
    switch (r.status) {
      case 'new': newN++; break;
      case 'unprocessed': unprocessed++; break;
      case 'in_progress': inProgress++; break;
      case 'waiting': waiting++; break;
      case 'done': done++; break;
      case 'canceled': canceled++; break;
    }
    if (
      (r.status === 'new' || r.status === 'unprocessed') ||
      (r.nextContactAt !== null && new Date(r.nextContactAt) < now && r.status !== 'done' && r.status !== 'canceled')
    ) {
      attention++;
    }
    void 0;
  }

  return { total: requests.length, new: newN, unprocessed, in_progress: inProgress, waiting, done, canceled, attention };
}

/** Данные для графика «Заявки за 7 дней»: последние 7 дней, включая сегодня */
export interface DayBucket {
  date: Date;
  label: string;
  count: number;
}

export function buildLast7Days(requests: ServiceRequest[], now = new Date()): DayBucket[] {
  const days: DayBucket[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = dayStart(now);
    d.setDate(d.getDate() - i);
    const label = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' }).format(d);
    days.push({ date: d, label, count: 0 });
  }
  for (const r of requests) {
    const created = dayStart(r.createdAt);
    const last = days[days.length - 1]!.date;
    if (created < days[0]!.date || created > last) continue;
    const idx = Math.round((created.getTime() - days[0]!.date.getTime()) / 86400_000);
    if (idx >= 0 && idx < days.length) days[idx]!.count++;
  }
  const fmtDay = new Intl.DateTimeFormat('ru-RU', { day: 'numeric' });
  return days.map((d) => ({ ...d, label: `${d.label}, ${fmtDay.format(d.date)}` }));
}

/** Напоминания на сегодня (не выполненные, срок — не позже конца дня) */
export function remindersToday(reminders: Reminder[], now = new Date()): Reminder[] {
  const end = dayStart(now);
  end.setDate(end.getDate() + 1);
  return reminders
    .filter((r) => !r.done && new Date(r.dueAt) < end)
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt));
}

/** Просроченные напоминания (не выполненные, срок уже прошёл) */
export function overdueReminders(reminders: Reminder[], now = new Date()): Reminder[] {
  return reminders
    .filter((r) => !r.done && new Date(r.dueAt) < now)
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt));
}

/** Последние обращения */
export function recentRequests(requests: ServiceRequest[], limit = 5): ServiceRequest[] {
  return [...requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
}

/** Количество заявок клиента и дата последнего обращения */
export function clientStats(data: AppData, clientId: string): { count: number; lastAt: string | null } {
  const list = data.requests.filter((r) => r.clientId === clientId);
  if (list.length === 0) return { count: 0, lastAt: null };
  const last = list.reduce((acc, r) => (r.createdAt > acc ? r.createdAt : acc), list[0]!.createdAt);
  return { count: list.length, lastAt: last };
}
