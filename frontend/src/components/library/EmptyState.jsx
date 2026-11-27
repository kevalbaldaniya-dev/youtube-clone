import React from 'react';
import { Film } from 'lucide-react';
import { Button } from '@/components/ui';

export function EmptyState({
  icon: Icon = Film,
  title = 'No items found',
  description = 'There are no records to display at this moment.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-[#232B3E] bg-[#11151F]/40 my-6">
      <div className="w-14 h-14 rounded-2xl bg-[#181E2C] border border-[#232B3E] flex items-center justify-center text-[#9CA6B8] mb-4 shadow-inner">
        <Icon className="w-7 h-7 text-[#F59E0B]" />
      </div>
      <h3 className="text-base font-bold text-[#F4F6FA] mb-1.5">{title}</h3>
      <p className="text-xs sm:text-sm text-[#9CA6B8] max-w-sm mb-6 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="secondary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
