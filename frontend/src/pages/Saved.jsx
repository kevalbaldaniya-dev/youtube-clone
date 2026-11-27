import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { libraryApi } from '@/features/library/libraryApi';
import { VideoGrid } from '@/components/video/VideoGrid';
import { EmptyState } from '@/components/library/EmptyState';
import { Bookmark, Heart, ListVideo, History, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Saved() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'watchLater';

  const { data: watchLater = [], isLoading: isWatchLaterLoading } = useQuery({
    queryKey: ['watch-later'],
    queryFn: libraryApi.getWatchLater,
  });

  const { data: favorites = [], isLoading: isFavoritesLoading } = useQuery({
    queryKey: ['favorites'],
    queryFn: libraryApi.getFavorites,
  });

  const { data: playlists = [] } = useQuery({
    queryKey: ['playlists'],
    queryFn: libraryApi.getPlaylists,
  });

  const setTab = (tab) => {
    searchParams.set('tab', tab);
    setSearchParams(searchParams);
  };

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'watchLater', label: `Watch Later (${watchLater.length})` },
    { id: 'favorites', label: `Favorites (${favorites.length})` },
    { id: 'playlists', label: `Playlists (${playlists.length})` },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header and Filter Chips (Matches Reference Photo 4) */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#232B3E]/60">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#F4F6FA] font-editorial">
            Your Library
          </h1>
          <p className="text-xs text-[#9CA6B8] mt-0.5">
            Curate playlists, saved queue, and film favorites
          </p>
        </div>

        {/* Tab Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                currentTab === t.id
                  ? 'bg-[#181E2C] text-[#F59E0B] border border-[#F59E0B]/30 shadow-sm'
                  : 'bg-[#121620] text-[#9CA6B8] hover:text-[#F4F6FA] border border-[#232B3E]/60'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Contents */}
      {currentTab === 'watchLater' && (
        watchLater.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="Watch Later is empty"
            description="Save videos anytime from the video card hover action or player action buttons."
          />
        ) : (
          <VideoGrid videos={watchLater} isLoading={isWatchLaterLoading} />
        )
      )}

      {currentTab === 'favorites' && (
        favorites.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No favorites saved yet"
            description="Mark inspiring cinema clips and VFX masterclasses with the Like / Favorite button."
          />
        ) : (
          <VideoGrid videos={favorites} isLoading={isFavoritesLoading} />
        )
      )}

      {currentTab === 'playlists' && (
        playlists.length === 0 ? (
          <EmptyState
            icon={ListVideo}
            title="No playlists created yet"
            description="Create custom playlists to group tutorials or cinematic scenes."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {playlists.map((pl) => (
              <div
                key={pl.id}
                className="bg-[#121620] border border-[#232B3E]/60 rounded-2xl p-5 hover:border-[#F59E0B]/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-bold text-base text-[#F4F6FA] font-editorial mb-1">{pl.title}</h3>
                  <p className="text-xs text-[#9CA6B8] line-clamp-2">{pl.description || 'Curated collection'}</p>
                </div>
                <div className="pt-4 mt-4 border-t border-[#232B3E]/60 flex items-center justify-between text-xs text-[#9CA6B8]">
                  <span>{pl.itemCount || 0} items</span>
                  <Link to={`/playlists`} className="text-[#F59E0B] font-semibold hover:underline">
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {currentTab === 'all' && (
        <div className="space-y-8">
          <section className="space-y-3">
            <h2 className="text-base font-bold text-[#F4F6FA] font-editorial">Watch Later</h2>
            <VideoGrid videos={watchLater.slice(0, 4)} isLoading={isWatchLaterLoading} />
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-[#F4F6FA] font-editorial">Favorites</h2>
            <VideoGrid videos={favorites.slice(0, 4)} isLoading={isFavoritesLoading} />
          </section>
        </div>
      )}
    </div>
  );
}
export default Saved;
