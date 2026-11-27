import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDuration, formatViewCount, formatRelativeDate, parseISODuration } from '@/lib/formatters';
import { Clock, Bookmark, MoreVertical, Check, Plus, Play } from 'lucide-react';
import { useUiStore } from '@/store/useUiStore';
import { libraryApi } from '@/features/library/libraryApi';
import { useToast } from '@/components/feedback/Toast';

export function VideoCard({ video, layout = 'vertical' }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [inWatchLater, setInWatchLater] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const { openModal } = useUiStore();
  const { toast } = useToast();

  const durationSec = typeof video.duration === 'string'
    ? parseISODuration(video.duration)
    : (video.duration || 0);

  const handleWatchLaterToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await libraryApi.toggleWatchLater(video);
      setInWatchLater(!inWatchLater);
      toast({
        message: inWatchLater ? 'Removed from Watch Later' : 'Saved to Watch Later',
        type: 'info',
      });
    } catch (err) {
      toast({ message: 'Failed to update Watch Later', type: 'error' });
    }
  };

  const handleOpenPlaylistModal = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setMenuOpen(false);
    openModal('playlist', video);
  };

  // Horizontal Card (e.g. In Up Next / Search / History)
  if (layout === 'horizontal') {
    return (
      <div className="group flex flex-col sm:flex-row gap-4 p-3 rounded-2xl hover:bg-[#181E2C]/70 transition-all border border-transparent hover:border-[#232B3E]/60">
        <Link
          to={`/watch/${video.id}`}
          className="relative w-full sm:w-56 lg:w-64 aspect-video rounded-2xl overflow-hidden bg-[#11151F] flex-shrink-0 border border-[#232B3E]/50 shadow-md"
        >
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          {durationSec > 0 && (
            <span className="absolute bottom-2 right-2 bg-black/85 text-[#F4F6FA] text-xs font-bold px-2 py-0.5 rounded-md tabular-nums backdrop-blur-sm border border-white/10">
              {formatDuration(durationSec)}
            </span>
          )}
        </Link>

        <div className="flex flex-col justify-between flex-1 min-w-0 py-1">
          <div>
            <Link to={`/watch/${video.id}`}>
              <h4 className="font-bold text-sm sm:text-base text-[#F4F6FA] line-clamp-2 leading-snug group-hover:text-[#F59E0B] transition-colors">
                {video.title}
              </h4>
            </Link>
            <div className="flex items-center gap-2 mt-2">
              <Link
                to={`/channels/${video.channelId || 'cinema'}`}
                className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 bg-[#181E2C] border border-[#232B3E]"
              >
                {video.channelAvatar && !avatarError ? (
                  <img
                    src={video.channelAvatar}
                    alt={video.channelTitle}
                    onError={() => setAvatarError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-[#F59E0B]">
                    {video.channelTitle ? video.channelTitle.charAt(0) : 'C'}
                  </div>
                )}
              </Link>
              <Link
                to={`/channels/${video.channelId || 'cinema'}`}
                className="text-xs sm:text-sm text-[#9CA6B8] hover:text-[#F4F6FA] truncate transition-colors font-medium"
              >
                By {video.channelTitle}
              </Link>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#9CA6B8]/80 mt-1 tabular-nums">
              <span>{formatViewCount(video.viewCount)}</span>
              <span>•</span>
              <span>{formatRelativeDate(video.publishedAt)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-3">
            <button
              onClick={handleWatchLaterToggle}
              className="p-1.5 text-[#9CA6B8] hover:text-[#F59E0B] rounded-lg hover:bg-[#181E2C] transition-colors"
              title="Watch Later"
            >
              {inWatchLater ? <Check className="w-4 h-4 text-[#F59E0B]" /> : <Clock className="w-4 h-4" />}
            </button>
            <button
              onClick={handleOpenPlaylistModal}
              className="p-1.5 text-[#9CA6B8] hover:text-[#F4F6FA] rounded-lg hover:bg-[#181E2C] transition-colors"
              title="Add to Playlist"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Vertical Cinema Card (Showing Real Channel Profile Picture)
  return (
    <div className="group relative flex flex-col gap-3 w-full">
      {/* Large Responsive Thumbnail (16:9 Aspect Ratio) */}
      <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-[#121620] border border-[#232B3E]/60 group-hover:border-[#F59E0B]/50 transition-all duration-300 shadow-lg">
        <Link to={`/watch/${video.id}`} className="block w-full h-full">
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          {/* Subtle gradient vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent opacity-85 group-hover:opacity-60 transition-opacity" />
        </Link>

        {/* Center Hover Play Icon */}
        <Link
          to={`/watch/${video.id}`}
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        >
          <div className="w-12 h-12 rounded-full bg-[#F59E0B] text-black flex items-center justify-center shadow-2xl transform scale-90 group-hover:scale-100 transition-transform">
            <Play className="w-6 h-6 fill-current ml-0.5" />
          </div>
        </Link>

        {/* Duration Badge */}
        {durationSec > 0 && (
          <span className="absolute bottom-2.5 right-2.5 bg-black/90 text-[#F4F6FA] text-xs font-bold px-2 py-0.5 rounded-md tabular-nums backdrop-blur-md border border-white/10">
            {formatDuration(durationSec)}
          </span>
        )}

        {/* Quick Action Pills on Hover */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleWatchLaterToggle}
            className="p-2 rounded-xl bg-black/80 hover:bg-[#F59E0B] text-[#F4F6FA] hover:text-black transition-colors backdrop-blur-md"
            title="Watch Later"
          >
            {inWatchLater ? <Check className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
          </button>
          <button
            onClick={handleOpenPlaylistModal}
            className="p-2 rounded-xl bg-black/80 hover:bg-[#F59E0B] text-[#F4F6FA] hover:text-black transition-colors backdrop-blur-md"
            title="Save to Playlist"
          >
            <Bookmark className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Video Details with Creator Profile Picture */}
      <div className="flex gap-3 items-start px-0.5">
        <Link
          to={`/channels/${video.channelId || 'cinema'}`}
          className="w-10 h-10 rounded-full bg-[#181E2C] border border-[#232B3E] overflow-hidden flex-shrink-0 mt-0.5 flex items-center justify-center shadow-sm hover:border-[#F59E0B] transition-colors"
          title={video.channelTitle}
        >
          {video.channelAvatar && !avatarError ? (
            <img
              src={video.channelAvatar}
              alt={video.channelTitle}
              onError={() => setAvatarError(true)}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sm font-bold text-[#F59E0B]">
              {video.channelTitle ? video.channelTitle.charAt(0) : 'C'}
            </div>
          )}
        </Link>

        <div className="flex-1 min-w-0">
          <Link to={`/watch/${video.id}`}>
            <h3 className="font-bold text-sm sm:text-base text-[#F4F6FA] line-clamp-2 leading-snug group-hover:text-[#F59E0B] transition-colors">
              {video.title}
            </h3>
          </Link>
          <Link
            to={`/channels/${video.channelId || 'cinema'}`}
            className="text-xs sm:text-sm text-[#9CA6B8] hover:text-[#F4F6FA] mt-1 block truncate transition-colors font-medium"
          >
            By {video.channelTitle}
          </Link>
          <div className="flex items-center gap-1.5 text-xs text-[#9CA6B8]/80 mt-0.5 tabular-nums">
            <span>{formatViewCount(video.viewCount)}</span>
            <span>•</span>
            <span>{formatRelativeDate(video.publishedAt)}</span>
          </div>
        </div>

        {/* More Options Dropdown */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 text-[#9CA6B8] hover:text-[#F4F6FA] rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-7 z-20 w-48 bg-[#121620] border border-[#232B3E] rounded-xl shadow-2xl py-1.5 text-xs backdrop-blur-md">
              <button
                onClick={handleWatchLaterToggle}
                className="w-full text-left px-3.5 py-2 hover:bg-[#181E2C] text-[#F4F6FA] flex items-center gap-2.5 font-medium"
              >
                <Clock className="w-4 h-4" />
                {inWatchLater ? 'Remove Watch Later' : 'Save to Watch Later'}
              </button>
              <button
                onClick={handleOpenPlaylistModal}
                className="w-full text-left px-3.5 py-2 hover:bg-[#181E2C] text-[#F4F6FA] flex items-center gap-2.5 font-medium"
              >
                <Plus className="w-4 h-4" />
                Add to Playlist
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
