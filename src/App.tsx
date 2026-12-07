import { useStore } from '@/store';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { Toasts } from '@/components/ui/Toasts';
import { InstallBanner } from '@/components/layout/InstallBanner';
import { DashboardPage } from '@/pages/DashboardPage';
import { RequestsPage } from '@/pages/RequestsPage';
import { RequestDetailPage } from '@/pages/RequestDetailPage';
import { ClientsPage } from '@/pages/ClientsPage';
import { ClientPage } from '@/pages/ClientPage';
import { RemindersPage } from '@/pages/RemindersPage';
import { AiAssistantPage } from '@/pages/AiAssistantPage';
import { SettingsPage } from '@/pages/SettingsPage';

/**
 * Каркас приложения: сайдбар + верхняя панель + активная страница.
 * Навигация — через store.route (state-based SPA router).
 */
export function App() {
  const { route } = useStore();
  const { page, requestId, clientId } = route;

  let content: React.ReactNode;
  switch (page) {
    case 'dashboard':
      content = <DashboardPage />;
      break;
    case 'requests':
      content = requestId ? <RequestDetailPage /> : <RequestsPage />;
      break;
    case 'clients':
      content = clientId ? <ClientPage /> : <ClientsPage />;
      break;
    case 'reminders':
      content = <RemindersPage />;
      break;
    case 'ai':
      content = <AiAssistantPage />;
      break;
    case 'settings':
      content = <SettingsPage />;
      break;
  }

  return (
    <div className="min-h-screen lg:flex">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar />
        <main className="flex-1 px-4 sm:px-6 py-6 pb-24 lg:pb-6">{content}</main>
      </div>
      <Toasts />
      <InstallBanner />
    </div>
  );
}
