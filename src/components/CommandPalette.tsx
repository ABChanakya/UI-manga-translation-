import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Search, Play, Command, ArrowRight, CornerDownLeft, Sparkles, Check, 
  Settings, Folder, Palette, Eye, Library, Keyboard, Zap, RefreshCw, AlertCircle, Layers, GitCompare, Bell, Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';

interface CommandItem {
  id: string;
  title: string;
  category: 'NAVIGATION' | 'BULK ACTIONS' | 'CONTEXT CONTROLS' | 'PRESET UTILS';
  shortcut?: string[];
  icon: React.ReactNode;
  action: (navigate: ReturnType<typeof useNavigate>, store: any) => void;
  statusInfo?: string;
}

export const CommandPalette: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const store = useStore();
  const { isCommandPaletteOpen, setCommandPaletteOpen, addToast } = store;

  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Toggle open/close with keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!isCommandPaletteOpen);
      } else if (e.key === 'Escape' && isCommandPaletteOpen) {
        e.preventDefault();
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen, setCommandPaletteOpen]);

  // Reset index when search term changes or palette opens
  useEffect(() => {
    setSelectedIndex(0);
    if (isCommandPaletteOpen) {
      setSearch('');
    }
  }, [search, isCommandPaletteOpen]);

  // Scroll active item into view
  useEffect(() => {
    if (scrollContainerRef.current) {
      const activeEl = scrollContainerRef.current.querySelector('[data-selected="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  if (!isCommandPaletteOpen) return null;

  // Compile list of commands based on current state & location
  const isReviewPage = location.pathname.startsWith('/review');
  const isProjectPage = location.pathname.startsWith('/project');
  const isGlossaryPage = location.pathname === '/glossary';
  const isExportPage = location.pathname.startsWith('/export');

  const commands: CommandItem[] = [
    // NAVIGATION
    {
      id: 'nav-dashboard',
      title: 'Go to Library Dashboard',
      category: 'NAVIGATION',
      shortcut: ['G', 'L'],
      icon: <Library size={13} />,
      action: (nav) => nav('/')
    },
    {
      id: 'nav-kanban',
      title: 'Go to Kanban pipeline Board',
      category: 'NAVIGATION',
      shortcut: ['G', 'K'],
      icon: <Layers size={13} />,
      action: (nav) => nav('/kanban')
    },
    {
      id: 'nav-abharness',
      title: 'Go to A/B Engine Evaluation Harness',
      category: 'NAVIGATION',
      shortcut: ['G', 'A'],
      icon: <GitCompare size={13} />,
      action: (nav) => nav('/ab-harness')
    },
    {
      id: 'nav-notifications',
      title: 'Go to Notifications Inbox',
      category: 'NAVIGATION',
      shortcut: ['G', 'N'],
      icon: <Bell size={13} />,
      action: (nav) => nav('/notifications')
    },
    {
      id: 'nav-settings',
      title: 'Go to Workspace Settings Panel',
      category: 'NAVIGATION',
      shortcut: ['G', 'W'],
      icon: <Settings size={13} />,
      action: (nav) => nav('/settings')
    },
    {
      id: 'nav-glossary',
      title: 'Go to Translation Glossary',
      category: 'NAVIGATION',
      shortcut: ['G', 'G'],
      icon: <Folder size={13} />,
      action: (nav) => nav('/glossary')
    },
    {
      id: 'nav-labs',
      title: 'Go to Sandbox & Labs',
      category: 'NAVIGATION',
      shortcut: ['G', 'S'],
      icon: <Sparkles size={13} />,
      action: (nav) => nav('/labs')
    },
    {
      id: 'nav-reader-discover',
      title: 'Go to Public Reader Portal',
      category: 'NAVIGATION',
      shortcut: ['G', 'R'],
      icon: <Play size={13} />,
      action: (nav) => {
        store.setUserMode('reader');
        nav('/reader/discover');
      }
    },
    {
      id: 'nav-bookshelf',
      title: 'Go to My Bookshelf',
      category: 'NAVIGATION',
      icon: <Folder size={13} />,
      action: (nav) => {
        store.setUserMode('reader');
        nav('/reader/bookshelf');
      }
    },
    {
      id: 'nav-drops',
      title: 'Go to Weekly Drops Calendar',
      category: 'NAVIGATION',
      icon: <Folder size={13} />,
      action: (nav) => {
        store.setUserMode('reader');
        nav('/reader/drops');
      }
    },
    {
      id: 'nav-leaderboard',
      title: 'View Fan Translation Leaderboard',
      category: 'NAVIGATION',
      icon: <Folder size={13} />,
      action: (nav) => {
        store.setUserMode('reader');
        nav('/reader/leaderboard');
      }
    },
    {
      id: 'nav-manifesto',
      title: 'Read the YOMU Manifesto',
      category: 'NAVIGATION',
      icon: <Settings size={13} />,
      action: (nav) => {
        store.setUserMode('reader');
        nav('/reader/manifesto');
      }
    },

    // BULK ACTIONS
    {
      id: 'bulk-accept-high',
      title: 'Accept All High-Confidence Bubbles',
      category: 'BULK ACTIONS',
      shortcut: ['A', 'C'],
      icon: <Check size={13} className="text-[#e8283c]" />,
      action: (nav, s) => {
        const eligible = s.bubbles.filter((b: any) => b.confidence >= 85 && b.status !== 'ok');
        if (eligible.length === 0) {
          addToast('info', 'Bulk Process', 'No pending bubbles fit confidence thresholds (OCR >= 85%).');
          return;
        }
        const updated = s.bubbles.map((b: any) => 
          b.confidence >= 85 ? { ...b, status: 'ok' as const } : b
        );
        s.setBubbles(updated);
        addToast('success', 'Bulk Action Complete', `Accepted ${eligible.length} bubbles with high confidence metrics.`);
      },
      statusInfo: 'Confidence >= 85%'
    },
    {
      id: 'bulk-accept-all',
      title: 'Accept All Bubbles in Chapter',
      category: 'BULK ACTIONS',
      icon: <Check size={13} />,
      action: (nav, s) => {
        const updated = s.bubbles.map((b: any) => ({ ...b, status: 'ok' as const }));
        s.setBubbles(updated);
        addToast('success', 'Bulk Complete', 'Approved all translation points for the current project context.');
      }
    },
    {
      id: 'bulk-restore-raw',
      title: 'Reset All Bubbles to Raw Source JP',
      category: 'BULK ACTIONS',
      icon: <RefreshCw size={13} />,
      action: (nav, s) => {
        const updated = s.bubbles.map((b: any) => ({ ...b, translation: b.sourceText, status: 'active' as const }));
        s.setBubbles(updated);
        addToast('info', 'Corpus Reset', 'All text elements reverted to Japanese raw OCR sources.');
      }
    },
    {
      id: 'action-cycle-theme',
      title: 'Cycle Theme Color Preset',
      category: 'PRESET UTILS',
      shortcut: ['T', 'H'],
      icon: <Palette size={13} />,
      action: (nav, s) => {
        const themes: ('ink' | 'neon' | 'volt')[] = ['ink', 'neon', 'volt'];
        const currentIdx = themes.indexOf(s.activeTheme);
        const nextTheme = themes[(currentIdx + 1) % themes.length];
        s.setActiveTheme(nextTheme);
        addToast('success', 'Theme Modified', `Visual matrix switched to ${nextTheme.toUpperCase()} render pipelines.`);
      },
      statusInfo: `Current: ${store.activeTheme.toUpperCase()}`
    },
    {
      id: 'action-toggle-persona',
      title: 'Switch User Workspace / Reader Persona',
      category: 'PRESET UTILS',
      shortcut: ['P', 'M'],
      icon: <Settings size={13} />,
      action: (nav, s) => {
        const nextMode = s.userMode === 'studio' ? 'reader' : 'studio';
        s.setUserMode(nextMode);
        if (nextMode === 'reader') {
          nav('/reader/discover');
        } else {
          nav('/');
        }
        addToast('info', 'Persona Shift', `Switched application controls to ${nextMode === 'studio' ? 'STUDIO WORKSPACE' : 'READER INTERFACE'}.`);
      },
      statusInfo: `Now: ${store.userMode.toUpperCase()}`
    },
    {
      id: 'action-open-character-roster',
      title: 'Open Character Cast Voice Drawer (Active Setup)',
      category: 'PRESET UTILS',
      shortcut: ['C', 'V'],
      icon: <Users size={13} />,
      action: (nav, s) => {
        s.setCharacterDrawerOpen(true);
        addToast('info', 'Voice Roster Loaded', 'Opening character synthesis roster drawer.');
      }
    },
    {
      id: 'action-restart-tour',
      title: 'Restart Workspace Onboarding Walkthrough Guide',
      category: 'PRESET UTILS',
      shortcut: ['T', 'G'],
      icon: <Sparkles size={13} />,
      action: (nav, s) => {
        s.setTourActive(true);
        addToast('info', 'Onboarding Initialized', 'Launching the 6-step workspace walk-through tour.');
      }
    },

    // CONTEXTUAL ACTIONS: REVIEW
    ...(isReviewPage ? [
      {
        id: 'review-next-bubble',
        title: 'Jump to Next Pending OCR Bubble',
        category: 'CONTEXT CONTROLS' as const,
        shortcut: ['N'],
        icon: <ArrowRight size={13} />,
        action: (nav, s) => {
          const currentIndex = s.bubbles.findIndex((b: any) => b.id === s.activeBubbleId);
          const nextPending = s.bubbles.find((b: any, index: number) => index > currentIndex && b.status !== 'ok')
            || s.bubbles.find((b: any) => b.status !== 'ok');

          if (nextPending) {
            s.setActiveBubbleId(nextPending.id);
            addToast('info', 'Active Focus', `Focused next pending bubble #${nextPending.id}`);
          } else {
            addToast('success', 'Verified Done', 'All bubbles verified successfully.');
          }
        }
      },
      {
        id: 'review-approve-active',
        title: 'Approve Current Focused Bubble',
        category: 'CONTEXT CONTROLS' as const,
        shortcut: ['SPACE'],
        icon: <Check size={13} />,
        action: (nav, s) => {
          if (s.activeBubbleId) {
            s.updateBubble(s.activeBubbleId, { status: 'ok' });
            addToast('success', 'Bubble Approved', `Bubble #${s.activeBubbleId} marked as ready.`);
          } else {
            addToast('error', 'Select required', 'Select a text bubble to approve.');
          }
        }
      },
      {
        id: 'review-set-view-inpainted',
        title: 'View Mode: Switch to Inpainted Canvas',
        category: 'CONTEXT CONTROLS' as const,
        icon: <Eye size={13} />,
        action: (nav, s) => {
          s.setViewMode('inpainted');
          addToast('info', 'Viewer Mode', 'Canvas rendering updated to pre-inpainted graphics.');
        }
      },
      {
        id: 'review-set-view-final',
        title: 'View Mode: Switch to Final Lettered Canvas',
        category: 'CONTEXT CONTROLS' as const,
        icon: <Eye size={13} />,
        action: (nav, s) => {
          s.setViewMode('final');
          addToast('info', 'Viewer Mode', 'Canvas rendering updated to final typeset letters.');
        }
      }
    ] : []),

    // CONTEXTUAL ACTIONS: GLOSSARY
    ...(isGlossaryPage ? [
      {
        id: 'glossary-trigger-binding',
        title: 'Verify Word Maps in Database',
        category: 'CONTEXT CONTROLS' as const,
        icon: <Zap size={13} />,
        action: (nav, s) => {
          addToast('success', 'Glossary Synced', 'Verified direct Japanese text maps matched properly against Gemma translator pipelines.');
        }
      }
    ] : []),

    // CONTEXTUAL ACTIONS: PROJECT LIST
    ...(isProjectPage ? [
      {
        id: 'project-stream-fake',
        title: 'Trigger Manga Processing Pipe Run',
        category: 'CONTEXT CONTROLS' as const,
        icon: <Play size={13} />,
        action: (nav, s) => {
          addToast('info', 'AIDA Processing', 'Starting mock pipeline compilation run for Berserk vol. 42 page segment...');
        }
      }
    ] : []),

    // CONTEXTUAL ACTIONS: EXPORT PRESETS
    ...(isExportPage ? [
      {
        id: 'export-trigger-psd',
        title: 'Execute PSD Layer Compilation',
        category: 'CONTEXT CONTROLS' as const,
        icon: <RefreshCw size={13} />,
        action: (nav, s) => {
          addToast('success', 'Queue Compiled', 'Export compiler dispatched successfully to PSD format.');
        }
      }
    ] : [])
  ];

  // Filter commands based on search text
  const filteredCommands = commands.filter(cmd => 
    cmd.title.toLowerCase().includes(search.toLowerCase()) ||
    cmd.category.toLowerCase().includes(search.toLowerCase())
  );

  // Keyboard navigation inside menu
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % filteredCommands.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredCommands.length) % filteredCommands.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        executeCommand(filteredCommands[selectedIndex]);
      }
    }
  };

  const executeCommand = (cmd: CommandItem) => {
    cmd.action(navigate, store);
    setCommandPaletteOpen(false);
  };

  // Group commands by category
  const categories: { [key: string]: CommandItem[] } = {};
  filteredCommands.forEach(cmd => {
    if (!categories[cmd.category]) {
      categories[cmd.category] = [];
    }
    categories[cmd.category].push(cmd);
  });

  // Flat list index mapped back from grouped items
  let itemCounter = 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-[15vh]">
        {/* Backdrop overlay */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setCommandPaletteOpen(false)}
          className="fixed inset-0 bg-[#020202]/85 backdrop-blur-xs"
          id="command-palette-backdrop"
        />

        {/* Search Panel Box */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.97, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: -10 }}
          transition={{ duration: 0.12 }}
          className="relative w-full max-w-xl bg-[#090909] border border-neutral-800 text-white shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden font-sans rounded-xs"
          onKeyDown={handleKeyDown}
          id="command-palette-dialog"
        >
          {/* Halftone texture accent */}
          <div className="absolute inset-0 halftone-grid opacity-[0.03] pointer-events-none" />

          {/* Search Header Input bar */}
          <div className="flex items-center px-4 py-3.5 border-b border-neutral-900 gap-3">
            <Search size={16} className="text-neutral-500 shrink-0" />
            <input 
              autoFocus
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Type a command, action, jump to screen, cycle theme..."
              className="flex-grow bg-transparent text-sm text-white placeholder-neutral-600 outline-none uppercase tracking-wider font-mono font-bold"
              id="command-palette-search-input"
            />
            <div className="flex items-center gap-1">
              <span className="text-[9px] font-mono text-neutral-600 bg-neutral-950 px-1.5 py-0.5 border border-neutral-900 rounded-2xs">ESC TO CLOSE</span>
            </div>
          </div>

          {/* Navigation/Actions List */}
          <div 
            ref={scrollContainerRef}
            className="max-h-[380px] overflow-y-auto overflow-x-hidden py-2"
          >
            {filteredCommands.length === 0 ? (
              <div className="p-8 text-center text-xs text-neutral-600 font-mono flex flex-col items-center gap-2">
                <AlertCircle size={20} className="text-[#e8283c] animate-pulse" />
                <span className="uppercase tracking-widest font-black">NO MATCHING TRANSLATION ACTIONS FOUND</span>
                <p className="text-[10px] text-neutral-700 max-w-xs mt-1">Try searching for simple parameters like "Accept", "Glossary", "Theme", or "Reader"</p>
              </div>
            ) : (
              Object.keys(categories).map((cat) => (
                <div key={cat} className="space-y-1">
                  <div className="text-[8px] font-mono font-black text-neutral-500 px-4 py-1.5 uppercase tracking-widest bg-neutral-950/20">
                    {cat}
                  </div>
                  {categories[cat].map((cmd) => {
                    const flatIdx = filteredCommands.findIndex(c => c.id === cmd.id);
                    const isSelected = selectedIndex === flatIdx;
                    
                    return (
                      <div 
                        key={cmd.id}
                        data-selected={isSelected}
                        onClick={() => executeCommand(cmd)}
                        className={cn(
                          "flex items-center justify-between px-4 py-2.5 cursor-pointer transition-all border-l-2 select-none",
                          isSelected 
                            ? "bg-neutral-900 border-[#e8283c] text-white" 
                            : "bg-transparent border-transparent text-neutral-400 hover:text-white hover:bg-[#111]"
                        )}
                        id={`command-item-${cmd.id}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={cn(
                            "p-1 rounded-2xs flex items-center justify-center shrink-0",
                            isSelected ? "bg-[#e8283c]/10 text-[#e8283c]" : "bg-[#141414] text-neutral-500"
                          )}>
                            {cmd.icon}
                          </span>
                          <div className="truncate">
                            <span className="text-[11px] font-bold uppercase tracking-wide font-sans block leading-none">{cmd.title}</span>
                            {cmd.statusInfo && (
                              <span className="text-[8px] font-mono text-neutral-600 block mt-1 uppercase font-semibold">{cmd.statusInfo}</span>
                            )}
                          </div>
                        </div>

                        {/* Shortcuts badge or indicator */}
                        <div className="flex items-center gap-1.5 shrink-0 pl-4">
                          {cmd.shortcut ? (
                            <div className="flex items-center gap-1">
                              {cmd.shortcut.map((key, kIdx) => (
                                <kbd 
                                  key={kIdx}
                                  className={cn(
                                    "text-[8px] font-mono rounded-2xs px-1.5 py-0.5 border select-none",
                                    isSelected 
                                      ? "bg-neutral-950 border-neutral-700 text-white" 
                                      : "bg-[#141414] border-neutral-900 text-neutral-500"
                                  )}
                                >
                                  {key}
                                </kbd>
                              ))}
                            </div>
                          ) : (
                            isSelected && (
                              <span className="text-neutral-600 font-mono text-[9px] flex items-center gap-1 animate-pulse">
                                <CornerDownLeft size={8} /> Enter
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Prompt footer info */}
          <div className="bg-neutral-950/80 border-t border-neutral-900 px-4 py-2.5 flex justify-between items-center text-[8px] font-mono text-neutral-500 font-bold uppercase select-none">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1"><Keyboard size={10} /> <b className="text-[#e8283c]">↑↓</b> navigate</span>
              <span className="flex items-center gap-1"><CornerDownLeft size={10} /> <b className="text-white">enter</b> to execute</span>
              <span className="flex items-center gap-1"><Command size={10} /> <b className="text-zinc-300">esc</b> exit</span>
            </div>
            <div>
              <span>YOMU.POWER_TOOLS v1.2</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
