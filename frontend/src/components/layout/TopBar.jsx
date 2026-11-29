import React from 'react';
import { Link } from 'react-router-dom';
import { SearchBar } from '@/components/search/SearchBar';
import { useUiStore } from '@/store/useUiStore';
import { Bell, Settings, Sun, Moon, Film } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { notificationsApi } from '@/features/notifications/notificationsApi';

export function TopBar() {
  const { theme, toggleTheme, notificationsOpen, toggleNotifications } = useUiStore();

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationsApi.getNotifications,
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="border-b border-[#232B3E] bg-[#090B10]/95 backdrop-blur-md sticky top-0 z-40 shadow-sm">
      <div className="h-14 md:h-20 lg:h-24 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
        {/* Left: Mobile Brand + "Built by Keval Baldaniya" (visible on all devices) */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-shrink-0">
          <Link to="/" className="flex items-center gap-2 md:hidden flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#F59E0B] flex items-center justify-center text-black font-black">
              <Film className="w-4 h-4 stroke-[2.5]" />
            </div>
            <span className="font-extrabold text-sm text-[#F4F6FA] hidden sm:inline">
              FrameDeck
            </span>
          </Link>

          <div className="flex items-center text-[11px] sm:text-xs lg:text-sm text-[#9CA6B8] whitespace-nowrap select-none truncate">
            <span>
              Built by <span className="font-semibold text-[#F59E0B]">Keval Baldaniya</span>
            </span>
          </div>
        </div>

        {/* Center: Search Bar (desktop, laptop, TV md+) */}
        <div className="hidden md:block flex-1 max-w-2xl lg:max-w-3xl xl:max-w-4xl mx-auto">
          <SearchBar />
        </div>

        {/* Right: Top right actions */}
        <div className="flex items-center gap-1 sm:gap-2 lg:gap-3 flex-shrink-0">
          {/* Dark/Light mode toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 lg:p-2.5 text-[#9CA6B8] hover:text-[#F4F6FA] hover:bg-[#181E2C] rounded-lg transition-colors"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 lg:w-6 lg:h-6" /> : <Moon className="w-5 h-5 lg:w-6 lg:h-6" />}
          </button>

          {/* Notifications Icon & Popover */}
          <div className="relative">
            <button
              onClick={toggleNotifications}
              className="p-2 lg:p-2.5 text-[#9CA6B8] hover:text-[#F4F6FA] hover:bg-[#181E2C] rounded-lg transition-colors relative"
              title="Notifications"
            >
              <Bell className="w-5 h-5 lg:w-6 lg:h-6" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#F59E0B]" />
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 top-12 lg:top-14 w-[calc(100vw-2rem)] sm:w-80 bg-[#11151F] border border-[#232B3E] rounded-xl shadow-2xl py-3 z-50 animate-fadeIn">
                <div className="flex items-center justify-between px-4 pb-2 border-b border-[#232B3E]">
                  <h4 className="text-xs font-bold text-[#F4F6FA] uppercase tracking-wider">
                    Notifications
                  </h4>
                  <Link
                    to="/notifications"
                    onClick={() => toggleNotifications()}
                    className="text-xs text-[#F59E0B] hover:underline"
                  >
                    View All
                  </Link>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-[#232B3E]/40">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-[#9CA6B8] text-center py-6">No new notifications</p>
                  ) : (
                    notifications.map((item) => (
                      <Link
                        key={item.id}
                        to={item.link || '#'}
                        onClick={() => toggleNotifications()}
                        className="block p-3 hover:bg-[#181E2C] transition-colors"
                      >
                        <p className="text-xs font-semibold text-[#F4F6FA]">{item.title}</p>
                        <p className="text-[11px] text-[#9CA6B8] mt-0.5 line-clamp-1">
                          {item.message}
                        </p>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Settings link */}
          <Link
            to="/settings"
            className="p-2 lg:p-2.5 text-[#9CA6B8] hover:text-[#F4F6FA] hover:bg-[#181E2C] rounded-lg transition-colors"
            title="Settings & Preferences"
          >
            <Settings className="w-5 h-5 lg:w-6 lg:h-6" />
          </Link>
        </div>
      </div>

      {/* Mobile Search Bar row (< md) */}
      <div className="md:hidden px-3 pb-2.5">
        <SearchBar />
      </div>
    </header>
  );
}
