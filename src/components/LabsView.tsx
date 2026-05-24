import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';
import { 
  Sparkles, Sliders, Volume2, Cpu, Check, Activity, RefreshCw, 
  Layers, ChevronRight, Play, Eye, RotateCcw, AlertCircle, FileCode, CheckCircle2,
  Calendar, Award, BookOpen, Scroll, Database, Trophy, AlertTriangle, HardDrive, Compass, Info,
  ExternalLink, Code
} from 'lucide-react';

/* ===========================================================================
   SHARED DESIGN PRIMITIVES & RETRO EFFECTS (FROM PDF SPECIFICATIONS)
   =========================================================================== */

interface HalftonePatternProps {
  id?: string;
  dotColor?: string;
  size?: number;
  dotSize?: number;
  opacity?: number;
}

export const HalftonePattern: React.FC<HalftonePatternProps> = ({ 
  id = 'ht', 
  dotColor = '#fff', 
  size = 8, 
  dotSize = 1.5, 
  opacity = 0.35 
}) => (
  <svg className="absolute w-0 h-0" aria-hidden="true">
    <defs>
      <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
        <circle cx={size / 2} cy={size / 2} r={dotSize} fill={dotColor} fillOpacity={opacity} />
      </pattern>
    </defs>
  </svg>
);

interface HalftoneBgProps {
  color?: string;
  size?: number;
  dotSize?: number;
  opacity?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const HalftoneBg: React.FC<HalftoneBgProps> = ({ 
  color = '#fff', 
  size = 6, 
  dotSize = 1, 
  opacity = 0.18, 
  className = '', 
  style = {} 
}) => {
  const patternId = React.useId();
  return (
    <div 
      className={cn("absolute inset-0 pointer-events-none select-none", className)}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'%3E%3Ccircle cx='${size/2}' cy='${size/2}' r='${dotSize}' fill='${encodeURIComponent(color)}' fill-opacity='${opacity}'/%3E%3C/svg%3E")`,
        ...style
      }}
    />
  );
};

interface ActionLinesProps {
  color?: string;
  opacity?: number;
  className?: string;
  count?: number;
}

export const ActionLines: React.FC<ActionLinesProps> = ({ 
  color = '#fff', 
  opacity = 0.06, 
  className = '', 
  count = 24 
}) => {
  const angleStep = 360 / count;
  return (
    <div className={cn("absolute inset-0 overflow-hidden pointer-events-none select-none", className)}>
      <svg className="w-full h-full" style={{ opacity }}>
        <defs>
          <radialGradient id="fade-radial" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="100%" stopColor={color} />
          </radialGradient>
        </defs>
        <g transform="translate(100, 100)" className="origin-center">
          {Array.from({ length: count }).map((_, i) => {
            const angle = i * angleStep;
            const x2 = 50 + 120 * Math.cos((angle * Math.PI) / 180);
            const y2 = 50 + 120 * Math.sin((angle * Math.PI) / 180);
            return (
              <line 
                key={i} 
                x1="50%" 
                y1="50%" 
                x2={`${x2}%`} 
                y2={`${y2}%`} 
                stroke={color} 
                strokeWidth={1.5} 
                strokeDasharray="4 8"
              />
            );
          })}
        </g>
        <rect width="100%" height="100%" fill="url(#fade-radial)" />
      </svg>
    </div>
  );
};

interface DiagonalStripesProps {
  color?: string;
  opacity?: number;
  className?: string;
  gap?: number;
  angle?: number;
}

export const DiagonalStripes: React.FC<DiagonalStripesProps> = ({ 
  color = '#fff', 
  opacity = 0.05, 
  className = '', 
  gap = 12, 
  angle = -45 
}) => (
  <div 
    className={cn("absolute inset-0 pointer-events-none select-none", className)}
    style={{
      backgroundImage: `repeating-linear-gradient(${angle}deg, transparent, transparent ${gap}px, ${color} ${gap}px, ${color} ${gap + 1.5}px)`,
      opacity
    }}
  />
);

interface InkPanelProps {
  children: React.ReactNode;
  variant?: 'ink' | 'neon' | 'volt';
  className?: string;
  title?: string;
}

