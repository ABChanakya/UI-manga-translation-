/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useParams, useNavigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { TopNav } from './components/TopNav';
import { Dashboard } from './components/Dashboard';
import { ProjectView } from './components/ProjectView';
import { ReviewView } from './components/ReviewView';
import { ExportView } from './components/ExportView';
import { GlossaryView } from './components/GlossaryView';
import { LabsView } from './components/LabsView';
import { KanbanView } from './components/KanbanView';
import { ABHarnessView } from './components/ABHarnessView';
import { NotificationsView } from './components/NotificationsView';
import { SettingsView } from './components/SettingsView';

// Reader screens
import { ReaderDiscover } from './components/ReaderDiscover';
import { ReaderSeries } from './components/ReaderSeries';
import { ReaderPage } from './components/ReaderPage';
import { WeeklyDrops, MyBookshelf, Leaderboard, Manifesto, APIDocs } from './components/ReaderExtras';

import { ToastContainer } from './components/ToastContainer';
import { ConfirmationModal } from './components/ConfirmationModal';
import { CommandPalette } from './components/CommandPalette';
import { CharacterRosterDrawer } from './components/CharacterRosterDrawer';
import { OnboardingTour } from './components/OnboardingTour';
import { motion, AnimatePresence } from 'motion/react';

const PageWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        className="flex-1 flex flex-col min-h-screen"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

// Loader Wrappers to fetch route parameters and navigate correctly
const ReaderSeriesLoader: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  return (
    <main className="flex-grow pl-64 bg-black select-none">
      <ReaderSeries 
        seriesId={id || '1'} 
        onBack={() => navigate('/reader/discover')} 
        onReadChapter={(chapterId, chapterNum) => navigate(`/reader/read/${chapterId}`)} 
      />
    </main>
  );
};

const ReaderPageLoader: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  return (
    <main className="flex-grow pl-64 bg-black select-none">
      <ReaderPage 
        seriesId="1" 
        chapterId={id || 'ch_364'} 
        chapterNum={364} 
        onBack={() => navigate('/reader/series/1')} 
      />
    </main>
  );
};

const ReaderDiscoverLoader: React.FC = () => {
  const navigate = useNavigate();
  return (
    <main className="flex-grow pl-64">
      <ReaderDiscover 
        onSelectSeries={(id) => navigate(`/reader/series/${id}`)} 
        onNavigateToBookshelf={() => navigate('/reader/bookshelf', { replace: true })} 
      />
    </main>
  );
};

const BookshelfLoader: React.FC = () => {
  const navigate = useNavigate();
  return (
    <main className="flex-grow pl-64 pt-24 px-10 pb-16 bg-black text-white select-none">
      <MyBookshelf onRead={(seriesId) => navigate(`/reader/series/${seriesId}`)} />
    </main>
  );
};

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-surface-container-lowest text-on-surface selection:bg-[#e8283c]/30 selection:text-white flex">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-screen">
          <TopNav />
          <Routes>
            {/* Studio Workspace Routes */}
            <Route path="/" element={<PageWrapper><Dashboard /></PageWrapper>} />
            <Route path="/project/:id" element={<PageWrapper><ProjectView /></PageWrapper>} />
            <Route path="/review/:id" element={<PageWrapper><ReviewView /></PageWrapper>} />
            <Route path="/export/:id" element={<PageWrapper><ExportView /></PageWrapper>} />
            <Route path="/glossary" element={<PageWrapper><GlossaryView /></PageWrapper>} />
            <Route path="/labs" element={<PageWrapper><LabsView /></PageWrapper>} />
            <Route path="/kanban" element={<PageWrapper><KanbanView /></PageWrapper>} />
            <Route path="/ab-harness" element={<PageWrapper><ABHarnessView /></PageWrapper>} />
            <Route path="/notifications" element={<PageWrapper><NotificationsView /></PageWrapper>} />
            <Route path="/settings" element={<PageWrapper><SettingsView /></PageWrapper>} />

            {/* Reader Portal Routes */}
            <Route path="/reader/discover" element={<PageWrapper><ReaderDiscoverLoader /></PageWrapper>} />
            <Route path="/reader/series/:id" element={<PageWrapper><ReaderSeriesLoader /></PageWrapper>} />
            <Route path="/reader/read/:id" element={<PageWrapper><ReaderPageLoader /></PageWrapper>} />
            <Route path="/reader/bookshelf" element={<PageWrapper><BookshelfLoader /></PageWrapper>} />
            <Route path="/reader/leaderboard" element={<PageWrapper><main className="flex-grow pl-64 pt-24 px-10 pb-16 bg-black text-white"><Leaderboard /></main></PageWrapper>} />
            <Route path="/reader/drops" element={<PageWrapper><main className="flex-grow pl-64 pt-24 px-10 pb-16 bg-black text-white"><WeeklyDrops /></main></PageWrapper>} />
            <Route path="/reader/manifesto" element={<PageWrapper><main className="flex-grow pl-64 pt-24 px-10 pb-16 bg-black text-white"><Manifesto /></main></PageWrapper>} />
            <Route path="/reader/api" element={<PageWrapper><main className="flex-grow pl-64 pt-24 px-10 pb-16 bg-black text-white"><APIDocs /></main></PageWrapper>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <ToastContainer />
        <ConfirmationModal />
        <CommandPalette />
        <CharacterRosterDrawer />
        <OnboardingTour />
      </div>
    </Router>
  );
}
