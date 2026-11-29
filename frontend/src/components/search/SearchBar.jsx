import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, SlidersHorizontal, Clock, Mic, MicOff } from 'lucide-react';
import { useUiStore } from '@/store/useUiStore';
import { useHotkey } from '@/hooks/useHotkey';
import { useToast } from '@/components/feedback/Toast';

export function SearchBar({ onOpenFilter }) {
  const [hasQuery, setHasQuery] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const recognitionRef = useRef(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const { recentSearches, addRecentSearch, removeRecentSearch, clearRecentSearches } =
    useUiStore();

  // Focus shortcut: '/' (only focus the currently visible SearchBar)
  useHotkey('/', (e) => {
    if (inputRef.current && inputRef.current.offsetParent !== null) {
      e.preventDefault();
      inputRef.current.focus();
    }
  });

  // Handle outside click & cleanup voice recognition on unmount
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const handleSearch = (searchTerm) => {
    const raw = searchTerm !== undefined ? searchTerm : (inputRef.current?.value || '');
    const term = raw.trim();
    if (!term) return;
    addRecentSearch(term);
    setIsOpen(false);
    navigate(`/search?q=${encodeURIComponent(term)}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const toggleVoiceSearch = async () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    if (!window.isSecureContext) {
      toast({
        message: 'Voice search requires a secure HTTPS connection.',
        type: 'error',
      });
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast({
        message: 'Voice search is not supported in this browser.',
        type: 'error',
      });
      return;
    }

    // Explicitly request microphone permission first so browsers prompt cleanly
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch (permErr) {
        toast({
          message:
            'Microphone access was blocked. Please allow microphone permission in your browser site settings.',
          type: 'error',
        });
        return;
      }
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    let finalTranscript = '';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interim += transcript;
        }
      }
      const combined = (finalTranscript || interim).trim();
      if (inputRef.current) {
        inputRef.current.value = combined;
      }
      setHasQuery(combined.length > 0);
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        toast({
          message:
            'Microphone access is not allowed. Please enable microphone permission in your browser settings.',
          type: 'error',
        });
      } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
        toast({
          message: `Voice search error: ${event.error}`,
          type: 'error',
        });
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      const text = (finalTranscript || inputRef.current?.value || '').trim();
      if (text) {
        handleSearch(text);
      }
    };

    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl lg:max-w-3xl xl:max-w-4xl mx-auto">
      <div className="relative flex items-center">
        <div className="absolute left-3.5 lg:left-4 text-[#9CA6B8] pointer-events-none">
          <Search className="w-4 h-4 lg:w-5 lg:h-5" />
        </div>

        <input
          ref={inputRef}
          type="text"
          dir="ltr"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue=""
          onInput={(e) => setHasQuery(e.currentTarget.value.length > 0)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? 'Listening...' : "Search videos, channels (Press '/' to focus)..."}
          className="w-full bg-[#11151F] border border-[#232B3E] hover:border-[#333F56] focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] rounded-xl pl-10 lg:pl-12 pr-20 sm:pr-28 py-2 sm:py-2.5 md:py-3 lg:py-3.5 text-sm md:text-base lg:text-lg text-[#F4F6FA] placeholder-[#9CA6B8]/60 transition-all outline-none text-left"
        />

        <div className="absolute right-2 lg:right-3 flex items-center gap-1">
          {hasQuery && (
            <button
              type="button"
              onClick={() => {
                if (inputRef.current) {
                  inputRef.current.value = '';
                }
                setHasQuery(false);
                inputRef.current?.focus();
              }}
              className="p-1.5 text-[#9CA6B8] hover:text-[#F4F6FA] rounded-md transition-colors"
              aria-label="Clear search"
            >
              <X className="w-4 h-4 lg:w-5 lg:h-5" />
            </button>
          )}

          {/* Voice Search button */}
          <button
            type="button"
            onClick={toggleVoiceSearch}
            className={`p-1.5 lg:p-2 rounded-lg transition-colors ${
              isListening
                ? 'bg-rose-500/20 text-rose-400 animate-pulse'
                : 'text-[#9CA6B8] hover:text-[#F59E0B] hover:bg-[#181E2C]'
            }`}
            title={isListening ? 'Stop voice search' : 'Search with voice'}
            aria-label={isListening ? 'Stop voice search' : 'Search with voice'}
          >
            {isListening ? (
              <MicOff className="w-4 h-4 lg:w-5 lg:h-5" />
            ) : (
              <Mic className="w-4 h-4 lg:w-5 lg:h-5" />
            )}
          </button>

          {onOpenFilter && (
            <button
              type="button"
              onClick={onOpenFilter}
              className="p-1.5 lg:p-2 text-[#9CA6B8] hover:text-[#F59E0B] rounded-lg hover:bg-[#181E2C] transition-colors"
              title="Search Filters"
            >
              <SlidersHorizontal className="w-4 h-4 lg:w-5 lg:h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Recent searches dropdown */}
      {isOpen && recentSearches.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#11151F] border border-[#232B3E] rounded-xl shadow-2xl py-2 z-50 animate-fadeIn backdrop-blur-md">
          <div className="flex items-center justify-between px-4 py-1.5 text-xs font-semibold text-[#9CA6B8] border-b border-[#232B3E]/60 uppercase tracking-wider">
            <span>Recent Searches</span>
            <button
              type="button"
              onClick={clearRecentSearches}
              className="text-[#9CA6B8] hover:text-rose-400 normal-case font-normal transition-colors"
            >
              Clear All
            </button>
          </div>

          <div className="py-1 max-h-64 overflow-y-auto">
            {recentSearches.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between px-4 py-2 hover:bg-[#181E2C] transition-colors cursor-pointer group"
                onClick={() => {
                  if (inputRef.current) {
                    inputRef.current.value = item;
                  }
                  setHasQuery(true);
                  handleSearch(item);
                }}
              >
                <div className="flex items-center gap-2.5 text-sm md:text-base text-[#F4F6FA] min-w-0">
                  <Clock className="w-4 h-4 flex-shrink-0 text-[#9CA6B8] group-hover:text-[#F59E0B] transition-colors" />
                  <span className="truncate">{item}</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeRecentSearch(item);
                  }}
                  className="text-[#9CA6B8] hover:text-rose-400 p-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex-shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
