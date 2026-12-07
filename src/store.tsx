/**
 * Центральное хранилище приложения на React Context.
 * Инкапсулирует все операции с данными (раздел 6 ТЗ): сейчас провайдер —
 * LocalStorage, интерфейс рассчитан на будущую замену на Supabase.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  AppData,
  Client,
  HistoryEntry,
  Reminder,
  RequestStatus,
  ServiceRequest,
} from '@/types';
import { APP_DATA_VERSION } from '@/types';
import type { DataProvider } from '@/lib/dataProvider';
import { localStorageProvider } from '@/lib/dataProvider';
import { buildDemoData } from '@/lib/demoData';
import { uid } from '@/lib/utils';

export type Page = 'dashboard' | 'requests' | 'clients' | 'reminders' | 'ai' | 'settings';

/** Маршрут внутри страницы: открытая заявка, клиент и т.п. */
export interface Route {
  page: Page;
  requestId?: string;
  clientId?: string;
  /** Выделенная в разделе заявок заявка (для перехода из ИИ-помощника) */
  focusRequestId?: string;
}

export interface Toast {
  id: string;
  kind: 'success' | 'error' | 'info';
  text: string;
}

export interface Store {
  data: AppData;
  route: Route;
  toasts: Toast[];
  /** Признак того, что данные — демо, ещё не изменённые пользователем */
  isDemoData: boolean;

  navigate(route: Partial<Route> | Page): void;
  pushToast(kind: Toast['kind'], text: string): void;
  dismissToast(id: string): void;

  // Клиенты
  addClient(input: Omit<Client, 'id' | 'createdAt'>): Client;
  updateClient(id: string, patch: Partial<Omit<Client, 'id' | 'createdAt'>>): void;
  deleteClient(id: string): void;
  getClient(id: string | null | undefined): Client | undefined;

  // Заявки
  addRequest(input: {
    clientId: string;
    category: string;
    description: string;
    assignee?: string;
    status?: RequestStatus;
    nextContactAt?: string | null;
  }): ServiceRequest;
  updateRequest(id: string, patch: Partial<Omit<ServiceRequest, 'id' | 'clientId' | 'history'>>): void;
  setRequestStatus(id: string, status: RequestStatus): void;
  addComment(id: string, text: string, author: string): void;
  deleteRequest(id: string): void;
  getRequest(id: string | null | undefined): ServiceRequest | undefined;
  requestsOfClient(clientId: string): ServiceRequest[];

  // Напоминания
  addReminder(input: { clientId: string | null; requestId: string | null; text: string; dueAt: string }): Reminder;
  updateReminder(id: string, patch: Partial<Pick<Reminder, 'text' | 'dueAt' | 'clientId'>>): void;
  completeReminder(id: string): void;
  uncompleteReminder(id: string): void;
  deleteReminder(id: string): void;
  resetToDemo(): void;
}

const StoreContext = createContext<Store | null>(null);

function entry(kind: HistoryEntry['kind'], text: string, author = 'Диспетчер'): HistoryEntry {
  return { id: uid('h'), at: new Date().toISOString(), kind, text, author };
}

function initData(provider: DataProvider): { data: AppData; isDemo: boolean } {
  const stored = provider.load();
  if (stored) return { data: stored, isDemo: false };
  return { data: buildDemoData(), isDemo: true };
}

