import { useMemo, useState, useEffect } from 'react';
import { Plus, Search, ArrowUpDown, Pencil, Trash2, ChevronRight, Inbox } from 'lucide-react';
import type { RequestStatus } from '@/types';
import { useStore } from '@/store';
import { STATUS_ORDER, STATUS_MAP, statusMeta } from '@/lib/statuses';
import { computeStatusCounts } from '@/lib/selectors';
import { formatDateTime, formatPhone, cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { RequestFormModal } from '@/components/requests/RequestFormModal';

type SortDir = 'desc' | 'asc';

/** Раздел «Заявки»: таблица со поиском, фильтрами, сортировкой и CRUD */
export function RequestsPage() {
  const { data, route, navigate, getClient, deleteRequest, setRequestStatus, pushToast } = useStore();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RequestStatus | 'attention'>('all');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Переходы из других разделов: focusRequestId = "filter:<статус>" или "new" (открыть форму)
  useEffect(() => {
    const f = route.focusRequestId;
    if (f === 'new') {
      setEditingId(null);
      setFormOpen(true);
      navigate({ page: 'requests' });
    } else if (typeof f === 'string' && f.startsWith('filter:')) {
      setStatusFilter(f.slice(7) as typeof statusFilter);
      navigate({ page: 'requests' });
    }
  }, [route.focusRequestId, navigate]);

  const counts = useMemo(() => computeStatusCounts(data.requests), [data.requests]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = data.requests.map((r) => ({ req: r, client: getClient(r.clientId) }));
    if (q) {
      list = list.filter(({ req, client }) => {
        const hay = `${client?.name ?? ''} ${client?.phone ?? ''} ${req.description} ${req.category}`.toLowerCase();
        return hay.includes(q);
      });
    }
    if (statusFilter === 'attention') {
      const now = new Date();
      list = list.filter(
        ({ req }) =>
          req.status === 'new' ||
          req.status === 'unprocessed' ||
          (req.nextContactAt !== null && new Date(req.nextContactAt) < now && req.status !== 'done' && req.status !== 'canceled'),
      );
    } else if (statusFilter !== 'all') {
      list = list.filter(({ req }) => req.status === statusFilter);
    }
    list.sort((a, b) =>
      sortDir === 'desc' ? b.req.createdAt.localeCompare(a.req.createdAt) : a.req.createdAt.localeCompare(b.req.createdAt),
    );
    return list;
  }, [data.requests, query, statusFilter, sortDir, getClient]);

  const deleting = data.requests.find((r) => r.id === deletingId);
  const deletingClient = deleting ? getClient(deleting.clientId) : undefined;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Панель управления */}
      <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint pointer-events-none" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по имени, телефону, описанию…"
            className="pl-9"
            aria-label="Поиск заявок"
          />
        </div>
        <div className="flex gap-2.5">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="sm:w-52"
            aria-label="Фильтр по статусу"
          >
            <option value="all">Все статусы ({counts.total})</option>
            {STATUS_ORDER.map((s) => (
              <option key={s} value={s}>
                {STATUS_MAP[s].label} ({counts[s]})
              </option>
            ))}
            <option value="attention">Требуют внимания ({counts.attention})</option>
          </Select>
          <Button
            variant="secondary"
            onClick={() => setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
            title={sortDir === 'desc' ? 'Сначала новые' : 'Сначала старые'}
            className="shrink-0"
          >
            <ArrowUpDown size={14} />
            <span className="hidden md:inline">{sortDir === 'desc' ? 'Новые сверху' : 'Старые сверху'}</span>
          </Button>
        </div>
      </div>

      {/* Список */}
      {rows.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-graphite-600 px-6 py-14 text-center">
          <Inbox size={28} className="mx-auto text-ink-faint" />
          <p className="mt-3 text-sm text-ink-muted">
            {data.requests.length === 0
              ? 'Заявок пока нет. Создайте первую — она сразу появится в этом списке.'
              : 'По заданным условиям ничего не найдено. Измените запрос или фильтр.'}
          </p>
          {data.requests.length === 0 && (
            <Button variant="primary" size="sm" className="mt-4" onClick={() => { setEditingId(null); setFormOpen(true); }}>
              <Plus size={14} /> Создать заявку
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Десктопная таблица */}
          <div className="mt-4 hidden lg:block overflow-x-auto rounded-2xl border border-graphite-700/60 bg-graphite-900">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-ink-faint border-b border-graphite-700/60">
                  <th className="px-4 py-3 font-medium">Клиент</th>
                  <th className="px-4 py-3 font-medium">Категория</th>
                  <th className="px-4 py-3 font-medium">Описание</th>
                  <th className="px-4 py-3 font-medium">Статус</th>
                  <th className="px-4 py-3 font-medium">Ответственный</th>
                  <th className="px-4 py-3 font-medium">Обращение</th>
                  <th className="px-4 py-3 font-medium">Контакт</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {rows.map(({ req, client }) => (
                  <tr
                    key={req.id}
                    className="border-b border-graphite-700/40 last:border-0 hover:bg-graphite-800/50 transition-colors"
                  >
                    <td className="px-4 py-3 align-top">
                      <button
                        className="text-left font-medium text-ink hover:text-accent-300"
                        onClick={() => navigate({ page: 'requests', requestId: req.id })}
                      >
                        {client?.name ?? '—'}
                      </button>
                      <div className="text-xs text-ink-faint mt-0.5">{client ? formatPhone(client.phone) : ''}</div>
                    </td>
                    <td className="px-4 py-3 align-top text-ink-muted whitespace-nowrap">{req.category}</td>
                    <td className="px-4 py-3 align-top max-w-56">
                      <button
                        className="text-left text-ink-muted hover:text-ink line-clamp-2"
                        onClick={() => navigate({ page: 'requests', requestId: req.id })}
                        title={req.description}
                      >
                        {req.description}
                      </button>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <StatusCellSelect
                        value={req.status}
                        onChange={(s) => {
                          setRequestStatus(req.id, s);
                          pushToast('success', `Статус изменён: ${STATUS_MAP[s].label}`);
                        }}
                      />
                    </td>
                    <td className="px-4 py-3 align-top text-ink-muted whitespace-nowrap">{req.assignee || '—'}</td>
                    <td className="px-4 py-3 align-top text-ink-muted whitespace-nowrap">{formatDateTime(req.createdAt)}</td>
                    <td className="px-4 py-3 align-top text-ink-muted whitespace-nowrap">
                      {req.nextContactAt ? formatDateTime(req.nextContactAt) : '—'}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <RowActions
                        onEdit={() => { setEditingId(req.id); setFormOpen(true); }}
                        onDelete={() => setDeletingId(req.id)}
                        onOpen={() => navigate({ page: 'requests', requestId: req.id })}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Мобильные карточки */}
          <div className="mt-4 lg:hidden space-y-2.5">
            {rows.map(({ req, client }) => {
              const meta = statusMeta(req.status);
              return (
                <div key={req.id} className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-4">
                  <button
                    className="w-full text-left"
                    onClick={() => navigate({ page: 'requests', requestId: req.id })}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-medium text-ink truncate">{client?.name ?? '—'}</div>
                        <div className="text-xs text-ink-faint mt-0.5">
                          {client ? formatPhone(client.phone) : ''} · {formatDateTime(req.createdAt)}
                        </div>
                      </div>
                      <span className={cn('px-2 py-1 rounded-full text-[11px] font-medium border shrink-0', meta.badge)}>
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-ink-muted line-clamp-2">{req.description}</p>
                    <div className="mt-2 text-xs text-ink-faint">
                      {req.category}
                      {req.assignee ? ` · ${req.assignee}` : ''}
                    </div>
                  </button>
                  <div className="mt-3 pt-3 border-t border-graphite-700/50 flex items-center justify-between">
                    <div className="flex gap-1">
                      <IconAction label="Редактировать" onClick={() => { setEditingId(req.id); setFormOpen(true); }}>
                        <Pencil size={14} />
                      </IconAction>
                      <IconAction label="Удалить" danger onClick={() => setDeletingId(req.id)}>
                        <Trash2 size={14} />
                      </IconAction>
                    </div>
                    <button
                      className="inline-flex items-center gap-1 text-xs text-accent-400 hover:text-accent-300"
                      onClick={() => navigate({ page: 'requests', requestId: req.id })}
                    >
                      Открыть
                      <ChevronRight size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <div className="mt-4 text-xs text-ink-faint">
        Показано {rows.length} из {data.requests.length}
      </div>

      {/* Модальные окна */}
      <RequestFormModal
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditingId(null); }}
        editing={editingId ? data.requests.find((r) => r.id === editingId) : undefined}
      />
      <ConfirmDialog
        open={deletingId !== null}
        title="Удалить заявку?"
        message={
          deleting
            ? `Заявка «${deletingClient?.name ?? 'клиент удалён'} — ${deleting.category}» будет удалена безвозвратно вместе с историей.`
            : ''
        }
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) {
            deleteRequest(deletingId);
            pushToast('success', 'Заявка удалена');
          }
          setDeletingId(null);
        }}
      />
    </div>
  );
}

/** Компактный выбор статуса прямо в строке таблицы */
function StatusCellSelect({ value, onChange }: { value: RequestStatus; onChange: (s: RequestStatus) => void }) {
  const meta = statusMeta(value);
  return (
    <div className="relative inline-flex">
      <span className={cn('px-2 py-1 rounded-full text-[11px] font-medium border whitespace-nowrap', meta.badge)}>
        {meta.label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as RequestStatus)}
        className="absolute inset-0 w-full opacity-0 cursor-pointer"
        aria-label="Изменить статус"
        title="Изменить статус"
      >
        {STATUS_ORDER.map((s) => (
          <option key={s} value={s}>
            {STATUS_MAP[s].label}
          </option>
        ))}
      </select>
    </div>
  );
}

function RowActions({ onEdit, onDelete, onOpen }: { onEdit: () => void; onDelete: () => void; onOpen: () => void }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <IconAction label="Редактировать" onClick={onEdit}>
        <Pencil size={14} />
      </IconAction>
      <IconAction label="Удалить" danger onClick={onDelete}>
        <Trash2 size={14} />
      </IconAction>
      <IconAction label="Открыть карточку" onClick={onOpen}>
        <ChevronRight size={15} />
      </IconAction>
    </div>
  );
}

function IconAction({
  label,
  danger,
  onClick,
  children,
}: {
  label: string;
  danger?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        'p-1.5 rounded-lg hover:bg-graphite-700',
        danger ? 'text-ink-faint hover:text-[#e37c7c]' : 'text-ink-faint hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}
