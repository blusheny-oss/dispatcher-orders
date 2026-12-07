import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, BellRing, Check, Trash2, Clock, AlarmClockOff } from 'lucide-react';
import { useStore } from '@/store';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { formatDateTime, formatPhone, cn, pluralize, toDateTimeInputValue } from '@/lib/utils';

type Bucket = 'overdue' | 'today' | 'upcoming' | 'done';

const BUCKET_TITLES: Record<Bucket, string> = {
  overdue: 'Просроченные',
  today: 'Сегодня',
  upcoming: 'Предстоящие',
  done: 'Выполненные',
};

/** Раздел «Напоминания»: задачи по срокам, создание, выполнение, удаление */
export function RemindersPage() {
  const { data, navigate, getClient, getRequest, completeReminder, uncompleteReminder, deleteReminder, pushToast } = useStore();

  const [formOpen, setFormOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [dismissedDue, setDismissedDue] = useState<Set<string>>(new Set());

  const now = useMemo(() => new Date(), []);
  const nowRef = useRef(now);
  nowRef.current = now;

  const buckets = useMemo(() => {
    const overdue: typeof data.reminders = [];
    const today: typeof data.reminders = [];
    const upcoming: typeof data.reminders = [];
    const done: typeof data.reminders = [];

    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    for (const r of data.reminders) {
      if (r.done) { done.push(r); continue; }
      const due = new Date(r.dueAt);
      if (due < now) {
        // Срок уже наступил — просроченное
        overdue.push(r);
      } else if (due <= endOfDay) {
        today.push(r);
      } else {
        upcoming.push(r);
      }
    }
    const byDue = (a: typeof data.reminders[0], b: typeof data.reminders[0]) => a.dueAt.localeCompare(b.dueAt);
    overdue.sort(byDue);
    today.sort(byDue);
    upcoming.sort(byDue);
    done.sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''));
    return { overdue, today, upcoming, done };
  }, [data.reminders, now]);

  const deleting = data.reminders.find((r) => r.id === deletingId);

  /** Всплывающее уведомление о наступивших напоминаниях (раз за сессию для каждого) */
  const dueNow = useMemo(
    () =>
      data.reminders.filter(
        (r) => !r.done && new Date(r.dueAt) <= new Date() && !dismissedDue.has(r.id),
      ),
    [data.reminders, dismissedDue],
  );

  const lastNotified = useRef<string>('');
  useEffect(() => {
    if (dueNow.length === 0) return;
    const key = dueNow.map((r) => r.id).join(',');
    if (lastNotified.current === key) return;
    lastNotified.current = key;
    const first = dueNow[0]!;
    pushToast(
      'info',
      dueNow.length === 1
        ? `Наступило напоминание: ${first.text}`
        : `Наступило ${dueNow.length} ${pluralize(dueNow.length, ['напоминание', 'напоминания', 'напоминаний'])}. Первое: ${first.text}`,
    );
    // Помечаем показанными, чтобы не спамить при каждом рендере
    setDismissedDue((s) => {
      const next = new Set(s);
      for (const r of dueNow) next.add(r.id);
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dueNow]);

  const totalActive = buckets.overdue.length + buckets.today.length + buckets.upcoming.length;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">
          Активных задач: <span className="text-ink font-medium tabular-nums">{totalActive}</span>
          {buckets.overdue.length > 0 && (
            <span className="ml-2 text-[#e3b45c]">
              · просрочено: {buckets.overdue.length}
            </span>
          )}
        </p>
        <Button variant="primary" size="sm" onClick={() => setFormOpen(true)}>
          <Plus size={14} /> Новое напоминание
        </Button>
      </div>

      {totalActive === 0 && buckets.done.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-graphite-600 px-6 py-14 text-center">
          <BellRing size={28} className="mx-auto text-ink-faint" />
          <p className="mt-3 text-sm text-ink-muted">
            Напоминаний нет. Создайте первое, чтобы не забыть связаться с клиентом.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-5">
          {(['overdue', 'today', 'upcoming', 'done'] as Bucket[]).map((b) => {
            const list = buckets[b];
            if (list.length === 0) return null;
            return (
              <section key={b}>
                <h2
                  className={cn(
                    'text-xs font-semibold uppercase tracking-wider mb-2',
                    b === 'overdue' ? 'text-[#e3b45c]' : b === 'done' ? 'text-ink-faint' : 'text-ink-muted',
                  )}
                >
                  {BUCKET_TITLES[b]} · {list.length}
                </h2>
                <ul className="space-y-2">
                  {list.map((r) => (
                    <ReminderRow
                      key={r.id}
                      reminder={r}
                      bucket={b}
                      clientName={r.clientId ? getClient(r.clientId)?.name : undefined}
                      clientPhone={r.clientId ? getClient(r.clientId)?.phone : undefined}
                      requestCategory={r.requestId ? getRequest(r.requestId)?.category : undefined}
                      onToggle={() => {
                        if (r.done) {
                          uncompleteReminder(r.id);
                          pushToast('info', 'Задача снова активна');
                        } else {
                          completeReminder(r.id);
                          pushToast('success', 'Задача выполнена');
                        }
                      }}
                      onDelete={() => setDeletingId(r.id)}
                      onOpenClient={() => navigate({ page: 'clients', clientId: r.clientId! })}
                      onOpenRequest={() => navigate({ page: 'requests', requestId: r.requestId! })}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      <ReminderFormModal open={formOpen} onClose={() => setFormOpen(false)} />

      <ConfirmDialog
        open={deletingId !== null}
        title="Удалить напоминание?"
        message={deleting ? `«${deleting.text}» будет удалено безвозвратно.` : ''}
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) {
            deleteReminder(deletingId);
            pushToast('success', 'Напоминание удалено');
          }
          setDeletingId(null);
        }}
      />
    </div>
  );
}

function ReminderRow({
  reminder: r,
  bucket,
  clientName,
  clientPhone,
  requestCategory,
  onToggle,
  onDelete,
  onOpenClient,
  onOpenRequest,
}: {
  reminder: import('@/types').Reminder;
  bucket: Bucket;
  clientName?: string;
  clientPhone?: string;
  requestCategory?: string;
  onToggle: () => void;
  onDelete: () => void;
  onOpenClient: () => void;
  onOpenRequest: () => void;
}) {
  const isOverdue = bucket === 'overdue';
  const isDone = bucket === 'done';

  return (
    <li
      className={cn(
        'bg-graphite-900 border rounded-2xl px-4 py-3 flex items-start gap-3',
        isOverdue ? 'border-status-unprocessed/30' : 'border-graphite-700/60',
        isDone && 'opacity-60',
      )}
    >
      <button
        onClick={onToggle}
        aria-label={isDone ? 'Вернуть в работу' : 'Отметить выполненной'}
        title={isDone ? 'Вернуть в работу' : 'Отметить выполненной'}
        className={cn(
          'mt-0.5 w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center',
          isDone
            ? 'bg-status-done border-status-done text-white'
            : 'border-graphite-500 hover:border-status-done',
        )}
      >
        {isDone && <Check size={12} strokeWidth={3} />}
      </button>

      <div className="min-w-0 flex-1">
        <p className={cn('text-sm leading-snug', isDone ? 'text-ink-muted line-through' : isOverdue ? 'text-[#e3b45c]' : 'text-ink')}>
          {r.text}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className={cn('inline-flex items-center gap-1', isOverdue ? 'text-[#e3b45c]' : 'text-ink-faint')}>
            {isOverdue ? <AlarmClockOff size={12} /> : <Clock size={12} />}
            {formatDateTime(r.dueAt)}
          </span>
          {clientName && (
            <>
              <span className="text-ink-faint">·</span>
              <button onClick={onOpenClient} className="text-accent-400 hover:text-accent-300 truncate">
                {clientName}
                {clientPhone ? ` (${formatPhone(clientPhone)})` : ''}
              </button>
            </>
          )}
          {requestCategory && (
            <>
              <span className="text-ink-faint">·</span>
              <button onClick={onOpenRequest} className="text-accent-400 hover:text-accent-300 truncate">
                заявка: {requestCategory}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={onDelete}
          className="p-1.5 rounded-lg hover:bg-graphite-700 text-ink-faint hover:text-[#e37c7c]"
          aria-label="Удалить напоминание"
          title="Удалить"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </li>
  );
}

/** Форма создания напоминания */
function ReminderFormModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, addReminder, pushToast } = useStore();
  const [text, setText] = useState('');
  const [clientId, setClientId] = useState('');
  const [requestId, setRequestId] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setText('');
    setClientId('');
    setRequestId('');
    // По умолчанию — через час от текущего момента
    const d = new Date();
    d.setHours(d.getHours() + 1, 0, 0, 0);
    setDueAt(toDateTimeInputValue(d));
  }, [open]);

  const clientRequests = useMemo(
    () => (clientId ? data.requests.filter((r) => r.clientId === clientId) : []),
    [clientId, data.requests],
  );

  function submit() {
    const e: Record<string, string> = {};
    if (!text.trim()) e.text = 'Укажите текст задачи';
    if (!dueAt) e.dueAt = 'Укажите дату и время';
    else if (new Date(dueAt).getTime() < Date.now() - 60_000) e.dueAt = 'Время уже прошло — укажите будущее';
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    addReminder({
      clientId: clientId || null,
      requestId: requestId || null,
      text: text.trim(),
      dueAt: new Date(dueAt).toISOString(),
    });
    pushToast('success', 'Напоминание создано');
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Новое напоминание">
      <div className="space-y-3.5">
        <Field label="Текст задачи" required>
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Например: позвонить клиенту по смете…"
            rows={2}
          />
          {errors.text && <p className="mt-1 text-xs text-[#e37c7c]">{errors.text}</p>}
        </Field>
        <div className="grid sm:grid-cols-2 gap-3.5">
          <Field label="Клиент (необязательно)">
            <Select
              value={clientId}
              onChange={(e) => {
                setClientId(e.target.value);
                setRequestId('');
              }}
            >
              <option value="">— без привязки —</option>
              {[...data.clients]
                .sort((a, b) => a.name.localeCompare(b.name, 'ru'))
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </Select>
          </Field>
          <Field label="Дата и время" required>
            <Input type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
            {errors.dueAt && <p className="mt-1 text-xs text-[#e37c7c]">{errors.dueAt}</p>}
          </Field>
        </div>
        {clientId && clientRequests.length > 0 && (
          <Field label="Связать с заявкой (необязательно)">
            <Select value={requestId} onChange={(e) => setRequestId(e.target.value)}>
              <option value="">— без заявки —</option>
              {clientRequests.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.category} · {formatDateTime(r.createdAt)}
                </option>
              ))}
            </Select>
          </Field>
        )}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose}>Отмена</Button>
          <Button variant="primary" onClick={submit}>Создать напоминание</Button>
        </div>
      </div>
    </Modal>
  );
}
