import { useEffect, useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

const DISMISS_KEY = 'dispatcher-install-dismissed';

/** Событие beforeinstallprompt (не входит в стандартные типы DOM) */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isStandalone(): boolean {
  const nav = window.navigator as unknown as { standalone?: boolean };
  return window.matchMedia?.('(display-mode: standalone)').matches || Boolean(nav.standalone);
}

/** iOS не умеет системную установку — покажем подсказку про «На экран „Домой“» */
function isIOS(): boolean {
  const ua = window.navigator.userAgent;
  // iPadOS представляется как Mac с сенсорным экраном
  return /iphone|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

/**
 * Баннер «Установить приложение» (PWA).
 * Android/Chrome: системная установка через beforeinstallprompt.
 * iOS: подсказка «Поделиться → На экран „Домой“».
 */
export function InstallBanner() {
  const { pushToast } = useStore();
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosHint, setIosHint] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    if (isStandalone()) return; // уже установлено — не показываем
    if (localStorage.getItem(DISMISS_KEY)) return;

    if (isIOS()) {
      setIosHint(true);
      setHidden(false);
      return;
    }

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
      setHidden(false);
    };
    const onInstalled = () => {
      setPromptEvent(null);
      setHidden(true);
      pushToast('success', 'Приложение установлено');
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [pushToast]);

  if (hidden) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, '1');
    setPromptEvent(null);
    setHidden(true);
  };

  const install = async () => {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      setPromptEvent(null);
      setHidden(true);
    } else {
      dismiss(); // отказались — больше не предлагаем автоматически
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Установка приложения"
      className={cn(
        'fixed bottom-4 inset-x-4 z-40 sm:inset-x-auto sm:right-4 sm:w-80',
        'rounded-xl border border-graphite-600 bg-graphite-850 p-4 shadow-lg shadow-black/30 animate-toast-in',
      )}
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-accent-500/15 border border-accent-500/30 flex items-center justify-center shrink-0">
          <Download size={17} className="text-accent-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-ink leading-tight">Установить на телефон</p>
          <p className="text-xs text-ink-faint mt-1 leading-relaxed">
            {iosHint ? (
              <>
                В Safari нажмите «Поделиться» <Share2 size={11} className="inline-block align-[-1px]" /> и выберите
                «На экран „Домой“» — приложение запустится как обычное, без браузера.
              </>
            ) : (
              <>Приложение появится на рабочем столе и будет работать даже без интернета.</>
            )}
          </p>
        </div>
        <button
          onClick={dismiss}
          className="text-ink-faint hover:text-ink shrink-0"
          aria-label="Скрыть подсказку"
        >
          <X size={16} />
        </button>
      </div>
      {promptEvent && (
        <Button variant="primary" size="sm" className="mt-3 w-full" onClick={install}>
          <Download size={14} />
          Установить приложение
        </Button>
      )}
    </div>
  );
}
