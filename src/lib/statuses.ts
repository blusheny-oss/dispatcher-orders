import type { RequestStatus } from '@/types';

/** Отображение статусов: подпись, цвет, приоритет «внимания» */
export interface StatusMeta {
  value: RequestStatus;
  label: string;
  /** Классы бейджа */
  badge: string;
  /** Цветная точка */
  dot: string;
}

export const STATUS_ORDER: RequestStatus[] = [
  'new',
  'unprocessed',
  'in_progress',
  'waiting',
  'done',
  'canceled',
];

export const STATUS_MAP: Record<RequestStatus, StatusMeta> = {
  new: {
    value: 'new',
    label: 'Новая',
    badge: 'bg-accent-500/15 text-accent-300 border-accent-500/30',
    dot: 'bg-status-new',
  },
  unprocessed: {
    value: 'unprocessed',
    label: 'Не обработана',
    badge: 'bg-status-unprocessed/15 text-[#e3b45c] border-status-unprocessed/30',
    dot: 'bg-status-unprocessed',
  },
  in_progress: {
    value: 'in_progress',
    label: 'В работе',
    badge: 'bg-status-progress/15 text-accent-300 border-status-progress/30',
    dot: 'bg-status-progress',
  },
  waiting: {
    value: 'waiting',
    label: 'Ожидает ответа',
    badge: 'bg-status-waiting/15 text-[#e3b45c] border-status-waiting/30',
    dot: 'bg-status-waiting',
  },
  done: {
    value: 'done',
    label: 'Завершена',
    badge: 'bg-status-done/15 text-[#5fc48c] border-status-done/30',
    dot: 'bg-status-done',
  },
  canceled: {
    value: 'canceled',
    label: 'Отменена',
    badge: 'bg-status-canceled/15 text-[#e37c7c] border-status-canceled/30',
    dot: 'bg-status-canceled',
  },
};

export function statusMeta(status: RequestStatus): StatusMeta {
  return STATUS_MAP[status] ?? STATUS_MAP.new;
}
