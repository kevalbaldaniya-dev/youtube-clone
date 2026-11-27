import React from 'react';
import { X, Check } from 'lucide-react';
import { Button } from '@/components/ui';

export function FilterDrawer({
  isOpen,
  onClose,
  filters,
  onChange,
  onReset,
}) {
  if (!isOpen) return null;

  const sortOptions = [
    { label: 'Relevance', value: 'relevance' },
    { label: 'Upload Date (Latest)', value: 'date' },
    { label: 'View Count', value: 'views' },
    { label: 'Duration', value: 'duration' },
  ];

  const durationOptions = [
    { label: 'Any Duration', value: 'any' },
    { label: 'Under 4 minutes', value: 'short' },
    { label: '4 - 20 minutes', value: 'medium' },
    { label: 'Over 20 minutes', value: 'long' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-sm bg-[#11151F] border-l border-[#232B3E] h-full flex flex-col p-6 animate-slideLeft shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-[#232B3E]">
          <h3 className="text-base font-bold text-[#F4F6FA]">Search Filters</h3>
          <button
            onClick={onClose}
            className="p-1.5 text-[#9CA6B8] hover:text-[#F4F6FA] rounded-lg hover:bg-[#181E2C] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-6 space-y-6">
          {/* Sort By */}
          <div>
            <h4 className="text-xs font-semibold text-[#9CA6B8] uppercase tracking-wider mb-3">
              Sort By
            </h4>
            <div className="space-y-1.5">
              {sortOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => onChange({ sortBy: opt.value })}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm text-left transition-colors ${
                    filters.sortBy === opt.value
                      ? 'bg-[#F59E0B]/10 text-[#F59E0B] font-semibold border border-[#F59E0B]/30'
                      : 'text-[#9CA6B8] hover:bg-[#181E2C] hover:text-[#F4F6FA]'
                  }`}
                >
                  <span>{opt.label}</span>
                  {filters.sortBy === opt.value && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div>
            <h4 className="text-xs font-semibold text-[#9CA6B8] uppercase tracking-wider mb-3">
              Duration
            </h4>
            <div className="space-y-1.5">
              {durationOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => onChange({ duration: opt.value })}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm text-left transition-colors ${
                    filters.duration === opt.value
                      ? 'bg-[#F59E0B]/10 text-[#F59E0B] font-semibold border border-[#F59E0B]/30'
                      : 'text-[#9CA6B8] hover:bg-[#181E2C] hover:text-[#F4F6FA]'
                  }`}
                >
                  <span>{opt.label}</span>
                  {filters.duration === opt.value && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#232B3E] flex items-center gap-3">
          <Button variant="secondary" className="flex-1" onClick={onReset}>
            Reset All
          </Button>
          <Button variant="primary" className="flex-1" onClick={onClose}>
            Apply Filters
          </Button>
        </div>
      </div>
    </div>
  );
}
