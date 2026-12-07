import { useRef, useState } from 'react';
import { Database, Download, Upload, RotateCcw, ShieldCheck, Info } from 'lucide-react';
import { useStore } from '@/store';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { pluralize } from '@/lib/utils';

/** Раздел «Настройки»: данные приложения, экспорт/импорт, сброс демоданных */
export function SettingsPage() {
  const { data, isDemoData, resetToDemo, pushToast, navigate } = useStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function exportData() {
    try {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dispatcher-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      pushToast('success', 'Файл с данными сохранён');
    } catch {
      pushToast('error', 'Не удалось выгрузить данные');
    }
  }

  async function importData(file: File) {
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      if (
        typeof parsed !== 'object' ||
        parsed === null ||
        !Array.isArray((parsed as { requests?: unknown }).requests) ||
        !Array.isArray((parsed as { clients?: unknown }).clients) ||
        !Array.isArray((parsed as { reminders?: unknown }).reminders)
      ) {
        throw new Error('bad shape');
      }
      localStorage.setItem('dispatcher-app-data', JSON.stringify(parsed));
      pushToast('success', 'Данные загружены — обновляем страницу');
      window.setTimeout(() => window.location.reload(), 600);
    } catch {
      pushToast('error', 'Файл повреждён или имеет неверный формат');
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Сводка данных */}
      <section className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-ink mb-3 inline-flex items-center gap-2">
          <Database size={15} className="text-ink-faint" />
          Данные приложения
        </h2>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-graphite-850 border border-graphite-700/50 py-3">
            <div className="text-xl font-semibold text-ink tabular-nums">{data.requests.length}</div>
            <div className="text-xs text-ink-faint mt-0.5">{pluralize(data.requests.length, ['заявка', 'заявки', 'заявок'])}</div>
          </div>
          <div className="rounded-xl bg-graphite-850 border border-graphite-700/50 py-3">
            <div className="text-xl font-semibold text-ink tabular-nums">{data.clients.length}</div>
            <div className="text-xs text-ink-faint mt-0.5">{pluralize(data.clients.length, ['клиент', 'клиента', 'клиентов'])}</div>
          </div>
          <div className="rounded-xl bg-graphite-850 border border-graphite-700/50 py-3">
            <div className="text-xl font-semibold text-ink tabular-nums">{data.reminders.length}</div>
            <div className="text-xs text-ink-faint mt-0.5">
              {pluralize(data.reminders.length, ['напоминание', 'напоминания', 'напоминаний'])}
            </div>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-faint leading-relaxed">
          {isDemoData
            ? 'Сейчас загружен демонстрационный набор. Все изменения автоматически сохраняются в LocalStorage браузера.'
            : 'Данные хранятся в LocalStorage этого браузера и сохраняются автоматически после каждого изменения.'}
        </p>
      </section>

      {/* Экспорт / импорт */}
      <section className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-ink mb-3">Резервная копия</h2>
        <p className="text-xs text-ink-muted leading-relaxed mb-3">
          Выгрузите данные в JSON-файл, чтобы перенести их на другое устройство или показать клиенту. Импорт полностью
          заменяет текущие данные.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={exportData}>
            <Download size={14} /> Экспорт в файл
          </Button>
          <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
            <Upload size={14} /> Импорт из файла
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void importData(f);
              e.target.value = '';
            }}
          />
        </div>
      </section>

      {/* Сброс демоданных */}
      <section className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-ink mb-3">Демонстрационные данные</h2>
        <p className="text-xs text-ink-muted leading-relaxed mb-3">
          Сброс удалит все текущие заявки, клиентов и напоминания, затем загрузит первоначальный демонстрационный
          набор (12 заявок, 12 клиентов, 6 напоминаний).
        </p>
        <Button variant="danger" size="sm" onClick={() => setConfirmReset(true)}>
          <RotateCcw size={14} /> Сбросить и загрузить демоданные
        </Button>
      </section>

      {/* О безопасности */}
      <section className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-ink mb-2 inline-flex items-center gap-2">
          <ShieldCheck size={15} className="text-status-done" />
          Безопасность
        </h2>
        <ul className="text-xs text-ink-muted leading-relaxed space-y-1.5">
          <li className="flex items-start gap-2">
            <Info size={12} className="text-ink-faint mt-0.5 shrink-0" />
            Все данные остаются в вашем браузере (LocalStorage) — на сервер ничего не отправляется.
          </li>
          <li className="flex items-start gap-2">
            <Info size={12} className="text-ink-faint mt-0.5 shrink-0" />
            В коде нет секретных ключей и паролей; внешние платные API не подключаются.
          </li>
          <li className="flex items-start gap-2">
            <Info size={12} className="text-ink-faint mt-0.5 shrink-0" />
            Демо- имена, телефоны и адреса вымышлены и не принадлежат реальным людям.
          </li>
        </ul>
      </section>

      <p className="text-center text-xs text-ink-faint">
        «Диспетчер заявок» · версия 0.1.0 · MVP.{' '}
        <button className="text-accent-400 hover:text-accent-300" onClick={() => navigate('dashboard')}>
          На главную
        </button>
      </p>

      <ConfirmDialog
        open={confirmReset}
        title="Сбросить все данные?"
        message="Текущие заявки, клиенты и напоминания будут удалены и заменены демонстрационным набором. Действие нельзя отменить."
        confirmLabel="Сбросить"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetToDemo();
          setConfirmReset(false);
          pushToast('success', 'Демоданные восстановлены');
        }}
      />
    </div>
  );
}
