import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Providers } from './providers';
import { AppShell } from '@/components/layout/AppShell';

// Pages
import Home from '@/pages/Home';
import Search from '@/pages/Search';
import Watch from '@/pages/Watch';
import History from '@/pages/History';
import Saved from '@/pages/Saved';
import Playlists from '@/pages/Playlists';
import Channel from '@/pages/Channel';
import Notifications from '@/pages/Notifications';
import Settings from '@/pages/Settings';

export function App() {
  return (
    <Providers>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/watch/:videoId" element={<Watch />} />
            <Route path="/history" element={<History />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/playlists" element={<Playlists />} />
            <Route path="/channels/:channelId" element={<Channel />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          {/* Catch-all redirect to Home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </Providers>
  );
}

export default App;
