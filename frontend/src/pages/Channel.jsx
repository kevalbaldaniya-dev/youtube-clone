import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { channelsApi } from '@/features/channels/channelsApi';
import { VideoGrid } from '@/components/video/VideoGrid';
import { Button, Input } from '@/components/ui';
import { Search, Bell, Check, Users } from 'lucide-react';
import { useToast } from '@/components/feedback/Toast';

export function Channel() {
  const { channelId } = useParams();
  const [searchInChannel, setSearchInChannel] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const { toast } = useToast();

  const { data: channel, isLoading: isChannelLoading } = useQuery({
    queryKey: ['channel', channelId],
    queryFn: () => channelsApi.getChannel(channelId),
  });

  const { data: videos = [], isLoading: isVideosLoading } = useQuery({
    queryKey: ['channelVideos', channelId],
    queryFn: () => channelsApi.getChannelVideos(channelId),
  });

  const handleSubscribe = async () => {
    try {
      await channelsApi.toggleSubscribe(channelId);
      setIsSubscribed(!isSubscribed);
      toast({
        message: !isSubscribed ? 'Subscribed to channel updates' : 'Unsubscribed',
        type: 'info',
      });
    } catch {
      toast({ message: 'Failed to update subscription', type: 'error' });
    }
  };

  const filteredVideos = videos.filter((v) =>
    v.title.toLowerCase().includes(searchInChannel.toLowerCase())
  );

  if (isChannelLoading || !channel) {
    return <div className="h-64 bg-[#11151F] animate-pulse rounded-2xl" />;
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Channel Banner */}
      <div className="h-44 sm:h-56 w-full rounded-2xl overflow-hidden bg-[#11151F] border border-[#232B3E] relative">
        <img
          src={channel.banner}
          alt={channel.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
      </div>

      {/* Channel Profile Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-2">
        <div className="flex items-center gap-4">
          <img
            src={channel.avatar}
            alt={channel.title}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-[#232B3E] object-cover bg-[#181E2C]"
          />
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#F4F6FA]">{channel.title}</h1>
            <p className="text-xs text-[#9CA6B8] mt-0.5">{channel.handle} • {channel.subscribers} subscribers</p>
            <p className="text-xs text-[#9CA6B8]/80 mt-1 max-w-xl line-clamp-2">{channel.description}</p>
          </div>
        </div>

        <Button
          variant={isSubscribed ? 'secondary' : 'primary'}
          onClick={handleSubscribe}
          leftIcon={isSubscribed ? <Check className="w-4 h-4 text-[#F59E0B]" /> : <Bell className="w-4 h-4" />}
        >
          {isSubscribed ? 'Subscribed' : 'Subscribe'}
        </Button>
      </div>

      {/* Search in channel videos */}
      <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#232B3E]">
        <h3 className="text-base font-bold text-[#F4F6FA]">Uploaded Cinema Works</h3>
        <div className="w-64">
          <Input
            placeholder="Search within channel..."
            value={searchInChannel}
            onChange={(e) => setSearchInChannel(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Video stream */}
      <VideoGrid
        videos={filteredVideos}
        isLoading={isVideosLoading}
        emptyMessage="No videos found in this channel matching your search."
      />
    </div>
  );
}
export default Channel;
