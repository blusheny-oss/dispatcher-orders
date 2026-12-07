import { useState } from 'react';
import {
  ArrowLeft, Pencil, Trash2, Phone, MapPin, Mail, CalendarClock,
  Send, User, ChevronRight,
} from 'lucide-react';
import { useStore } from '@/store';
import { statusMeta } from '@/lib/statuses';
import { formatDateTime, formatPhone, cn, initials } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { StatusSelect } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { RequestFormModal } from '@/components/requests/RequestFormModal';

/** Карточка заявки: полная информация, история, комментарии */
export function RequestDetailPage() {
  const {
    route, navigate, getRequest, getClient, requestsOfClient,
    setRequestStatus, addComment, deleteRequest, pushToast,
  } = useStore();

  const [comment, setComment] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const req = getRequest(route.requestId);

  if (!req) {
    return (
      <div className="max-w-xl mx-auto mt-16 text-center">
        <p className="text-sm text-ink-muted">Заявка не найдена — возможно, она была удалена.</p>
        <Button variant="secondary" className="mt-4" onClick={() => navigate('requests')}>
          <ArrowLeft size={14} /> К списку заявок
        </Button>
      </div>
    );
  }

  const client = getClient(req.clientId);
  const meta = statusMeta(req.status);
  const sameClientRequests = requestsOfClient(req.clientId).filter((r) => r.id !== req.id);
  const history = [...req.history].sort((a, b) => b.at.localeCompare(a.at));

  function submitComment() {
    const text = comment.trim();
    if (!text) return;
    addComment(req!.id, text, 'Диспетчер');
    setComment('');
    pushToast('success', 'Комментарий добавлен');
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Шапка */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => navigate('requests')}
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
        >
          <ArrowLeft size={15} />
          Все заявки
        </button>
        <span className="text-ink-faint">/</span>
        <span className="text-sm text-ink-faint truncate">
          {client?.name ?? 'Клиент удалён'} · {req.category}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-ink flex items-center gap-2.5 flex-wrap">
            {req.category}
            <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border', meta.badge)}>
              <span className={cn('w-1.5 h-1.5 rounded-full', meta.dot)} />
              {meta.label}
            </span>
          </h1>
          <p className="mt-1 text-xs text-ink-faint">Создана {formatDateTime(req.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusSelect
            value={req.status}
            onChange={(s) => {
              setRequestStatus(req!.id, s);
              pushToast('success', 'Статус обновлён');
            }}
          />
          <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
            <Pencil size={14} /> <span className="hidden sm:inline">Редактировать</span>
          </Button>
          <Button variant="danger" size="sm" onClick={() => setConfirmOpen(true)}>
            <Trash2 size={14} /> <span className="hidden sm:inline">Удалить</span>
          </Button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {/* Левая колонка: описание и история */}
        <div className="lg:col-span-2 space-y-4">
          <section className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-ink mb-3">Описание обращения</h2>
            <p className="text-sm text-ink-muted leading-relaxed whitespace-pre-wrap">{req.description}</p>
          </section>

          {/* Комментарий */}
          <section className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-ink mb-3">Новый комментарий</h2>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Заметка мастера или диспетчера…"
              rows={3}
              className="w-full bg-graphite-850 border border-graphite-600 rounded-xl px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500/40 resize-y"
            />
            <div className="mt-2 flex justify-end">
              <Button variant="primary" size="sm" onClick={submitComment} disabled={!comment.trim()}>
                <Send size={13} /> Отправить
              </Button>
            </div>
          </section>

          {/* История */}
          <section className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-ink mb-4">История взаимодействия</h2>
            {history.length === 0 ? (
              <p className="text-sm text-ink-faint">Событий пока нет.</p>
            ) : (
              <ol className="relative border-l border-graphite-700 ml-1.5 space-y-5">
                {history.map((h) => (
                  <li key={h.id} className="pl-5">
                    <span
                      className={cn(
                        'absolute -left-[5px] w-2.5 h-2.5 rounded-full border-2 border-graphite-900',
                        h.kind === 'comment' ? 'bg-accent-500' : h.kind === 'status' ? 'bg-status-unprocessed' : 'bg-graphite-500',
                      )}
                    />
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-xs font-medium text-ink">{h.author}</span>
                      <span className="text-[11px] text-ink-faint">{formatDateTime(h.at)}</span>
                    </div>
                    <p className="mt-0.5 text-sm text-ink-muted leading-snug">{h.text}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        {/* Правая колонка: клиент и детали */}
        <div className="space-y-4">
          <section className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-ink mb-3">Клиент</h2>
            {client ? (
              <button
                className="w-full flex items-center gap-3 text-left group"
                onClick={() => navigate({ page: 'clients', clientId: client.id })}
              >
                <span className="w-10 h-10 rounded-full bg-accent-500/15 border border-accent-500/25 flex items-center justify-center text-xs font-semibold text-accent-300 shrink-0">
                  {initials(client.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink group-hover:text-accent-300 truncate">{client.name}</span>
                  <span className="block text-xs text-ink-faint mt-0.5">Открыть карточку</span>
                </span>
                <ChevronRight size={15} className="text-ink-faint group-hover:text-ink-muted shrink-0" />
              </button>
            ) : (
              <p className="text-sm text-ink-faint">Клиент удалён</p>
            )}

            <div className="mt-4 space-y-2.5 text-sm">
              {client && (
                <>
                  <InfoRow icon={<Phone size={13} />}>{formatPhone(client.phone)}</InfoRow>
                  {client.email && <InfoRow icon={<Mail size={13} />}>{client.email}</InfoRow>}
                  {client.address && <InfoRow icon={<MapPin size={13} />}>{client.address}</InfoRow>}
                </>
              )}
              <InfoRow icon={<User size={13} />}>{req.assignee || 'Ответственный не назначен'}</InfoRow>
              <InfoRow icon={<CalendarClock size={13} />}>
                {req.nextContactAt ? `Следующий контакт: ${formatDateTime(req.nextContactAt)}` : 'Следующий контакт не назначен'}
              </InfoRow>
            </div>
          </section>

          {/* Другие заявки клиента */}
          <section className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-ink mb-3">Другие заявки клиента</h2>
            {sameClientRequests.length === 0 ? (
              <p className="text-xs text-ink-faint">Это единственное обращение клиента.</p>
            ) : (
              <ul className="space-y-1">
                {sameClientRequests.map((r) => {
                  const m = statusMeta(r.status);
                  return (
                    <li key={r.id}>
                      <button
                        onClick={() => navigate({ page: 'requests', requestId: r.id })}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-graphite-800 text-left group"
                      >
                        <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', m.dot)} />
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs text-ink group-hover:text-accent-300 truncate">{r.category}</span>
                          <span className="block text-[11px] text-ink-faint">{formatDateTime(r.createdAt)}</span>
                        </span>
                        <ChevronRight size={13} className="text-ink-faint shrink-0" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>

      <RequestFormModal open={editOpen} onClose={() => setEditOpen(false)} editing={req} />
      <ConfirmDialog
        open={confirmOpen}
        title="Удалить заявку?"
        message={`Заявка «${client?.name ?? 'клиент удалён'} — ${req.category}» будет удалена безвозвратно вместе с историей.`}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          deleteRequest(req.id);
          setConfirmOpen(false);
          pushToast('success', 'Заявка удалена');
          navigate('requests');
        }}
      />
    </div>
  );
}

function InfoRow({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 text-ink-muted">
      <span className="text-ink-faint mt-0.5 shrink-0">{icon}</span>
      <span className="text-sm leading-snug break-words">{children}</span>
    </div>
  );
}
