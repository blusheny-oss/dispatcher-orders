import { useEffect, useMemo, useState } from 'react';
import { UserPlus } from 'lucide-react';
import type { RequestStatus, ServiceRequest } from '@/types';
import { SERVICE_CATEGORIES } from '@/types';
import { STATUS_ORDER, STATUS_MAP } from '@/lib/statuses';
import { useStore } from '@/store';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { toDateTimeInputValue } from '@/lib/utils';

export interface RequestFormResult {
  requestId?: string;
  client: { id?: string; name: string; phone: string; email?: string; address?: string };
  category: string;
  description: string;
  status: RequestStatus;
  assignee: string;
  nextContactAt: string | null;
}

/** Форма заявки: создание и редактирование. Клиент — выбор существующего или новый. */
export function RequestFormModal({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  /** Редактируемая заявка; undefined — создание новой */
  editing?: ServiceRequest;
}) {
  const { data, addRequest, updateRequest, addClient, pushToast } = useStore();

  const [mode, setMode] = useState<'existing' | 'new'>('existing');
  const [clientId, setClientId] = useState('');
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [category, setCategory] = useState(SERVICE_CATEGORIES[0]!);
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<RequestStatus>('new');
  const [assignee, setAssignee] = useState('');
  const [nextContact, setNextContact] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Сброс формы при открытии
  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (editing) {
      setMode('existing');
      setClientId(editing.clientId);
      setNewName('');
      setNewPhone('');
      setCategory(editing.category || SERVICE_CATEGORIES[0]!);
      setDescription(editing.description);
      setStatus(editing.status);
      setAssignee(editing.assignee);
      setNextContact(editing.nextContactAt ? toDateTimeInputValue(new Date(editing.nextContactAt)) : '');
    } else {
      setMode(data.clients.length > 0 ? 'existing' : 'new');
      setClientId(data.clients[0]?.id ?? '');
      setNewName('');
      setNewPhone('');
      setCategory(SERVICE_CATEGORIES[0]!);
      setDescription('');
      setStatus('new');
      setAssignee('');
      setNextContact('');
    }
  }, [open, editing, data.clients]);

  const sortedClients = useMemo(
    () => [...data.clients].sort((a, b) => a.name.localeCompare(b.name, 'ru')),
    [data.clients],
  );

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (mode === 'existing' && !clientId) e.client = 'Выберите клиента';
    if (mode === 'new') {
      if (!newName.trim()) e.newName = 'Укажите имя клиента';
      const digits = newPhone.replace(/\D/g, '');
      if (digits.length < 10) e.newPhone = 'Укажите телефон (не менее 10 цифр)';
    }
    if (!category.trim()) e.category = 'Укажите категорию';
    if (description.trim().length < 10) e.description = 'Опишите проблему (не менее 10 символов)';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function submit() {
    if (!validate()) return;

    let finalClientId = clientId;
    if (mode === 'new') {
      const created = addClient({
        name: newName.trim(),
        phone: newPhone.trim(),
        email: '',
        address: '',
        notes: '',
      });
      finalClientId = created.id;
    }

    const nextContactAt = nextContact ? new Date(nextContact).toISOString() : null;

    if (editing) {
      updateRequest(editing.id, {
        category: category.trim(),
        description: description.trim(),
        status,
        assignee: assignee.trim(),
        nextContactAt,
      });
      pushToast('success', 'Заявка обновлена');
    } else {
      const req = addRequest({
        clientId: finalClientId,
        category: category.trim(),
        description: description.trim(),
        status,
        assignee: assignee.trim(),
        nextContactAt,
      });
      pushToast('success', 'Заявка создана');
      void req;
    }
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Редактирование заявки' : 'Новая заявка'} wide>
      <div className="space-y-4">
        {/* Клиент */}
        <div>
          <div className="flex gap-2 mb-3">
            <TabBtn active={mode === 'existing'} onClick={() => setMode('existing')} disabled={sortedClients.length === 0}>
              Существующий
            </TabBtn>
            <TabBtn active={mode === 'new'} onClick={() => setMode('new')}>
              <span className="inline-flex items-center gap-1.5">
                <UserPlus size={13} />
                Новый клиент
              </span>
            </TabBtn>
          </div>

          {mode === 'existing' ? (
            <Field label="Клиент" required>
              <Select value={clientId} onChange={(e) => setClientId(e.target.value)}>
                <option value="">— выберите —</option>
                {sortedClients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {c.phone}
                  </option>
                ))}
              </Select>
              {errors.client && <Err text={errors.client} />}
            </Field>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Имя клиента" required>
                <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Иван Петров" />
                {errors.newName && <Err text={errors.newName} />}
              </Field>
              <Field label="Телефон" required>
                <Input value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="+7 900 000-00-00" />
                {errors.newPhone && <Err text={errors.newPhone} />}
              </Field>
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Категория услуги" required>
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              {SERVICE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
            {errors.category && <Err text={errors.category} />}
          </Field>
          <Field label="Ответственный">
            <Input value={assignee} onChange={(e) => setAssignee(e.target.value)} placeholder="Мастер…" />
          </Field>
        </div>

        <Field label="Описание проблемы" required>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Что нужно сделать, адрес объекта, пожелания клиента…"
            rows={4}
          />
          {errors.description && <Err text={errors.description} />}
        </Field>

        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Статус">
            <Select value={status} onChange={(e) => setStatus(e.target.value as RequestStatus)}>
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {STATUS_MAP[s].label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Следующий контакт">
            <Input
              type="datetime-local"
              value={nextContact}
              onChange={(e) => setNextContact(e.target.value)}
            />
          </Field>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose}>
            Отмена
          </Button>
          <Button variant="primary" onClick={submit}>
            {editing ? 'Сохранить' : 'Создать заявку'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function TabBtn({
  active,
  onClick,
  disabled,
  children,
}: {
  active: boolean;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={
        'px-3 h-8 rounded-lg text-xs font-medium border ' +
        (active
          ? 'bg-accent-500/15 text-accent-300 border-accent-500/30'
          : 'bg-graphite-850 text-ink-muted border-graphite-600 hover:text-ink')
      }
    >
      {children}
    </button>
  );
}

function Err({ text }: { text: string }) {
  return <p className="mt-1 text-xs text-[#e37c7c]">{text}</p>;
}
