import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Compass,
  History,
  Bookmark,
  Heart,
  ListVideo,
  Settings,
  ChevronLeft,
  ChevronRight,
  Film,
} from 'lucide-react';
import { useUiStore } from '@/store/useUiStore';
import { cn } from '@/lib/formatters';

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebarCollapsed } = useUiStore();

  const primaryNav = [
    { label: 'Home', icon: Home, path: '/' },
    { label: 'Search', icon: Compass, path: '/search' },
  ];

  const libraryNav = [
    { label: 'Library', icon: Bookmark, path: '/saved' },
    { label: 'Favorites', icon: Heart, path: '/saved?tab=favorites' },
    { label: 'History', icon: History, path: '/history' },
    { label: 'Playlists', icon: ListVideo, path: '/playlists' },
  ];

  const footerNav = [
    { label: 'Settings', icon: Settings, path: '/settings' },
  ];

  const renderLink = (item) => (
    <NavLink
      key={item.path}
      to={item.path}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group select-none relative',
          isActive
            ? 'bg-[#181E2C] text-[#F59E0B] shadow-sm font-bold'
            : 'text-[#9CA6B8] hover:text-[#F4F6FA] hover:bg-[#181E2C]/50',
          sidebarCollapsed && 'justify-center px-0 w-11 h-11 mx-auto'
        )
      }
      title={sidebarCollapsed ? item.label : undefined}
    >
      <item.icon
        className={cn(
          'w-4 h-4 flex-shrink-0 transition-transform group-hover:scale-110',
          sidebarCollapsed && 'w-5 h-5'
        )}
      />
      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
    </NavLink>
  );

  return (
    <aside
      className={cn(
        'hidden md:flex flex-col border-r border-[#232B3E]/60 bg-[#0B0D12] h-screen sticky top-0 transition-all duration-300 z-30 select-none flex-shrink-0',
        sidebarCollapsed ? 'w-18' : 'w-60'
      )}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-3.5 border-b border-[#232B3E]/50">
        <NavLink
          to="/"
          className={cn(
            'flex items-center gap-2.5 overflow-hidden transition-all',
            sidebarCollapsed && 'justify-center w-full'
          )}
          title="FrameDeck Cinema"
        >
          {/* Logo icon - always perfectly sized, never clipped */}
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#F59E0B] via-amber-500 to-amber-600 flex items-center justify-center text-black flex-shrink-0 shadow-lg shadow-[#F59E0B]/25">
            <Film className="w-5 h-5 text-black stroke-[2.5]" />
          </div>

          {!sidebarCollapsed && (
            <span className="font-extrabold text-base tracking-tight text-[#F4F6FA] truncate font-editorial">
              Frame<span className="text-[#F59E0B]">Deck</span>
            </span>
          )}
        </NavLink>

        {/* Toggle Arrow */}
        <button
          onClick={toggleSidebarCollapsed}
          className={cn(
            'p-1.5 rounded-lg text-[#9CA6B8] hover:text-[#F4F6FA] hover:bg-[#181E2C] transition-colors',
            sidebarCollapsed && 'hidden'
          )}
          title="Collapse sidebar"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* When collapsed, a clean expand arrow below the logo */}
      {sidebarCollapsed && (
        <div className="flex justify-center py-2 border-b border-[#232B3E]/30">
          <button
            onClick={toggleSidebarCollapsed}
            className="p-1 text-[#9CA6B8] hover:text-[#F59E0B] rounded hover:bg-[#181E2C] transition-colors"
            title="Expand sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-2.5 py-4 space-y-6 scrollbar-none">
        <div>
          {!sidebarCollapsed && (
            <h5 className="px-3 text-[10px] font-bold text-[#9CA6B8]/60 uppercase tracking-widest mb-2">
              Navigation
            </h5>
          )}
          <nav className="space-y-1">{primaryNav.map(renderLink)}</nav>
        </div>

        <div>
          {!sidebarCollapsed && (
            <h5 className="px-3 text-[10px] font-bold text-[#9CA6B8]/60 uppercase tracking-widest mb-2">
              Library
            </h5>
          )}
          <nav className="space-y-1">{libraryNav.map(renderLink)}</nav>
        </div>
      </div>

      {/* Footer Settings */}
      <div className="p-2.5 border-t border-[#232B3E]/50 space-y-1">
        {footerNav.map(renderLink)}
      </div>
    </aside>
  );
}
