import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useUiStore } from '../../stores/uiStore';
import clsx from 'clsx';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/content': 'Content Creator',
  '/prompts': 'Prompt Studio',
  '/calendar': 'Content Calendar',
  '/social': 'Social Accounts',
  '/inbox': 'Unified Inbox',
  '/agents': 'AI Agents',
  '/campaigns': 'Campaigns',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
};

export function DashboardLayout() {
  const { sidebarCollapsed } = useUiStore();
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || 'MediaForge AI';

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className={clsx(
        'transition-all duration-300 flex flex-col min-h-screen',
        sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
      )}>
        <Header title={title} />
        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
