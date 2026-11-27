import React from 'react';
import { VideoCard } from './VideoCard';
import { VideoGridSkeleton } from '@/components/feedback/Skeletons';
import { Film } from 'lucide-react';

export function VideoGrid({
  videos = [],
  isLoading = false,
  emptyMessage = 'No cinematic titles found in this category.',
  columns = 'default',
}) {
  if (isLoading) {
    return <VideoGridSkeleton count={8} />;
  }

  if (!videos || videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-[#232B3E] bg-[#121620]/40 my-4">
        <div className="w-12 h-12 rounded-2xl bg-[#181E2C] flex items-center justify-center text-[#9CA6B8] mb-3">
          <Film className="w-6 h-6 text-[#F59E0B]" />
        </div>
        <h4 className="text-sm font-semibold text-[#F4F6FA] mb-1">No videos found</h4>
        <p className="text-xs text-[#9CA6B8] max-w-sm">{emptyMessage}</p>
      </div>
    );
  }

  // Fluid responsive grids matching modern cinema cards
  const columnStyles = {
    default: 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-x-4 sm:gap-x-5 gap-y-7',
    twoCol: 'grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6',
    threeCol: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-6',
  };

  return (
    <div className={columnStyles[columns] || columnStyles.default}>
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} />
      ))}
    </div>
  );
}
