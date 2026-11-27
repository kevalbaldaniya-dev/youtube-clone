import React from 'react';
import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import { Button } from '@/components/ui';

export function FeaturedHero({ video }) {
  if (!video) return null;

  return (
    <div className="relative w-full aspect-[21/9] min-h-[220px] max-h-[380px] rounded-3xl overflow-hidden bg-[#121620] border border-[#232B3E]/60 shadow-2xl mb-8 group">
      {/* Background Cinematic Backdrop */}
      <img
        src={video.thumbnail}
        alt={video.title}
        className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-700"
      />

      {/* Dramatic Cinema Vignette & Gradients */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D12] via-[#0B0D12]/70 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12] via-transparent to-transparent" />

      {/* Content Overlay */}
      <div className="absolute inset-0 p-6 sm:p-8 lg:p-10 flex flex-col justify-end max-w-2xl">
        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#F59E0B] mb-1.5 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-ping" />
          Featured Premiere
        </span>

        <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-[#F4F6FA] font-editorial leading-tight mb-2 line-clamp-2">
          {video.title}
        </h1>

        <p className="text-xs sm:text-sm text-[#9CA6B8] line-clamp-2 max-w-xl mb-4 hidden sm:block">
          {video.description || 'Watch now with pure cinematic immersion on FrameDeck.'}
        </p>

        <div className="flex items-center gap-3">
          <Link to={`/watch/${video.id}`}>
            <Button
              variant="primary"
              size="md"
              className="rounded-xl px-5 font-bold shadow-lg shadow-[#F59E0B]/25"
              leftIcon={<Play className="w-4 h-4 fill-current ml-0.5" />}
            >
              Play
            </Button>
          </Link>
          <Link to={`/watch/${video.id}`}>
            <Button variant="secondary" size="md" className="rounded-xl px-4 backdrop-blur-md bg-[#181E2C]/80">
              Details
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
