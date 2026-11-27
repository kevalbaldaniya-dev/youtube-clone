import React, { useEffect, useRef, useState, useCallback } from 'react';
import { libraryApi } from '@/features/library/libraryApi';
import { useUiStore } from '@/store/useUiStore';
import { AlertTriangle, ExternalLink, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui';

export function YouTubePlayer({
  videoId,
  videoData,
  onEnded,
  initialTime = 0,
  onErrorFallback,
}) {
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const syncIntervalRef = useRef(null);
  const [playerError, setPlayerError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const { autoplay, playbackSpeed } = useUiStore();

  // Throttled progress sync with complete video metadata (title, thumbnail, channel)
  const recordProgress = useCallback(
    async (currentTime, duration, completed = false) => {
      if (!currentTime || isNaN(currentTime) || !videoId) return;

      const fallbackThumbnail = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
      const thumbnail = videoData?.thumbnail || fallbackThumbnail;
      const title = videoData?.title || 'Cinematic Video';
      const channelTitle = videoData?.channelTitle || 'YouTube Creator';

      try {
        await libraryApi.syncProgress({
          videoId,
          title,
          channelTitle,
          thumbnail,
          progressSeconds: currentTime,
          duration: duration || 0,
          completed,
        });
      } catch (err) {
        console.error('History sync failed', err);
      }
    },
    [videoId, videoData]
  );

  // Initialize official IFrame API
  useEffect(() => {
    setPlayerError(null);

    // Load YouTube IFrame API script once if not loaded
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    }

    const initPlayer = () => {
      if (!window.YT || !window.YT.Player) return;

      // Clean existing
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch (e) {}
      }

      try {
        playerRef.current = new window.YT.Player(`yt-player-${videoId}`, {
          videoId,
          playerVars: {
            autoplay: autoplay ? 1 : 0,
            controls: 1,
            modestbranding: 1,
            rel: 0,
            start: Math.floor(initialTime),
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (playbackSpeed && playbackSpeed !== 1) {
                event.target.setPlaybackRate(playbackSpeed);
              }
            },
            onStateChange: (event) => {
              // 1: PLAYING, 2: PAUSED, 0: ENDED
              if (event.data === window.YT.PlayerState.PLAYING) {
                setIsPlaying(true);
                // Start sync interval every 5 seconds
                clearInterval(syncIntervalRef.current);
                syncIntervalRef.current = setInterval(() => {
                  if (playerRef.current && playerRef.current.getCurrentTime) {
                    const curr = playerRef.current.getCurrentTime();
                    const dur = playerRef.current.getDuration();
                    recordProgress(curr, dur, false);
                  }
                }, 5000);
              } else {
                setIsPlaying(false);
                clearInterval(syncIntervalRef.current);
                if (event.data === window.YT.PlayerState.ENDED) {
                  if (playerRef.current && playerRef.current.getDuration) {
                    recordProgress(
                      playerRef.current.getDuration(),
                      playerRef.current.getDuration(),
                      true
                    );
                  }
                  if (onEnded) onEnded();
                } else if (event.data === window.YT.PlayerState.PAUSED) {
                  if (playerRef.current && playerRef.current.getCurrentTime) {
                    recordProgress(
                      playerRef.current.getCurrentTime(),
                      playerRef.current.getDuration(),
                      false
                    );
                  }
                }
              }
            },
            onError: (event) => {
              const code = event.data;
              console.warn(`YouTube Player error ${code} for video ${videoId}`);
              setPlayerError({
                code,
                restricted: code === 101 || code === 150,
                message:
                  code === 101 || code === 150
                    ? 'Embedding restricted by owner. You can watch this cinema cut directly on YouTube.'
                    : 'This video is private, removed, or unavailable.',
              });
              if (onErrorFallback) onErrorFallback(code);
            },
          },
        });
      } catch (err) {
        console.error('Failed to create YouTube player instance', err);
      }
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      clearInterval(syncIntervalRef.current);
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch (e) {}
      }
    };
  }, [videoId, autoplay, playbackSpeed, initialTime, recordProgress, onEnded, onErrorFallback]);

  if (playerError) {
    return (
      <div className="w-full aspect-video bg-[#121620] border border-[#232B3E] rounded-3xl flex flex-col items-center justify-center p-6 text-center shadow-2xl">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-[#F59E0B] mb-4">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-[#F4F6FA] mb-2 font-editorial">Video Playback Restricted</h3>
        <p className="text-sm text-[#9CA6B8] max-w-md mb-6">{playerError.message}</p>
        <div className="flex items-center gap-3">
          <a
            href={`https://www.youtube.com/watch?v=${videoId}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="primary" leftIcon={<ExternalLink className="w-4 h-4" />}>
              Open in YouTube
            </Button>
          </a>
          <Button
            variant="secondary"
            onClick={() => setPlayerError(null)}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Retry Embed
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl"
    >
      <div id={`yt-player-${videoId}`} className="w-full h-full" />
    </div>
  );
}
