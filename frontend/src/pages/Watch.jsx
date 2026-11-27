import React, { useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { discoveryApi } from '@/features/discovery/discoveryApi';
import { libraryApi } from '@/features/library/libraryApi';
import { YouTubePlayer } from '@/components/video/YouTubePlayer';
import { VideoCard } from '@/components/video/VideoCard';
import { formatViewCount, formatRelativeDate } from '@/lib/formatters';
import { Heart, Clock, Plus, Share2, ChevronDown, ChevronUp, Bell, Check } from 'lucide-react';
import { Button } from '@/components/ui';
import { useUiStore } from '@/store/useUiStore';
import { useToast } from '@/components/feedback/Toast';

export function Watch() {
  const { videoId } = useParams();
  const [searchParams] = useSearchParams();
  const initialTime = parseFloat(searchParams.get('t') || '0');

  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [isWatchLater, setIsWatchLater] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const { openModal } = useUiStore();
  const { toast } = useToast();

  // Video Details Query
  const { data: video, isLoading } = useQuery({
    queryKey: ['video', videoId],
    queryFn: () => discoveryApi.getVideoById(videoId),
    enabled: !!videoId,
  });

  // Related Videos Query
  const { data: relatedVideos = [] } = useQuery({
    queryKey: ['related', videoId],
    queryFn: () => discoveryApi.getRelatedVideos(videoId),
    enabled: !!videoId,
  });

  const handleToggleFavorite = async () => {
    if (!video) return;
    try {
      await libraryApi.toggleFavorite(video);
      setIsFavorited(!isFavorited);
      toast({
        message: !isFavorited ? 'Added to FrameDeck Favorites' : 'Removed from Favorites',
        type: 'info',
      });
    } catch {
      toast({ message: 'Failed to update favorites', type: 'error' });
    }
  };

  const handleToggleWatchLater = async () => {
    if (!video) return;
    try {
      await libraryApi.toggleWatchLater(video);
      setIsWatchLater(!isWatchLater);
      toast({
        message: !isWatchLater ? 'Saved to Watch Later' : 'Removed from Watch Later',
        type: 'info',
      });
    } catch {
      toast({ message: 'Failed to update Watch Later', type: 'error' });
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ message: 'Share link copied to clipboard!', type: 'success' });
  };

  if (isLoading || !video) {
    return (
      <div className="w-full aspect-video bg-[#121620] animate-pulse rounded-3xl border border-[#232B3E]" />
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8 animate-fadeIn max-w-[1600px] mx-auto">
      {/* Main Theater / Player Section */}
      <div className="flex-1 min-w-0 space-y-5">
        {/* Responsive YouTube Player with Cinema Border */}
        <div className="rounded-3xl overflow-hidden shadow-2xl border border-[#232B3E]/80 bg-black">
          <YouTubePlayer videoId={videoId} videoData={video} initialTime={initialTime} />
        </div>

        {/* Video Title (Matches Typography from Reference Photo 3) */}
        <div className="space-y-4 pt-1">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#F4F6FA] font-editorial leading-tight">
            {video.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#232B3E]/60">
            {/* Creator / Channel section */}
            <div className="flex items-center gap-3">
              <Link
                to={`/channels/${video.channelId || 'cinema'}`}
                className="w-11 h-11 rounded-full bg-[#181E2C] border border-[#232B3E] flex items-center justify-center font-bold text-[#F59E0B] shadow-sm hover:border-[#F59E0B] transition-colors"
              >
                {video.channelTitle ? video.channelTitle.charAt(0) : 'C'}
              </Link>
              <div>
                <Link
                  to={`/channels/${video.channelId || 'cinema'}`}
                  className="font-bold text-sm text-[#F4F6FA] hover:text-[#F59E0B] transition-colors block"
                >
                  {video.channelTitle}
                </Link>
                <p className="text-[11px] text-[#9CA6B8]">Verified Creator</p>
              </div>

              <Button
                variant={isSubscribed ? 'secondary' : 'primary'}
                size="sm"
                onClick={() => setIsSubscribed(!isSubscribed)}
                className="ml-2 rounded-xl text-xs"
                leftIcon={isSubscribed ? <Check className="w-3.5 h-3.5" /> : undefined}
              >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </Button>
            </div>

            {/* Cinema Action Pills */}
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant={isFavorited ? 'favorite' : 'secondary'}
                size="sm"
                onClick={handleToggleFavorite}
                className="rounded-xl"
                leftIcon={
                  <Heart
                    className={`w-3.5 h-3.5 ${isFavorited ? 'fill-[#FB7185] text-[#FB7185]' : ''}`}
                  />
                }
              >
                {isFavorited ? 'Favorited' : 'Like'}
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={handleToggleWatchLater}
                className="rounded-xl"
                leftIcon={<Clock className="w-3.5 h-3.5" />}
              >
                {isWatchLater ? 'Saved' : 'Save to Watch Later'}
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => openModal('playlist', video)}
                className="rounded-xl"
                leftIcon={<Plus className="w-3.5 h-3.5" />}
              >
                Add to Playlist
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={handleShare}
                className="rounded-xl"
                leftIcon={<Share2 className="w-3.5 h-3.5" />}
              >
                Share
              </Button>
            </div>
          </div>

          {/* Collapsible Metadata Card */}
          <div className="bg-[#121620] border border-[#232B3E]/60 rounded-2xl p-5 text-xs sm:text-sm shadow-md">
            <div className="flex items-center gap-2 font-bold text-[#F4F6FA] mb-2 tabular-nums">
              <span>{formatViewCount(video.viewCount)}</span>
              <span>•</span>
              <span>{formatRelativeDate(video.publishedAt)}</span>
            </div>

            <p
              className={`text-[#9CA6B8] leading-relaxed whitespace-pre-line ${
                descriptionExpanded ? '' : 'line-clamp-3'
              }`}
            >
              {video.description || 'No description provided for this stream.'}
            </p>

            <button
              onClick={() => setDescriptionExpanded(!descriptionExpanded)}
              className="mt-3 text-xs font-bold text-[#F59E0B] hover:underline flex items-center gap-1 transition-colors"
            >
              {descriptionExpanded ? (
                <>
                  Show less <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Show more <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Up Next / Discovery Sidebar (Matches Reference Photo 3) */}
      <div className="w-full lg:w-96 xl:w-[420px] flex flex-col gap-3">
        <h3 className="text-base font-bold text-[#F4F6FA] font-editorial tracking-wide mb-1">
          Up Next
        </h3>
        <div className="flex flex-col gap-3">
          {relatedVideos.map((rel) => (
            <VideoCard key={rel.id} video={rel} layout="horizontal" />
          ))}
        </div>
      </div>
    </div>
  );
}
export default Watch;
