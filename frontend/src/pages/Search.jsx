import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { discoveryApi } from '@/features/discovery/discoveryApi';
import { VideoCard } from '@/components/video/VideoCard';
import { FilterDrawer } from '@/components/search/FilterDrawer';
import { VideoGridSkeleton } from '@/components/feedback/Skeletons';
import { EmptyState } from '@/components/library/EmptyState';
import { SlidersHorizontal, Search as SearchIcon } from 'lucide-react';
import { Button } from '@/components/ui';

export function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const [filters, setFilters] = useState({
    sortBy: searchParams.get('sortBy') || 'relevance',
    duration: searchParams.get('duration') || 'any',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['search', query, filters],
    queryFn: () =>
      discoveryApi.searchVideos({
        query,
        sortBy: filters.sortBy,
        order: filters.sortBy === 'date' ? 'desc' : undefined,
      }),
    enabled: !!query,
  });

  const handleFilterChange = (newFilters) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    if (newFilters.sortBy) {
      searchParams.set('sortBy', newFilters.sortBy);
      setSearchParams(searchParams);
    }
  };

  const handleResetFilters = () => {
    setFilters({ sortBy: 'relevance', duration: 'any' });
    searchParams.delete('sortBy');
    setSearchParams(searchParams);
    setFilterDrawerOpen(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Search Header Bar */}
      <div className="flex items-center justify-between pb-4 border-b border-[#232B3E]">
        <div>
          <h1 className="text-xl font-bold text-[#F4F6FA]">
            {query ? (
              <span>
                Results for &quot;<span className="text-[#F59E0B]">{query}</span>&quot;
              </span>
            ) : (
              'Search Titles & Creators'
            )}
          </h1>
          <p className="text-xs text-[#9CA6B8] mt-1">
            {data?.videos ? `${data.videos.length} results found` : 'Explore the cinema catalogue'}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setFilterDrawerOpen(true)}
          leftIcon={<SlidersHorizontal className="w-4 h-4" />}
        >
          Filters
        </Button>
      </div>

      {/* Content stream */}
      {isLoading ? (
        <VideoGridSkeleton count={6} />
      ) : !query ? (
        <EmptyState
          icon={SearchIcon}
          title="Search FrameDeck"
          description="Type any query, movie, visual effect technique or cinematographer in the search bar above."
        />
      ) : data?.videos && data.videos.length > 0 ? (
        <div className="flex flex-col gap-4">
          {data.videos.map((video) => (
            <VideoCard key={video.id} video={video} layout="horizontal" />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No results found"
          description={`We couldn't find any films matching "${query}". Try searching with alternate keywords.`}
        />
      )}

      {/* Mobile/Desktop Filter Drawer */}
      <FilterDrawer
        isOpen={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />
    </div>
  );
}
export default Search;
