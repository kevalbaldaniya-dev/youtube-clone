import React, { useState } from 'react';
import { useUiStore } from '@/store/useUiStore';
import { Moon, Sun, Play } from 'lucide-react';

export function Settings() {
  const {
    theme,
    setTheme,
    autoplay,
    setAutoplay,
    backgroundPlay,
    setBackgroundPlay,
    playbackSpeed,
    setPlaybackSpeed,
    qualityPreference,
    setQualityPreference,
  } = useUiStore();

  const [activeTab, setActiveTab] = useState('appearance'); // 'appearance' | 'playback'

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="pb-4 border-b border-[#232B3E]">
        <h1 className="text-xl font-bold text-[#F4F6FA]">Settings & Preferences</h1>
        <p className="text-xs text-[#9CA6B8]">
          Manage your playback behaviors and theme preferences
        </p>
      </div>

      {/* Settings Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#232B3E]">
        <button
          onClick={() => setActiveTab('appearance')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'appearance'
              ? 'bg-[#181E2C] text-[#F59E0B]'
              : 'text-[#9CA6B8] hover:text-[#F4F6FA]'
          }`}
        >
          <Moon className="w-4 h-4" /> Appearance & Theme
        </button>
        <button
          onClick={() => setActiveTab('playback')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'playback'
              ? 'bg-[#181E2C] text-[#F59E0B]'
              : 'text-[#9CA6B8] hover:text-[#F4F6FA]'
          }`}
        >
          <Play className="w-4 h-4" /> Playback Controls
        </button>
      </div>

      {/* Tab 1: Appearance */}
      {activeTab === 'appearance' && (
        <div className="bg-[#11151F] border border-[#232B3E] rounded-xl p-6 space-y-6 max-w-xl">
          <div>
            <h3 className="text-sm font-bold text-[#F4F6FA] mb-1">Color Theme</h3>
            <p className="text-xs text-[#9CA6B8] mb-4">
              FrameDeck is optimized for dark cinema environments with an optional high-contrast light mode.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all ${
                  theme === 'dark'
                    ? 'border-[#F59E0B] bg-[#181E2C] text-[#F59E0B]'
                    : 'border-[#232B3E] bg-[#090B10] text-[#9CA6B8] hover:text-[#F4F6FA]'
                }`}
              >
                <Moon className="w-6 h-6 mb-2" />
                <span className="text-xs font-bold">Dark Cinema (Default)</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all ${
                  theme === 'light'
                    ? 'border-[#F59E0B] bg-[#F1F5F9] text-[#D97706]'
                    : 'border-[#232B3E] bg-[#11151F] text-[#9CA6B8] hover:text-[#F4F6FA]'
                }`}
              >
                <Sun className="w-6 h-6 mb-2" />
                <span className="text-xs font-bold">Daylight Mode</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Playback */}
      {activeTab === 'playback' && (
        <div className="bg-[#11151F] border border-[#232B3E] rounded-xl p-6 space-y-6 max-w-xl">
          <div className="flex items-center justify-between pb-4 border-b border-[#232B3E]">
            <div>
              <h4 className="text-sm font-bold text-[#F4F6FA]">Autoplay Next Titles</h4>
              <p className="text-xs text-[#9CA6B8]">
                Automatically cue and play the next related cinematic video.
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoplay}
              onChange={(e) => setAutoplay(e.target.checked)}
              className="w-5 h-5 rounded border-[#232B3E] text-[#F59E0B] focus:ring-[#F59E0B]"
            />
          </div>

          <div className="flex items-center justify-between pb-4 border-b border-[#232B3E]">
            <div>
              <h4 className="text-sm font-bold text-[#F4F6FA]">Background Play</h4>
              <p className="text-xs text-[#9CA6B8]">
                Keep audio playing and show lock-screen/media controls when switching apps or turning off the screen.
              </p>
            </div>
            <input
              type="checkbox"
              checked={backgroundPlay}
              onChange={(e) => setBackgroundPlay(e.target.checked)}
              className="w-5 h-5 rounded border-[#232B3E] text-[#F59E0B] focus:ring-[#F59E0B]"
            />
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#F4F6FA] mb-2">Default Playback Speed</h4>
            <div className="flex items-center gap-2">
              {[0.75, 1, 1.25, 1.5, 2].map((spd) => (
                <button
                  key={spd}
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums border transition-colors ${
                    playbackSpeed === spd
                      ? 'border-[#F59E0B] bg-[#F59E0B]/10 text-[#F59E0B]'
                      : 'border-[#232B3E] text-[#9CA6B8] hover:text-[#F4F6FA]'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#F4F6FA] mb-2">Preferred Quality</h4>
            <div className="flex items-center gap-2">
              {['auto', '1080p', '1440p', '4k'].map((qual) => (
                <button
                  key={qual}
                  onClick={() => setQualityPreference(qual)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tabular-nums border transition-colors ${
                    qualityPreference === qual
                      ? 'border-[#F59E0B] bg-[#F59E0B]/10 text-[#F59E0B]'
                      : 'border-[#232B3E] text-[#9CA6B8] hover:text-[#F4F6FA]'
                  }`}
                >
                  {qual}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default Settings;
