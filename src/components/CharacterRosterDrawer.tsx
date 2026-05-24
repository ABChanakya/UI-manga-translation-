import React, { useState } from 'react';
import { 
  X, Sparkles, Check, HelpCircle, Eye, RefreshCw, MessageSquare, 
  Volume2, ShieldAlert, Award, Star, Compass, Terminal, ShieldAlert as AlertIcon
} from 'lucide-react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

export const CharacterRosterDrawer: React.FC = () => {
  const { 
    addToast,
    activeTheme, 
    isCharacterDrawerOpen, 
    setCharacterDrawerOpen,
    characterProfiles,
    updateCharacterProfile
  } = useStore();

  const [selectedCharId, setSelectedCharId] = useState<string>('guts');
  const [translating, setTranslating] = useState<boolean>(false);

  // Theme support
  const getThemeColors = (theme: 'ink' | 'neon' | 'volt') => {
    switch (theme) {
      case 'neon':
        return {
          bg: 'bg-[#00f0ff]',
          text: 'text-[#00f0ff]',
          border: 'border-[#00f0ff]',
          badge: 'bg-[#00f0ff]/10 text-[#00f0ff] border-[#00f0ff]/20',
          focusBorder: 'focus:border-[#00f0ff]',
          focusRing: 'focus:ring-[#00f0ff]/30',
          shadow: 'shadow-[0_0_20px_rgba(0,240,255,0.2)]',
          colorHex: '#00f0ff',
          rawThemeBg: 'bg-[#00222b]'
        };
      case 'volt':
        return {
          bg: 'bg-[#d6ff00]',
          text: 'text-[#d6ff00]',
          border: 'border-[#d6ff00]',
          badge: 'bg-[#d6ff00]/10 text-[#d6ff00] border-[#d6ff00]/20',
          focusBorder: 'focus:border-[#d6ff00]',
          focusRing: 'focus:ring-[#d6ff00]/30',
          shadow: 'shadow-[0_0_20px_rgba(214,255,0,0.2)]',
          colorHex: '#d6ff00',
          rawThemeBg: 'bg-[#1b2200]'
        };
      default: // ink
        return {
          bg: 'bg-[#e8283c]',
          text: 'text-[#e8283c]',
          border: 'border-[#e8283c]',
          badge: 'bg-[#e8283c]/10 text-[#e8283c] border-[#e8283c]/20',
          focusBorder: 'focus:border-[#e8283c]',
          focusRing: 'focus:ring-[#e8283c]/30',
          shadow: 'shadow-[0_0_20px_rgba(232,40,60,0.2)]',
          colorHex: '#e8283c',
          rawThemeBg: 'bg-[#1c0406]'
        };
    }
  };

  const currentColors = getThemeColors(activeTheme);
  const selectedChar = characterProfiles.find(c => c.id === selectedCharId) || characterProfiles[0];

  // Specific manga sound effect text based on character selection
  const getSfxText = (charId: string) => {
    switch (charId) {
      case 'guts': return '* CLANG - SLAM *';
      case 'griffith': return '* SWOOSH - SHINE *';
      case 'casca': return '* CLASH - STEEL *';
      case 'puck': return '* BOING - POP *';
      default: return '* SHWIP *';
    }
  };

  const handleUpdate = <K extends keyof typeof selectedChar>(key: K, value: typeof selectedChar[K]) => {
    updateCharacterProfile(selectedChar.id, { [key]: value });
  };

  const handleTranslate = () => {
    if (translating) return;
    setTranslating(true);

    setTimeout(() => {
      setTranslating(false);
      addToast(
        'success',
        'Cognitive Re-translation Complete',
        `Re-rendered text bubbles using: ${selectedChar.name} voice, Honorifics: ${selectedChar.honorificPolicy.toUpperCase()}, Tone: ${selectedChar.register.toUpperCase()}`
      );
    }, 1800);
  };

  if (!isCharacterDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans select-none" id="character-drawer-container">
      {/* Drawer Overlay (dark backdrop click-out) */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-xs transition-opacity duration-300"
        onClick={() => setCharacterDrawerOpen(false)}
        id="character-drawer-overlay"
      />

      {/* Drawer Panel Container */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 180 }}
          className="w-screen max-w-md bg-[#050505] border-l border-neutral-900 text-white relative flex flex-col justify-between h-full"
          id="character-drawer-panel"
        >
          {/* Halftone matrix effect backplate background */}
          <div className="absolute inset-0 halftone-grid opacity-5 pointer-events-none" />

          {/* DRAWER HEADER */}
          <div className="p-6 border-b border-neutral-900/80 bg-black/40 relative z-10 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 text-[8px] uppercase tracking-[0.2em] font-mono font-black text-neutral-500 mb-1">
                <span>PROJECT ACTORS</span>
                <span>•</span>
                <span className={currentColors.text}>Cognitive Roster Setup</span>
              </div>
              <h2 className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
                <Sparkles size={16} className={currentColors.text} />
                <span>Cast Voice Profiles</span>
              </h2>
            </div>
            
            <button
              onClick={() => setCharacterDrawerOpen(false)}
              className="p-1.5 rounded-xs border border-neutral-900 bg-[#090909] text-neutral-400 hover:text-white hover:border-neutral-700 transition-colors cursor-pointer"
              id="character-drawer-close"
              title="Close Drawer"
            >
              <X size={15} />
            </button>
          </div>

          {/* DRAWER SCROLLABLE BODY */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 relative z-10 scrollbar-thin scrollbar-thumb-neutral-800">
            {/* INSTRUCTIONS */}
            <p className="text-[11px] text-neutral-400 leading-relaxed bg-[#0a0a0a] border border-neutral-900 p-3 rounded-2xs">
              Assign high-fidelity context structures to specific characters. This calibrates translation nuances, gender dialects, and proper noun speech behaviors dynamically.
            </p>

            {/* CAST CARDS LIST */}
            <div className="space-y-3">
              <span className="text-[8.5px] font-mono font-black text-neutral-500 uppercase tracking-widest block">A. Choose Active Cast Profile</span>
              
              <div className="grid grid-cols-2 gap-3">
                {characterProfiles.map((char) => {
                  const isSelected = char.id === selectedCharId;
                  return (
                    <button
                      key={char.id}
                      onClick={() => setSelectedCharId(char.id)}
                      className={cn(
                        "p-3.5 rounded-xs border text-left transition-all active:scale-[0.97] cursor-pointer flex flex-col justify-between h-24 relative overflow-hidden group",
                        isSelected 
                          ? `${currentColors.rawThemeBg} ${currentColors.border} ${currentColors.shadow}` 
                          : "bg-[#090909] border-neutral-900 hover:border-neutral-800"
                      )}
                      id={`cast-card-${char.id}`}
                    >
                      {/* Top profile identifiers */}
                      <div className="flex justify-between items-start w-full gap-2 relative z-10">
                        <span className="text-lg select-none">{char.avatar}</span>
                        <span className="text-[8.5px] font-mono font-black px-1.5 py-0.5 bg-black/40 border border-neutral-900 rounded-2xs text-neutral-400">
                          {char.bubbleCount} Bubbles
                        </span>
                      </div>

                      {/* Character Label */}
                      <div className="space-y-0.5 relative z-10">
                        <p className={cn(
                          "text-xs font-black uppercase tracking-tight",
                          isSelected ? "text-white" : "text-zinc-300 group-hover:text-white"
                        )}>{char.name}</p>
                        <p className="text-[7.5px] font-mono font-bold text-neutral-500 uppercase tracking-wide truncate">
                          {char.role}
                        </p>
                      </div>

                      {/* Glowing dot for active items */}
                      {isSelected && (
                        <span 
                          className="absolute right-2 bottom-2 h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: currentColors.colorHex }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* FORM CONTROLS FOR SELECTED CHARACTER */}
            <div className="border-t border-neutral-950 pt-5 space-y-6">
              
              {/* REGISTER (SPEECH Dialect levels) */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[8.5px] font-mono font-black text-neutral-500 uppercase tracking-widest">
                    B. Register / Dialect Level
                  </span>
                  <span className={cn("text-[8px] font-mono font-bold px-1.5 rounded-2xs border uppercase", currentColors.badge)}>
                    {selectedChar.register}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1.5 font-mono text-[9px] font-bold">
                  {(['casual', 'formal', 'military', 'archaic'] as const).map((r) => {
                    const active = selectedChar.register === r;
                    return (
                      <button
                        key={r}
                        onClick={() => handleUpdate('register', r)}
                        className={cn(
                          "py-1.5 px-1 rounded-2xs border uppercase tracking-wider text-center transition-all cursor-pointer truncate",
                          active 
                            ? "bg-neutral-900 text-white border-neutral-700 font-extrabold" 
                            : "bg-[#090909] text-neutral-500 border-transparent hover:text-neutral-300 hover:bg-neutral-950/40"
                        )}
                        id={`register-btn-${selectedChar.id}-${r}`}
                      >
                        {r}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* HONORIFIC POLICY */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[8.5px] font-mono font-black text-neutral-500 uppercase tracking-widest">
                    C. Honorific Translation Policy
                  </span>
                  <span className="text-[8.5px] font-mono font-bold text-neutral-400 uppercase">
                    ACTIVE: {selectedChar.honorificPolicy}
                  </span>
                </div>

                <div className="space-y-2 select-none">
                  {/* Option 1: Keep */}
                  <label 
                    onClick={() => handleUpdate('honorificPolicy', 'keep')}
                    className={cn(
                      "flex items-center justify-between p-2.5 rounded-2xs border transition-colors cursor-pointer text-left bg-black/40",
                      selectedChar.honorificPolicy === 'keep' ? "border-neutral-700 text-white" : "border-neutral-950 text-neutral-500 hover:text-neutral-400"
                    )}
                    id={`honorific-option-${selectedChar.id}-keep`}
                  >
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wide">Preserve Original (Exact)</p>
                      <p className="text-[8.5px] font-mono text-neutral-600 mt-0.5 uppercase">Keep tags unaltered: -san, -sama, -dono, -kun</p>
                    </div>
                    {selectedChar.honorificPolicy === 'keep' && <Check size={11} className={currentColors.text} />}
                  </label>

                  {/* Option 2: Omit */}
                  <label 
                    onClick={() => handleUpdate('honorificPolicy', 'omit')}
                    className={cn(
                      "flex items-center justify-between p-2.5 rounded-2xs border transition-colors cursor-pointer text-left bg-black/40",
                      selectedChar.honorificPolicy === 'omit' ? "border-neutral-700 text-white" : "border-neutral-950 text-neutral-500 hover:text-neutral-400"
                    )}
                    id={`honorific-option-${selectedChar.id}-omit`}
                  >
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wide">Westernized Adaptation</p>
                      <p className="text-[8.5px] font-mono text-neutral-600 mt-0.5 uppercase">Omit tags entirely from direct translations</p>
                    </div>
                    {selectedChar.honorificPolicy === 'omit' && <Check size={11} className={currentColors.text} />}
                  </label>

                  {/* Option 3: Localized */}
                  <label 
                    onClick={() => handleUpdate('honorificPolicy', 'localized')}
                    className={cn(
                      "flex items-center justify-between p-2.5 rounded-2xs border transition-colors cursor-pointer text-left bg-black/40",
                      selectedChar.honorificPolicy === 'localized' ? "border-neutral-700 text-white" : "border-neutral-950 text-neutral-500 hover:text-neutral-400"
                    )}
                    id={`honorific-option-${selectedChar.id}-localized`}
                  >
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wide">Context-Match Equivalent</p>
                      <p className="text-[8.5px] font-mono text-neutral-600 mt-0.5 uppercase">Swap for standard English tags: Lord, Sir, Lady</p>
                    </div>
                    {selectedChar.honorificPolicy === 'localized' && <Check size={11} className={currentColors.text} />}
                  </label>
                </div>
              </div>

              {/* VOICE PROMPT TEXTAREA */}
              <div className="space-y-3">
                <div className="flex justify-between items-center font-mono">
                  <span className="text-[8.5px] font-black text-neutral-500 uppercase tracking-widest">
                    D. AI Voice Sound Prompt Context
                  </span>
                  <span className="text-[8px] font-bold text-neutral-600 uppercase">
                    Model: Gemma-9B-YOMU
                  </span>
                </div>

                <textarea
                  id={`voice-prompt-textarea-${selectedChar.id}`}
                  value={selectedChar.voicePrompt}
                  onChange={(e) => handleUpdate('voicePrompt', e.target.value)}
                  rows={4}
                  className={cn(
                    "w-full bg-[#0a0a0a] border border-neutral-900 rounded-xs p-3 text-xs leading-relaxed text-zinc-300 font-medium outline-none transition-colors",
                    currentColors.focusBorder
                  )}
                  placeholder="Describe your desired translation tone constraints or voice behavior details."
                />
              </div>

            </div>

          </div>

          {/* DRAWER FOOTER / TRANSLATE ACTIONS */}
          <div className="p-6 border-t border-neutral-900 bg-black/50 relative z-10 space-y-4">
            
            {/* Live SFX visual impact indicator */}
            <div className="flex items-center justify-between p-3 bg-black border border-neutral-900/60 rounded-xs">
              <div className="flex items-center gap-2">
                <Volume2 size={13} className={currentColors.text} />
                <span className="text-[8.5px] font-mono font-extrabold text-neutral-500 uppercase">ACTIVE SPEAKER SOUND EFFECT :</span>
              </div>
              <span className={cn("text-xs font-black tracking-wider uppercase italic select-none", currentColors.text)}>
                {getSfxText(selectedChar.id)}
              </span>
            </div>

            {/* TRANSLATE ACTION CTA */}
            <button
              onClick={handleTranslate}
              disabled={translating}
              className={cn(
                "w-full py-3.5 rounded-xs font-black text-xs uppercase tracking-widest transition-all cursor-pointer select-none relative overflow-hidden flex items-center justify-center gap-2 border",
                translating 
                  ? "bg-neutral-900 border-neutral-800 text-neutral-500 cursor-not-allowed" 
                  : `${currentColors.bg} text-black font-extrabold border-transparent active:scale-[0.98]`
              )}
              style={!translating ? { boxShadow: `0 4px 14px ${currentColors.colorHex}25` } : {}}
              id="btn-retranslate-voice"
            >
              {translating ? (
                <>
                  <RefreshCw size={13} className="animate-spin text-neutral-400" />
                  <span>TRANSLATING WITH COGNITIVE FILTER...</span>
                </>
              ) : (
                <>
                  <RefreshCw size={13} className="shrink-0" />
                  <span>RE-TRANSLATE WITH {selectedChar.name.toUpperCase()} VOICE</span>
                </>
              )}
            </button>
            
            <p className="text-[8.5px] font-mono text-neutral-600 text-center uppercase tracking-wide">
              Applying this setting updates all {selectedChar.bubbleCount} linked image bubbles across the active timeline.
            </p>
          </div>

        </motion.div>
      </div>
    </div>
  );
};
