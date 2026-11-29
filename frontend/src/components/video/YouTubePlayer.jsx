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
  const wasPlayingRef = useRef(false);
  const [playerError, setPlayerError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const { autoplay, backgroundPlay, playbackSpeed } = useUiStore();
  const callbacksRef = useRef({ onEnded, onErrorFallback });
  callbacksRef.current = { onEnded, onErrorFallback };

  const recordProgressRef = useRef(null);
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
  recordProgressRef.current = recordProgress;

  // Media Session API for lock-screen / notification-shade controls
  useEffect(() => {
    if (!('mediaSession' in navigator) || !videoId) return;

    const thumbnail = videoData?.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    navigator.mediaSession.metadata = new window.MediaMetadata({
      title: videoData?.title || 'FrameDeck Video',
      artist: videoData?.channelTitle || 'YouTube Creator',
      album: 'FrameDeck',
      artwork: [
        { src: thumbnail, sizes: '480x360', type: 'image/jpeg' },
      ],
    });

    const safeAction = (action, handler) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Action not supported in this browser
      }
    };

    safeAction('play', () => {
      playerRef.current?.playVideo?.();
    });
    safeAction('pause', () => {
      wasPlayingRef.current = false;
      playerRef.current?.pauseVideo?.();
    });
    safeAction('seekbackward', (details) => {
      const player = playerRef.current;
      if (player?.getCurrentTime && player?.seekTo) {
        const offset = details?.seekOffset || 10;
        player.seekTo(Math.max(0, player.getCurrentTime() - offset), true);
      }
    });
    safeAction('seekforward', (details) => {
      const player = playerRef.current;
      if (player?.getCurrentTime && player?.seekTo) {
        const offset = details?.seekOffset || 10;
        player.seekTo(player.getCurrentTime() + offset, true);
      }
    });
    safeAction('seekto', (details) => {
      const player = playerRef.current;
      if (player?.seekTo && typeof details?.seekTime === 'number') {
        player.seekTo(details.seekTime, true);
      }
    });

    return () => {
      ['play', 'pause', 'seekbackward', 'seekforward', 'seekto'].forEach((action) => {
        safeAction(action, null);
      });
    };
  }, [videoId, videoData]);

  // Keep playback active when switching tabs/apps or locking screen if Background Play is enabled
  useEffect(() => {
    if (!backgroundPlay) return;

    const handleVisibilityChange = () => {
      if (document.hidden && wasPlayingRef.current) {
        setTimeout(() => {
          try {
            const state = playerRef.current?.getPlayerState?.();
            if (state !== window.YT?.PlayerState?.PLAYING && wasPlayingRef.current) {
              playerRef.current?.playVideo?.();
            }
          } catch {}
        }, 150);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [backgroundPlay]);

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
            playsinline: 1,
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
                wasPlayingRef.current = true;
                if ('mediaSession' in navigator) {
                  navigator.mediaSession.playbackState = 'playing';
                }
                // Start sync interval every 5 seconds
                clearInterval(syncIntervalRef.current);
                syncIntervalRef.current = setInterval(() => {
                  if (playerRef.current && playerRef.current.getCurrentTime) {
                    const curr = playerRef.current.getCurrentTime();
                    const dur = playerRef.current.getDuration();
                    recordProgressRef.current?.(curr, dur, false);
                  }
                }, 5000);
              } else {
                setIsPlaying(false);
                clearInterval(syncIntervalRef.current);
                if (event.data === window.YT.PlayerState.ENDED) {
                  wasPlayingRef.current = false;
                  if ('mediaSession' in navigator) {
                    navigator.mediaSession.playbackState = 'none';
                  }
                  if (playerRef.current && playerRef.current.getDuration) {
                    recordProgressRef.current?.(
                      playerRef.current.getDuration(),
                      playerRef.current.getDuration(),
                      true
                    );
                  }
                  callbacksRef.current.onEnded?.();
                } else if (event.data === window.YT.PlayerState.PAUSED) {
                  // Only clear wasPlayingRef if the user paused while the page is visible
                  if (!document.hidden) {
                    wasPlayingRef.current = false;
                  }
                  if ('mediaSession' in navigator) {
                    navigator.mediaSession.playbackState = 'paused';
                  }
                  if (playerRef.current && playerRef.current.getCurrentTime) {
                    recordProgressRef.current?.(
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
              callbacksRef.current.onErrorFallback?.(code);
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
  }, [videoId]);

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
