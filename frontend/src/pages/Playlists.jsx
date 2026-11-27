import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { libraryApi } from '@/features/library/libraryApi';
import { EmptyState } from '@/components/library/EmptyState';
import { ListVideo, Plus, Trash2, Lock, Play, Film, X, ExternalLink } from 'lucide-react';
import { Button, Input, Modal } from '@/components/ui';
import { useToast } from '@/components/feedback/Toast';
import { Link, useNavigate } from 'react-router-dom';

export function Playlists() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);

  const { data: playlists = [], isLoading } = useQuery({
    queryKey: ['playlists'],
    queryFn: libraryApi.getPlaylists,
  });

  const createMutation = useMutation({
    mutationFn: libraryApi.createPlaylist,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlists'] });
      toast({ message: 'Playlist created!', type: 'success' });
      setCreateModalOpen(false);
      setTitle('');
      setDescription('');
    },
    onError: () => {
      toast({ message: 'Failed to create playlist.', type: 'error' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => libraryApi.deletePlaylist(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlists'] });
      if (selectedPlaylist) setSelectedPlaylist(null);
      toast({ message: 'Playlist deleted.', type: 'info' });
    },
    onError: () => {
      toast({ message: 'Failed to delete playlist.', type: 'error' });
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: ({ playlistId, itemId }) => libraryApi.removeFromPlaylist({ playlistId, itemId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlists'] });
      toast({ message: 'Item removed from playlist', type: 'info' });
    },
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    createMutation.mutate({ title: title.trim(), description: description.trim(), isPrivate: true });
  };

  const activePlaylist = selectedPlaylist
    ? playlists.find((p) => (p.id || p._id) === (selectedPlaylist.id || selectedPlaylist._id)) || selectedPlaylist
    : null;

  return (
    <div className="space-y-8 animate-fadeIn max-w-[1720px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#232B3E]/60">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#161B26] border border-[#2A3449] flex items-center justify-center text-[#F59E0B] shadow-md">
            <ListVideo className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#F1F5F9] font-editorial">Playlists</h1>
            <p className="text-xs sm:text-sm text-[#94A3B8] mt-0.5">
              Organize and sequence your curated video collections
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => setCreateModalOpen(true)}
          className="rounded-xl font-bold shadow-lg shadow-[#F59E0B]/20"
          leftIcon={<Plus className="w-4 h-4" />}
        >
          New Playlist
        </Button>
      </div>

      {/* Playlist Grid */}
      {playlists.length === 0 ? (
        <EmptyState
          icon={ListVideo}
          title="No playlists created yet"
          description="Create your first playlist to bundle your favorite tutorials, breakdowns, or scene analyses."
          actionLabel="Create Playlist"
          onAction={() => setCreateModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {playlists.map((pl) => {
            const playlistId = pl.id || pl._id;
            const items = pl.items || [];
            const firstItemThumbnail = items[0]?.thumbnail;

            return (
              <div
                key={playlistId}
                className="group bg-[#161B26] border border-[#2A3449] rounded-2xl overflow-hidden hover:border-[#F59E0B]/50 transition-all duration-300 shadow-lg flex flex-col justify-between"
              >
                {/* Playlist Thumbnail Banner (shows first video thumbnail or icon) */}
                <div
                  onClick={() => setSelectedPlaylist(pl)}
                  className="relative aspect-video w-full bg-[#0E1117] overflow-hidden cursor-pointer flex items-center justify-center border-b border-[#2A3449]/60"
                >
                  {firstItemThumbnail ? (
                    <img
                      src={firstItemThumbnail}
                      alt={pl.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-[#94A3B8] p-4 text-center">
                      <Film className="w-8 h-8 text-[#F59E0B] mb-1.5 opacity-80" />
                      <span className="text-xs font-medium text-[#94A3B8]">Empty Playlist</span>
                    </div>
                  )}

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />

                  {/* Item Count Chip */}
                  <span className="absolute bottom-2.5 right-2.5 bg-black/85 text-[#F1F5F9] text-xs font-bold px-2 py-0.5 rounded-md tabular-nums backdrop-blur-md border border-white/10">
                    {items.length} {items.length === 1 ? 'video' : 'videos'}
                  </span>
                </div>

                <div className="p-5 flex flex-col justify-between flex-1">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="flex items-center gap-1.5 text-xs text-[#94A3B8] font-medium">
                        <Lock className="w-3.5 h-3.5 text-[#F59E0B]" /> {pl.isPrivate ? 'Private' : 'Public'}
                      </span>
                    </div>

                    <h3
                      onClick={() => setSelectedPlaylist(pl)}
                      className="font-bold text-base sm:text-lg text-[#F1F5F9] font-editorial mb-1 hover:text-[#F59E0B] transition-colors cursor-pointer line-clamp-1"
                    >
                      {pl.title}
                    </h3>
                    <p className="text-xs text-[#94A3B8] line-clamp-2">
                      {pl.description || 'No description provided.'}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#2A3449]/60">
                    {items.length > 0 ? (
                      <Link to={`/watch/${items[0].videoId}`}>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="rounded-xl text-xs font-bold"
                          leftIcon={<Play className="w-3.5 h-3.5 fill-current" />}
                        >
                          Play All
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedPlaylist(pl)}
                        className="text-xs"
                      >
                        View Details
                      </Button>
                    )}

                    <button
                      onClick={() => {
                        if (window.confirm(`Delete playlist "${pl.title}"?`)) {
                          deleteMutation.mutate(playlistId);
                        }
                      }}
                      className="p-2 text-[#94A3B8] hover:text-rose-400 hover:bg-[#1F2636] rounded-xl transition-colors"
                      title="Delete Playlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Playlist Items Drawer / Viewer */}
      {activePlaylist && (
        <div className="p-6 bg-[#161B26] border border-[#2A3449] rounded-3xl shadow-2xl animate-fadeIn space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#2A3449]">
            <div>
              <h2 className="text-xl font-bold text-[#F1F5F9] font-editorial">{activePlaylist.title}</h2>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                {activePlaylist.items?.length || 0} videos in playlist • {activePlaylist.description || 'Custom collection'}
              </p>
            </div>
            <button
              onClick={() => setSelectedPlaylist(null)}
              className="p-2 text-[#94A3B8] hover:text-[#F1F5F9] rounded-xl hover:bg-[#1F2636] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {(!activePlaylist.items || activePlaylist.items.length === 0) ? (
            <div className="text-center py-10 text-[#94A3B8] text-sm">
              <Film className="w-8 h-8 text-[#F59E0B] mx-auto mb-2 opacity-60" />
              This playlist is currently empty. Open any video and click &ldquo;Add to Playlist&rdquo; to save videos here.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activePlaylist.items.map((it) => (
                <div
                  key={it._id || it.videoId}
                  className="flex items-center gap-3 p-3 bg-[#0E1117] border border-[#2A3449]/60 rounded-2xl group hover:border-[#F59E0B]/40 transition-all"
                >
                  <Link
                    to={`/watch/${it.videoId}`}
                    className="w-28 aspect-video rounded-xl overflow-hidden bg-black flex-shrink-0 relative"
                  >
                    <img src={it.thumbnail} alt={it.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-5 h-5 text-[#F59E0B] fill-current" />
                    </div>
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link to={`/watch/${it.videoId}`}>
                      <h4 className="text-xs sm:text-sm font-bold text-[#F1F5F9] line-clamp-2 hover:text-[#F59E0B] transition-colors">
                        {it.title}
                      </h4>
                    </Link>
                    <p className="text-[11px] text-[#94A3B8] mt-0.5 truncate">{it.channelTitle}</p>
                  </div>

                  <button
                    onClick={() =>
                      removeItemMutation.mutate({
                        playlistId: activePlaylist.id || activePlaylist._id,
                        itemId: it._id || it.videoId,
                      })
                    }
                    className="p-1.5 text-[#94A3B8] hover:text-rose-400 hover:bg-[#1F2636] rounded-lg transition-colors"
                    title="Remove from playlist"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create New Playlist"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#94A3B8] uppercase mb-1">
              Title
            </label>
            <Input
              placeholder="e.g. Masterclass Cinematography & Lighting"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#94A3B8] uppercase mb-1">
              Description
            </label>
            <Input
              placeholder="Optional overview..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              className="flex-1"
              onClick={() => setCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
              isLoading={createMutation.isPending}
            >
              Create Playlist
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export default Playlists;
