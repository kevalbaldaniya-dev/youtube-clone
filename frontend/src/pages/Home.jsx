import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { discoveryApi, CATEGORIES } from '@/features/discovery/discoveryApi';
import { libraryApi } from '@/features/library/libraryApi';
import { VideoGrid } from '@/components/video/VideoGrid';
import { ContinueCard } from '@/components/video/ContinueCard';
import { FeaturedHero } from '@/components/video/FeaturedHero';
import { Sparkles, Clock, Compass, Film } from 'lucide-react';
import { useToast } from '@/components/feedback/Toast';

export function Home() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const { toast } = useToast();

  // Feed Query
  const { data: feedData, isLoading: isFeedLoading } = useQuery({
    queryKey: ['feed', selectedCategory],
    queryFn: () => discoveryApi.getFeed({ category: selectedCategory }),
  });

  // Continue Watching Query
  const { data: continueList = [], refetch: refetchContinue } = useQuery({
    queryKey: ['continue-watching'],
    queryFn: libraryApi.getContinueWatching,
  });

  const handleRemoveContinue = async (id) => {
    try {
      await libraryApi.removeHistoryItem(id);
      refetchContinue();
      toast({ message: 'Removed from Continue Watching', type: 'info' });
    } catch {
      toast({ message: 'Failed to remove', type: 'error' });
    }
  };

  const handleMarkCompleted = async (item) => {
    try {
      await libraryApi.syncProgress({
        videoId: item.videoId,
        progressSeconds: item.duration,
        duration: item.duration,
        completed: true,
      });
      refetchContinue();
      toast({ message: 'Marked as completed', type: 'success' });
    } catch {
      toast({ message: 'Failed to update', type: 'error' });
    }
  };

  const featuredVideo = feedData?.videos?.[0];
  const gridVideos = feedData?.videos ? feedData.videos.slice(1) : [];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Featured Cinematic Hero Banner (Matches Reference Image) */}
      {!isFeedLoading && featuredVideo && selectedCategory === 'All' && (
        <FeaturedHero video={featuredVideo} />
      )}

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none select-none">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
              selectedCategory === cat
                ? 'bg-[#F59E0B] text-black shadow-md shadow-[#F59E0B]/20 font-bold'
                : 'bg-[#121620] text-[#9CA6B8] hover:text-[#F4F6FA] hover:bg-[#181E2C] border border-[#232B3E]/60'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Continue Watching Section */}
      {continueList.length > 0 && selectedCategory === 'All' && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#F59E0B]" />
              <h2 className="text-sm sm:text-base font-bold text-[#F4F6FA] font-editorial tracking-wide">
                Continue Watching
              </h2>
            </div>
            <span className="text-[11px] text-[#9CA6B8]">
              {continueList.length} In Progress
            </span>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-3 pt-1 scrollbar-none">
            {continueList.map((item) => (
              <ContinueCard
                key={item.id}
                item={item}
                onRemove={handleRemoveContinue}
                onMarkCompleted={handleMarkCompleted}
              />
            ))}
          </div>
        </section>
      )}

      {/* Main Video Discovery Feed */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#F59E0B]" />
            <h2 className="text-sm sm:text-base font-bold text-[#F4F6FA] font-editorial tracking-wide">
              {selectedCategory === 'All' ? 'Curated Feed' : selectedCategory}
            </h2>
          </div>
          <span className="text-xs text-[#9CA6B8]">
            {feedData?.videos ? `${feedData.videos.length} Titles` : ''}
          </span>
        </div>

        <VideoGrid
          videos={selectedCategory === 'All' ? gridVideos : feedData?.videos || []}
          isLoading={isFeedLoading}
          emptyMessage="No titles available under this cinematic genre."
        />
      </section>
    </div>
  );
}
export default Home;
