import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, SlidersHorizontal, Clock, ArrowRight } from 'lucide-react';
import { useUiStore } from '@/store/useUiStore';
import { useHotkey } from '@/hooks/useHotkey';

export function SearchBar({ onOpenFilter }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  const { recentSearches, addRecentSearch, removeRecentSearch, clearRecentSearches } =
    useUiStore();

  // Focus shortcut: '/'
  useHotkey('/', (e) => {
    e.preventDefault();
    inputRef.current?.focus();
  });

  // Handle outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (searchTerm) => {
    const term = (searchTerm !== undefined ? searchTerm : query).trim();
    if (!term) return;
    addRecentSearch(term);
    setIsOpen(false);
    navigate(`/search?q=${encodeURIComponent(term)}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <div className="relative flex items-center">
        <div className="absolute left-3.5 text-[#9CA6B8] pointer-events-none">
          <Search className="w-4 h-4" />
        </div>

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search titles, directors, aesthetics (Press '/' to focus)..."
          className="w-full bg-[#11151F] border border-[#232B3E] hover:border-[#333F56] focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] rounded-xl pl-10 pr-20 py-2.5 text-sm text-[#F4F6FA] placeholder-[#9CA6B8]/60 transition-all outline-none"
        />

        <div className="absolute right-2 flex items-center gap-1">
          {query && (
            <button
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="p-1 text-[#9CA6B8] hover:text-[#F4F6FA] rounded-md transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {onOpenFilter && (
            <button
              onClick={onOpenFilter}
              className="p-1.5 text-[#9CA6B8] hover:text-[#F59E0B] rounded-lg hover:bg-[#181E2C] transition-colors"
              title="Search Filters"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Recent searches dropdown */}
      {isOpen && recentSearches.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#11151F] border border-[#232B3E] rounded-xl shadow-2xl py-2 z-50 animate-fadeIn backdrop-blur-md">
          <div className="flex items-center justify-between px-4 py-1.5 text-xs font-semibold text-[#9CA6B8] border-b border-[#232B3E]/60 uppercase tracking-wider">
            <span>Recent Searches</span>
            <button
              onClick={clearRecentSearches}
              className="text-[#9CA6B8] hover:text-rose-400 normal-case font-normal transition-colors"
            >
              Clear All
            </button>
          </div>

          <div className="py-1">
            {recentSearches.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between px-4 py-2 hover:bg-[#181E2C] transition-colors cursor-pointer group"
                onClick={() => {
                  setQuery(item);
                  handleSearch(item);
                }}
              >
                <div className="flex items-center gap-2.5 text-sm text-[#F4F6FA]">
                  <Clock className="w-4 h-4 text-[#9CA6B8] group-hover:text-[#F59E0B] transition-colors" />
                  <span>{item}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeRecentSearch(item);
                  }}
                  className="text-[#9CA6B8] hover:text-rose-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
