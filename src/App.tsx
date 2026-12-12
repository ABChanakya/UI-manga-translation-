/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { useStore } from './lib/store';
import { Sidebar } from './components/Sidebar';
import { UpdateBanner } from './components/Updates';
import { Dashboard } from './components/Dashboard';
import { ProjectView } from './components/ProjectView';
import { ReviewView } from './components/ReviewView';
import { GlossaryView } from './components/GlossaryView';
import { KanbanView } from './components/KanbanView';
import { ReviewQueueView } from './components/ReviewQueueView';
import { ABHarnessView } from './components/ABHarnessView';
import { NotificationsView } from './components/NotificationsView';
import { SettingsView } from './components/SettingsView';
import { LoginView } from './components/LoginView';
import { Landing } from './components/Landing';
import { SetPasswordView } from './components/SetPasswordView';
import { SetupView } from './components/SetupView';
import { api } from './lib/api';

import { ReaderChapter, ReaderHome, ReaderLayout, ReaderSeries } from './components/Reader';

import { ToastContainer } from './components/ToastContainer';
import { ToolWheel } from './components/ToolWheel';
import { ConfirmationModal } from './components/ConfirmationModal';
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

const STUDIO_ROLES = ['translator', 'editor', 'admin'];

/** Studio pages: sign in first; reader accounts go to the reader. The API enforces this too. */
const RequireStudio: React.FC = () => {
  const account = useStore((s) => s.account);
  const loaded = useStore((s) => s.accountLoaded);
  const location = useLocation();
  if (!loaded) return <div role="status" className="flex-1 flex items-center justify-center text-sm text-zinc-500">Loading…</div>;
  // Signed-out visitors to the front door see what Utsushi Manga is; any deeper link asks them to sign in.
  if (!account && location.pathname === '/') return <Navigate to="/welcome" replace />;
  if (!account) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  if (!STUDIO_ROLES.includes(account.role)) return <Navigate to="/reader" replace />;
  return <Outlet />;
};

/** The installed app's first start: until the models are here, every Studio page leads to Setup.
 *  Also tells the owner when a newer version is out. */
const AppGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const account = useStore((s) => s.account);
  const location = useLocation();
  const [needsSetup, setNeedsSetup] = useState(false);
  const [installedApp, setInstalledApp] = useState(false);
  const [noTranslator, setNoTranslator] = useState(false);
  const admin = account?.role === 'admin';
  useEffect(() => {
    if (!admin) return;
    api.getSetupStatus().then((s) => {
      setNeedsSetup(s.installed && !s.models.ready);
      setNoTranslator(s.installed && s.models.ready && !s.translator.reachable);
      setInstalledApp(s.installed);
    }).catch(() => undefined);
  }, [admin, location.pathname === '/setup']);
  useEffect(() => {
    const onSetup = (e: Event) => { if ((e as CustomEvent).detail?.modelsReady) setNeedsSetup(false); };
    window.addEventListener('utsushi:setup', onSetup);
    return () => window.removeEventListener('utsushi:setup', onSetup);
  }, []);
  if (needsSetup && location.pathname !== '/setup') return <Navigate to="/setup" replace />;
  return (
    <>
      {noTranslator && location.pathname !== '/setup' && (
        <p role="alert" className="bg-amber-500/15 px-4 py-2 text-center text-sm text-amber-100">
          No translator is ready, so chapters can't be translated.{' '}
          <Link to="/setup" className="font-semibold underline">Open Setup</Link>
        </p>
      )}
      {admin && installedApp && location.pathname !== '/setup' && <UpdateBanner />}
      {children}
    </>
  );
};

const AppShell: React.FC = () => {
  const location = useLocation();
  const account = useStore((s) => s.account);
  const loadAccount = useStore((s) => s.loadAccount);
  const loadProjects = useStore((s) => s.loadProjects);
  const sessionExpired = useStore((s) => s.sessionExpired);

  useEffect(() => {
    loadAccount();
    window.addEventListener('yomu:session-expired', sessionExpired);
    return () => window.removeEventListener('yomu:session-expired', sessionExpired);
  }, [loadAccount, sessionExpired]);

  useEffect(() => {
    if (account && STUDIO_ROLES.includes(account.role)) loadProjects();
  }, [account, loadProjects]);

  // The review screen needs every pixel, so it hides the navigation.
  const focused = location.pathname.startsWith('/review/') || location.pathname === '/setup';

  // The landing page is for the public website only: the app on someone's computer skips it.
  if (location.pathname === '/welcome') return import.meta.env.VITE_LANDING === '1' ? <Landing /> : <Navigate to="/login" replace />;
  if (location.pathname === '/login') return <LoginView />;
  if (location.pathname === '/set-password') return <SetPasswordView />;
  if (location.pathname === '/reader' || location.pathname.startsWith('/reader/')) {
    return (
      <>
        <Routes>
          <Route element={<ReaderLayout />}>
            <Route path="/reader" element={<ReaderHome />} />
            <Route path="/reader/:series" element={<ReaderSeries />} />
            <Route path="/reader/:series/:chapter" element={<ReaderChapter />} />
          </Route>
        </Routes>
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface selection:bg-primary/30 selection:text-white flex">
      {!focused && <Sidebar />}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <AppGate>
        <Routes>
          {/* Studio Workspace Routes */}
          <Route element={<RequireStudio />}>
            <Route path="/" element={<PageWrapper><Dashboard /></PageWrapper>} />
            <Route path="/project/:id" element={<PageWrapper><ProjectView /></PageWrapper>} />
            {/* The page editor stays dark in both modes, so lettering is judged against the art, not the chrome. */}
            <Route path="/review/:id" element={<PageWrapper><div data-theme="dark" className="flex min-h-screen flex-1 flex-col bg-surface-container-lowest text-on-surface"><ReviewView /></div></PageWrapper>} />
            <Route path="/glossary" element={<PageWrapper><GlossaryView /></PageWrapper>} />
            <Route path="/kanban" element={<PageWrapper><KanbanView /></PageWrapper>} />
            <Route path="/review-queue" element={<PageWrapper><ReviewQueueView /></PageWrapper>} />
            <Route path="/ab-harness" element={<PageWrapper><ABHarnessView /></PageWrapper>} />
            <Route path="/notifications" element={<PageWrapper><NotificationsView /></PageWrapper>} />
            <Route path="/settings" element={<PageWrapper><SettingsView /></PageWrapper>} />
            <Route path="/setup" element={<PageWrapper><SetupView /></PageWrapper>} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </AppGate>
      </div>
      {account && STUDIO_ROLES.includes(account.role) && <ToolWheel />}
      <ToastContainer />
      <ConfirmationModal />
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}
