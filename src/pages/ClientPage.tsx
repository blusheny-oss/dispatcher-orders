import { useState } from 'react';
import {
  ArrowLeft, Phone, Mail, MapPin, Pencil, Plus, ChevronRight, StickyNote,
} from 'lucide-react';
import { useStore } from '@/store';
import { statusMeta } from '@/lib/statuses';
import { formatDateTime, formatPhone, cn, initials } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { ClientFormModal } from '@/components/clients/ClientFormModal';
import { RequestFormModal } from '@/components/requests/RequestFormModal';

/** Карточка клиента: контакты, заметки, история обращений */
export function ClientPage() {
  const { route, navigate, getClient, requestsOfClient, updateClient, pushToast } = useStore();
  const [editOpen, setEditOpen] = useState(false);
  const [requestFormOpen, setRequestFormOpen] = useState(false);
  const [notes, setNotes] = useState<{ open: boolean; text: string }>({ open: false, text: '' });

  const client = getClient(route.clientId);

  if (!client) {
    return (
      <div className="max-w-xl mx-auto mt-16 text-center">
        <p className="text-sm text-ink-muted">Клиент не найден — возможно, он был удалён.</p>
        <Button variant="secondary" className="mt-4" onClick={() => navigate('clients')}>
          <ArrowLeft size={14} /> К списку клиентов
        </Button>
      </div>
    );
  }

  const requests = requestsOfClient(client.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const doneCount = requests.filter((r) => r.status === 'done').length;

  function saveNotes() {
    updateClient(client!.id, { notes: notes.text.trim() });
    setNotes({ open: false, text: '' });
    pushToast('success', 'Заметки сохранены');
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('clients')}
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
        >
          <ArrowLeft size={15} />
          Все клиенты
        </button>
      </div>

      {/* Шапка клиента */}
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <span className="w-14 h-14 rounded-full bg-accent-500/15 border border-accent-500/25 flex items-center justify-center text-base font-semibold text-accent-300 shrink-0">
          {initials(client.name)}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-semibold text-ink truncate">{client.name}</h1>
          <p className="text-xs text-ink-faint mt-0.5">
            В базе с {formatDateTime(client.createdAt)} · {requests.length} обращений · завершено {doneCount}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
            <Pencil size={14} /> <span className="hidden sm:inline">Редактировать</span>
          </Button>
          <Button variant="primary" size="sm" onClick={() => setRequestFormOpen(true)}>
            <Plus size={14} /> <span className="hidden sm:inline">Заявка</span>
          </Button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {/* Контакты и заметки */}
        <div className="space-y-4">
          <section className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-ink mb-3">Контакты</h2>
            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5 text-ink-muted">
                <Phone size={13} className="text-ink-faint mt-0.5 shrink-0" />
                <span className="text-sm">{formatPhone(client.phone)}</span>
              </div>
              {client.email && (
                <div className="flex items-start gap-2.5 text-ink-muted">
                  <Mail size={13} className="text-ink-faint mt-0.5 shrink-0" />
                  <span className="text-sm break-all">{client.email}</span>
                </div>
              )}
              {client.address && (
                <div className="flex items-start gap-2.5 text-ink-muted">
                  <MapPin size={13} className="text-ink-faint mt-0.5 shrink-0" />
                  <span className="text-sm">{client.address}</span>
                </div>
              )}
            </div>
          </section>

          <section className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-ink inline-flex items-center gap-2">
                <StickyNote size={14} className="text-ink-faint" />
                Заметки
              </h2>
              <button
                className="text-xs text-accent-400 hover:text-accent-300"
                onClick={() => setNotes({ open: true, text: client!.notes })}
              >
                {client.notes ? 'Изменить' : 'Добавить'}
              </button>
            </div>
            {notes.open ? (
              <div>
                <textarea
                  value={notes.text}
                  onChange={(e) => setNotes({ open: true, text: e.target.value })}
                  rows={4}
                  className="w-full bg-graphite-850 border border-graphite-600 rounded-xl px-3 py-2.5 text-sm text-ink focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500/40 resize-y"
                  placeholder="Особенности объекта, пожелания клиента…"
                />
                <div className="mt-2 flex justify-end gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setNotes({ open: false, text: '' })}>Отмена</Button>
                  <Button variant="primary" size="sm" onClick={saveNotes}>Сохранить</Button>
                </div>
              </div>
            ) : client.notes ? (
              <p className="text-sm text-ink-muted leading-relaxed whitespace-pre-wrap">{client.notes}</p>
            ) : (
              <p className="text-xs text-ink-faint">Заметок пока нет.</p>
            )}
          </section>
        </div>

        {/* История обращений */}
        <section className="lg:col-span-2 bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-ink mb-4">История обращений</h2>
          {requests.length === 0 ? (
            <div className="rounded-xl border border-dashed border-graphite-600 px-4 py-8 text-center">
              <p className="text-sm text-ink-faint">Обращений пока нет.</p>
              <Button variant="secondary" size="sm" className="mt-3" onClick={() => setRequestFormOpen(true)}>
                <Plus size={13} /> Создать заявку
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-graphite-700/50">
              {requests.map((r) => {
                const meta = statusMeta(r.status);
                return (
                  <li key={r.id}>
                    <button
                      onClick={() => navigate({ page: 'requests', requestId: r.id })}
                      className="w-full flex items-center gap-3 py-3 text-left group"
                    >
                      <span className={cn('w-2 h-2 rounded-full shrink-0', meta.dot)} />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-2">
                          <span className="text-sm font-medium text-ink group-hover:text-accent-300">{r.category}</span>
                          <span className="text-[11px] text-ink-faint">{formatDateTime(r.createdAt)}</span>
                        </span>
                        <span className="block text-xs text-ink-muted mt-0.5 line-clamp-1">{r.description}</span>
                      </span>
                      <span className={cn('px-2 py-1 rounded-full text-[11px] font-medium border shrink-0', meta.badge)}>
                        {meta.label}
                      </span>
                      <ChevronRight size={14} className="text-ink-faint group-hover:text-ink-muted shrink-0" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <ClientFormModal open={editOpen} onClose={() => setEditOpen(false)} editing={client} />
      <RequestFormModal open={requestFormOpen} onClose={() => setRequestFormOpen(false)} />
    </div>
  );
}
