import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const applyTheme = (theme) => {
  if (typeof document !== 'undefined') {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
      document.body.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
      document.body.classList.remove('light');
    }
  }
};

export const useUiStore = create(
  persist(
    (set) => ({
      // Sidebar State: full, compact, or closed
      sidebarOpen: true,
      sidebarCollapsed: false,
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebarCollapsed: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

      // Active Modals: 'playlist' | 'share' | null
      activeModal: null,
      modalData: null,
      openModal: (modalName, data = null) => set({ activeModal: modalName, modalData: data }),
      closeModal: () => set({ activeModal: null, modalData: null }),

      // Filter Drawer on mobile/search
      filterDrawerOpen: false,
      setFilterDrawerOpen: (open) => set({ filterDrawerOpen: open }),

      // Recent searches in localStorage
      recentSearches: ['Next.js 15 Tutorial', 'React 19 Server Actions', 'Tailwind CSS v4', 'Cinematic 4K Drone Footage'],
      addRecentSearch: (query) => {
        if (!query || !query.trim()) return;
        set((state) => {
          const filtered = state.recentSearches.filter(
            (s) => s.toLowerCase() !== query.trim().toLowerCase()
          );
          return { recentSearches: [query.trim(), ...filtered].slice(0, 10) };
        });
      },
      removeRecentSearch: (query) => {
        set((state) => ({
          recentSearches: state.recentSearches.filter((s) => s !== query),
        }));
      },
      clearRecentSearches: () => set({ recentSearches: [] }),

      // Notification Center State
      notificationsOpen: false,
      setNotificationsOpen: (open) => set({ notificationsOpen: open }),
      toggleNotifications: () => set((state) => ({ notificationsOpen: !state.notificationsOpen })),

      // User UI Preferences
      theme: 'dark', // 'dark' | 'light'
      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },
      toggleTheme: () => {
        set((state) => {
          const next = state.theme === 'dark' ? 'light' : 'dark';
          applyTheme(next);
          return { theme: next };
        });
      },

      // Player Settings
      autoplay: true,
      setAutoplay: (autoplay) => set({ autoplay }),
      backgroundPlay: true,
      setBackgroundPlay: (backgroundPlay) => set({ backgroundPlay }),
      playbackSpeed: 1,
      setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),
      qualityPreference: 'auto',
      setQualityPreference: (quality) => set({ qualityPreference: quality }),
      theaterMode: false,
      setTheaterMode: (theater) => set({ theaterMode: theater }),
      toggleTheaterMode: () => set((state) => ({ theaterMode: !state.theaterMode })),
    }),
    {
      name: 'framedeck-ui-storage',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        recentSearches: state.recentSearches,
        theme: state.theme,
        autoplay: state.autoplay,
        backgroundPlay: state.backgroundPlay,
        playbackSpeed: state.playbackSpeed,
        qualityPreference: state.qualityPreference,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.theme) {
          applyTheme(state.theme);
        }
      },
    }
  )
);
