import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { libraryApi } from '@/features/library/libraryApi';
import { VideoCard } from '@/components/video/VideoCard';
import { EmptyState } from '@/components/library/EmptyState';
import { History as HistoryIcon, Trash2, Search } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { useToast } from '@/components/feedback/Toast';

export function History() {
  const [searchTerm, setSearchTerm] = useState('');
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['history', searchTerm],
    queryFn: () => libraryApi.getHistory({ search: searchTerm }),
  });

  const clearHistoryMutation = useMutation({
    mutationFn: libraryApi.clearHistory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
      queryClient.invalidateQueries({ queryKey: ['continue-watching'] });
      toast({ message: 'Watch history cleared.', type: 'info' });
    },
    onError: () => {
      toast({ message: 'Failed to clear history.', type: 'error' });
    },
  });

  const removeHistoryItemMutation = useMutation({
    mutationFn: libraryApi.removeHistoryItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
      toast({ message: 'Item removed from history.', type: 'info' });
    },
  });

  const historyItems = data?.items || [];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#232B3E]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#181E2C] border border-[#232B3E] flex items-center justify-center text-[#F59E0B]">
            <HistoryIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#F4F6FA]">Watch History</h1>
            <p className="text-xs text-[#9CA6B8]">
              {historyItems.length} videos recorded in your playback timeline
            </p>
          </div>
        </div>

        {historyItems.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (window.confirm('Clear all watch history?')) {
                clearHistoryMutation.mutate();
              }
            }}
            leftIcon={<Trash2 className="w-4 h-4 text-rose-400" />}
          >
            Clear History
          </Button>
        )}
      </div>

      {/* History Search Input */}
      <div className="max-w-md">
        <Input
          placeholder="Filter your watched videos..."
          leftIcon={<Search className="w-4 h-4" />}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* History Stream */}
      {historyItems.length === 0 ? (
        <EmptyState
          icon={HistoryIcon}
          title="No watch history yet"
          description="Videos you watch on FrameDeck will automatically appear here with exact playback progress."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {historyItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 p-2 rounded-xl hover:bg-[#181E2C]/40 border border-[#232B3E]/40"
            >
              <div className="flex-1">
                <VideoCard
                  video={{
                    id: item.videoId,
                    title: item.title,
                    channelTitle: item.channelTitle,
                    thumbnail: item.thumbnail,
                    duration: item.duration,
                    publishedAt: item.watchedAt,
                  }}
                  layout="horizontal"
                />
              </div>
              <button
                onClick={() => removeHistoryItemMutation.mutate(item.id)}
                className="p-2 text-[#9CA6B8] hover:text-rose-400 hover:bg-[#181E2C] rounded-lg transition-colors mr-2"
                title="Remove from history"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export default History;
