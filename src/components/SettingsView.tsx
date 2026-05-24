import React from 'react';
import { 
  Settings, Paintbrush, Sliders, Eye, RefreshCw, 
  Moon, Volume2, HelpCircle, ToggleLeft, ToggleRight, Type, 
  Sparkles, Check, Play, Info, Layers
} from 'lucide-react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';

export const SettingsView: React.FC = () => {
  const { 
    addToast, 
    activeTheme, 
    setActiveTheme,
    density,
    setDensity,
    halftoneIntensity,
    setHalftoneIntensity,
    reduceMotion,
    setReduceMotion,
    displayFont,
    setDisplayFont,
    sfxFont,
    setSfxFont,
    setTourActive
  } = useStore();

  // Dynamic Theme Colors
  const getThemeColors = (theme: 'ink' | 'neon' | 'volt') => {
    switch (theme) {
      case 'neon':
        return {
          bg: 'bg-[#00f0ff]',
          text: 'text-[#00f0ff]',
          border: 'border-[#00f0ff]',
          borderFocus: 'focus:border-[#00f0ff]',
          badge: 'bg-[#00f0ff]/10 text-[#00f0ff] border-[#00f0ff]/20',
          shadow: 'shadow-[0_0_15px_rgba(0,240,255,0.15)]',
          colorHex: '#00f0ff'
        };
      case 'volt':
        return {
          bg: 'bg-[#d6ff00]',
          text: 'text-[#d6ff00]',
          border: 'border-[#d6ff00]',
          borderFocus: 'focus:border-[#d6ff00]',
          badge: 'bg-[#d6ff00]/10 text-[#d6ff00] border-[#d6ff00]/20',
          shadow: 'shadow-[0_0_15px_rgba(214,255,0,0.15)]',
          colorHex: '#d6ff00'
        };
      default: // ink
        return {
          bg: 'bg-[#e8283c]',
          text: 'text-[#e8283c]',
          border: 'border-[#e8283c]',
          borderFocus: 'focus:border-[#e8283c]',
          badge: 'bg-[#e8283c]/10 text-[#e8283c] border-[#e8283c]/20',
          shadow: 'shadow-[0_0_15px_rgba(232,40,60,0.15)]',
          colorHex: '#e8283c'
        };
    }
  };

  const currentColors = getThemeColors(activeTheme);

  // Available Typography Selections
  const displayFonts = [
    { name: 'Space Grotesk', description: 'Tech-forward geometric display' },
    { name: 'Outfit', description: 'Elegant sans and round capitals' },
    { name: 'Inter', description: 'Swiss modern hyper-legibility standard' },
    { name: 'Playfair Display', description: 'Classic physical literary serif style' },
    { name: 'Cinzel', description: 'Sculptured Roman stone display' }
  ];

  const sfxFonts = [
    { name: 'Permanent Marker', description: 'Aggressive brush marker strokes' },
    { name: 'Fira Code', description: 'Precise engineering ligature monospace' },
    { name: 'JetBrains Mono', description: 'Clean technical data typeface' },
    { name: 'Bangers', description: 'Retro golden-age comic impact display' },
    { name: 'Trash Hand', description: 'Grungy humanistic raw lettering' }
  ];

  const handleSetTheme = (theme: 'ink' | 'neon' | 'volt') => {
    setActiveTheme(theme);
    addToast('success', 'Workspace Theme Bound', `Active rendering token set to ${theme.toUpperCase()}`);
  };

  const handleSetDensity = (newDensity: 'compact' | 'comfortable' | 'spacious') => {
    setDensity(newDensity);
    addToast('info', 'Workspace Density Shifted', `Grid spacing metric configured to ${newDensity.toUpperCase()}`);
  };

  const handleHalftoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    setHalftoneIntensity(val);
  };

  const handleToggleReduceMotion = () => {
    const nextVal = !reduceMotion;
    setReduceMotion(nextVal);
    addToast(
      'info',
      nextVal ? 'Motion Constraints Engaged' : 'Dynamic Transitions Allowed',
      nextVal ? 'Disabling page fade and layout spring physical curves' : 'Enabled standard 3D transform layers and spring physics'
    );
  };

  return (
    <div className="flex-1 bg-[#020202] text-white p-6 md:p-10 font-sans min-h-screen relative overflow-hidden select-none">
      {/* Absolute customizable halftone grid background pattern */}
      <div 
        className="absolute inset-0 halftone-grid pointer-events-none transition-all duration-150" 
        style={{ opacity: halftoneIntensity / 100 }}
      />

      {/* Header section with theme colors */}
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end border-b border-neutral-900 pb-6 mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] font-mono font-black text-neutral-500 mb-2">
            <span>PLATFORM PREFERENCES</span>
            <span>&gt;</span>
            <span className={currentColors.text}>System Workspace Config</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tighter uppercase font-sans flex items-center gap-2.5">
            <Settings className={currentColors.text} size={24} />
            <span>Workspace Preferences</span>
          </h1>
          <p className="text-xs text-neutral-500 mt-2 max-w-lg">
            Configure system design tokens, layout information density ratios, background halftone backplate transparency levels, and rendering typography.
          </p>
        </div>

        <div className="bg-[#050505] border border-neutral-900 px-3 py-2 rounded-xs select-none flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 anim-pulse" />
          <span className="font-mono text-[9px] font-black tracking-wider text-neutral-500 uppercase">
            CONFIG RETRIEVED: ACTIVE
          </span>
        </div>
      </div>

      {/* CORE CONFIGURATION BLOCKS GRID */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: General preferences columns */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* SECTION A: THEME STYLE DIRECTORS */}
          <div className="bg-[#070707] border border-neutral-900 rounded-xs p-5 space-y-5">
            <div className="flex items-center gap-2 font-mono text-[9px] text-[#555] uppercase font-black tracking-widest border-b border-neutral-900/60 pb-2.5">
              <Paintbrush size={11} className={currentColors.text} />
              <span>A. Design Token Scheme (Themes)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Theme: INK */}
              <button
                id="theme-select-ink"
                onClick={() => handleSetTheme('ink')}
                className={cn(
                  "p-4 rounded-xs border text-left transition-all active:scale-[0.98] cursor-pointer flex flex-col justify-between h-28 relative group",
                  activeTheme === 'ink' ? "bg-red-500/[0.02] border-[#e8283c]" : "bg-black border-neutral-900 hover:border-neutral-800"
                )}
              >
                <div className="flex justify-between items-start w-full">
                  <span className="text-xs font-black tracking-wider font-mono">INK (RED VELVET)</span>
                  {activeTheme === 'ink' && <span className="h-1.5 w-1.5 rounded-full bg-[#e8283c]" />}
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-neutral-500 uppercase leading-snug">The classic vintage physical publishing feel. High contrast deep burgundy accents.</p>
                  <div className="h-1 w-12 bg-[#e8283c] mt-2 rounded-full" />
                </div>
              </button>

              {/* Theme: NEON */}
              <button
                id="theme-select-neon"
                onClick={() => handleSetTheme('neon')}
                className={cn(
                  "p-4 rounded-xs border text-left transition-all active:scale-[0.98] cursor-pointer flex flex-col justify-between h-28 relative group",
                  activeTheme === 'neon' ? "bg-cyan-500/[0.02] border-[#00f0ff]" : "bg-black border-neutral-900 hover:border-neutral-800"
                )}
              >
                <div className="flex justify-between items-start w-full">
                  <span className="text-xs font-black tracking-wider font-mono">NEONCYAN (GRID)</span>
                  {activeTheme === 'neon' && <span className="h-1.5 w-1.5 rounded-full bg-[#00f0ff]" />}
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-neutral-500 uppercase leading-snug">Cyberpunk electronic console aesthetics. Vivid fluorescent cyan indicators.</p>
                  <div className="h-1 w-12 bg-[#00f0ff] mt-2 rounded-full" />
                </div>
              </button>

              {/* Theme: VOLT */}
              <button
                id="theme-select-volt"
                onClick={() => handleSetTheme('volt')}
                className={cn(
                  "p-4 rounded-xs border text-left transition-all active:scale-[0.98] cursor-pointer flex flex-col justify-between h-28 relative group",
                  activeTheme === 'volt' ? "bg-[#d6ff00]/[0.02] border-[#d6ff00]" : "bg-black border-neutral-900 hover:border-neutral-800"
                )}
              >
                <div className="flex justify-between items-start w-full">
                  <span className="text-xs font-black tracking-wider font-mono">VOLT (ELECTRIC)</span>
                  {activeTheme === 'volt' && <span className="h-1.5 w-1.5 rounded-full bg-[#d6ff00]" />}
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-neutral-500 uppercase leading-snug">Nuclear green-yellow high visibility overlay labels. Industrial diagnostic vibe.</p>
                  <div className="h-1 w-12 bg-[#d6ff00] mt-2 rounded-full" />
                </div>
              </button>
            </div>
          </div>

          {/* SECTION B: LAYOUT DENSITY */}
          <div className="bg-[#070707] border border-neutral-900 rounded-xs p-5 space-y-4">
            <div className="flex items-center gap-2 font-mono text-[9px] text-[#555] uppercase font-black tracking-widest border-b border-neutral-900/60 pb-2.5">
              <Layers size={11} className={currentColors.text} />
              <span>B. Workspace Information Density</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 select-none">
              {/* Compact */}
              <button
                id="density-select-compact"
                onClick={() => handleSetDensity('compact')}
                className={cn(
                  "p-4 rounded-xs border transition-all active:scale-95 cursor-pointer text-left flex flex-col justify-between h-20",
                  density === 'compact' ? "bg-neutral-900 border-[#eaeaea]" : "bg-black border-neutral-900 hover:border-neutral-800 text-neutral-400 hover:text-white"
                )}
              >
                <span className="text-xs font-black uppercase tracking-wider">COMPACT</span>
                <span className="text-[8.5px] font-mono font-bold text-neutral-500 leading-none">Minimal padding ratios, raw listings size reduction.</span>
              </button>

              {/* Comfortable */}
              <button
                id="density-select-comfortable"
                onClick={() => handleSetDensity('comfortable')}
                className={cn(
                  "p-4 rounded-xs border transition-all active:scale-95 cursor-pointer text-left flex flex-col justify-between h-20",
                  density === 'comfortable' ? "bg-neutral-900 border-[#eaeaea]" : "bg-black border-neutral-900 hover:border-neutral-800 text-neutral-400 hover:text-white"
                )}
              >
                <span className="text-xs font-black uppercase tracking-wider">COMFORTABLE</span>
                <span className="text-[8.5px] font-mono font-bold text-neutral-500 leading-none">Fluid balanced standard spacing. Ideal default structure.</span>
              </button>

              {/* Spacious */}
              <button
                id="density-select-spacious"
                onClick={() => handleSetDensity('spacious')}
                className={cn(
                  "p-4 rounded-xs border transition-all active:scale-95 cursor-pointer text-left flex flex-col justify-between h-20",
                  density === 'spacious' ? "bg-neutral-900 border-[#eaeaea]" : "bg-black border-neutral-900 hover:border-neutral-800 text-neutral-400 hover:text-white"
                )}
              >
                <span className="text-xs font-black uppercase tracking-wider">SPACIOUS</span>
                <span className="text-[8.5px] font-mono font-bold text-neutral-500 leading-none">Generous layout bounds padding, premium readability space.</span>
              </button>
            </div>
          </div>

          {/* SECTION C: FONTS CONFIGURATION */}
          <div className="bg-[#070707] border border-neutral-900 rounded-xs p-5 space-y-5">
            <div className="flex items-center gap-2 font-mono text-[9px] text-[#555] uppercase font-black tracking-widest border-b border-neutral-900/60 pb-2.5">
              <Type size={11} className={currentColors.text} />
              <span>C. Workspace Typography Binding</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 select-none">
              {/* DISPLAY FONT DIRECTORS */}
              <div className="space-y-3.5">
                <span className="text-[8.5px] font-mono font-extrabold text-neutral-400 block uppercase tracking-wider">Primary Display Font (Titles & Headers)</span>
                <div className="flex flex-col gap-1">
                  {displayFonts.map((f) => {
                    const isSelected = displayFont === f.name;
                    return (
                      <button
                        key={f.name}
                        id={`font-disp-${f.name.replace(/\s+/g, '-').toLowerCase()}`}
                        onClick={() => {
                          setDisplayFont(f.name);
                          addToast('success', 'Typography Registered', `Display heading set to: ${f.name}`);
                        }}
                        className={cn(
                          "w-full px-3 py-2 border text-left rounded-xs transition-colors flex justify-between items-center cursor-pointer",
                          isSelected ? "bg-neutral-900 border-neutral-700" : "bg-black border-neutral-950 hover:bg-neutral-900/40"
                        )}
                      >
                        <div className="text-left">
                          <p className="text-xs font-bold leading-none" style={{ fontFamily: f.name }}>{f.name}</p>
                          <p className="text-[8px] font-mono font-medium text-neutral-600 mt-1 uppercase">{f.description}</p>
                        </div>
                        {isSelected && <Check size={11} className={currentColors.text} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SFX SOUND EFFECT FONTS DIRECTORS */}
              <div className="space-y-3.5">
                <span className="text-[8.5px] font-mono font-extrabold text-neutral-400 block uppercase tracking-wider">Sound Effects Font (SFX Overlays)</span>
                <div className="flex flex-col gap-1">
                  {sfxFonts.map((f) => {
                    const isSelected = sfxFont === f.name;
                    return (
                      <button
                        key={f.name}
                        id={`font-sfx-${f.name.replace(/\s+/g, '-').toLowerCase()}`}
                        onClick={() => {
                          setSfxFont(f.name);
                          addToast('success', 'Typography Registered', `SFX font binder registered: ${f.name}`);
                        }}
                        className={cn(
                          "w-full px-3 py-2 border text-left rounded-xs transition-colors flex justify-between items-center cursor-pointer",
                          isSelected ? "bg-neutral-900 border-neutral-700" : "bg-black border-neutral-950 hover:bg-neutral-900/40"
                        )}
                      >
                        <div className="text-left">
                          <p className="text-xs font-bold leading-none" style={{ fontFamily: f.name }}>{f.name}</p>
                          <p className="text-[8px] font-mono font-medium text-neutral-600 mt-1 uppercase">{f.description}</p>
                        </div>
                        {isSelected && <Check size={11} className={currentColors.text} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Halftone Intensity & Reduce Motion controls & live previews */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* HALFTONE INTERRUPT CONTROL SCREEN */}
          <div className="bg-[#070707] border border-neutral-900 rounded-xs p-5 space-y-4">
            <div className="flex items-center gap-2 font-mono text-[9px] text-[#555] uppercase font-black tracking-widest border-b border-neutral-900/60 pb-2.5">
              <Sliders size={11} className={currentColors.text} />
              <span>D. Canvas Filters & Physics</span>
            </div>

            {/* Intensity Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[8.5px] font-mono font-bold select-none">
                <span className="text-neutral-400 uppercase">Halftone Dots Intensity</span>
                <span className={cn("px-1 bg-black rounded-3xs", currentColors.text)}>
                  {halftoneIntensity}%
                </span>
              </div>
              <input
                id="input-halftone-intensity"
                type="range"
                min="0"
                max="40"
                value={halftoneIntensity}
                onChange={handleHalftoneChange}
                className="w-full h-1 bg-black rounded-lg appearance-none cursor-pointer accent-red-500"
                style={{ accentColor: currentColors.colorHex }}
              />
              <p className="text-[8.5px] font-mono text-neutral-600 leading-tight">
                Controls the halftone matrix background opacity. High values render manga printing press simulation styles.
              </p>
            </div>

            {/* Reduce Motion toggle button */}
            <div className="border-t border-neutral-900 pt-4 flex items-center justify-between select-none">
              <div>
                <span className="text-[10px] font-mono text-zinc-300 font-bold uppercase block">Reduce Animation Curves</span>
                <span className="text-[8.5px] font-mono text-neutral-600 block mt-0.5 leading-snug">
                  Silences rapid physical page spring forces. Optimal for frame rendering rate limits.
                </span>
              </div>
              
              <button
                id="btn-toggle-motion"
                onClick={handleToggleReduceMotion}
                className="focus:outline-none cursor-pointer"
                title={reduceMotion ? "Motion Silenced" : "Motion Enabled"}
              >
                {reduceMotion ? (
                  <ToggleRight size={38} className={currentColors.text} />
                ) : (
                  <ToggleLeft size={38} className="text-neutral-700" />
                )}
              </button>
            </div>
          </div>

          {/* SECTION E: ONBOARDING WALKTHROUGH */}
          <div className="bg-[#070707] border border-neutral-900 rounded-xs p-5 space-y-4">
            <div className="flex items-center gap-2 font-mono text-[9px] text-[#555] uppercase font-black tracking-widest border-b border-neutral-900/60 pb-2.5">
              <Sparkles size={11} className={currentColors.text} />
              <span>E. Onboarding & Tour</span>
            </div>
            
            <p className="text-[10.5px] text-neutral-400 leading-relaxed font-semibold">
              If you skipped the initial calibration setup, you can restart our 6-step guided walkthrough to understand YOMU pipeline structures.
            </p>

            <button
              id="btn-trigger-settings-tour"
              onClick={() => {
                setTourActive(true);
                addToast('success', 'Tour Initiated', 'Restarting 6-step workspace walk-through.');
              }}
              className={cn(
                "w-full py-2.5 rounded-xs text-black font-extrabold text-[10px] uppercase font-mono tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2 border border-transparent hover:opacity-90 active:scale-95",
                currentColors.bg,
                currentColors.shadow
              )}
            >
              <Play size={11} className="fill-current" />
              <span>Launch 6-Step Guide</span>
            </button>
          </div>

          {/* DYNAMIC METRIC PREVIEW SANDBOX CARD */}
          <div className="bg-[#070707] border border-neutral-900 rounded-xs p-5 space-y-4">
            <div className="flex items-center gap-2 font-mono text-[9px] text-[#555] uppercase font-black tracking-widest border-b border-neutral-900/60 pb-2.5">
              <Eye size={11} className={currentColors.text} />
              <span>Platform Live Preview sandbox</span>
            </div>

            <p className="text-[9px] font-mono text-zinc-500 uppercase leading-relaxed font-semibold">
              Real-time rendering validation of font pairings and information density below:
            </p>

            {/* Inside preview element block */}
            <div className={cn(
              "bg-black border border-neutral-900 rounded-2xs flex flex-col justify-between relative overflow-hidden text-left select-text",
              density === 'compact' ? 'p-2.5 space-y-1.5' : density === 'spacious' ? 'p-6 space-y-4' : 'p-4 space-y-2.5'
            )}>
              {/* Dynamic decorative backdrop using state */}
              <div 
                className="absolute inset-0 halftone-grid opacity-[0.03] pointer-events-none" 
                style={{ opacity: halftoneIntensity / 140 }}
              />

              <div className="flex justify-between items-center relative z-10">
                <span className="text-[8px] font-mono font-black text-neutral-500 uppercase tracking-widest bg-neutral-950 border border-neutral-900/60 px-1 py-0.5 rounded-2xs">
                  RENDERING SYSTEM AT {density.toUpperCase()}
                </span>
                <span className={cn("text-[8.5px] font-mono font-bold uppercase", currentColors.text)}>
                  {activeTheme} ACTIVE
                </span>
              </div>

              {/* Title using target display font selection */}
              <h3 
                className="text-base font-black uppercase text-white tracking-tight pt-1 relative z-10"
                style={{ fontFamily: displayFont }}
              >
                Berserk: Volume 41 Chapter 364
              </h3>

              <p className="text-[10px] text-zinc-400 font-sans leading-relaxed font-semibold relative z-10 max-w-xs">
                With a steady hand, we compile foreign language materials directly into specialized deep neural nets, bypassing physical publishing queues.
              </p>

              {/* Sound effect box using chosen SFX font */}
              <div className="pt-2 border-t border-neutral-950 flex justify-between items-center relative z-10">
                <span className="text-[7px] font-mono text-neutral-600 font-bold uppercase">Manga Sound Effect Preview:</span>
                <span 
                  className={cn("text-sm font-black uppercase italic tracking-wider select-none", currentColors.text)}
                  style={{ fontFamily: sfxFont }}
                >
                  * WHOOSH ! *
                </span>
              </div>
            </div>

            {/* Info panel */}
            <div className="bg-neutral-950 border border-neutral-900/50 p-3 rounded-2xs flex items-start gap-2 text-[9px] text-neutral-500 leading-normal select-text">
              <Info size={11} className={cn("shrink-0 mt-0.5", currentColors.text)} />
              <span>
                These configs are immediately bound to global application layout variables. No restarting is necessary. Typeface weights synchronize across review layers dynamically.
              </span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
