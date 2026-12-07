import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/index.css';
import { App } from '@/App';
import { AppStoreProvider } from '@/store';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppStoreProvider>
      <App />
    </AppStoreProvider>
  </StrictMode>,
);

// Регистрация сервис-воркера: офлайн-режим и установка как приложения (PWA)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    // База относительная, чтобы ворк работал и на GitHub Pages (/dispatcher-orders/)
    navigator.serviceWorker.register(new URL('sw.js', document.baseURI).href).catch(() => {
      // Офлайн-режим не критичен: приложение работает и без воркера
    });
  });
}
