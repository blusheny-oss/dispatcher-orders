/**
 * Доменная модель «Диспетчера заявок».
 * Типы не привязаны к способу хранения: слой данных (src/lib/dataProvider)
 * может отдавать их из LocalStorage, а в будущем — из Supabase.
 */

/** Статусы заявки (раздел 4.2 ТЗ) */
export type RequestStatus =
  | 'new'          // Новая
  | 'unprocessed'  // Не обработана
  | 'in_progress'  // В работе
  | 'waiting'      // Ожидает ответа
  | 'done'         // Завершена
  | 'canceled';    // Отменена

/** Категории услуг для демо- и справочных данных (раздел 5 ТЗ) */
export const SERVICE_CATEGORIES: readonly string[] = [
  'Ремонт ванной',
  'Электрика',
  'Сантехника',
  'Отделка квартиры',
  'Установка дверей',
  'Ремонт кухни',
  'Покраска стен',
  'Укладка плитки',
];

/** Запись истории взаимодействия по заявке */
export interface HistoryEntry {
  id: string;
  /** ISO-дата события */
  at: string;
  kind: 'created' | 'status' | 'comment' | 'edit' | 'contact';
  text: string;
  author: string;
}

/** Клиент */
export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  /** ISO-дата создания карточки */
  createdAt: string;
}

/** Заявка */
export interface ServiceRequest {
  id: string;
  /** Ссылка на клиента (Client.id) */
  clientId: string;
  category: string;
  description: string;
  status: RequestStatus;
  assignee: string;
  /** ISO-дата обращения */
  createdAt: string;
  /** ISO-дата следующего контакта, null — не назначен */
  nextContactAt: string | null;
  history: HistoryEntry[];
}

/** Напоминание / задача */
export interface Reminder {
  id: string;
  /** Ссылка на клиента, null — без привязки */
  clientId: string | null;
  /** Ссылка на заявку, null — без привязки */
  requestId: string | null;
  text: string;
  /** ISO-дата и время, когда нужно связаться */
  dueAt: string;
  done: boolean;
  createdAt: string;
  /** ISO-дата выполнения, null — не выполнено */
  completedAt: string | null;
}

/** Корневое состояние приложения (версионируется для миграций) */
export interface AppData {
  version: number;
  requests: ServiceRequest[];
  clients: Client[];
  reminders: Reminder[];
}

export const APP_DATA_VERSION = 1;
