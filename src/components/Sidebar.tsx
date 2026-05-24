import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Library, FolderOpen, Edit3, Share2, Compass, Cpu, HelpCircle, 
  ShieldCheck, Database, Layers, Key, BookOpen, Trophy, Calendar, Scroll, Sparkles, Paintbrush, Flame, GitCompare, Bell, Settings, Users 
} from 'lucide-react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { 
    addToast, activeProject, activeChapter, projects, chapters, 
    userMode, setUserMode, activeTheme, setActiveTheme, setCharacterDrawerOpen 
  } = useStore();
  
  const currentProjectId = activeProject?.id || (projects[0]?.id || '1');
  const currentChapterId = activeChapter?.id || (chapters[0]?.id || 'ch_364');

  // Dynamic Theme Colors
  const getThemeColors = (theme: 'ink' | 'neon' | 'volt') => {
    switch (theme) {
      case 'neon':
        return {
          bg: 'bg-[#00f0ff]',
          text: 'text-[#00f0ff]',
          border: 'border-[#00f0ff]',
          borderL: 'border-l-[#00f0ff]',
          badge: 'bg-[#00f0ff]/10 text-[#00f0ff] border-[#00f0ff]/20',
          shadow: 'shadow-[0_4px_12px_rgba(0,240,255,0.4)]',
          glow: 'shadow-[0_0_12px_rgba(0,240,255,0.25)]'
        };
      case 'volt':
        return {
          bg: 'bg-[#d6ff00]',
          text: 'text-[#d6ff00]',
          border: 'border-[#d6ff00]',
          borderL: 'border-l-[#d6ff00]',
          badge: 'bg-[#d6ff00]/10 text-[#d6ff00] border-[#d6ff00]/20',
          shadow: 'shadow-[0_4px_12px_rgba(214,255,0,0.4)]',
          glow: 'shadow-[0_0_12px_rgba(214,255,0,0.25)]'
        };
      default: // ink
        return {
          bg: 'bg-[#e8283c]',
          text: 'text-[#e8283c]',
          border: 'border-[#e8283c]',
          borderL: 'border-l-[#e8283c]',
          badge: 'bg-[#e8283c]/10 text-[#e8283c] border-[#e8283c]/20',
          shadow: 'shadow-[0_4px_12px_rgba(232,40,60,0.4)]',
          glow: 'shadow-[0_0_12px_rgba(232,40,60,0.25)]'
        };
    }
  };

  const currentColors = getThemeColors(activeTheme);

  const handleModeSwitch = (mode: 'studio' | 'reader') => {
    setUserMode(mode);
    addToast('success', `${mode.toUpperCase()} ACTIVE`, `Successfully toggled YOMU workspace view mode.`);
    if (mode === 'studio') {
      navigate('/');
    } else {
      navigate('/reader/discover');
    }
  };

  const handleToggleTheme = () => {
    const themes: ('ink' | 'neon' | 'volt')[] = ['ink', 'neon', 'volt'];
    const nextIdx = (themes.indexOf(activeTheme) + 1) % themes.length;
    const nextTheme = themes[nextIdx];
    setActiveTheme(nextTheme);
    addToast('info', `Theme: ${nextTheme.toUpperCase()}`, `Design token color scheme shifted to ${nextTheme.toUpperCase()}`);
  };

  interface SidebarItem {
    id: string;
    label: string;
    icon: React.ComponentType<any>;
    path: string;
    badge?: string;
    highlightBadge?: boolean;
  }

  // Sidebar Workspace Lists compiled based on userMode
  const studioItems: SidebarItem[] = [
    { id: 'library', label: 'Library', icon: Library, path: '/', badge: String(projects.length || 6) },
    { id: 'project', label: 'Project Info', icon: FolderOpen, path: `/project/${currentProjectId}` },
    { id: 'review', label: 'Review Canvas', icon: Edit3, path: `/review/${currentChapterId}`, badge: '184', highlightBadge: true },
    { id: 'kanban', label: 'Kanban Board', icon: Layers, path: '/kanban', badge: 'NEW', highlightBadge: true },
    { id: 'abharness', label: 'A/B Evaluation', icon: GitCompare, path: '/ab-harness', badge: 'A/B', highlightBadge: true },
    { id: 'notifications', label: 'Inbox Feed', icon: Bell, path: '/notifications', badge: '3', highlightBadge: true },
    { id: 'settings', label: 'Workspace Settings', icon: Settings, path: '/settings' },
    { id: 'export', label: 'Export Block', icon: Share2, path: `/export/${currentChapterId}`, badge: '2' },
    { id: 'glossary', label: 'Term Glossary', icon: Compass, path: '/glossary' },
    { id: 'labs', label: 'YOMU. Labs', icon: Cpu, path: '/labs', badge: 'LABS', highlightBadge: true }
  ];

  const readerItems: SidebarItem[] = [
    { id: 'discover', label: 'Discover Shelf', icon: Compass, path: '/reader/discover' },
    { id: 'read', label: 'Active Reader', icon: BookOpen, path: '/reader/read/ch_364' },
    { id: 'bookshelf', label: 'My Bookshelf', icon: Scroll, path: '/reader/bookshelf' },
    { id: 'leaderboard', label: 'Team Leaderboard', icon: Trophy, path: '/reader/leaderboard' },
    { id: 'drops', label: 'Weekly Drops', icon: Calendar, path: '/reader/drops' },
    { id: 'settings', label: 'Workspace Settings', icon: Settings, path: '/settings' },
    { id: 'manifesto', label: 'Manifesto', icon: Sparkles, path: '/reader/manifesto' },
    { id: 'api', label: 'OpenAPI Docs', icon: Database, path: '/reader/api' }
  ];

  const sidebarItems = userMode === 'studio' ? studioItems : readerItems;

  const pipelineStatus = [
    { name: 'DETECT', engine: 'YOLO-v8', active: true },
    { name: 'OCR', engine: 'PP-OCRv4', active: true },
    { name: 'XLATE', engine: 'GEMMA-9B', active: true },
    { name: 'INPAINT', engine: 'LaMa', active: true },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full flex flex-col pt-6 pb-4 bg-[#0a0a0a] w-64 border-r border-[#1a1a1a] z-50 text-white font-sans select-none">
      
      {/* Brand Header */}
      <div 
        onClick={() => handleModeSwitch(userMode === 'studio' ? 'reader' : 'studio')}
        className="px-6 mb-4 flex items-center gap-3 cursor-pointer group"
      >
        <div className={cn(
          "w-9 h-9 flex items-center justify-center font-manga text-2xl font-black text-white shrink-0 transition-transform group-hover:scale-105 active:scale-95",
          currentColors.bg,
          currentColors.shadow
        )}>
          YO
        </div>
        <div className="flex flex-col select-none">
          <h1 className="text-xl font-black tracking-tighter text-white font-sans flex items-center gap-1 leading-none">
            YOMU<span className={currentColors.text}>.</span>
          </h1>
          <p className={cn("text-[8px] uppercase tracking-[0.2em] font-black leading-none mt-1", currentColors.text)}>
            {userMode === 'studio' ? 'COGNITIVE STUDIO' : 'PUBLIC PROD'}
          </p>
        </div>
      </div>

      {/* Two-Headed Dual Persona Controller Swapper */}
      <div className="px-4 mb-6">
        <div className="bg-[#0f0f0f] border border-neutral-900 rounded-sm p-1.5 flex gap-1 font-mono text-[9px] font-black uppercase">
          <button 
            id="sidebar-mode-studio"
            onClick={() => handleModeSwitch('studio')}
            className={cn(
              "flex-1 text-center py-1.5 rounded-xs transition-colors",
              userMode === 'studio' 
                ? `${currentColors.bg} text-black font-black ${currentColors.glow}`
                : "text-neutral-500 hover:text-white hover:bg-neutral-950"
            )}
          >
            STUDIO
          </button>
          <button 
            id="sidebar-mode-reader"
            onClick={() => handleModeSwitch('reader')}
            className={cn(
              "flex-1 text-center py-1.5 rounded-xs transition-colors",
              userMode === 'reader' 
                ? `${currentColors.bg} text-black font-black ${currentColors.glow}`
                : "text-neutral-500 hover:text-white hover:bg-neutral-950"
            )}
          >
            READER
          </button>
        </div>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-6 scrollbar-thin scrollbar-thumb-zinc-800">
        
        {/* Navigation Core */}
        <div>
          <h2 className="px-3 text-[9px] font-black uppercase tracking-[0.25em] text-neutral-500 mb-2 font-mono">
            {userMode === 'studio' ? 'Studio Actions' : 'Public Pages'}
          </h2>
          <nav className="space-y-0.5">
            {sidebarItems.map((item) => {
              const isActive = (item.id === 'library' && location.pathname === '/') || 
                               (item.id !== 'library' && location.pathname === item.path);
              return (
                <Link
                  key={item.id}
                  id={`sidebar-link-${item.id}`}
                  to={item.path}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 transition-all duration-150 rounded-xs active:scale-[0.98] group/item",
                    isActive
                      ? `${currentColors.text} font-bold bg-[#1a1a1a] border-l-2 ${currentColors.borderL}`
                      : "text-neutral-400 hover:text-white hover:bg-neutral-950"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <item.icon size={16} className={cn(
                      "transition-colors",
                      isActive ? currentColors.text : "text-neutral-500 group-hover/item:text-neutral-300"
                    )} />
                    <span className="text-xs uppercase tracking-wider font-extrabold">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={cn(
                      "text-[9px] font-black font-mono px-1.5 py-0.5 rounded-xs shrink-0",
                      item.highlightBadge 
                        ? currentColors.badge 
                        : "bg-neutral-900 text-neutral-500"
                    )}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Style selection tools (INK / NEON / VOLT) */}
        <div>
          <h2 className="px-3 text-[9px] font-black uppercase tracking-[0.25em] text-neutral-500 mb-2 font-mono">
            Appearance
          </h2>
          <button
            id="sidebar-btn-theme"
            onClick={handleToggleTheme}
            className="w-full flex items-center justify-between px-3 py-2 text-neutral-400 hover:text-white hover:bg-neutral-950 transition-all rounded-xs text-left group/res"
          >
            <div className="flex items-center gap-3">
              <Paintbrush size={16} className="text-neutral-500 group-hover/res:text-neutral-300" />
              <span className="text-xs uppercase tracking-wider font-bold">Theme Style</span>
            </div>
            <span className={cn("text-[9px] font-mono font-black border px-1.5 py-0.5 uppercase tracking-wide rounded-xs shrink-0 bg-neutral-900 border-neutral-950", currentColors.text)}>
              {activeTheme}
            </span>
          </button>
        </div>

        {/* Cognitive translation character roster config */}
        <div>
          <h2 className="px-3 text-[9px] font-black uppercase tracking-[0.25em] text-neutral-500 mb-2 font-mono">
            Project Actors
          </h2>
          <button
            id="sidebar-btn-character-roster"
            onClick={() => {
              setCharacterDrawerOpen(true);
              addToast('info', 'Voice Profiles Initialized', 'Opening character synthesis roster drawer.');
            }}
            className="w-full flex items-center justify-between px-3 py-2 text-neutral-400 hover:text-white hover:bg-neutral-950 transition-all rounded-xs text-left group/cast cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Users size={16} className="text-neutral-500 group-hover/cast:text-neutral-300" />
              <span className="text-xs uppercase tracking-wider font-bold">Active Roster</span>
            </div>
            <span className="text-[9px] font-mono font-black border px-1.5 py-0.5 uppercase tracking-wide rounded-xs shrink-0 bg-neutral-900 border-neutral-950 text-neutral-500 group-hover/cast:text-white">
              4 CASTS
            </span>
          </button>
        </div>

        {/* ML Status or Reader health reports */}
        <div className="bg-[#0f0f0f] border border-neutral-900 rounded-sm p-3 mx-1">
          <div className="flex justify-between items-center mb-2 pb-1 border-b border-neutral-900">
            <h2 className="text-[8px] font-black uppercase tracking-wider text-neutral-400">
              {userMode === 'studio' ? 'Pipeline Status' : 'Reader Traffic'}
            </h2>
            <span className="flex h-1.5 w-1.5 relative">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-emerald-400`}></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
            </span>
          </div>
          {userMode === 'studio' ? (
            <div className="space-y-1.5">
              {pipelineStatus.map((step) => (
                <div key={step.name} className="flex justify-between items-center text-[10px] font-mono">
                  <span className="text-neutral-500 font-bold">{step.name}</span>
                  <span className="text-[#a3a3a3] font-black">{step.engine}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-1 font-mono text-[9.5px]">
              <div className="flex justify-between">
                <span className="text-neutral-500">ACTIVE:</span>
                <span className="text-white font-black">2.4K FANS</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">CDN RETR:</span>
                <span className="text-emerald-500 font-black">100% OK</span>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Editor Profile Footer */}
      <div className="mt-auto px-4 pt-4 border-t border-[#1a1a1a]">
        <div 
          onClick={() => addToast('info', 'Editor Statistics', 'Lead Editor: Chanakya B. | 24,500 words translated')}
          className="flex items-center gap-3 p-2 bg-[#0d0d0d] rounded-sm hover:bg-[#121212] border border-transparent hover:border-neutral-900 transition-all cursor-pointer group"
        >
          <div className={cn(
            "w-8 h-8 rounded-xs flex items-center justify-center font-bold text-xs text-black shrink-0 select-none shadow-xl",
            currentColors.bg
          )}>
            CB
          </div>
          <div className="overflow-hidden">
            <p className="text-[11px] font-black text-white truncate hover:text-[#e8283c] transition-colors leading-tight">
              Chanakya B.
            </p>
            <p className={cn("text-[8px] font-black uppercase tracking-wider leading-none mt-0.5", currentColors.text)}>
              {userMode === 'studio' ? 'Lead Editor' : 'Rank #3 Fan'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