export const InkPanel: React.FC<InkPanelProps> = ({ 
  children, 
  variant = 'ink', 
  className = '', 
  title 
}) => {
  const accentColor = variant === 'volt' ? '#d6ff00' : variant === 'neon' ? '#00f0ff' : '#e8283c';
  return (
    <div 
      className={cn("border border-neutral-900 bg-neutral-950/60 p-6 rounded-xs relative group overflow-hidden shadow-2xl transition-all duration-300", className)}
      style={{
        boxShadow: `inset 0 0 12px rgba(255,255,255,0.01), 2px 2px 20px rgba(0,0,0,0.6)`
      }}
    >
      {/* Dynamic corner bracket aesthetics */}
      <span className="absolute top-0 left-0 w-2 h-[1px] bg-neutral-800 group-hover:bg-neutral-600 transition-colors" />
      <span className="absolute top-0 left-0 w-[1px] h-2 bg-neutral-800 group-hover:bg-neutral-600 transition-colors" />
      <span className="absolute top-0 right-0 w-2 h-[1px] bg-neutral-800 group-hover:bg-neutral-600 transition-colors" />
      <span className="absolute top-0 right-0 w-[1px] h-2 bg-neutral-800 group-hover:bg-neutral-600 transition-colors" />
      <span className="absolute bottom-0 left-0 w-2 h-[1px] bg-neutral-800 group-hover:bg-neutral-600 transition-colors" />
      <span className="absolute bottom-0 left-0 w-[1px] h-2 bg-neutral-800 group-hover:bg-neutral-600 transition-colors" />
      <span className="absolute bottom-0 right-0 w-2 h-[1px] bg-[#333] transition-colors" />
      <span className="absolute bottom-0 right-0 w-[1px] h-2 bg-[#333] transition-colors" />

      {title && (
        <div className="flex items-center justify-between border-b border-neutral-900 pb-3 mb-4">
          <h3 className="text-xs font-black uppercase tracking-wider font-sans text-neutral-200">
            {title}
          </h3>
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
        </div>
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
};

/* ===========================================================================
   YOMU LABS INTERACTIVE WORKSPACE
   =========================================================================== */
export const LabsView: React.FC = () => {
  const { addToast, activeTheme } = useStore();
  const [searchTerm, setSearchTerm] = useState('');

  // Local navigation hooks to control anchors
  const executeScroll = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      addToast('info', 'Section Anchor Shifted', `Jumped viewport directly to segment: ${id.toUpperCase()}`);
    }
  };

  // Theme helper definitions
  const getThemeHighlight = (theme: 'ink' | 'neon' | 'volt') => {
    switch (theme) {
      case 'neon':
        return {
          text: 'text-[#00f0ff]',
          bg: 'bg-[#00f0ff]',
          bgHover: 'hover:bg-[#00d0eb]',
          border: 'border-[#00f0ff]',
          borderSoft: 'border-[#00f0ff]/20',
          bgSoft: 'bg-[#00f0ff]/5',
          shadow: 'shadow-[0_0_15px_rgba(0,240,255,0.45)]',
          colorCode: '#00f0ff'
        };
      case 'volt':
        return {
          text: 'text-[#d6ff00]',
          bg: 'bg-[#d6ff00]',
          bgHover: 'hover:bg-[#beff00]',
          border: 'border-[#d6ff00]',
          borderSoft: 'border-[#d6ff00]/20',
          bgSoft: 'bg-[#d6ff00]/5',
          shadow: 'shadow-[0_0_15px_rgba(214,255,0,0.45)]',
          colorCode: '#d6ff00'
        };
      default: // ink
        return {
          text: 'text-[#e8283c]',
          bg: 'bg-[#e8283c]',
          bgHover: 'hover:bg-[#91101e]',
          border: 'border-[#e8283c]',
          borderSoft: 'border-[#e8283c]/20',
          bgSoft: 'bg-[#e8283c]/5',
          shadow: 'shadow-[0_0_15px_rgba(232,40,60,0.45)]',
          colorCode: '#e8283c'
        };
    }
  };

  const currentColors = getThemeHighlight(activeTheme);

  // Chapters list for mock read trigger
  const handleResumeBook = (id: string, title: string) => {
    addToast('success', 'Session Activating', `Launching reader portal to parse active panels of ${title}.`);
  };

  // Multi-module anchors
  const modules = [
    { id: 'inpaint', title: 'I. Inpainting Canvas Matrix', desc: 'Sift between strokes and clean sweeps', icon: Layers },
    { id: 'synth', title: 'II. SFX Sound Synthesizer', desc: 'Procedural Audio sweeps for visually loud lines', icon: Volume2 },
    { id: 'ocr', title: 'III. Error Alignment Weighting', desc: 'Confidence thresholding and model alignment', icon: Cpu },
    { id: 'compare', title: 'IV. Model Consensus Grid', desc: 'Vanguard translator comparison matrix', icon: Sparkles },
    { id: 'calendar', title: 'V. Weekly Drops Schedule', desc: 'Tracking active translation release slots', icon: Calendar },
    { id: 'bookshelf', title: 'VI. Bookshelf Progress Logs', desc: 'Your current bookmark indexes and reading metas', icon: BookOpen },
    { id: 'leaderboard', title: 'VII. Contributor Multipliers', desc: 'Sustained community payout multipliers', icon: Trophy },
    { id: 'manifesto', title: 'VIII. Manga Translation Manifesto', desc: 'Our core philosophy and localized standards', icon: Scroll },
    { id: 'openapi', title: 'IX. Universal Ingest API', desc: 'Public HTTP endpoints for external client integrations', icon: FileCode },
    { id: 'primitives', title: 'X. Specs & Primitive Sandbox', desc: 'Design properties and background assets playground', icon: Sliders },
    { id: 'sfx-playground', title: 'XI. Visual SFX & Haptic Designer', desc: 'Custom distress lettering playground with haptic shake simulation', icon: Compass },
  ];

  const filteredModules = modules.filter(m => 
    m.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.desc.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="flex-1 pt-20 px-4 md:px-10 pb-16 bg-black min-h-screen text-white font-sans ml-64 select-none overflow-y-auto">
      
      {/* Decorative backdrop patterns */}
      <HalftoneBg color={currentColors.colorCode} opacity={0.015} size={10} dotSize={1.2} />

      {/* Header Info Banner */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-10 border-b border-neutral-900 pb-6 gap-4">
        <div>
          <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] font-black mb-1.5 font-mono" style={{ color: currentColors.colorCode }}>
            <span>YOMU SPECULATIVE WORKSPACE</span>
            <ChevronRight size={10} className="text-neutral-700" />
            <span className="text-neutral-400">Consolidated Workbook</span>
          </div>
          <div className="flex items-baseline gap-3 flex-wrap">
            <h1 className="text-3xl md:text-4xl font-black tracking-tighter text-white uppercase font-sans">
              Speculative Tech & Extras Index
            </h1>
            <span className="text-xs font-mono font-medium text-neutral-500">
              A comprehensive single-page overview of every interactive lab design and community proof.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex bg-[#0f0f0f] border border-neutral-900 rounded-sm px-4 py-2 items-center gap-2.5">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-emerald-400"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[9px] font-mono font-black text-neutral-400 uppercase tracking-widest leading-none">
              ALL SPECIMENS LINKED
            </span>
          </div>
        </div>
      </div>

      {/* Grid Layout containing Right HUD Index List & Core Specs Column */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* Left main contents scroll panel */}
        <div className="xl:col-span-10 space-y-16">

          {/* Real-time Workbook Dashboard Aggregates Panel */}
          <div className="bg-[#060606] border border-neutral-950 p-6 rounded-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 pointer-events-none opacity-5">
              <ActionLines color={currentColors.colorCode} count={12} opacity={1} />
            </div>
            <p className="text-[9px] font-mono font-black text-neutral-500 tracking-wider mb-2 uppercase">Workbook Consolidation Status</p>
            <h2 className="text-lg font-extrabold uppercase text-white font-sans leading-none mb-4">
              YOMU Speculator Core Online
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: 'Active Spec Modules', val: '11 UNIFIED SEGMENTS' },
                { label: 'Gemma OCR Consensus', val: '94.2% SYNCHRONIZED' },
                { label: 'SFX Synth Latency', val: '1.8ms WEB AUDIO' },
                { label: 'Low OCR Watch Pages', val: '24 ALERT CARDS' },
                { label: 'System Theme Mode', val: `${activeTheme.toUpperCase()} MATRIX` },
              ].map((item, idx) => (
                <div key={idx} className="bg-black/40 border border-neutral-900/60 p-4 rounded-xs font-mono">
                  <span className="text-[7.5px] text-zinc-600 font-extrabold uppercase block">{item.label}</span>
                  <span className="text-[10px] text-zinc-100 font-black uppercase mt-1 block">{item.val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* SEARCH & HUD TAB ACCESSORIES */}
          <div className="space-y-4">
            <div className="flex items-center gap-4 bg-[#0a0a0a] border border-neutral-900 p-3 rounded-xs font-mono">
              <span className="text-[9px] text-neutral-500 font-black uppercase tracking-widest">COGNITIVE SEARCH MODULES:</span>
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Type keywords (e.g., sound, OCR,Drops)..."
                className="flex-grow bg-black border border-neutral-950 px-3 py-1.5 text-xs focus:outline-none focus:border-red-500 placeholder-neutral-700 capitalize text-zinc-200"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')}
                  className="p-1 text-[9px] hover:text-white uppercase font-bold text-[#e8283c]"
                >
                  Clear filter
                </button>
              )}
            </div>

            {/* If searching, show the count */}
            {searchTerm && (
              <p className="text-[10px] text-neutral-500 font-mono font-bold uppercase">
                Showing {filteredModules.length} of {modules.length} speculating sections matching term: "{searchTerm}"
              </p>
            )}
          </div>

          {/* SECTION I: INPAINTING CANVAS MATRIX */}
          {filteredModules.some(m => m.id === 'inpaint') && (
            <div id="inpaint" className="scroll-mt-24 space-y-4">
              <div className="flex items-center gap-2 border-b border-neutral-900 pb-2 mb-2">
                <span className="text-xs bg-neutral-950 border border-neutral-800 p-1 font-mono text-zinc-500">I</span>
                <h3 className="text-md font-sans font-black uppercase tracking-wider text-white">
                  Interactive Inpainting & Brush Stroke Matrix
                </h3>
              </div>
              <InkPanel variant={activeTheme}>
                <InpaintSandbox currentColors={currentColors} addToast={addToast} />
              </InkPanel>
            </div>
          )}

          {/* SECTION II: SFX SOUND SYNTHESIS */}
          {filteredModules.some(m => m.id === 'synth') && (
            <div id="synth" className="scroll-mt-24 space-y-4">
              <div className="flex items-center gap-2 border-b border-neutral-900 pb-2 mb-2">
                <span className="text-xs bg-neutral-950 border border-neutral-800 p-1 font-mono text-zinc-500">II</span>
                <h3 className="text-md font-sans font-black uppercase tracking-wider text-white">
                  Web Audio Procedural SFX Synthesizer
                </h3>
              </div>
              <InkPanel variant={activeTheme}>
                <SoundSynthSandbox currentColors={currentColors} addToast={addToast} />
              </InkPanel>
            </div>
          )}

          {/* SECTION III: ERROR ALIGNMENT WEIGHTING */}
          {filteredModules.some(m => m.id === 'ocr') && (
            <div id="ocr" className="scroll-mt-24 space-y-4">
              <div className="flex items-center gap-2 border-b border-neutral-900 pb-2 mb-2">
                <span className="text-xs bg-neutral-950 border border-neutral-800 p-1 font-mono text-zinc-500">III</span>
                <h3 className="text-md font-sans font-black uppercase tracking-wider text-white">
                  Active-Learning Neural OCR Heatmaps
                </h3>
              </div>
              <InkPanel variant={activeTheme}>
                <OCRHeatmapSandbox currentColors={currentColors} addToast={addToast} />
              </InkPanel>
            </div>
          )}

          {/* SECTION IV: MODEL CONSENSUS GRID */}
          {filteredModules.some(m => m.id === 'compare') && (
            <div id="compare" className="scroll-mt-24 space-y-4">
              <div className="flex items-center gap-2 border-b border-neutral-900 pb-2 mb-2">
                <span className="text-xs bg-neutral-950 border border-neutral-800 p-1 font-mono text-zinc-500">IV</span>
                <h3 className="text-md font-sans font-black uppercase tracking-wider text-white">
                  Multi-Model Translation Aggregations
                </h3>
              </div>
              <div className="bg-[#090909] border border-neutral-950 p-6 rounded-xs">
                <ModelConsensusSandbox currentColors={currentColors} addToast={addToast} />
              </div>
            </div>
          )}

          {/* SECTION V: WEEKLY DROPS SCHEDULE */}
          {filteredModules.some(m => m.id === 'calendar') && (
            <div id="calendar" className="scroll-mt-24 space-y-4">
              <div className="flex items-center gap-2 border-b border-neutral-900 pb-2 mb-2">
                <span className="text-xs bg-neutral-950 border border-neutral-800 p-1 font-mono text-zinc-500">V</span>
                <h3 className="text-md font-sans font-black uppercase tracking-wider text-white">
                  Weekly Release Catalog Drops
                </h3>
              </div>
              <div className="bg-[#090909] border border-neutral-950 p-6 rounded-xs relative overflow-hidden">
                {/* diagonal background decorations for schedule elements */}
                <DiagonalStripes color={currentColors.colorCode} gap={15} opacity={0.03} />
                <WeeklyDrops />
              </div>
            </div>
          )}

          {/* SECTION VI: BOOKSHELF PROGRESS LOGS */}
          {filteredModules.some(m => m.id === 'bookshelf') && (
            <div id="bookshelf" className="scroll-mt-24 space-y-4">
              <div className="flex items-center gap-2 border-b border-neutral-900 pb-2 mb-2">
                <span className="text-xs bg-neutral-950 border border-neutral-800 p-1 font-mono text-zinc-500">VI</span>
                <h3 className="text-md font-sans font-black uppercase tracking-wider text-white">
                  Bookshelf Bookmark Logs & Goals Metrics
                </h3>
              </div>
              <div className="bg-[#090909] border border-neutral-950 p-6 rounded-xs">
                <MyBookshelf onRead={(id) => handleResumeBook(id, id === '1' ? 'Berserk' : 'Vagabond')} />
              </div>
            </div>
          )}

          {/* SECTION VII: CONTRIBUTOR MULTIPLIERS */}
          {filteredModules.some(m => m.id === 'leaderboard') && (
            <div id="leaderboard" className="scroll-mt-24 space-y-4">
              <div className="flex items-center gap-2 border-b border-neutral-900 pb-2 mb-2">
                <span className="text-xs bg-neutral-950 border border-neutral-800 p-1 font-mono text-zinc-500">VII</span>
                <h3 className="text-md font-sans font-black uppercase tracking-wider text-white">
                  Translator Contribution Multipliers & Leaderboards
                </h3>
              </div>
              <div className="bg-[#090909] border border-neutral-950 p-6 rounded-xs">
                <Leaderboard />
              </div>
            </div>
          )}

          {/* SECTION VIII: MANIFESTO VALUES */}
          {filteredModules.some(m => m.id === 'manifesto') && (
            <div id="manifesto" className="scroll-mt-24 space-y-4">
              <div className="flex items-center gap-2 border-b border-neutral-900 pb-2 mb-2">
                <span className="text-xs bg-neutral-950 border border-neutral-800 p-1 font-mono text-zinc-500">VIII</span>
                <h3 className="text-md font-sans font-black uppercase tracking-wider text-white">
                  YOMU. Open Manga Translation Manifesto
                </h3>
              </div>
              <div className="flex justify-center bg-[#090909] border border-neutral-950 p-6 rounded-xs">
                <Manifesto />
              </div>
            </div>
          )}

          {/* SECTION IX: UNIVERSAL INGEST API */}
          {filteredModules.some(m => m.id === 'openapi') && (
            <div id="openapi" className="scroll-mt-24 space-y-4">
              <div className="flex items-center gap-2 border-b border-neutral-900 pb-2 mb-2">
                <span className="text-xs bg-neutral-950 border border-neutral-800 p-1 font-mono text-zinc-500">IX</span>
                <h3 className="text-md font-sans font-black uppercase tracking-wider text-white">
                  Public OpenAPI Gateway REST Router
                </h3>
              </div>
              <div className="bg-[#090909] border border-neutral-950 p-6 rounded-sm">
                <APIDocs />
              </div>
            </div>
          )}

          {/* SECTION X: SPECULATIVE DESIGN TOKENS & LIVE BG PLAYGROUND */}
          {filteredModules.some(m => m.id === 'primitives') && (
            <div id="primitives" className="scroll-mt-24 space-y-4 pb-20">
              <div className="flex items-center gap-2 border-b border-neutral-900 pb-2 mb-2">
                <span className="text-xs bg-neutral-950 border border-neutral-800 p-1 font-mono text-zinc-500">X</span>
                <h3 className="text-md font-sans font-black uppercase tracking-wider text-white">
                  Shared Visual Primitives & SVG Canvas Sandbox
                </h3>
              </div>
              <div className="bg-[#090909] border border-neutral-950 p-6 rounded-xs">
                <DesignPrimitivesPlayground currentColors={currentColors} addToast={addToast} />
              </div>
            </div>
          )}

          {/* SECTION XI: MAN_GA VISUAL SFX & HAPTIC DESIGNER */}
          {filteredModules.some(m => m.id === 'sfx-playground') && (
            <div id="sfx-playground" className="scroll-mt-24 space-y-4 pb-20">
              <div className="flex items-center gap-2 border-b border-neutral-900 pb-2 mb-2">
                <span className="text-xs bg-neutral-950 border border-neutral-800 p-1 font-mono text-zinc-500">XI</span>
                <h3 className="text-md font-sans font-black uppercase tracking-wider text-white">
                  Manga Visual SFX & Haptic Presentation Lab
                </h3>
              </div>
              <div className="bg-[#090909] border border-neutral-950 p-6 rounded-xs">
                <VisualSFXSandbox currentColors={currentColors} addToast={addToast} />
              </div>
            </div>
          )}

        </div>

        {/* Right Sticky HUD Table of Contents Panel (Desktop only) */}
        <div className="hidden xl:block xl:col-span-2 sticky top-24 space-y-6">
          <div className="border border-neutral-900 bg-[#080808] p-5 rounded-xs space-y-4 font-mono select-none">
            <span className="text-[8.5px] font-black uppercase tracking-widest text-[#555] block border-b border-neutral-955 pb-2">
              WORKBOOK NAVIGATOR
            </span>
            
            <nav className="space-y-2">
              {modules.map((m) => {
                const isMatchingSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                         m.desc.toLowerCase().includes(searchTerm.toLowerCase());
                return (
                  <button
                    key={m.id}
                    onClick={() => executeScroll(m.id)}
                    disabled={!isMatchingSearch}
                    className={cn(
                      "w-full text-left font-mono text-[9px] font-black uppercase flex items-center gap-1.5 py-1.5 px-2 rounded-xs transition-all border outline-none",
                      isMatchingSearch
                        ? "text-neutral-400 border-transparent hover:border-neutral-900 hover:text-white hover:bg-neutral-950"
                        : "text-neutral-700/60 border-transparent cursor-not-allowed opacity-30"
                    )}
                  >
                    <span className="w-1.5 h-1.5 bg-neutral-800 rounded-full inline-block group-hover:bg-rose-500 shrink-0" />
                    <span className="truncate">{m.title.replace(/^[VIX]+\.\s/, '')}</span>
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-neutral-900 pt-3 select-none text-[8px] leading-relaxed text-neutral-600 font-bold uppercase">
              Proposals are actively integrated using standard design primitives. Feel free to adjust variables.
            </div>
          </div>
        </div>

      </div>

    </main>
  );
};


/* ===========================================================================
   Module 1: Interactive Inpainting Canvas Simulator
   =========================================================================== */
const InpaintSandbox: React.FC<{ currentColors: any, addToast: any }> = ({ currentColors, addToast }) => {
  const [sliderVal, setSliderVal] = useState(50); // 0 (original), 50 (inpainted), 100 (typeset)
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div className="space-y-6">
      <div className="border-b border-neutral-900 pb-4 flex justify-between items-center select-none font-mono">
        <div>
          <h2 className="text-md font-black uppercase tracking-wide text-white leading-none">Inpainting & Brush Stroke Matrix</h2>
          <span className="text-[10px] text-neutral-500 font-bold uppercase block mt-1">Simulated sliding interface testing the pixel-filling YOLO pipeline</span>
        </div>
        <button 
          onClick={() => {
            setSliderVal(50);
            addToast('info', 'Sandbox Reset', 'Swipe slider reset to midpoint.');
          }}
          className="p-1 px-3 bg-neutral-950 border border-neutral-800 text-[9px] hover:text-white font-black hover:border-neutral-700 transition-all rounded-xs flex items-center gap-1.5 uppercase"
        >
          <RotateCcw size={10} />
          <span>Reset Slider</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Interactive Panel Controls */}
        <div className="lg:col-span-4 space-y-6 select-none">
          <div className="bg-black/40 border border-neutral-955 p-5 rounded-xs space-y-4">
            <h4 className="text-[10px] font-mono font-black text-neutral-400 uppercase tracking-widest leading-none">Scrub Panel Workspace</h4>
            <p className="text-xs text-neutral-400 font-medium leading-relaxed font-sans">
              Drag the controller beneath the manga canvas to view different layers of the cognitive translation engine. This dynamically controls inpaint confidence.
            </p>

            <div className="space-y-2 pt-2 font-mono text-[9px]">
              <div className="flex justify-between items-center">
                <span className="text-neutral-500 font-bold">MODE LAYER</span>
                <span className={cn("font-black uppercase", currentColors.text)}>
                  {sliderVal < 33 ? '1. ORIGINAL RAW INK' : sliderVal < 66 ? '2. LaMa INPAINTED CANVAS' : '3. FINAL TYPESET LETTERS'}
                </span>
              </div>
              <div className="w-full h-1 bg-neutral-900 rounded-full overflow-hidden">
                <div 
                  className={cn("h-full rounded-full transition-all duration-150", currentColors.bg)}
                  style={{ width: `${sliderVal}%` }}
                />
              </div>
            </div>
          </div>

          {/* Steps Description Grid */}
          <div className="space-y-3 font-mono text-[10px]">
            {[
              { num: '01', title: 'ORIGINAL SCAN', val: 0, desc: 'Japanese manga script mapped in traditional balloons.' },
              { num: '02', title: 'INPAINTED MATRIX', val: 50, desc: 'Yomu erases text regions and synthesizes details behind lettering.' },
              { num: '03', title: 'TYPESET EXPORT', val: 100, desc: 'Renders translated typography according to author rhythm and tone.' },
            ].map((step) => (
              <button
                key={step.num}
                onClick={() => {
                  setSliderVal(step.val);
                  addToast('success', step.title, `Snapped layout boundary to layer ${step.num}`);
                }}
                className={cn(
                  "w-full text-left p-3.5 border rounded-xs transition-colors flex gap-3 cursor-pointer items-start",
                  Math.abs(sliderVal - step.val) < 20 
                    ? "bg-[#0b0b0b] border-neutral-800 text-white" 
                    : "bg-transparent border-neutral-950 text-neutral-500 hover:text-neutral-400"
                )}
              >
                <span className={cn("font-bold text-[10px]", Math.abs(sliderVal - step.val) < 20 ? currentColors.text : "text-[#555]")}>
                  {step.num}
                </span>
                <div>
                  <h5 className="font-extrabold text-[10px] font-sans tracking-wide leading-none">{step.title}</h5>
                  <p className="text-[9.5px] text-neutral-500 leading-normal font-sans pt-1 font-medium select-text">{step.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Preview Interactive Canvas Area */}
        <div className="lg:col-span-8 flex flex-col items-center">
          
          {/* Interactive Layer Window Box */}
          <div 
            ref={containerRef}
            className="w-full max-w-[380px] h-[480px] bg-neutral-900 border-2 border-dashed border-neutral-800 rounded-sm overflow-hidden relative shadow-2xl"
          >
            {/* Base Layer: Inpainted Clean Scan (restored artwork) */}
            <div className="absolute inset-0 bg-[#fbfaef] p-[15px] select-none">
              <div className="w-full h-full border-4 border-black p-5 relative flex flex-col justify-between overflow-hidden">
                {/* Simulated clean artwork layout */}
                <div className="absolute top-2 left-2 text-[7px] font-mono text-zinc-500 font-extrabold select-none">LaMa CLEAN INPAINTED CANVAS</div>
                
                {/* Dynamic graphics represent ink drawings */}
                <div className="w-full h-2/3 border-b-2 border-black/15 relative bg-[#faeed8] flex items-center justify-center">
                  <span className="font-manga text-[140px] font-black text-black/5 select-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 tracking-tighter">
                    G
                  </span>
                  <div className="w-20 h-28 border border-neutral-300 opacity-20 transform rotate-12 bg-neutral-400/40 shrink-0" />
                  
                  {/* Clean speech balloon inside layout with NO text */}
                  {sliderVal >= 33 && sliderVal < 66 && (
                    <div className="absolute top-20 right-6 w-32 h-20 bg-white border-2 border-black rounded-[50%] flex items-center justify-center shadow-lg transform rotate-3 animate-pulse">
                      <span className="text-[6.5px] font-mono text-emerald-500 font-black tracking-widest">[INPAINTED SPHERE OK]</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 h-1/3 pt-4">
                  <div className="border border-neutral-300 opacity-15 bg-neutral-400/30 h-full flex items-center justify-center">
                    <span className="text-[8px] font-mono font-bold text-zinc-500 uppercase">Clean Panel 2</span>
                  </div>
                  <div className="border-2 border-dashed border-red-500/20 bg-red-500/5 h-full flex flex-col justify-center items-center text-center p-2">
                    <span className="text-[8.5px] font-mono text-neutral-400 font-bold">Bounding Region #021</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Original Layer overlay (Kanji/JP script) with sliding width */}
            <div 
              className="absolute inset-0 bg-[#f5f5f0] p-[15px] select-none overflow-hidden"
              style={{ width: `${100 - (sliderVal * 1.3)}%`, transition: 'width 0.15s ease-out', minWidth: '0%', maxWidth: '100%' }}
            >
              <div className="w-[350px] h-[450px] border-4 border-black p-5 relative flex flex-col justify-between overflow-hidden bg-[#fbfaef]">
                <div className="absolute top-2 left-2 text-[7px] font-mono text-neutral-400 font-bold whitespace-nowrap">RAW SCAN (JPN ORIGINAL)</div>
                <div className="w-full h-2/3 border-b-2 border-black/15 relative bg-[#faeed8] flex items-center justify-center">
                  <span className="font-manga text-[140px] font-black text-black/5 select-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 tracking-tighter">
                    G
                  </span>
                  <div className="w-20 h-28 border border-neutral-300 opacity-20 transform rotate-12 bg-neutral-400/40 shrink-0" />
                  
                  {/* Speech bubble inside raw layout with JPN text */}
                  <div className="absolute top-20 right-6 w-32 h-20 bg-white border-2 border-black rounded-[50%] flex flex-col items-center justify-center shadow-lg transform rotate-3">
                    <span className="text-sm font-bold text-black font-manga tracking-tighter shrink-0 select-text leading-tight">グリフィスーー！！</span>
                    <span className="text-[8.5px] font-mono font-black text-red-500 mt-1 select-none">[OCR: DETECTED]</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 h-1/3 pt-4">
                  <div className="border border-neutral-300 opacity-15 bg-neutral-400/30 h-full flex items-center justify-center">
                    <span className="text-[8px] font-mono">Original Line</span>
                  </div>
                  <div className="border border-black bg-white h-full flex flex-col justify-center items-center text-center p-2 transform rotate-1">
                    <span className="text-[8.5px] font-sans font-black text-black leading-tight select-text">なぜ生きているのか</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Typeset Translated layer overlaid (English typeset lettering) */}
            <div 
              className="absolute inset-0 bg-transparent p-[15px] select-none pointer-events-none"
              style={{ opacity: sliderVal > 66 ? (sliderVal - 66) / 34 : 0 }}
            >
              {/* English typeset over pristine drawing */}
              <div className="w-full h-full p-5 relative flex flex-col justify-between overflow-hidden">
                <div className="absolute top-2 right-2 text-[7px] font-mono text-[#e8283c] font-extrabold select-none">TYPESET RENDER OUTPUT</div>
                <div className="w-full h-2/3 relative flex items-center justify-center">
                  
                  {/* English balloon perfectly aligned with comic letters */}
                  <div className="absolute top-20 right-6 w-32 h-20 bg-white border-2 border-black rounded-[50%] flex flex-col items-center justify-center p-2 text-center shadow-lg transform rotate-3 border-emerald-500 animate-pulse">
                    <span className="text-[#a3a3a3] text-[7px] font-mono uppercase tracking-widest leading-none mb-1">COMIC TIGHT</span>
                    <span className="text-neutral-950 text-xs font-black uppercase tracking-tight leading-none block font-manga select-text">
                      GRIFFITH!!! YOU!!
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 h-1/3 pt-4">
                  <div className="h-full" />
                  <div className="bg-white border-2 border-black h-full flex flex-col justify-center items-center text-center p-2 transform rotate-1 border-dashed border-[#e8283c]">
                    <span className="text-zinc-500 text-[6.5px] font-mono select-none block leading-none mb-1">INTER SANS - 9PX</span>
                    <span className="text-[8px] font-extrabold text-black uppercase tracking-tight font-sans select-text">WHY AM I ALIVE...?</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Slider input bar centered */}
          <div className="w-full max-w-[380px] mt-6 space-y-2">
            <div className="flex justify-between font-mono text-[9px] text-[#555] uppercase select-none font-black leading-none px-1">
              <span>JPN RAW (0)</span>
              <span className={cn(currentColors.text)}>DRAG TO SWIPE LAYER</span>
              <span>TYPESET EN (100)</span>
            </div>
            <input 
              type="range"
              min="0"
              max="100"
              value={sliderVal}
              onChange={(e) => setSliderVal(parseInt(e.target.value))}
              className="w-full h-1 bg-neutral-900 border border-neutral-955 appearance-none rounded-full cursor-pointer outline-none slider-thumb-red"
              style={{
                background: `linear-gradient(to right, ${currentColors.bg} 0%, ${currentColors.bg} ${sliderVal}%, #111 ${sliderVal}%, #111 100%)`
              }}
            />
          </div>

        </div>

      </div>
    </div>
  );
};


/* ===========================================================================
   Module 2: Web Audio API SFX Synth Sound Board
   =========================================================================== */
const SoundSynthSandbox: React.FC<{ currentColors: any, addToast: any }> = ({ currentColors, addToast }) => {
  const [waveSpeed, setWaveSpeed] = useState(220); // main carrier frequency
  const [synthsCount, setSynthsCount] = useState(4); // frequency offsets
  const [modulationDepth, setModulationDepth] = useState(35); // LFO amplitude
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  
  // Custom synth simulator utilizing pure Web Audio API on client browser
  const handleSynthesizeSFX = (sfxType: string) => {
    setIsPlaying(sfxType);
    
    // Audio Context initialize
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) {
      addToast('error', 'Sound Fail API', 'Web Audio API is not supported in this browser viewport.');
      return;
    }

    try {
      const ctx = new AudioCtx();
      const mainOsc = ctx.createOscillator();
      const modulationOsc = ctx.createOscillator();
      const mainGain = ctx.createGain();
      const modGain = ctx.createGain();

      // Configure SFX Synthesizers parameters
      if (sfxType === 'gogogo') {
        mainOsc.type = 'sawtooth';
        mainOsc.frequency.setValueAtTime(waveSpeed * 0.4, ctx.currentTime); 
        modulationOsc.type = 'sine';
        modulationOsc.frequency.setValueAtTime(6.5, ctx.currentTime); 
        modGain.gain.setValueAtTime(modulationDepth * 1.5, ctx.currentTime); 
        
        mainGain.gain.setValueAtTime(0, ctx.currentTime);
        mainGain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.15);
        mainGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);
        
        modulationOsc.connect(modGain);
        modGain.connect(mainOsc.frequency);
        mainOsc.connect(mainGain);
        mainGain.connect(ctx.destination);
        
        mainOsc.start();
        modulationOsc.start();
        mainOsc.stop(ctx.currentTime + 1.8);
        modulationOsc.stop(ctx.currentTime + 1.8);
        addToast('success', 'गोगोगो Audio Sweep', `Frequency: ${Math.round(waveSpeed * 0.4)}Hz LFO: 6.5Hz`);
      } 
      else if (sfxType === 'dododo') {
        mainOsc.type = 'triangle';
        mainOsc.frequency.setValueAtTime(80, ctx.currentTime); 
        mainOsc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.4);
        mainGain.gain.setValueAtTime(0, ctx.currentTime);
        
        for (let idx = 0; idx < synthsCount; idx++) {
          const delayTime = idx * 0.22;
          mainGain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + delayTime + 0.02);
          mainGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delayTime + 0.18);
        }
        
        mainOsc.connect(mainGain);
        mainGain.connect(ctx.destination);
        
        mainOsc.start();
        mainOsc.stop(ctx.currentTime + (synthsCount * 0.25));
        addToast('success', 'ドドドド Strike Sweep', `Beats count activated: ${synthsCount} rapid thuds`);
      } 
      else if (sfxType === 'shuss') {
        mainOsc.type = 'triangle';
        mainOsc.frequency.setValueAtTime(waveSpeed * 2.2, ctx.currentTime); 
        mainOsc.frequency.exponentialRampToValueAtTime(waveSpeed * 5.5, ctx.currentTime + 0.35);
        mainGain.gain.setValueAtTime(0, ctx.currentTime);
        mainGain.gain.linearRampToValueAtTime(0.32, ctx.currentTime + 0.05);
        mainGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
        
        mainOsc.connect(mainGain);
        mainGain.connect(ctx.destination);
        
        mainOsc.start();
        mainOsc.stop(ctx.currentTime + 0.45);
        addToast('success', 'シュッ Sword Swift', `Frequency slash sweep: ${Math.round(waveSpeed * 2.2)}Hz to ${Math.round(waveSpeed * 5.5)}Hz`);
      } 
      else if (sfxType === 'doon') {
        mainOsc.type = 'sawtooth';
        mainOsc.frequency.setValueAtTime(waveSpeed * 0.8, ctx.currentTime);
        mainOsc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 1.2);

        const subOsc = ctx.createOscillator();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime(55, ctx.currentTime);
        
        const subGain = ctx.createGain();
        subGain.gain.setValueAtTime(0.5, ctx.currentTime);
        subGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);

        mainGain.gain.setValueAtTime(0, ctx.currentTime);
        mainGain.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 0.04);
        mainGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);

        mainOsc.connect(mainGain);
        subOsc.connect(subGain);
        mainGain.connect(ctx.destination);
        subGain.connect(ctx.destination);

        mainOsc.start();
        subOsc.start();
        mainOsc.stop(ctx.currentTime + 1.5);
        subOsc.stop(ctx.currentTime + 1.5);
        addToast('success', 'ドォン Dynamic Blast', 'Generated bass sub-oscillator and FM carrier wave.');
      }

      setTimeout(() => setIsPlaying(null), 1200);
    } catch (err: any) {
      console.error(err);
      setIsPlaying(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-neutral-900 pb-4">
        <h2 className="text-md font-black uppercase tracking-wide text-white leading-none">Manga sound synthesizer soundboard</h2>
        <span className="text-[10px] text-neutral-500 font-bold uppercase block mt-1">Generate procedural ambient sweeps when clicking translated action markers</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* Synthesizers audio parameters adjustment dials */}
        <div className="space-y-6 select-none font-mono text-[10px] bg-[#0c0c0c] border border-neutral-950 p-6 rounded-xs">
          <h4 className="border-b border-neutral-900 pb-2 text-[10px] uppercase font-black tracking-widest text-[#a3a3a3]">Synthesizer Parameters Console</h4>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between font-bold text-neutral-500">
                <span>CARRIER RECOGNITION TIMING</span>
                <span className={cn("font-black text-white")}>{waveSpeed} Hz</span>
              </div>
              <input 
                type="range"
                min="100"
                max="500"
                value={waveSpeed}
                onChange={(e) => setWaveSpeed(parseInt(e.target.value))}
                className="w-full h-1 bg-neutral-900 border border-neutral-955 appearance-none rounded-full cursor-pointer outline-none select-none"
              />
              <span className="text-[8px] text-neutral-600 block pt-0.5 uppercase tracking-wider">Governs default tone pitching for slashing and exploding oscillators.</span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between font-bold text-neutral-500">
                <span>ドドドド STRIKES DYNAMICS COEF</span>
                <span className={cn("font-black text-white")}>{synthsCount} BEATS</span>
              </div>
              <input 
                type="range"
                min="2"
                max="8"
                value={synthsCount}
                onChange={(e) => setSynthsCount(parseInt(e.target.value))}
                className="w-full h-1 bg-neutral-900 border border-neutral-955 appearance-none rounded-full cursor-pointer outline-none select-none"
              />
              <span className="text-[8px] text-neutral-600 block pt-0.5 uppercase tracking-wider">Controls the multiplication multiplier of bass percussion envelopes pulses.</span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between font-bold text-[#555]">
                <span>ゴゴゴゴ LFO FM MODULATION AMPLITUDE</span>
                <span className="font-extrabold text-white">{modulationDepth}Hz DEPTH</span>
              </div>
              <input 
                type="range"
                min="10"
                max="80"
                value={modulationDepth}
                onChange={(e) => setModulationDepth(parseInt(e.target.value))}
                className="w-full h-1 bg-neutral-900 border border-neutral-955 appearance-none rounded-full cursor-pointer outline-none select-none"
              />
              <span className="text-[8px] text-neutral-600 block pt-0.5 uppercase tracking-wider">Modulates seismic low-frequency oscillator wave heights to simulate page shaking.</span>
            </div>
          </div>
        </div>

        {/* Dynamic SFX Sound Trigger Blocks Grid */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { id: 'gogogo', text: 'ゴゴゴゴ', title: 'MENACING RUMBLE', desc: 'FM Sub-bass synth coupled with 6.5Hz Low Frequency Envelope Vibrato.', icon: Volume2 },
            { id: 'dododo', text: 'ドドドド', title: 'RAPID THUDS', desc: 'Rhythmic bass percussion envelope triggered sequentially in intervals.', icon: Volume2 },
            { id: 'shuss', text: 'シュッ', title: 'AIR SWIFT SLASH', desc: 'High frequency sweep representing razor-sharp blade cuts.', icon: Volume2 },
            { id: 'doon', text: 'ドォン', title: 'HEAVY EXPLOSION', desc: 'FM-modulated synthesis combined with 55Hz sub oscillation.', icon: Volume2 },
          ].map((item) => {
            const isThisPlaying = isPlaying === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSynthesizeSFX(item.id)}
                className={cn(
                  "p-5 bg-neutral-950 border border-neutral-900 text-left flex flex-col justify-between h-[180px] rounded-xs select-none relative group hover:scale-102 transition-all cursor-pointer overflow-hidden",
                  isThisPlaying ? `${currentColors.border} ${currentColors.bgSoft} scale-[1.02] shadow-[0_0_15px_rgba(255,59,48,0.2)]` : ""
                )}
              >
                {/* Visual action rings animation if synthesized */}
                {isThisPlaying && (
                  <div className="absolute inset-0 bg-[#e8283c]/5 flex items-center justify-center pointer-events-none">
                    <span className="w-16 h-16 border-2 border-[#e8283c]/40 rounded-full animate-ping" />
                  </div>
                )}
                
                <div className="flex justify-between items-start">
                  <span className="font-manga text-xl font-black text-white group-hover:text-[#e8283c] tracking-tighter transition-colors select-text">
                    {item.text}
                  </span>
                  <div className={cn(
                    "w-6 h-6 rounded-xs flex items-center justify-center transition-colors",
                    isThisPlaying ? "bg-[#e8283c] text-black" : "bg-neutral-900 group-hover:bg-neutral-800 text-neutral-400 group-hover:text-white"
                  )}>
                    <Play size={10} fill="currentColor" />
                  </div>
                </div>

                <div className="font-sans space-y-1">
                  <h4 className="text-[10px] font-black tracking-wide text-zinc-100 uppercase">{item.title}</h4>
                  <p className="text-[9px] text-neutral-500 font-medium leading-normal lowercase tracking-normal text-zinc-500 font-mono select-text leading-tight">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

      </div>
    </div>
  );
};


/* ===========================================================================
   Module 3: Active-Learning OCR Error Heatmap & In-Context Alignment Console
   =========================================================================== */
const OCRHeatmapSandbox: React.FC<{ currentColors: any, addToast: any }> = ({ currentColors, addToast }) => {
  const [confidenceThreshold, setConfidenceThreshold] = useState(85);
  const [correctText, setCorrectText] = useState('GRIFFITH...! YOU DEVIL!');
  
  // Simulated OCR nodes characters data with mock weights
  const characters = [
    { char: 'G', weight: 99 },
    { char: 'R', weight: 94 },
    { char: 'I', weight: 97 },
    { char: 'F', weight: 64 }, 
    { char: 'F', weight: 58 }, 
    { char: 'I', weight: 92 },
    { char: 'T', weight: 96 },
    { char: 'H', weight: 91 },
    { char: '.', weight: 99 },
    { char: '.', weight: 99 },
    { char: '.', weight: 99 },
    { char: '!', weight: 99 },
    { char: ' ', weight: 99 },
    { char: 'Y', weight: 89 },
    { char: 'O', weight: 92 },
    { char: 'U', weight: 72 }, 
    { char: ' ', weight: 99 },
    { char: 'D', weight: 84 },
    { char: 'E', weight: 86 },
    { char: 'V', weight: 51 }, 
    { char: 'I', weight: 93 },
    { char: 'L', weight: 95 },
    { char: '!', weight: 99 },
  ];

  const averageConfidence = Math.round(characters.reduce((acc, c) => acc + c.weight, 0) / characters.length);
  const totalBypassedPercent = Math.round((characters.filter(c => c.weight >= confidenceThreshold).length / characters.length) * 100);

  return (
    <div className="space-y-6">
      <div className="border-b border-neutral-900 pb-4">
        <h2 className="text-md font-black uppercase tracking-wide text-white leading-none">Active-Learning Neural Heatmaps</h2>
        <span className="text-[10px] text-neutral-500 font-bold uppercase block mt-1">Simulate character-level node weights checking with custom OCR filters</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Interactive Weight sliders and parameters controls */}
        <div className="lg:col-span-4 space-y-6 font-mono text-[10px] bg-[#0c0c0c] border border-neutral-950 p-6 rounded-xs select-none">
          <h4 className="border-b border-neutral-900 pb-2 text-[10px] uppercase font-black text-neutral-400">Heatmap Controllers</h4>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between font-bold text-neutral-500">
                <span>OCR REJECT THRESHOLD</span>
                <span className={cn("font-black text-rose-500")}>&gt; {confidenceThreshold}% CONF</span>
              </div>
              <input 
                type="range"
                min="50"
                max="95"
                value={confidenceThreshold}
                onChange={(e) => {
                  setConfidenceThreshold(parseInt(e.target.value));
                  addToast('info', 'OCR Reject Matrix', `Rejecting character nodes outputting below ${e.target.value}% confidence.`);
                }}
                className="w-full h-1 bg-neutral-900 border border-neutral-955 appearance-none rounded-full cursor-pointer outline-none select-none"
              />
              <span className="text-[8px] text-neutral-600 block pt-0.5 uppercase tracking-wider">Erases letter outputs flagged below target confidence for human verification.</span>
            </div>

            <div className="border-t border-neutral-900 pt-3 space-y-2 text-[9.5px]">
              <div className="flex justify-between">
                <span className="text-neutral-500 font-bold">Characters count:</span>
                <span className="text-white font-black">{characters.length} letters</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500 font-bold">Average confidence:</span>
                <span className="text-emerald-500 font-black">{averageConfidence}% confidence</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500 font-bold">Verified ok rate:</span>
                <span className={cn("font-black", totalBypassedPercent >= 80 ? "text-emerald-500" : "text-amber-500")}>
                  {totalBypassedPercent}% synchronized
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Preview Interactive Heatmap Panel Grid */}
        <div className="lg:col-span-8 space-y-6">
          
          <div className="p-6 bg-black border border-neutral-950 rounded-xs space-y-6">
            <span className="text-[8px] font-mono font-black uppercase text-neutral-500 tracking-wider">CHARACTER WEIGHT INDEX HEATMAP (HOVER TARGETS)</span>
            
            {/* Letters Grid */}
            <div className="flex flex-wrap gap-2 pt-3">
              {characters.map((item, idx) => {
                const isUnderThreshold = item.weight < confidenceThreshold;
                return (
                  <div 
                    key={idx}
                    onClick={() => addToast('info', `Node info #${idx}`, `Confidence rating: ${item.weight}%`)}
                    className={cn(
                      "w-10 h-10 select-none font-mono text-sm font-black flex flex-col justify-center items-center rounded-xs transition-all cursor-pointer relative",
                      item.char === ' ' 
                        ? "bg-neutral-950 text-neutral-800 border-2 border-dashed border-neutral-900" 
                        : isUnderThreshold 
                        ? "bg-red-500/15 border-2 border-red-500 text-red-500 hover:scale-105" 
                        : "bg-emerald-500/10 border-2 border-emerald-500/30 text-emerald-400 hover:border-emerald-400 hover:scale-105"
                    )}
                  >
                    <span>{item.char === ' ' ? '␣' : item.char}</span>
                    <span className="text-[7.5px] font-mono font-black opacity-60 absolute bottom-0.5 leading-none">
                      {item.weight}
                    </span>

                    {isUnderThreshold && item.char !== ' ' && (
                      <span className="absolute -top-1.5 -right-1 px-1 bg-red-500 text-black font-black font-mono text-[7px] leading-tight rounded-xs">
                        ⚠️
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="border-t border-neutral-950 pt-5 space-y-4">
              <span className="text-[8px] font-mono font-black uppercase text-neutral-500 tracking-wider block">HUMAN-IN-THE-LOOP ALIGNMENT REPAIR OVERRIDE</span>
              
              <div className="flex gap-4">
                <input 
                  type="text" 
                  value={correctText}
                  onChange={(e) => setCorrectText(e.target.value)}
                  className="flex-grow bg-[#050505] border border-neutral-900 rounded-xs py-2.5 px-4 text-xs font-mono focus:border-red-500 focus:outline-none placeholder-zinc-700 font-bold uppercase tracking-wide select-text text-zinc-100"
                  placeholder="Insert override translation..."
                />
                <button
                  onClick={() => addToast('success', 'Workspace Aligned', 'Recalibrated and cached priority OCR alignment node logs.')}
                  className="bg-red-500 text-black px-5 py-2.5 font-sans font-black text-xs uppercase hover:bg-red-600 active:scale-95 transition-all text-center rounded-xs shrink-0 select-none"
                >
                  Confirm Align
                </button>
              </div>
            </div>

          </div>

          <div className="bg-[#0c0c0c] border border-neutral-950 p-5 rounded-xs space-y-2 text-[10px] font-sans text-neutral-400 font-medium">
            <h5 className="font-extrabold text-white text-[10px] uppercase tracking-wider font-mono">Heatmap Interpretation</h5>
            <p className="leading-relaxed">
              Green blocks represent neural nodes that align perfectly with mapped vocabulary logs (Gemma OCR consensus). Red blocks highlight OCR anomalies or localized drawing details resembling text characters, necessitating quick human review overlays.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};


/* ===========================================================================
   Module 4: Multi-Model Translation Aggregator & Consensus Voter
   =========================================================================== */
const ModelConsensusSandbox: React.FC<{ currentColors: any, addToast: any }> = ({ currentColors, addToast }) => {
  const [votes, setVotes] = useState<Record<string, number>>({
    llama: 32,
    gemini: 78,
    deepl: 14,
    man_editor: 124,
  });

  const handleConsensusVote = (modelKey: string) => {
    setVotes(prev => ({
      ...prev,
      [modelKey]: prev[modelKey] + 1
    }));
    addToast('success', 'Vote Counted Successfully', `Preference weighted index altered for candidate model ${modelKey.toUpperCase()}`);
  };

  const totalVotesCount: number = (Object.values(votes) as number[]).reduce((sum: number, v: number) => sum + v, 0);

  return (
    <div className="space-y-6">
      <div className="border-b border-neutral-900 pb-4">
        <h2 className="text-md font-black uppercase tracking-wide text-white leading-none font-sans">Collaborative Translation Consensus</h2>
        <span className="text-[10px] text-neutral-500 font-bold uppercase block mt-1">Side-by-side preference voting evaluating different translation strategies</span>
      </div>

      <div className="space-y-6">
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 select-none">
          {[
            { label: 'Evaluation sample size', value: `${totalVotesCount} votes`, status: 'INDEX ACTIVE' },
            { label: 'Highest scoring engine', value: 'HUMAN LEAD', status: 'ACCURACY: 98%' },
            { label: 'Active LLM adapter', value: 'GEMMA-9B-YOMU', status: 'UPDATED TODAY' },
            { label: 'Tuned epochs rate', value: '47 EPOCHS', status: 'STABLE WEIGHTS' },
          ].map((stat, idx) => (
            <div key={idx} className="bg-black/50 border border-neutral-950 p-4 rounded-xs font-mono text-[9px]">
              <p className="text-[#555] font-black uppercase tracking-widest">{stat.label}</p>
              <p className="text-white text-base font-black tracking-tighter uppercase font-mono mt-1">{stat.value}</p>
              <span className="text-[8px] text-green-500 font-bold uppercase block mt-1">{stat.status}</span>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          {[
            { 
              key: 'man_editor', 
              engine: 'Human Editor (Lead typeset)', 
              spec: 'Est. Gold-Standard calibration by veteran typesetters.',
              translation: 'Damn you, Griffith...! Are you really going to sacrifice all of us...?', 
              accentBadge: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
              highlight: true 
            },
            { 
              key: 'gemini', 
              engine: 'Gemini 1.5 Pro (Manga-tuned)', 
              spec: 'Linguistic contextual alignment matching expressive dramatic arcs.',
              translation: 'Damn Griffith...! You really... to throw everything away...!', 
              accentBadge: 'bg-[#00f0ff]/10 text-[#00f0ff] border border-[#00f0ff]/20' 
            },
            { 
              key: 'llama', 
              engine: 'Llama-3-70B (Base translator)', 
              spec: 'High formal vocabulary accuracy with standard literal mappings.',
              translation: 'Curse you Griffith. Indeed are you choosing to sacrifice us?', 
              accentBadge: 'bg-neutral-900 text-neutral-400 border border-neutral-800' 
            },
            { 
              key: 'deepl', 
              engine: 'DeepL Translate (Standard translation)', 
              spec: 'Generic translation pipeline ignoring localized manga contexts.',
              translation: 'Griffith! You bastard! Are you sacrificing us too?', 
              accentBadge: 'bg-neutral-900 text-neutral-400 border border-neutral-800' 
            },
          ].map((item) => {
            const vPercentage: number = totalVotesCount > 0 ? Math.round(((votes[item.key] as number) / totalVotesCount) * 100) : 0;
            return (
              <div 
                key={item.key}
                className={cn(
                  "p-5 bg-neutral-950 border rounded-xs relative flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all",
                  item.highlight ? "border-emerald-500/30 bg-emerald-500/[0.01]" : "border-neutral-900 hover:border-neutral-800"
                )}
              >
                <div className="space-y-1.5 md:w-1/3">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-sans font-black text-white uppercase">{item.engine}</h4>
                    {item.highlight && (
                      <span className="px-1.5 py-0.5 rounded-xs text-[7px] font-mono bg-emerald-500 text-black font-black uppercase">
                        VANGUARD CHOICE
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-neutral-500 leading-normal font-sans tracking-normal select-text leading-tight">{item.spec}</p>
                </div>

                <div className="flex-1 select-text">
                  <div className="bg-black border border-neutral-900 rounded-sm p-4 font-sans text-xs italic font-bold text-zinc-200 leading-relaxed max-w-lg">
                    "{item.translation}"
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 font-mono text-[10px]">
                  <div className="text-right">
                    <p className="text-white font-black">{votes[item.key] as number} votes</p>
                    <p className={cn("font-bold text-[9px] mt-0.5", item.highlight ? "text-emerald-500" : "text-neutral-500")}>
                      {vPercentage}% weight count
                    </p>
                  </div>

                  <button
                    onClick={() => handleConsensusVote(item.key)}
                    className={cn(
                      "h-10 text-[9px] font-black uppercase tracking-widest px-4 border transition-all cursor-pointer rounded-xs flex items-center justify-center gap-1.5 active:scale-95 text-center",
                      item.highlight 
                        ? "bg-emerald-500 text-black border-emerald-500 hover:bg-emerald-600" 
                        : "bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700"
                    )}
                  >
                    <span>VOTE</span>
                  </button>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};


/* ===========================================================================
   Module 5: Weekly Drops Catalog Tracker (From ReaderExtras)
   =========================================================================== */
const WeeklyDrops: React.FC = () => {
  const calendar = [
    { day: 'MON 月', active: true, title: 'Akira', chap: 'Ch. 120', status: 'RELEASED', badge: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' },
    { day: 'TUE 火', active: false, title: 'No major releases scheduled', chap: '', status: 'PAUSED', badge: 'bg-[#555]/15 border-neutral-800 text-neutral-500' },
    { day: 'WED 水', active: true, title: 'Vinland Saga', chap: 'Ch. 218', status: 'READY', badge: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
    { day: 'THU 木', active: false, title: 'No major releases scheduled', chap: '', status: 'PAUSED', badge: 'bg-[#555]/15 border-neutral-800 text-neutral-500' },
    { day: 'FRI 金', active: true, title: 'Chainsaw Man', chap: 'Ch. 188', status: 'PROCESSING', badge: 'bg-amber-500/10 text-amber-500 border-amber-500/30 animate-pulse' },
    { day: 'SAT 土', active: true, title: 'Berserk', chap: 'Ch. 364', status: 'RELEASED', badge: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' },
    { day: 'SUN 日', active: true, title: 'Vagabond', chap: 'Ch. 327', status: 'READY', badge: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
  ];

  return (
    <div className="w-full space-y-6 select-none">
      <div className="border-b border-neutral-900 pb-4">
        <h2 className="text-md font-black uppercase text-white tracking-widest leading-none font-sans">Weekly Drops Calendar</h2>
        <span className="text-[9.5px] font-mono text-neutral-500 uppercase font-black">Release timelines for active translation loops</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4">
        {calendar.map((item) => (
          <div 
            key={item.day}
            className={cn(
              "bg-black border border-neutral-900/60 p-4 rounded-xs min-h-[160px] flex flex-col justify-between hover:border-neutral-800 transition-all cursor-pointer",
              !item.active && "opacity-30"
            )}
          >
            <div>
              <p className="text-[9px] font-mono font-black text-neutral-500 mb-4">{item.day}</p>
              <h4 className="text-xs font-black text-zinc-100 uppercase">{item.title}</h4>
              <p className="text-[10px] font-mono text-[#e8283c] mt-1 font-bold">{item.chap}</p>
            </div>

            <span className={cn(
              "text-[7.5px] font-mono tracking-widest font-black px-1.5 py-0.5 border rounded-xs text-center block mt-4",
              item.badge
            )}>
              {item.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};


/* ===========================================================================
   Module 6: Active Bookshelf Progress Logs (From ReaderExtras)
   =========================================================================== */
const MyBookshelf: React.FC<{ onRead: (seriesId: string) => void }> = ({ onRead }) => {
  const bookshelf = [
    { id: '1', title: 'Berserk', progress: 'Ch. 363 (Left off panel 4)', lastRead: '22 minutes ago', banner: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=300' },
    { id: '2', title: 'Vagabond', progress: 'Ch. 327 (Completed)', lastRead: '3 days ago', banner: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=300' },
  ];

  return (
    <div className="w-full space-y-6">
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 select-none">
        {[
          { label: 'Weekly Reading Streaks', value: '47 WEEKS 🔥', highlight: true },
          { label: 'Total Pages Scanned', value: '12,982 PAGES', highlight: false },
          { label: 'Community Tip Badges', value: '7 CONTRIBUTIONS 💖', highlight: false },
        ].map((stat) => (
          <div key={stat.label} className="bg-black border border-neutral-900 p-5 rounded-xs">
            <p className="text-[8px] font-mono font-black text-neutral-500 uppercase mb-2">{stat.label}</p>
            <p className={cn("text-2xl font-black tracking-tighter uppercase font-mono mt-1", stat.highlight ? "text-[#e8283c]" : "text-white")}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="border-b border-neutral-900 pb-4 select-none">
        <h2 className="text-md font-black uppercase text-white tracking-widest leading-none font-sans">My Bookshelf</h2>
        <span className="text-[9.5px] font-mono text-neutral-500 uppercase font-black">Your current personal reading indexes</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {bookshelf.map((b) => (
          <div 
            key={b.id}
            onClick={() => onRead(b.id)}
            className="bg-black border border-neutral-900 hover:border-neutral-800 p-4 rounded-xs flex items-center justify-between transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-4">
              <div 
                className="w-12 h-16 bg-cover bg-center border border-neutral-900 grayscale group-hover:grayscale-0 transition-all shrink-0" 
                style={{ backgroundImage: `url('${b.banner}')` }} 
              />
              <div className="font-sans">
                <h4 className="text-sm font-black text-white uppercase group-hover:text-[#e8283c] transition-colors">
                  {b.title}
                </h4>
                <p className="text-[10px] text-zinc-400 font-bold mt-1">
                  Active bookmark: <span className="text-white font-black">{b.progress}</span>
                </p>
                <p className="text-[8px] font-mono font-bold text-neutral-600 mt-1 uppercase">
                  Read {b.lastRead}
                </p>
              </div>
            </div>

            <button className="bg-neutral-950 border border-neutral-800 text-neutral-400 group-hover:text-white group-hover:border-white px-3 py-1.5 font-mono text-[9px] uppercase font-bold tracking-wider rounded-xs transition-colors flex items-center gap-1.5 shrink-0 self-center">
              <Play size={9} fill="currentColor" />
              <span>Resume</span>
            </button>
          </div>
        ))}
      </div>

    </div>
  );
};


/* ===========================================================================
   Module 7: Contributor Credit Leaderboard (From ReaderExtras)
   =========================================================================== */
const Leaderboard: React.FC = () => {
  const users = [
    { rank: 1, handle: '@aman_typesets', bio: 'Obsessively align spaces on Berserk bubbles since 2021', score: '382K words', reads: '12.4M reads' },
    { rank: 2, handle: '@emily_draws', bio: 'Redrawing complex sfx sweeps behind Japanese SFX labels', score: '298K words', reads: '9.1M reads' },
    { rank: 3, handle: '@chanakya.b', bio: 'Lead translator. Calibrating Gemma-9B translator parameters.', score: '241K words', reads: '4.2M reads', highlight: true },
    { rank: 4, handle: '@shibuya_guy', bio: 'Quality assurance checker', score: '184K words', reads: '2.5M reads' },
  ];

  return (
    <div className="w-full space-y-6">
      <div className="border-b border-neutral-900 pb-4 select-none">
        <h2 className="text-md font-black uppercase text-white tracking-widest leading-none font-sans">Translator Leaderboard</h2>
        <span className="text-[9.5px] font-mono text-neutral-500 uppercase font-black">Community roles, contribution logs, and payout multipliers</span>
      </div>

      <div className="space-y-3">
        {users.map((u) => (
          <div 
            key={u.handle}
            className={cn(
              "bg-black border p-5 rounded-xs flex items-center justify-between group",
              u.highlight ? "border-[#e8283c]/30 bg-[#e8283c]/5" : "border-neutral-900/60 hover:border-neutral-800"
            )}
          >
            <div className="flex items-center gap-6">
              <div className={cn(
                "w-9 h-9 rounded-sm flex items-center justify-center font-mono font-black text-xs shrink-0 select-none",
                u.rank === 1 ? "bg-amber-500/10 text-amber-500 border border-amber-500/35" :
                u.rank === 2 ? "bg-zinc-400/10 text-zinc-400 border border-zinc-500/35" :
                u.rank === 3 ? "bg-[#e8283c]/10 text-[#e8283c] border border-[#e8283c]/35 animate-pulse" :
                "bg-neutral-900 text-zinc-500 border border-neutral-800"
              )}>
                #{u.rank}
              </div>

              <div className="font-sans space-y-1">
                <div className="flex items-baseline gap-2">
                  <h4 className="text-sm font-black text-white uppercase group-hover:text-[#e8283c] transition-colors">{u.handle}</h4>
                  {u.highlight && <span className="text-[7.5px] tracking-widest bg-[#e8283c] text-black font-mono font-black px-1.5 py-0.5 rounded-xs uppercase">YOU</span>}
                </div>
                <p className="text-xs text-neutral-400 max-w-xl">{u.bio}</p>
              </div>
            </div>

            <div className="text-right font-mono text-[10px] space-y-0.5 shrink-0 pl-4">
              <p className="text-white font-black">{u.score}</p>
              <p className="text-[#e8283c] font-bold">{u.reads}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


/* ===========================================================================
   Module 8: Manifesto Values Statement (From ReaderExtras)
   =========================================================================== */
const Manifesto: React.FC = () => {
  return (
    <div className="w-full max-w-2xl bg-black border border-neutral-900 p-8 rounded-sm select-none font-sans space-y-6 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-5">
        <HalftoneBg color="#e8283c" size={10} dotSize={1.5} />
      </div>
      
      <div className="flex items-center justify-between border-b border-neutral-900 pb-4">
        <h2 className="text-md font-black uppercase text-[#e8283c] tracking-widest leading-none font-sans">YOMU. Manifesto Blueprint</h2>
        <div className="w-6 h-6 bg-[#e8283c]/15 border border-[#e8283c]/25 flex items-center justify-center font-bold text-[10px] text-[#e8283c]">YO</div>
      </div>

      <div className="space-y-4 leading-relaxed text-zinc-300 font-sans text-sm select-text">
        <p className="text-base text-white font-extrabold font-sans">
          Manga is literature. It should be free, open-source, and typeset by humans on peerless digital interfaces.
        </p>
        <p>
          We construct machine workflows to detect segments, remove foreign lettering, and inpaint blank sweeps. But the typeset, the rhythm, and the voice are human. No algorithm should mask author intent.
        </p>
        <p>
          Yomu binds translators to readers directly, providing transparent compensation via direct ledger support. No paywalls, no pop-up redirect ads. Keep manga real.
        </p>
      </div>

      <div className="pt-6 border-t border-neutral-900 flex justify-between font-mono text-[9px] text-[#e8283c] font-extrabold uppercase select-none">
        <span>EST. 2026</span>
        <span>讀む — TO READ</span>
      </div>
    </div>
  );
};


/* ===========================================================================
   Module 9: Ingest API OpenAPI Gateway (From ReaderExtras)
   =========================================================================== */
const APIDocs: React.FC = () => {
  return (
    <div className="w-full space-y-6">
      <div className="border-b border-neutral-900 pb-4 select-none">
        <h2 className="text-md font-black uppercase text-white tracking-widest leading-none font-sans">Public OpenAPI Gateway</h2>
        <span className="text-[9.5px] font-mono text-neutral-500 uppercase font-black">Connect Tachiyomi or custom client libraries directly</span>
      </div>

      <div className="bg-black border border-neutral-900 p-6 rounded-sm space-y-6 select-text">
        <div className="space-y-2">
          <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 font-mono text-[8px] font-black px-2 py-0.5 rounded-xs uppercase tracking-widest">GET HTTP</span>
          <h4 className="text-sm font-black text-white font-mono">/v1/series/:id/chapters</h4>
          <p className="text-xs text-neutral-400 font-sans leading-relaxed">
            Returns all mapped chapters with verified boundary blocks and typeset translation JSONs.
          </p>
        </div>

        <div className="space-y-2 border-t border-neutral-950 pt-4">
          <span className="bg-blue-500/15 text-blue-400 border border-blue-500/25 font-mono text-[8px] font-black px-2 py-0.5 rounded-xs uppercase tracking-widest">POST HTTP</span>
          <h4 className="text-sm font-black text-white font-mono">/v1/chapters/ingest</h4>
          <p className="text-xs text-neutral-400 font-sans leading-relaxed">
            Pushes new CBZ scans to the YOLO pipeline, generating detection files asynchronously.
          </p>
        </div>

        <div className="bg-[#050505] border border-neutral-950 p-4 rounded-xs font-mono text-[9.5px]">
          <pre className="text-zinc-500 font-medium">
{`{
  "status": "synchronized",
  "pipeline_ocr": "PP-OCRv4",
  "chapters_count": 364,
  "acceptance_average": "94.2%"
}`}
          </pre>
        </div>
      </div>
    </div>
  );
};


/* ===========================================================================
   Module 10: Live Design Tokens & Spec Primitive Playground
   =========================================================================== */
const DesignPrimitivesPlayground: React.FC<{ currentColors: any, addToast: any }> = ({ currentColors, addToast }) => {
  const [linesCount, setLinesCount] = useState(24);
  const [dotSpace, setDotSpace] = useState(6);
  const [dotRadius, setDotRadius] = useState(1);
  const [stripeGap, setStripeGap] = useState(12);
  const [stripeAngle, setStripeAngle] = useState(-45);

  return (
    <div className="space-y-6">
      <div className="border-b border-neutral-900 pb-4 select-none">
        <h2 className="text-md font-black uppercase text-white tracking-widest leading-none font-sans">Design Primitive Sandbox</h2>
        <span className="text-[10.5px] font-mono text-neutral-500 uppercase font-black">Interactively inspect or verify retro manga halftone overlays and action lines</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Controls Column */}
        <div className="lg:col-span-5 space-y-6 font-mono text-[10px] select-none bg-[#0c0c0c] border border-neutral-950 p-6 rounded-xs">
          <span className="text-[8.5px] font-black uppercase text-[#888] tracking-widest block border-b border-neutral-900 pb-2">VARIABLE MUTATORS</span>
          
          <div className="space-y-5">
            {/* Control 1: Action Lines count */}
            <div className="space-y-2">
              <div className="flex justify-between font-bold text-neutral-400">
                <span>ACTION LINES EXPONENTS</span>
                <span className="text-white font-black">{linesCount} RADIALLY</span>
              </div>
              <input 
                type="range"
                min="12"
                max="64"
                value={linesCount}
                onChange={(e) => setLinesCount(parseInt(e.target.value))}
                className="w-full h-1 bg-neutral-900 border border-neutral-955 cursor-pointer outline-none appearance-none"
              />
            </div>

            {/* Control 2: Halftone spacing */}
            <div className="space-y-2">
              <div className="flex justify-between font-bold text-neutral-400">
                <span>HALFTONE CELL SIZE</span>
                <span className="text-white font-black">{dotSpace}px INDEX</span>
              </div>
              <input 
                type="range"
                min="4"
                max="16"
                value={dotSpace}
                onChange={(e) => setDotSpace(parseInt(e.target.value))}
                className="w-full h-1 bg-neutral-900 border border-neutral-955 cursor-pointer outline-none appearance-none"
              />
            </div>

            {/* Control 3: Halftone radius */}
            <div className="space-y-2">
              <div className="flex justify-between font-bold text-neutral-400">
                <span>HALFTONE SPHERE DOT RADIUS</span>
                <span className="text-white font-black">{dotRadius}px RAD</span>
              </div>
              <input 
                type="range"
                step="0.5"
                min="0.5"
                max="4"
                value={dotRadius}
                onChange={(e) => setDotRadius(parseFloat(e.target.value))}
                className="w-full h-1 bg-neutral-900 border border-neutral-955 cursor-pointer outline-none appearance-none"
              />
            </div>

            {/* Control 4: Diagonal stripes gap */}
            <div className="space-y-2">
              <div className="flex justify-between font-bold text-neutral-400">
                <span>DIAGONAL STRIPES INTERVAL</span>
                <span className="text-white font-black">{stripeGap}px GAP</span>
              </div>
              <input 
                type="range"
                min="6"
                max="30"
                value={stripeGap}
                onChange={(e) => setStripeGap(parseInt(e.target.value))}
                className="w-full h-1 bg-neutral-900 border border-neutral-955 cursor-pointer outline-none appearance-none"
              />
            </div>

            {/* Control 5: Diagonal stripes angle */}
            <div className="space-y-2">
              <div className="flex justify-between font-bold text-neutral-400">
                <span>DIAGONAL STRIPES ANGLE</span>
                <span className="text-white font-black">{stripeAngle}° DEG</span>
              </div>
              <input 
                type="range"
                min="-90"
                max="90"
                value={stripeAngle}
                onChange={(e) => setStripeAngle(parseInt(e.target.value))}
                className="w-full h-1 bg-neutral-900 border border-neutral-955 cursor-pointer outline-none appearance-none"
              />
            </div>
          </div>

          <button
            onClick={() => {
              setLinesCount(24);
              setDotSpace(6);
              setDotRadius(1);
              setStripeGap(12);
              setStripeAngle(-45);
              addToast('info', 'Primitives Reset', 'Restored pristine layout specifications for SVG vectors.');
            }}
            className="w-full bg-[#111] hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-700 py-2.5 text-[9px] font-mono font-black uppercase text-center rounded-xs transition-colors"
          >
            RESTORE ORIGINAL GRAPHIC TOKEN VALUES
          </button>
        </div>

        {/* Live Graphic Rendering Frame Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-black/80 border border-neutral-950 p-6 rounded-xs relative h-[360px] overflow-hidden flex flex-col justify-end">
            
            {/* Live SVG layers compiled nested */}
            <DiagonalStripes color={currentColors.colorCode} opacity={0.06} gap={stripeGap} angle={stripeAngle} />
            <HalftoneBg color={currentColors.colorCode} size={dotSpace} dotSize={dotRadius} opacity={0.25} />
            <ActionLines color={currentColors.colorCode} count={linesCount} opacity={0.12} />
            
            {/* Centered graphic element */}
            <div className="relative z-10 self-center mb-auto pt-16 flex flex-col justify-center items-center select-none text-center">
              <span className="font-manga text-[110px] text-white/5 font-black leading-none uppercase tracking-tighter">YO</span>
              <span className="text-[10px] font-mono font-extrabold text-white bg-black border border-neutral-900/60 px-3 py-1.5 uppercase tracking-widest rounded-xs pt-1 shadow-2xl leading-none">
                REPLAYING CUSTOM DESIGN primitives
              </span>
            </div>

            <div className="relative z-10 border border-neutral-900/60 bg-neutral-950/90 p-4 rounded-xs">
              <p className="text-[8px] font-mono font-black uppercase tracking-wider text-rose-500 mb-1 leading-none">RENDERING BLUEPRINTS LAYER</p>
              <p className="text-[10px] text-zinc-400 font-medium leading-normal lowercase tracking-normal select-text">
                This utilizes browser CSS linear gradients alongside raw inline generated SVGs as multiple repeating backdrops, achieving high performance and scale factor accuracy.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

/* ===========================================================================
   Module 11: Interactive Visual SFX & Haptic Presentation Sandbox
   =========================================================================== */
interface PresetConfig {
  name: string;
  textColor: string;
  bgColor: string;
  skewX: number;
  skewY: number;
  fontClass: string;
  borderStyle: 'solid' | 'rugged' | 'glow';
  distressFilter: string;
  desc: string;
}

const PRESETS: Record<string, PresetConfig> = {
  'dark-fantasy': {
    name: 'Chiller Gothic (Dark Fantasy)',
    textColor: '#ff1e1e',
    bgColor: '#ffffff',
    skewX: -14,
    skewY: 8,
    fontClass: 'font-serif tracking-tighter uppercase font-black italic select-text text-red-600',
    borderStyle: 'glow',
    distressFilter: 'brightness(1.4) contrast(180%) drop-shadow(0 0 10px rgba(255,10,10,0.6))',
    desc: 'Uncanny, serrated crimson lettering optimized for grotesque or highly tense dialogue beats.'
  },
  'modern-action': {
    name: 'Slab Impact (Modern Action)',
    textColor: '#000000',
    bgColor: '#ffffff',
    skewX: 20,
    skewY: -4,
    fontClass: 'font-sans tracking-tight uppercase font-extrabold italic select-text text-black',
    borderStyle: 'rugged',
    distressFilter: 'contrast(160%) saturate(140%) drop-shadow(4px 4px 0px rgba(0,0,0,0.95))',
    desc: 'Heavyweight sans-serif block letterform slanting radically to represent explosive kinetic energy impact.'
  },
  'slice-of-life': {
    name: 'Playful Bubble (Whimsical)',
    textColor: '#ff54b4',
    bgColor: '#ffffff',
    skewX: 6,
    skewY: 6,
    fontClass: 'font-sans tracking-wide uppercase font-black select-text text-pink-500 rounded-lg',
    borderStyle: 'solid',
    distressFilter: 'drop-shadow(2px 2px 0px #000)',
    desc: 'Rounded cheerful balloons capturing bubble-like humors, slice-of-life calls, or comedic surprise.'
  },
  'cyber-neon': {
    name: 'Sci-Fi Cyber (Neon)',
    textColor: '#00f0ff',
    bgColor: '#070710',
    skewX: -22,
    skewY: 0,
    fontClass: 'font-mono tracking-widest uppercase font-extrabold select-text text-cyan-400',
    borderStyle: 'glow',
    distressFilter: 'drop-shadow(0 0 12px rgba(0,240,255,0.95))',
    desc: 'Holographic, neon-slanted monospace with artificial scanline matrix filters for mechanical action.'
  }
};

const VisualSFXSandbox: React.FC<{ currentColors: any, addToast: any }> = ({ currentColors, addToast }) => {
  const [sfxText, setSfxText] = useState<'KABOOM!!' | string>('KABOOM!!');
  const [selectedPreset, setSelectedPreset] = useState<string>('modern-action');
  
  // Custom Sliders
  const [skewX, setSkewX] = useState<number>(20);
  const [skewY, setSkewY] = useState<number>(-4);
  const [halftoneOpacity, setHalftoneOpacity] = useState<number>(0.25);
  const [borderWeight, setBorderWeight] = useState<number>(3); // border distress or outline scale
  const [textScale, setTextScale] = useState<number>(44); // text size
  const [borderStyle, setBorderStyle] = useState<'solid' | 'rugged' | 'glow'>('rugged');
  
  const [contrastFormat, setContrastFormat] = useState<'pure-ink' | 'vintage-newsprint' | 'digital-e-ink'>('pure-ink');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isHapticActive, setIsHapticActive] = useState<boolean>(false);
  const [isVignetteFlash, setIsVignetteFlash] = useState<boolean>(false);

  // Dynamic contrast formats classes
  const getContrastStyles = () => {
    switch (contrastFormat) {
      case 'vintage-newsprint':
        return {
          bg: 'bg-[#f4ebd4]',
          border: 'border-[#dfd1b3]',
          textColor: 'text-[#2a2926]',
          desc: 'Simulated 55lb soft pulp yellowed newsprint paper format with fibers.'
        };
      case 'digital-e-ink':
        return {
          bg: 'bg-[#cfd3ce]',
          border: 'border-[#b5b8b4]',
          textColor: 'text-[#1c1d1c]',
          desc: '16-level grayscale matte electronic paper format with pixel grid.'
        };
      default: // pure-ink
        return {
          bg: 'bg-white',
          border: 'border-black',
          textColor: 'text-black',
          desc: 'Absolute contrast pristine white ledger paper format.'
        };
    }
  };

  const handleContrastChange = (newFormat: 'pure-ink' | 'vintage-newsprint' | 'digital-e-ink') => {
    setContrastFormat(newFormat);
    if (newFormat === 'digital-e-ink') {
      setIsRefreshing(true);
      setTimeout(() => setIsRefreshing(false), 400);
      addToast('info', 'E-Ink Refresh Active', 'Simulated 400ms physical screen refresh.');
    } else {
      addToast('success', 'Contrast Format Updated', `Environment updated to: ${newFormat.toUpperCase()}`);
    }
  };

  const applyPreset = (key: string) => {
    const config = PRESETS[key];
    if (!config) return;
    setSelectedPreset(key);
    setSkewX(config.skewX);
    setSkewY(config.skewY);
    setBorderStyle(config.borderStyle);
    if (key === 'cyber-neon') {
      setContrastFormat('pure-ink'); // contrast suits cyber better
    }
    addToast('success', `${config.name} loaded`, 'Aesthetic presets are injected and editable below.');
  };

  const currentPreset = PRESETS[selectedPreset] || PRESETS['modern-action'];
  const contrastConfig = getContrastStyles();

  // Pure Web Audio procedural sound synthesis synchronized with haptic UI playback
  const handleHapticImpact = () => {
    setIsHapticActive(true);
    setIsVignetteFlash(true);

    // Turn off haptic states after timing
    setTimeout(() => {
      setIsHapticActive(false);
    }, 450);

    setTimeout(() => {
      setIsVignetteFlash(false);
    }, 750);

    // Play synthesized sfx
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) {
      addToast('warning', 'Sound API Unavailable', 'Subtle haptic shake triggered, but Web Audio is blocked.');
      return;
    }

    try {
      const audioCtx = new AudioCtx();
      
      if (selectedPreset === 'dark-fantasy') {
        // Uncanny creepy drone sweep
        const drone = audioCtx.createOscillator();
        const pitchLFO = audioCtx.createOscillator();
        const pitchGain = audioCtx.createGain();
        const mainGain = audioCtx.createGain();

        drone.type = 'sawtooth';
        drone.frequency.setValueAtTime(140, audioCtx.currentTime);
        drone.frequency.exponentialRampToValueAtTime(45, audioCtx.currentTime + 0.65);

        pitchLFO.type = 'sine';
        pitchLFO.frequency.setValueAtTime(18, audioCtx.currentTime);
        pitchGain.gain.setValueAtTime(25, audioCtx.currentTime);

        mainGain.gain.setValueAtTime(0, audioCtx.currentTime);
        mainGain.gain.linearRampToValueAtTime(0.40, audioCtx.currentTime + 0.05);
        mainGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.70);

        pitchLFO.connect(pitchGain);
        pitchGain.connect(drone.frequency);
        drone.connect(mainGain);
        mainGain.connect(audioCtx.destination);

        drone.start();
        pitchLFO.start();
        drone.stop(audioCtx.currentTime + 0.70);
        pitchLFO.stop(audioCtx.currentTime + 0.70);
        addToast('success', 'Gothic Scream Rumble', 'Synthesized 140Hz downward sweep + 18Hz pitch LFO vibration.');
      } 
      else if (selectedPreset === 'modern-action') {
        // Dramatic explosive percussion thud
        const osc = audioCtx.createOscillator();
        const sub = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(35, audioCtx.currentTime + 0.55);

        sub.type = 'sine';
        sub.frequency.setValueAtTime(50, audioCtx.currentTime);
        sub.frequency.exponentialRampToValueAtTime(20, audioCtx.currentTime + 0.55);

        gain.gain.setValueAtTime(0, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.65, audioCtx.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.60);

        osc.connect(gain);
        sub.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start();
        sub.start();
        osc.stop(audioCtx.currentTime + 0.60);
        sub.stop(audioCtx.currentTime + 0.60);
        addToast('success', 'Explosive Action Impact', 'Synthesized seismic 50Hz bass boom + 180Hz rapid sweep.');
      } 
      else if (selectedPreset === 'slice-of-life') {
        // Rhythmic cutesy jump sound
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, audioCtx.currentTime);
        osc.frequency.quadraticRampToValueAtTime(580, audioCtx.currentTime + 0.22);

        gain.gain.setValueAtTime(0, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.35, audioCtx.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.28);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start();
        osc.stop(audioCtx.currentTime + 0.30);
        addToast('success', 'Whimsical Bubble Jump', 'Synthesized cute upwards 220Hz -> 580Hz soundscape.');
      } 
      else {
        // Cyber neon high pass frequency sweep
        const osc = audioCtx.createOscillator();
        const delay = audioCtx.createDelay();
        const gain = audioCtx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.45);

        gain.gain.setValueAtTime(0, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.32, audioCtx.currentTime + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.50);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start();
        osc.stop(audioCtx.currentTime + 0.50);
        addToast('success', 'Cyber Laser Ring', 'Synthesized 800Hz digital ring laser swept back to 300Hz.');
      }
    } catch (err) {
      console.warn('Web Audio synthesis failed, gracefully proceeding.', err);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Scope definition banner */}
      <div className="border-b border-neutral-900 pb-4 flex flex-col md:flex-row md:justify-between md:items-start gap-4 select-none">
        <div>
          <h2 className="text-md font-black uppercase text-white tracking-wider leading-none">Visual sfx playground & Haptic tester</h2>
          <span className="text-[10px] text-neutral-500 font-bold uppercase block mt-1">
            Evaluate distress-styled lettering overlays & test immersive web keyframe/vignette shaking without backend server pipelines
          </span>
        </div>
        
        {/* Playback trigger */}
        <button
          onClick={handleHapticImpact}
          className="bg-red-600 hover:bg-red-500 hover:scale-102 border border-red-700 hover:border-red-600 px-4 py-2 font-mono text-[10px] uppercase font-black tracking-widest text-white shadow-lg transition-all rounded-xs flex items-center gap-2"
        >
          <Play size={11} className="fill-current" />
          <span>EXECUTE HAPTIC IMPACT</span>
        </button>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes haptic-shake {
          0% { transform: translate(0, 0) rotate(0deg); }
          12% { transform: translate(-5px, 3px) rotate(-2deg); }
          24% { transform: translate(4px, -3px) rotate(1.5deg); }
          36% { transform: translate(-4px, -4px) rotate(-1.5deg); }
          48% { transform: translate(5px, 3px) rotate(2deg); }
          60% { transform: translate(-3px, 4px) rotate(-1deg); }
          72% { transform: translate(4px, -2px) rotate(1.5deg); }
          84% { transform: translate(-2px, 3px) rotate(-0.5deg); }
          100% { transform: translate(0, 0) rotate(0deg); }
        }
        .animate-haptic-shake {
          animation: haptic-shake 0.45s cubic-bezier(.36,.07,.19,.97) both;
        }
      `}} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Interactive Playback Settings & Preset Dials */}
        <div className="lg:col-span-4 space-y-6 font-mono text-[10.5px] select-none">
          
          {/* Preset Buttons Grid */}
          <div className="bg-[#0c0c0c] border border-neutral-950 p-5 rounded-xs space-y-3.5">
            <span className="text-[8.5px] font-black uppercase tracking-widest text-neutral-500 block border-b border-neutral-900 pb-2">
              TYPESETTING PRESETS (GENRE SELECT)
            </span>
            <div className="grid grid-cols-2 gap-2">
              {Object.keys(PRESETS).map((key) => {
                const isSelected = selectedPreset === key;
                return (
                  <button
                    key={key}
                    onClick={() => applyPreset(key)}
                    className={cn(
                      "px-3 py-2 border rounded-xs font-black uppercase text-[9px] transition-all text-center cursor-pointer",
                      isSelected
                        ? "bg-red-600/10 border-red-500 text-red-500 shadow-[0_0_8px_rgba(239,68,68,0.15)]"
                        : "bg-[#111] border-neutral-800 text-zinc-400 hover:text-white hover:border-neutral-700"
                    )}
                  >
                    {PRESETS[key].name.split(' (')[0]}
                  </button>
                );
              })}
            </div>
            <p className="text-[9px] text-zinc-500 leading-normal font-medium capitalize mt-1.5 font-sans">
              {currentPreset.desc}
            </p>
          </div>

          {/* Differential Contrast Toggle selection */}
          <div className="bg-[#0c0c0c] border border-[#141414] p-5 rounded-xs space-y-4">
            <span className="text-[8.5px] font-black uppercase tracking-widest text-neutral-500 block border-b border-neutral-900 pb-2">
              DIFFERENTIAL CONTRAST FORMATS
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'pure-ink', label: 'PURE INK' },
                { id: 'vintage-newsprint', label: 'NEWSPRINT' },
                { id: 'digital-e-ink', label: 'E-INK' }
              ].map((fmt) => (
                <button
                  key={fmt.id}
                  onClick={() => handleContrastChange(fmt.id as any)}
                  className={cn(
                    "py-2 border text-[8px] font-black rounded-xs transition-all uppercase text-center cursor-pointer block",
                    contrastFormat === fmt.id
                      ? "bg-white text-black border-white"
                      : "bg-[#111] border-neutral-805 text-zinc-500 hover:text-white"
                  )}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
            <p className="text-[9px] text-zinc-500 leading-normal font-sans pt-1 font-semibold block capitalize">
              {contrastConfig.desc}
            </p>
          </div>

          {/* Variables Sliders Container */}
          <div className="bg-[#0c0c0c] border border-neutral-950 p-5 rounded-xs space-y-4">
            <span className="text-[8.5px] font-black uppercase tracking-widest text-[#555] block border-b border-neutral-900 pb-2">
              DISTRESS & SKEWING MUTATORS
            </span>

            {/* Input SFX text */}
            <div className="space-y-1.5 font-mono text-[9px]">
              <span className="text-zinc-500 font-bold uppercase block text-[8px]">INPUT ENGLISH LOCALIZED TEXT:</span>
              <input
                type="text"
                value={sfxText}
                onChange={(e) => setSfxText(e.target.value)}
                maxLength={18}
                placeholder="Type letterings (eg SWOOSH)..."
                className="w-full bg-black border border-neutral-850 focus:border-red-500 px-3 py-2 text-xs focus:outline-none tracking-wide text-zinc-100 uppercase font-black"
              />
            </div>

            {/* Slider 1: Skew X */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-bold text-neutral-400">
                <span>IMPACT SHEAR (SKEW X)</span>
                <span className="text-zinc-100 font-black">{skewX}° DEG</span>
              </div>
              <input
                type="range"
                min="-45"
                max="45"
                value={skewX}
                onChange={(e) => setSkewX(parseInt(e.target.value))}
                className="w-full h-1 bg-neutral-900 border border-neutral-955 cursor-pointer appearance-none rounded-full"
              />
            </div>

            {/* Slider 2: Skew Y */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-bold text-neutral-400">
                <span>VERTICAL SLANT (SKEW Y)</span>
                <span className="text-zinc-100 font-black">{skewY}° DEG</span>
              </div>
              <input
                type="range"
                min="-20"
                max="20"
                value={skewY}
                onChange={(e) => setSkewY(parseInt(e.target.value))}
                className="w-full h-1 bg-neutral-900 border border-neutral-955 cursor-pointer appearance-none rounded-full"
              />
            </div>

            {/* Slider 3: Halftone pattern offset */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-bold text-neutral-400">
                <span>HALFTONE OVERLAY OPACITY</span>
                <span className="text-zinc-100 font-black">{Math.round(halftoneOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={halftoneOpacity * 100}
                onChange={(e) => setHalftoneOpacity(parseInt(e.target.value) / 100)}
                className="w-full h-1 bg-neutral-900 border border-neutral-955 cursor-pointer appearance-none rounded-full"
              />
            </div>

            {/* Slider 4: Border thickness distress */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-bold text-[#555]">
                <span>OUTLINE DISTRESS WEIGHT</span>
                <span className="text-zinc-100 font-black">{borderWeight}px BORDER</span>
              </div>
              <input
                type="range"
                min="1"
                max="8"
                value={borderWeight}
                onChange={(e) => setBorderWeight(parseInt(e.target.value))}
                className="w-full h-1 bg-neutral-900 border border-neutral-955 cursor-pointer appearance-none rounded-full"
              />
            </div>

            {/* Slider 5: Font Scale */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-bold text-neutral-400">
                <span>LETTERING EXPORT SCALE</span>
                <span className="text-zinc-100 font-black">{textScale}px SIZ</span>
              </div>
              <input
                type="range"
                min="24"
                max="80"
                value={textScale}
                onChange={(e) => setTextScale(parseInt(e.target.value))}
                className="w-full h-1 bg-neutral-900 border border-neutral-955 cursor-pointer appearance-none rounded-full"
              />
            </div>

          </div>

        </div>

        {/* Right Live Visual Simulation Container Panel */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Main Simulated Comic Canvas Segment */}
          <div 
            className={cn(
              "w-full h-[380px] rounded-xs relative border-2 overflow-hidden flex flex-col justify-center items-center shadow-2xl transition-all duration-300 select-none",
              contrastConfig.bg,
              contrastConfig.border,
              isHapticActive ? 'animate-haptic-shake border-red-500 scale-[1.015]' : '',
              isRefreshing ? 'opacity-30' : 'opacity-100'
            )}
            style={{
              boxShadow: isHapticActive ? 'inset 0 0 40px rgba(255,10,10,0.4), 0 0 30px rgba(255,18,18,0.2)' : '0 2px 25px rgba(0,0,0,0.85)'
            }}
          >
            {/* Vintage newsprint paper halftone fibers texture backdrop */}
            {contrastFormat === 'vintage-newsprint' && (
              <div className="absolute inset-0 pointer-events-none opacity-[0.06] select-none bg-[radial-gradient(#111_1.5px,transparent_1.5px)] bg-[size:10px_10px]" />
            )}

            {/* E-ink physical screen render grid backdrop */}
            {contrastFormat === 'digital-e-ink' && (
              <div className="absolute inset-0 pointer-events-none opacity-[0.15] select-none bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,#7d807a_2px,#7d807a_3px)]" />
            )}

            {/* Background Sample Manga Artwork - Halftoned and stylized to represent raw action panel */}
            <div className="absolute inset-0 p-5 pointer-events-none select-none opacity-10 flex justify-between items-center">
              <span className="font-manga text-[140px] font-black text-black">斬</span>
              <div className="w-24 h-48 border-4 border-black border-dashed rounded-md rotate-12" />
            </div>

            <div className="absolute top-2 left-2 text-[8px] font-mono select-none font-bold uppercase tracking-wider block opacity-40 text-black">
              LIVE DRAWINGS VIEWPORT PREVIEW . FORMAT: {contrastFormat.toUpperCase()}
            </div>

            {/* Sub-panels layout borders inside */}
            <div className="absolute inset-4 border border-black/5 opacity-5 pointer-events-none">
              <div className="w-1/2 h-full border-r border-black" />
            </div>

            {/* Immersive Timed Story Red Vignette Flash Overlay */}
            {isVignetteFlash && (
              <div className="absolute inset-0 bg-radial-gradient from-transparent via-red-600/10 to-red-600/40 border-[6px] border-red-505 animate-pulse pointer-events-none z-40 transition-opacity duration-200" />
            )}

            {/* Centered localized Visual SFX text element */}
            <div 
              className="relative z-20 flex justify-center items-center h-full select-none"
              style={{
                transform: `skew(${skewX}deg, ${skewY}deg)`,
                filter: currentPreset.distressFilter,
                transition: 'transform 0.1s ease-out'
              }}
            >
              {/* Halftone texture directly inside the text using modern overlay or text shadow styling */}
              <div 
                className={cn(
                  "font-manga text-center select-text relative leading-none px-4 py-2 block tracking-tight uppercase",
                  currentPreset.fontClass
                )}
                style={{
                  fontSize: `${textScale}px`,
                  color: currentPreset.textColor,
                  WebkitTextStroke: `${borderWeight}px ${borderStyle === 'glow' ? 'rgba(0,0,0,0.85)' : '#000000'}`,
                  textShadow: borderStyle === 'glow' 
                    ? `0 0 16px ${currentPreset.textColor}, 0 0 24px ${currentPreset.textColor}` 
                    : `${borderWeight * 1.5}px ${borderWeight * 1.5}px 0px #000`,
                }}
              >
                {/* Halftone patterns backing layer */}
                <div 
                  className="absolute inset-0 pointer-events-none mix-blend-overlay"
                  style={{
                    opacity: halftoneOpacity,
                    backgroundImage: `radial-gradient(ellipse at center, ${currentPreset.textColor} 0%, transparent 80%)`,
                    backgroundSize: '4px 4px'
                  }}
                />
                
                {/* Render Text */}
                {sfxText.toUpperCase() || 'WHOOSH!'}
              </div>
            </div>

            {/* Display active metrics overlay badge */}
            <div className="absolute bottom-4 left-4 right-4 z-10 border border-neutral-900/10 bg-black/85 text-white p-3 rounded-xs font-mono text-[8.5px] uppercase">
              <div className="flex justify-between flex-wrap gap-2 text-neutral-400">
                <span>FONT PRESET: <b className="text-white font-extrabold">{currentPreset.name.split(' (')[0]}</b></span>
                <span>CONTRAST format: <b className={cn("font-extrabold", currentColors.text)}>{contrastFormat}</b></span>
                <span>HAPTIC ANCHOR: <b className="text-[#d6ff00] font-extrabold">LOCAL SHAKE SYNCHRONIZED</b></span>
              </div>
            </div>

          </div>

          {/* Interactive features note */}
          <div className="border border-neutral-900/60 bg-neutral-950 p-4 rounded-xs text-[10px] text-neutral-400 leading-normal font-medium">
            <div className="flex items-center gap-2 text-rose-500 font-mono font-black text-[9px] uppercase mb-1.5">
              <Info size={11} />
              <span>UI/UX Architecture note: zero-dependency haptic triggers</span>
            </div>
            <p className="lowercase">
              In manga tech workflows, layouts can be entirely simulated inside browser sessions using client-side matrices. No background workers are required since Web Audio oscillators and CSS keyframes emulate haptic response speeds within a sub-2ms render loop.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};

