import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Compass, Bookmark, History, User } from 'lucide-react';
import { cn } from '@/lib/formatters';

export function MobileNav() {
  const items = [
    { label: 'Home', icon: Home, path: '/' },
    { label: 'Search', icon: Compass, path: '/search' },
    { label: 'Saved', icon: Bookmark, path: '/saved' },
    { label: 'History', icon: History, path: '/history' },
    { label: 'Settings', icon: User, path: '/settings' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#090B10]/95 backdrop-blur-lg border-t border-[#232B3E] z-40 flex items-center justify-around px-2 pb-safe">
      {items.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center justify-center flex-1 h-full py-1 text-[10px] font-medium transition-colors select-none',
              isActive ? 'text-[#F59E0B]' : 'text-[#9CA6B8] hover:text-[#F4F6FA]'
            )
          }
        >
          <item.icon className="w-5 h-5 mb-0.5" />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
