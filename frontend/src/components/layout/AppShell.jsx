import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { MobileNav } from './MobileNav';
import { PlaylistModal } from '@/components/library/PlaylistModal';
import { useUiStore } from '@/store/useUiStore';

export function AppShell() {
  const { theme } = useUiStore();

  // Keep <html> and <body> synchronized with active theme on initial load or change
  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
      document.body.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
      document.body.classList.remove('light');
    }
  }, [theme]);

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--text-primary)] flex transition-colors duration-200">
      {/* Responsive Left Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        <TopBar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1720px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Navigation bar for < 768px */}
      <MobileNav />

      {/* Global Playlist Saving Modal */}
      <PlaylistModal />
    </div>
  );
}
export default AppShell;
