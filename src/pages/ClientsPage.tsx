import { useMemo, useState } from 'react';
import { Plus, Search, Users, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { useStore } from '@/store';
import { clientStats } from '@/lib/selectors';
import { formatDateTime, formatPhone, cn, initials } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ClientFormModal } from '@/components/clients/ClientFormModal';

/** Раздел «Клиенты»: список, поиск, добавление */
export function ClientsPage() {
  const { data, navigate, deleteClient, pushToast } = useStore();
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = data.clients.map((c) => ({ client: c, stats: clientStats(data, c.id) }));
    const filtered = q
      ? list.filter(({ client }) =>
          `${client.name} ${client.phone} ${client.address}`.toLowerCase().includes(q),
        )
      : list;
    return filtered.sort((a, b) => b.stats.lastAt?.localeCompare(a.stats.lastAt ?? '') ?? 0);
  }, [data, query]);

  const deleting = data.clients.find((c) => c.id === deletingId);
  const deletingCount = deleting ? data.requests.filter((r) => r.clientId === deleting.id).length : 0;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint pointer-events-none" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по имени, телефону, адресу…"
            className="pl-9"
            aria-label="Поиск клиентов"
          />
        </div>
        <Button variant="primary" onClick={() => { setEditingId(null); setFormOpen(true); }}>
          <Plus size={15} /> Новый клиент
        </Button>
      </div>

      {rows.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-graphite-600 px-6 py-14 text-center">
          <Users size={28} className="mx-auto text-ink-faint" />
          <p className="mt-3 text-sm text-ink-muted">
            {data.clients.length === 0
              ? 'Клиентов пока нет. Добавьте первого или создайте заявку с новым клиентом.'
              : 'По запросу ничего не найдено.'}
          </p>
        </div>
      ) : (
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {rows.map(({ client, stats }) => (
            <li key={client.id}>
              <div className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-4 hover:border-graphite-500 transition-colors">
                <button className="w-full text-left" onClick={() => navigate({ page: 'clients', clientId: client.id })}>
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-accent-500/15 border border-accent-500/25 flex items-center justify-center text-xs font-semibold text-accent-300 shrink-0">
                      {initials(client.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-ink truncate">{client.name}</div>
                      <div className="text-xs text-ink-faint mt-0.5">{formatPhone(client.phone)}</div>
                    </div>
                    <ChevronRight size={15} className="text-ink-faint shrink-0" />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
                    <span>
                      Заявок: <span className="text-ink font-medium tabular-nums">{stats.count}</span>
                    </span>
                    <span>
                      Последнее обращение:{' '}
                      <span className="text-ink">{stats.lastAt ? formatDateTime(stats.lastAt) : '—'}</span>
                    </span>
                  </div>
                </button>
                <div className="mt-3 pt-3 border-t border-graphite-700/50 flex items-center justify-end gap-1">
                  <button
                    onClick={() => { setEditingId(client.id); setFormOpen(true); }}
                    className={cn('p-1.5 rounded-lg hover:bg-graphite-700 text-ink-faint hover:text-ink')}
                    aria-label="Редактировать клиента"
                    title="Редактировать"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setDeletingId(client.id)}
                    className="p-1.5 rounded-lg hover:bg-graphite-700 text-ink-faint hover:text-[#e37c7c]"
                    aria-label="Удалить клиента"
                    title="Удалить"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ClientFormModal
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditingId(null); }}
        editing={editingId ? data.clients.find((c) => c.id === editingId) : undefined}
      />
      <ConfirmDialog
        open={deletingId !== null}
        title="Удалить клиента?"
        message={
          deleting
            ? `Карточка «${deleting.name}» и ${deletingCount === 0 ? 'все его заявки будут удалены' : `все его заявки (${deletingCount}) будут удалены`} безвозвратно.`
            : ''
        }
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) {
            deleteClient(deletingId);
            pushToast('success', 'Клиент удалён');
          }
          setDeletingId(null);
        }}
      />
    </div>
  );
}
