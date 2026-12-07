import { useEffect, useState } from 'react';
import { useStore } from '@/store';
import type { Client } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Field';

/** Форма клиента: создание и редактирование */
export function ClientFormModal({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing?: Client;
}) {
  const { addClient, updateClient, pushToast } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setName(editing?.name ?? '');
    setPhone(editing?.phone ?? '');
    setEmail(editing?.email ?? '');
    setAddress(editing?.address ?? '');
    setNotes(editing?.notes ?? '');
  }, [open, editing]);

  function submit() {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Укажите имя';
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) e.phone = 'Укажите телефон (не менее 10 цифр)';
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = 'Некорректный e-mail';
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    if (editing) {
      updateClient(editing.id, {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        notes: notes.trim(),
      });
      pushToast('success', 'Клиент обновлён');
    } else {
      addClient({ name: name.trim(), phone: phone.trim(), email: email.trim(), address: address.trim(), notes: notes.trim() });
      pushToast('success', 'Клиент добавлен');
    }
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Редактирование клиента' : 'Новый клиент'}>
      <div className="space-y-3.5">
        <Field label="Имя" required>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Иван Петров" />
          {errors.name && <p className="mt-1 text-xs text-[#e37c7c]">{errors.name}</p>}
        </Field>
        <div className="grid sm:grid-cols-2 gap-3.5">
          <Field label="Телефон" required>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+7 900 000-00-00" />
            {errors.phone && <p className="mt-1 text-xs text-[#e37c7c]">{errors.phone}</p>}
          </Field>
          <Field label="E-mail">
            <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="mail@example.com" />
            {errors.email && <p className="mt-1 text-xs text-[#e37c7c]">{errors.email}</p>}
          </Field>
        </div>
        <Field label="Адрес">
          <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="ул. Пример, 1, кв. 2" />
        </Field>
        <Field label="Заметки">
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Особенности объекта, пожелания…" rows={3} />
        </Field>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose}>Отмена</Button>
          <Button variant="primary" onClick={submit}>{editing ? 'Сохранить' : 'Добавить клиента'}</Button>
        </div>
      </div>
    </Modal>
  );
}
