/** Склейка CSS-классов (мини-аналог clsx, без внешних зависимостей) */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/** Короткий уникальный id с префиксом */
export function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** «7 дек 2026» */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
}

/** «7 дек, 14:30» (год опускается, если совпадает с текущим) */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const sameYear = d.getFullYear() === now.getFullYear();
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

/** «14:30» */
export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

/** Значение для <input type="date">: YYYY-MM-DD по местному времени */
export function toDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Значение для <input type="datetime-local">: YYYY-MM-DDTHH:mm */
export function toDateTimeInputValue(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${toDateInputValue(date)}T${hh}:${mm}`;
}

/** Дата без времени (для сравнения дней) */
export function dayStart(iso: string | Date): Date {
  const d = typeof iso === 'string' ? new Date(iso) : new Date(iso.getTime());
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Русские склонения: pluralize(3, ['заявка', 'заявки', 'заявок']) */
export function pluralize(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last > 1 && last < 5) return forms[1];
  if (last === 1) return forms[0];
  return forms[2];
}

/**
 * Красивый вывод телефона: 79991234567 → +7 (999) 123-45-67.
 * Незнакомые форматы возвращаются как есть.
 */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11 && (digits[0] === '7' || digits[0] === '8')) {
    const d = digits.slice(1);
    return `+7 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 8)}-${d.slice(8, 10)}`;
  }
  return phone;
}

/** Инициалы для аватара: «Иван Петров» → «ИП» */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}

/** Сравнение ISO-дат по убыванию (новые выше) */
export function byDateDesc(a: string, b: string): number {
  return b.localeCompare(a);
}
