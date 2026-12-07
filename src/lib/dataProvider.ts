/**
 * Слой доступа к данным. Отвечает за сохранение и загрузку AppData.
 *
 * Сейчас: LocalStorage. В будущем: Supabase — достаточно написать
 * другой объект с тем же интерфейсом DataProvider и передать его
 * в AppStoreProvider, интерфейс не изменится (раздел 6 ТЗ).
 */
import type { AppData } from '@/types';
import { APP_DATA_VERSION } from '@/types';

export interface DataProvider {
  load(): AppData | null;
  save(data: AppData): void;
  clear(): void;
}

const LS_KEY = 'dispatcher-app-data';

function isAppData(v: unknown): v is AppData {
  if (typeof v !== 'object' || v === null) return false;
  const d = v as Record<string, unknown>;
  return (
    typeof d.version === 'number' &&
    Array.isArray(d.requests) &&
    Array.isArray(d.clients) &&
    Array.isArray(d.reminders)
  );
}

/** LocalStorage-провайдер. Ошибки квоты/доступа не должны ронять приложение. */
export const localStorageProvider: DataProvider = {
  load() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      if (!isAppData(parsed)) return null;
      // Версионирование: при смене структуры — миграции здесь
      if (parsed.version !== APP_DATA_VERSION) return null;
      return parsed;
    } catch {
      return null;
    }
  },

  save(data: AppData) {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(data));
    } catch (e) {
      // Квота переполнена или режим инкогнито — сообщаем в консоль, не роняем UI
      console.error('Не удалось сохранить данные в LocalStorage:', e);
    }
  },

  clear() {
    try {
      localStorage.removeItem(LS_KEY);
    } catch {
      /* игнорируем */
    }
  },
};
