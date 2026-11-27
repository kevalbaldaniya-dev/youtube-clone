import React from 'react';
import { Link } from 'react-router-dom';
import { formatDuration, calculateProgressPercentage } from '@/lib/formatters';
import { Play, Check, Trash2 } from 'lucide-react';

export function ContinueCard({ item, onRemove, onMarkCompleted }) {
  const percentage = calculateProgressPercentage(item.progressSeconds, item.duration);

  return (
    <div className="group relative flex flex-col w-72 sm:w-80 flex-shrink-0 bg-[#121620] border border-[#232B3E]/60 rounded-2xl overflow-hidden hover:border-[#F59E0B]/50 transition-all duration-300 shadow-md">
      {/* Large Thumbnail */}
      <div className="relative aspect-video w-full bg-black/60 overflow-hidden">
        <img
          src={item.thumbnail}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Play Overlay */}
        <Link
          to={`/watch/${item.videoId}?t=${item.progressSeconds || 0}`}
          className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <div className="w-12 h-12 rounded-full bg-[#F59E0B] text-black flex items-center justify-center shadow-xl transform group-hover:scale-110 transition-transform">
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </div>
        </Link>

        {/* Time Badge */}
        <span className="absolute bottom-2.5 right-2.5 bg-black/85 text-[#F4F6FA] text-xs font-bold px-2 py-0.5 rounded-md tabular-nums backdrop-blur-sm border border-white/10">
          {formatDuration(item.progressSeconds)} / {formatDuration(item.duration)}
        </span>

        {/* Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#232B3E]">
          <div
            className="h-full bg-[#F59E0B] transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Info: Large readable font */}
      <div className="p-3.5 flex flex-col justify-between flex-1">
        <div>
          <Link to={`/watch/${item.videoId}?t=${item.progressSeconds || 0}`}>
            <h4 className="text-sm sm:text-base font-bold text-[#F4F6FA] line-clamp-1 group-hover:text-[#F59E0B] transition-colors leading-snug">
              {item.title}
            </h4>
          </Link>
          <p className="text-xs sm:text-sm text-[#9CA6B8] mt-1 truncate font-medium">By {item.channelTitle}</p>
        </div>

        <div className="flex items-center justify-between pt-3 mt-1.5 border-t border-[#232B3E]/50 text-xs sm:text-sm text-[#9CA6B8]">
          <span className="tabular-nums font-bold text-[#F59E0B]">{percentage}% watched</span>
          <div className="flex items-center gap-1.5">
            {onMarkCompleted && (
              <button
                onClick={() => onMarkCompleted(item)}
                title="Mark Completed"
                className="p-1.5 hover:text-emerald-400 rounded-lg hover:bg-[#181E2C] transition-colors"
              >
                <Check className="w-4 h-4" />
              </button>
            )}
            {onRemove && (
              <button
                onClick={() => onRemove(item.id)}
                title="Remove"
                className="p-1.5 hover:text-rose-400 rounded-lg hover:bg-[#181E2C] transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