export function AppStoreProvider({
  children,
  provider = localStorageProvider,
}: {
  children: ReactNode;
  provider?: DataProvider;
}) {
  const [state, setState] = useState<{ data: AppData; isDemo: boolean }>(() => initData(provider));
  const [route, setRoute] = useState<Route>({ page: 'dashboard' });
  const [toasts, setToasts] = useState<Toast[]>([]);
  const isDemoRef = useRef(state.isDemo);

  // Сохранение при каждом изменении (кроме исходной загрузки демо — её не пишем,
  // чтобы кнопка «Сбросить демоданные» оставалась осмысленной, а первое изменение
  // пользователя сразу фиксировалось в LocalStorage).
  useEffect(() => {
    if (isDemoRef.current) return;
    provider.save(state.data);
  }, [state.data, provider]);

  // Подтверждение сброса демоданных — тоже перезагружаем демо-набор
  const resetToDemo = useCallback(() => {
    const demo = buildDemoData();
    isDemoRef.current = true;
    setState({ data: demo, isDemo: true });
    provider.save(demo);
  }, [provider]);

  /** Помечает данные как «реальные» (больше не чистое демо) */
  const markDirty = useCallback(() => {
    if (isDemoRef.current) {
      isDemoRef.current = false;
      setState((s) => ({ ...s, isDemo: false }));
    }
  }, []);

  const mutate = useCallback(
    (fn: (draft: AppData) => void) => {
      markDirty();
      setState((s) => {
        const draft: AppData = {
          version: APP_DATA_VERSION,
          requests: s.data.requests,
          clients: s.data.clients,
          reminders: s.data.reminders,
        };
        fn(draft);
        return { data: draft, isDemo: false };
      });
    },
    [markDirty],
  );

  const pushToast = useCallback((kind: Toast['kind'], text: string) => {
    const t: Toast = { id: uid('t'), kind, text };
    setToasts((list) => [...list, t]);
    window.setTimeout(() => {
      setToasts((list) => list.filter((x) => x.id !== t.id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((list) => list.filter((x) => x.id !== id));
  }, []);

  const navigate = useCallback((target: Partial<Route> | Page) => {
    const r: Route =
      typeof target === 'string'
        ? { page: target }
        : {
            page: target.page ?? 'dashboard',
            requestId: target.requestId,
            clientId: target.clientId,
            focusRequestId: target.focusRequestId,
          };
    setRoute(r);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  }, []);

  // ---------- Клиенты ----------
  const addClient = useCallback<Store['addClient']>(
    (input) => {
      const client: Client = { ...input, id: uid('cl'), createdAt: new Date().toISOString() };
      mutate((d) => {
        d.clients = [...d.clients, client];
      });
      return client;
    },
    [mutate],
  );

  const updateClient = useCallback<Store['updateClient']>(
    (id, patch) => {
      mutate((d) => {
        d.clients = d.clients.map((c) => (c.id === id ? { ...c, ...patch } : c));
      });
    },
    [mutate],
  );

  const deleteClient = useCallback<Store['deleteClient']>(
    (id) => {
      mutate((d) => {
        d.clients = d.clients.filter((c) => c.id !== id);
        d.requests = d.requests.filter((r) => r.clientId !== id);
        d.reminders = d.reminders.map((rm) => (rm.clientId === id ? { ...rm, clientId: null } : rm));
      });
    },
    [mutate],
  );

  const getClient = useCallback(
    (id: string | null | undefined) => state.data.clients.find((c) => c.id === id),
    [state.data.clients],
  );

  // ---------- Заявки ----------
  const addRequest = useCallback<Store['addRequest']>(
    (input) => {
      const req: ServiceRequest = {
        id: uid('rq'),
        clientId: input.clientId,
        category: input.category,
        description: input.description,
        status: input.status ?? 'new',
        assignee: input.assignee ?? '',
        createdAt: new Date().toISOString(),
        nextContactAt: input.nextContactAt ?? null,
        history: [entry('created', 'Заявка создана', 'Система')],
      };
      mutate((d) => {
        d.requests = [req, ...d.requests];
      });
      return req;
    },
    [mutate],
  );

  const updateRequest = useCallback<Store['updateRequest']>(
    (id, patch) => {
      mutate((d) => {
        d.requests = d.requests.map((r) => (r.id === id ? { ...r, ...patch } : r));
      });
    },
    [mutate],
  );

  const setRequestStatus = useCallback<Store['setRequestStatus']>(
    (id, status) => {
      mutate((d) => {
        d.requests = d.requests.map((r) => {
          if (r.id !== id) return r;
          const prev = r.status;
          const label = (s: RequestStatus) =>
            ({ new: 'Новая', unprocessed: 'Не обработана', in_progress: 'В работе', waiting: 'Ожидает ответа', done: 'Завершена', canceled: 'Отменена' })[s];
          return {
            ...r,
            status,
            history: [...r.history, entry('status', `Статус изменён: ${label(prev)} → ${label(status)}`)],
          };
        });
      });
    },
    [mutate],
  );

  const addComment = useCallback<Store['addComment']>(
    (id, text, author) => {
      mutate((d) => {
        d.requests = d.requests.map((r) =>
          r.id === id ? { ...r, history: [...r.history, entry('comment', text, author)] } : r,
        );
      });
    },
    [mutate],
  );

  const deleteRequest = useCallback<Store['deleteRequest']>(
    (id) => {
      mutate((d) => {
        d.requests = d.requests.filter((r) => r.id !== id);
        d.reminders = d.reminders.map((rm) => (rm.requestId === id ? { ...rm, requestId: null } : rm));
      });
    },
    [mutate],
  );

  const getRequest = useCallback(
    (id: string | null | undefined) => state.data.requests.find((r) => r.id === id),
    [state.data.requests],
  );

  const requestsOfClient = useCallback(
    (clientId: string) => state.data.requests.filter((r) => r.clientId === clientId),
    [state.data.requests],
  );

  // ---------- Напоминания ----------
  const addReminder = useCallback<Store['addReminder']>(
    (input) => {
      const rm: Reminder = {
        id: uid('rm'),
        clientId: input.clientId,
        requestId: input.requestId,
        text: input.text,
        dueAt: input.dueAt,
        done: false,
        createdAt: new Date().toISOString(),
        completedAt: null,
      };
      mutate((d) => {
        d.reminders = [...d.reminders, rm];
      });
      return rm;
    },
    [mutate],
  );

  const updateReminder = useCallback<Store['updateReminder']>(
    (id, patch) => {
      mutate((d) => {
        d.reminders = d.reminders.map((r) => (r.id === id ? { ...r, ...patch } : r));
      });
    },
    [mutate],
  );

  const completeReminder = useCallback<Store['completeReminder']>(
    (id) => {
      mutate((d) => {
        d.reminders = d.reminders.map((r) =>
          r.id === id ? { ...r, done: true, completedAt: new Date().toISOString() } : r,
        );
      });
    },
    [mutate],
  );

  const uncompleteReminder = useCallback<Store['uncompleteReminder']>(
    (id) => {
      mutate((d) => {
        d.reminders = d.reminders.map((r) => (r.id === id ? { ...r, done: false, completedAt: null } : r));
      });
    },
    [mutate],
  );

  const deleteReminder = useCallback<Store['deleteReminder']>(
    (id) => {
      mutate((d) => {
        d.reminders = d.reminders.filter((r) => r.id !== id);
      });
    },
    [mutate],
  );

  const value = useMemo<Store>(
    () => ({
      data: state.data,
      route,
      toasts,
      isDemoData: state.isDemo,
      navigate,
      pushToast,
      dismissToast,
      addClient,
      updateClient,
      deleteClient,
      getClient,
      addRequest,
      updateRequest,
      setRequestStatus,
      addComment,
      deleteRequest,
      getRequest,
      requestsOfClient,
      addReminder,
      updateReminder,
      completeReminder,
      uncompleteReminder,
      deleteReminder,
      resetToDemo,
    }),
    [
      state,
      route,
      toasts,
      navigate,
      pushToast,
      dismissToast,
      addClient,
      updateClient,
      deleteClient,
      getClient,
      addRequest,
      setRequestStatus,
      addComment,
      deleteRequest,
      getRequest,
      requestsOfClient,
      addReminder,
      updateReminder,
      completeReminder,
      uncompleteReminder,
      deleteReminder,
      resetToDemo,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore должен использоваться внутри AppStoreProvider');
  return ctx;
}
