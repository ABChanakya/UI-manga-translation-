import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Bell, Command } from 'lucide-react';
import { cn } from '../lib/utils';
import { useStore } from '../lib/store';

export const TopNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast, showModal, hideModal, activeProject, activeTheme, userMode, setCommandPaletteOpen } = useStore();

  const getThemeHighlight = (theme: 'ink' | 'neon' | 'volt') => {
    switch (theme) {
      case 'neon':
        return {
          text: 'text-[#00f0ff]',
          bg: 'bg-[#00f0ff]',
          bgHover: 'hover:bg-[#00d0eb]',
          borderFocus: 'focus:border-[#00f0ff]',
          shadow: 'shadow-[0_2px_8px_rgba(0,240,255,0.3)]',
          placeholder: 'group-focus-within:text-[#00f0ff]'
        };
      case 'volt':
        return {
          text: 'text-[#d6ff00]',
          bg: 'bg-[#d6ff00]',
          bgHover: 'hover:bg-[#beff00]',
          borderFocus: 'focus:border-[#d6ff00]',
          shadow: 'shadow-[0_2px_8px_rgba(214,255,0,0.3)]',
          placeholder: 'group-focus-within:text-[#d6ff00]'
        };
      default: // ink
        return {
          text: 'text-[#e8283c]',
          bg: 'bg-[#e8283c]',
          bgHover: 'hover:bg-[#91101e]',
          borderFocus: 'focus:border-[#e8283c]',
          shadow: 'shadow-[0_2px_8px_rgba(232,40,60,0.3)]',
          placeholder: 'group-focus-within:text-[#e8283c]'
        };
    }
  };

  const currentColors = getThemeHighlight(activeTheme);

  let currentPageName = 'Library';
  let currentPageIndex = '01 / 42';

  if (location.pathname.startsWith('/project')) {
    currentPageName = 'Project';
    currentPageIndex = '02 / 42';
  } else if (location.pathname.startsWith('/review')) {
    currentPageName = 'Review';
    currentPageIndex = '03 / 42';
  } else if (location.pathname.startsWith('/export')) {
    currentPageName = 'Export';
    currentPageIndex = '04 / 42';
  } else if (location.pathname.startsWith('/glossary')) {
    currentPageName = 'Glossary';
    currentPageIndex = '05 / 42';
  } else if (location.pathname.startsWith('/labs')) {
    currentPageName = 'Labs & Sandbox';
    currentPageIndex = '06 / 42';
  } else if (location.pathname.includes('/reader/discover')) {
    currentPageName = 'Reader Discover';
    currentPageIndex = '10 / 42';
  } else if (location.pathname.includes('/reader/series')) {
    currentPageName = 'Reader Series';
    currentPageIndex = '11 / 42';
  } else if (location.pathname.includes('/reader/read')) {
    currentPageName = 'Reader View';
    currentPageIndex = '12 / 42';
  } else if (location.pathname.includes('/reader/bookshelf')) {
    currentPageName = 'My Bookshelf';
    currentPageIndex = '13 / 42';
  } else if (location.pathname.includes('/reader/leaderboard')) {
    currentPageName = 'Leaderboard';
    currentPageIndex = '14 / 42';
  } else if (location.pathname.includes('/reader/drops')) {
    currentPageName = 'Drops Calendar';
    currentPageIndex = '15 / 42';
  } else if (location.pathname.includes('/reader/manifesto')) {
    currentPageName = 'Manifesto';
    currentPageIndex = '16 / 42';
  } else if (location.pathname.includes('/reader/api')) {
    currentPageName = 'OpenAPI Docs';
    currentPageIndex = '17 / 42';
  }

  const handleCommit = () => {
    showModal({
      title: 'Commit Changes',
      message: 'You are about to bundle and commit all verified text regions to the production pipeline. This will rebuild the inpainted manga pages with the corrected letters.',
      confirmLabel: 'Commit to Reader',
      cancelLabel: 'Keep Reviewing',
      onConfirm: () => {
        addToast('success', 'Changes Committed', ' Mapped panels synchronized with CDN successfully.');
        hideModal();
      }
    });
  };

  const handleNotification = () => {
    addToast('info', 'Webhook Stream', 'Pipeline reports 100% OCR confidence across the general corpus.');
  };

  return (
    <header className="fixed top-0 right-0 left-64 z-40 bg-[#0a0a0a] flex flex-col h-14 border-b border-[#1a1a1a] font-mono select-none">
      {/* Workbook Style Bar */}
      <div className="flex justify-between items-center px-6 h-full text-[10px] tracking-wider text-neutral-400 font-extrabold font-mono uppercase">
        <div className="flex items-center gap-2">
          <span className="text-white font-black hover:text-[#e8283c] cursor-pointer" onClick={() => navigate(userMode === 'studio' ? '/' : '/reader/discover')}>
            YOMU.
          </span>
          <span className="text-neutral-700 font-normal">•</span>
          <span className="text-neutral-500">{userMode === 'studio' ? 'ADMIN SURFACES' : 'PUBLIC SITE'}</span>
          <span className="text-neutral-700 font-normal">•</span>
          <span className={cn(currentColors.text, "font-black")}>{currentPageName}</span>
          {activeProject && userMode === 'studio' && currentPageName !== 'Library' && (
            <>
              <span className="text-neutral-700 font-normal">•</span>
              <span className="text-neutral-300">{activeProject.title}</span>
            </>
          )}
        </div>

        {/* Action controls integrated into workbook row */}
        <div className="flex items-center gap-6">
          {/* Quick search */}
          <div 
            onClick={() => setCommandPaletteOpen(true)}
            className="relative group hidden sm:block cursor-pointer"
          >
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-600 group-hover:text-neutral-400 transition-colors" size={11} />
            <input
              readOnly
              className="bg-[#030303] border border-neutral-900 hover:border-neutral-700 text-[10px] text-zinc-400 placeholder:text-neutral-700 rounded-xs pl-7 pr-10 py-1.5 w-48 transition-all outline-none font-sans font-medium uppercase tracking-wider cursor-pointer select-none"
              placeholder="QUICK FIND..."
              type="text"
            />
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[8px] font-mono font-black text-neutral-600 bg-neutral-950 border border-neutral-900 rounded-xs px-1 py-0.5 select-none pointer-events-none">⌘K</span>
          </div>

          <div className="flex items-center gap-2 border-l border-neutral-900 pl-4">
            <button 
              onClick={handleNotification}
              title="System Stream"
              className="p-1 hover:bg-[#161616] text-neutral-500 hover:text-white rounded-xs transition-colors relative"
            >
              <Bell size={13} />
              <span className={cn("absolute top-1 right-1 w-1 h-1 rounded-full", currentColors.bg)}></span>
            </button>
            <button 
              onClick={() => setCommandPaletteOpen(true)}
              title="Open Command Palette (⌘K)"
              className="p-1 hover:bg-[#161616] text-neutral-500 hover:text-white rounded-xs transition-colors"
            >
              <Command size={13} />
            </button>
          </div>

          {userMode === 'studio' && (
            <button 
              onClick={handleCommit}
              className={cn(
                "text-black px-3 py-1 font-black text-[9px] uppercase tracking-widest transition-all rounded-xs shrink-0 active:scale-95 text-center",
                currentColors.bg,
                currentColors.bgHover,
                currentColors.shadow
              )}
            >
              Commit Changes
            </button>
          )}

          <span className="text-neutral-500 font-black tracking-normal border-l border-neutral-900 pl-4">
            {currentPageIndex}
          </span>
        </div>
      </div>
    </header>
  );
};
