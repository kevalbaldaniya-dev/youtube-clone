import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { libraryApi } from '@/features/library/libraryApi';
import { useUiStore } from '@/store/useUiStore';
import { Modal, Button, Input } from '@/components/ui';
import { Plus, Check, FolderPlus, Lock } from 'lucide-react';
import { useToast } from '@/components/feedback/Toast';

export function PlaylistModal() {
  const { activeModal, modalData: video, closeModal } = useUiStore();
  const isOpen = activeModal === 'playlist';
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [creatingNew, setCreatingNew] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const { data: playlists = [], isLoading } = useQuery({
    queryKey: ['playlists'],
    queryFn: libraryApi.getPlaylists,
    enabled: isOpen,
  });

  const addToPlaylistMutation = useMutation({
    mutationFn: libraryApi.addToPlaylist,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlists'] });
      toast({ message: 'Added to playlist successfully.', type: 'success' });
      closeModal();
    },
    onError: () => {
      toast({ message: 'Failed to add to playlist.', type: 'error' });
    },
  });

  const createPlaylistMutation = useMutation({
    mutationFn: libraryApi.createPlaylist,
    onSuccess: (newPl) => {
      queryClient.invalidateQueries({ queryKey: ['playlists'] });
      toast({ message: 'Playlist created!', type: 'success' });
      if (video) {
        addToPlaylistMutation.mutate({
          playlistId: newPl.id || newPl._id,
          videoId: video.id || video.videoId,
          title: video.title,
          thumbnail: video.thumbnail,
          channelTitle: video.channelTitle,
        });
      }
      setCreatingNew(false);
      setNewTitle('');
    },
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createPlaylistMutation.mutate({
      title: newTitle.trim(),
      description: newDesc.trim(),
      isPrivate: true,
    });
  };

  const handleSelect = (playlistId) => {
    if (!video) return;
    addToPlaylistMutation.mutate({
      playlistId,
      videoId: video.id || video.videoId,
      title: video.title,
      thumbnail: video.thumbnail,
      channelTitle: video.channelTitle,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={closeModal} title="Save to Playlist">
      <div className="space-y-4">
        {video && (
          <div className="flex items-center gap-3 p-2 bg-[#181E2C] rounded-lg">
            <img
              src={video.thumbnail}
              alt={video.title}
              className="w-16 aspect-video object-cover rounded"
            />
            <p className="text-xs font-medium text-[#F4F6FA] line-clamp-1">{video.title}</p>
          </div>
        )}

        {!creatingNew ? (
          <>
            <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
              {playlists.map((pl) => (
                <button
                  key={pl.id || pl._id}
                  onClick={() => handleSelect(pl.id || pl._id)}
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-[#181E2C] border border-[#232B3E] transition-colors text-left group"
                >
                  <div className="flex items-center gap-2.5">
                    <Lock className="w-4 h-4 text-[#9CA6B8]" />
                    <span className="text-sm font-medium text-[#F4F6FA] group-hover:text-[#F59E0B] transition-colors">
                      {pl.title}
                    </span>
                  </div>
                  <span className="text-xs text-[#9CA6B8]">{pl.itemCount || 0} videos</span>
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              className="w-full mt-2"
              onClick={() => setCreatingNew(true)}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Create New Playlist
            </Button>
          </>
        ) : (
          <form onSubmit={handleCreate} className="space-y-3 pt-2">
            <div>
              <label className="block text-xs font-semibold text-[#9CA6B8] uppercase mb-1">
                Playlist Name
              </label>
              <Input
                placeholder="e.g. Masterclass Cinematography"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                autoFocus
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#9CA6B8] uppercase mb-1">
                Description (Optional)
              </label>
              <Input
                placeholder="Notes on composition or lighting..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                className="flex-1"
                onClick={() => setCreatingNew(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                className="flex-1"
                isLoading={createPlaylistMutation.isPending}
              >
                Create & Save
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
