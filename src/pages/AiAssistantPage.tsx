import { useState } from 'react';
import { Sparkles, Copy, ClipboardList, Eraser, Info, Check, FileText, MessageSquareText, ListChecks, HelpCircle, Tag } from 'lucide-react';
import { useStore } from '@/store';
import { analyzeRequest, AI_SAMPLES, type AiAnalysis } from '@/lib/aiEngine';
import { Button } from '@/components/ui/Button';

/** Раздел «ИИ-помощник»: локальная имитация анализа обращений (не настоящая модель) */
export function AiAssistantPage() {
  const { navigate, addClient, addRequest, pushToast } = useStore();
  const [text, setText] = useState('');
  const [result, setResult] = useState<AiAnalysis | null>(null);
  const [copied, setCopied] = useState(false);

  function run() {
    if (text.trim().length < 10) {
      pushToast('error', 'Вставьте текст обращения (минимум 10 символов)');
      return;
    }
    setResult(analyzeRequest(text));
    pushToast('info', 'Анализ выполнен (локальная имитация)');
  }

  async function copyReply() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.reply);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      pushToast('success', 'Ответ скопирован в буфер обмена');
    } catch {
      pushToast('error', 'Не удалось скопировать — скопируйте текст вручную');
    }
  }

  function createRequest() {
    if (!result) return;
    // Из обращения можно извлечь только имя, если повезёт; спрашиваем у пользователя через форму заявки,
    // но категорию и описание подставляем автоматически.
    const nameMatch = text.match(/(?:меня зовут|я\s+—?|это)\s+([А-ЯЁA-Z][а-яёa-z]+(?:\s+[А-ЯЁA-Z][а-яёa-z]+)?)/i);
    const clientName = nameMatch?.[1]?.trim() ?? '';
    const client = addClient({
      name: clientName || 'Клиент из ИИ-помощника',
      phone: '',
      email: '',
      address: '',
      notes: `Обращение проанализировано ИИ-помощником.\nКратко: ${result.summary}`,
    });
    const req = addRequest({
      clientId: client.id,
      category: result.category,
      description: text.trim(),
      assignee: '',
      status: 'new',
      nextContactAt: null,
    });
    pushToast('success', 'Заявка создана из обращения');
    navigate({ page: 'requests', requestId: req.id });
  }

  function clear() {
    setText('');
    setResult(null);
    setCopied(false);
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Честное предупреждение: это имитация */}
      <div className="flex items-start gap-2.5 rounded-xl border border-graphite-600 bg-graphite-900 px-4 py-3 text-xs text-ink-muted leading-relaxed">
        <Info size={15} className="text-accent-400 shrink-0 mt-0.5" />
        <p>
          <span className="text-ink font-medium">Демонстрационный режим.</span> Анализ выполняется локально по
          заранее подготовленным сценариям и правилам. Это имитация работы ИИ, а не подключённая модель — внешние
          сервисы не используются.
        </p>
      </div>

      {/* Ввод обращения */}
      <section className="mt-4 bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
        <label htmlFor="ai-input" className="block text-sm font-semibold text-ink mb-2">
          Текст обращения клиента
        </label>
        <textarea
          id="ai-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Вставьте сюда обращение клиента: что нужно сделать, площадь, сроки, контакты…"
          rows={5}
          className="w-full bg-graphite-850 border border-graphite-600 rounded-xl px-3.5 py-3 text-sm text-ink placeholder:text-ink-faint focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500/40 resize-y"
        />
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={run}>
            <Sparkles size={15} /> Проанализировать
          </Button>
          {result && (
            <>
              <Button variant="secondary" onClick={copyReply}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Скопировано' : 'Скопировать ответ'}
              </Button>
              <Button variant="secondary" onClick={createRequest}>
                <ClipboardList size={14} /> Создать заявку
              </Button>
              <Button variant="ghost" onClick={clear}>
                <Eraser size={14} /> Очистить
              </Button>
            </>
          )}
        </div>

        {/* Тестовые примеры */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="text-[11px] text-ink-faint py-1">Примеры:</span>
          {AI_SAMPLES.map((s, i) => (
            <button
              key={i}
              onClick={() => setText(s)}
              className="text-[11px] px-2.5 py-1 rounded-full border border-graphite-600 text-ink-muted hover:text-ink hover:border-graphite-500 truncate max-w-56"
              title={s}
            >
              {s.slice(0, 38)}…
            </button>
          ))}
        </div>
      </section>

      {/* Результат */}
      {result && (
        <div className="mt-4 space-y-4 animate-fade-in">
          <section className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
            <SectionTitle icon={<FileText size={14} />}>Краткое содержание</SectionTitle>
            <p className="text-sm text-ink-muted leading-relaxed">{result.summary}</p>

            <div className="mt-4 grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-graphite-850 border border-graphite-700/50 px-3.5 py-3">
                <div className="text-[11px] uppercase tracking-wide text-ink-faint mb-1">Категория</div>
                <div className="text-sm text-ink flex items-center gap-1.5">
                  <Tag size={13} className="text-accent-400" />
                  {result.category}
                </div>
              </div>
              <div className="rounded-xl bg-graphite-850 border border-graphite-700/50 px-3.5 py-3">
                <div className="text-[11px] uppercase tracking-wide text-ink-faint mb-1">Потребности</div>
                <ul className="text-sm text-ink space-y-0.5">
                  {result.needs.map((n, i) => (
                    <li key={i}>• {n}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {result.details.length > 0 && (
            <section className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
              <SectionTitle icon={<ListChecks size={14} />}>Важные детали</SectionTitle>
              <ul className="space-y-1.5">
                {result.details.map((d, i) => (
                  <li key={i} className="flex items-baseline gap-2 text-sm">
                    <span className="text-ink-muted">{d.label}:</span>
                    <span className="text-ink font-medium">{d.value}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="bg-graphite-900 border border-graphite-700/60 rounded-2xl p-5">
            <SectionTitle icon={<HelpCircle size={14} />}>Нужно уточнить</SectionTitle>
            <ul className="space-y-1.5">
              {result.clarify.map((q, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-ink-muted">
                  <span className="text-[#e3b45c] shrink-0">?</span>
                  {q}
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-graphite-900 border border-accent-500/25 rounded-2xl p-5">
            <SectionTitle icon={<MessageSquareText size={14} />}>Предлагаемый ответ клиенту</SectionTitle>
            <p className="text-sm text-ink leading-relaxed">{result.reply}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={copyReply}>
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? 'Скопировано' : 'Скопировать ответ'}
              </Button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function SectionTitle({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <h2 className="text-sm font-semibold text-ink mb-2.5 inline-flex items-center gap-2">
      <span className="text-ink-faint">{icon}</span>
      {children}
    </h2>
  );
}
