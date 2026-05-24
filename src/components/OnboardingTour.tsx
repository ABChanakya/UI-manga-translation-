import React, { useState } from 'react';
import { useStore } from '../lib/store';
import { useTourStepper } from '../hooks/useTourStepper';
import { cn } from '../lib/utils';
import { ArrowLeft, ArrowRight, Sparkles, X, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const OnboardingTour: React.FC = () => {
  const { activeTheme } = useStore();
  const [showDeepDive, setShowDeepDive] = useState<boolean>(false);
  const {
    currentStepIndex,
    currentStep,
    nextStep,
    backStep,
    skipTour,
    highlightRect,
    totalSteps,
    isTourActive
  } = useTourStepper();

  if (!isTourActive || !currentStep) return null;

  // Active theme adaptive design configuration
  const getThemePalette = (theme: 'ink' | 'neon' | 'volt') => {
    switch (theme) {
      case 'neon':
        return {
          border: 'border-[#00f0ff]',
          outline: 'outline-[#00f0ff]',
          text: 'text-[#00f0ff]',
          bg: 'bg-[#00f0ff]',
          glow: 'shadow-[0_0_20px_rgba(0,240,255,0.45)]',
          badge: 'bg-[#00f0ff]/10 text-[#00f0ff] border-[#00f0ff]/20',
          btnHover: 'hover:bg-[#00d0eb]',
          rawColor: '#00f0ff'
        };
      case 'volt':
        return {
          border: 'border-[#d6ff00]',
          outline: 'outline-[#d6ff00]',
          text: 'text-[#d6ff00]',
          bg: 'bg-[#d6ff00]',
          glow: 'shadow-[0_0_20px_rgba(214,255,0,0.45)]',
          badge: 'bg-[#d6ff00]/10 text-[#d6ff00] border-[#d6ff00]/20',
          btnHover: 'hover:bg-[#beff00]',
          rawColor: '#d6ff00'
        };
      default: // ink
        return {
          border: 'border-[#e8283c]',
          outline: 'outline-[#e8283c]',
          text: 'text-[#e8283c]',
          bg: 'bg-[#e8283c]',
          glow: 'shadow-[0_0_20px_rgba(232,40,60,0.45)]',
          badge: 'bg-[#e8283c]/10 text-[#e8283c] border-[#e8283c]/20',
          btnHover: 'hover:bg-[#91101e]',
          rawColor: '#e8283c'
        };
    }
  };

  const palette = getThemePalette(activeTheme);

  // Style positioning for tooltip card
  const getTooltipStyle = (): React.CSSProperties => {
    if (highlightRect) {
      // For responsiveness on narrow viewports: fallback to center if horizontal bounds are tight
      if (window.innerWidth < 768) {
        return {
          position: 'fixed',
          left: '50%',
          transform: 'translateX(-50%)',
          bottom: '24px',
          zIndex: 102,
          width: 'calc(100vw - 32px)',
          maxWidth: '350px'
        };
      }
      return {
        position: 'fixed',
        left: `${highlightRect.right + 24}px`,
        top: `${Math.max(20, highlightRect.top + highlightRect.height / 2 - 130)}px`,
        zIndex: 102,
        width: '320px',
      };
    }
    return {
      position: 'fixed',
      left: '50%',
      top: '50%',
      transform: 'translate(-50%, -50%)',
      zIndex: 102,
      width: '340px',
    };
  };

  const handleNextWithCollapseReset = () => {
    setShowDeepDive(false);
    nextStep();
  };

  const handleBackWithCollapseReset = () => {
    setShowDeepDive(false);
    backStep();
  };

  return (
    <div className="fixed inset-0 z-[100] font-sans antialiased text-white select-none" id="onboarding-tour-root">
      
      {/* SCREEN MASK / BACKDROP DIMMER */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-[1px] transition-opacity duration-300 pointer-events-auto"
        id="tour-mask-backdrop"
        onClick={skipTour}
        title="Click anywhere to skip tour"
      />

      {/* FLASHING / PULSING HIGH-LIGHT DASHED BOX OVER WORKSPACE */}
      {highlightRect && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className={cn(
            "fixed rounded-xs border-2 border-dashed pointer-events-none z-[101]",
            palette.border,
            palette.glow
          )}
          style={{
            top: highlightRect.top - 8,
            left: highlightRect.left - 8,
            width: highlightRect.width + 16,
            height: highlightRect.height + 16,
          }}
          id="tour-dashed-highlighter"
        >
          {/* Subtle live energy corners */}
          <span className="absolute -top-[5px] -left-[5px] w-2.5 h-2.5 bg-black border border-white rounded-full z-10" />
          <span className="absolute -top-[5px] -right-[5px] w-2.5 h-2.5 bg-black border border-white rounded-full z-10" />
          <span className="absolute -bottom-[5px] -left-[5px] w-2.5 h-2.5 bg-black border border-white rounded-full z-10" />
          <span className="absolute -bottom-[5px] -right-[5px] w-2.5 h-2.5 bg-black border border-white rounded-full z-10" />

          {/* Animated signal line indicator tag */}
          <span className={cn(
            "absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-0.5 bg-dashed animate-pulse",
            palette.bg
          )} />
        </motion.div>
      )}

      {/* FLOAT TOOLTIP CARD CONTAINER */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={currentStepIndex}
          initial={{ opacity: 0, y: 15, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -15, scale: 0.98 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="bg-[#050505] border border-neutral-800 rounded-sm p-5 shadow-[0_10px_35px_rgba(0,0,0,0.85)] relative overflow-hidden pointer-events-auto"
          style={getTooltipStyle()}
          id="tour-tooltip-card"
        >
          {/* Halftone backplate card fiber grid overlay for manga feel */}
          <div className="absolute inset-0 halftone-grid opacity-5 pointer-events-none" />

          {/* CARD CONTAINER CONTENT */}
          <div className="relative z-10 space-y-4">
            
            {/* Step Counter Tag & Header Action Icon */}
            <div className="flex justify-between items-center bg-black/40 p-2 border border-neutral-900 rounded-2xs">
              <div className="flex items-center gap-1.5 font-mono text-[9px] font-black uppercase tracking-[0.15em] text-neutral-500">
                <Sparkles size={11} className={palette.text} />
                <span>Onboarding Guide</span>
              </div>
              <span className={cn(
                "font-mono text-[9px] font-black px-2 py-0.5 border rounded-2xs tracking-widest",
                palette.badge
              )}>
                STEP {currentStepIndex + 1} OF {totalSteps}
              </span>
            </div>

            {/* Title / Description */}
            <div className="space-y-1.5">
              <h3 className="text-sm font-black uppercase tracking-tight text-white flex items-center gap-1.5 leading-tight">
                <span className={palette.text}>•</span>
                <span>{currentStep.title}</span>
              </h3>
              <p className="text-[11.5px] leading-relaxed text-zinc-400 font-semibold font-sans">
                {currentStep.body}
              </p>
            </div>

            {/* PROGRESSIVE DISCLOSURE COLLAPSED ACCORDION FOLD */}
            {currentStep.deepDive && (
              <div className="border border-neutral-900 bg-neutral-950/40 rounded-xs overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowDeepDive(!showDeepDive)}
                  className="w-full px-3 py-2 text-left bg-black/60 flex justify-between items-center text-[10px] font-mono font-black uppercase text-neutral-400 hover:text-white transition-colors cursor-pointer"
                  id="tour-deep-dive-toggle"
                >
                  <span className="flex items-start gap-1">
                    <span>⚙️</span>
                    <span>System Technical Details</span>
                  </span>
                  {showDeepDive ? <ChevronUp size={12} className={palette.text} /> : <ChevronDown size={12} />}
                </button>
                <AnimatePresence initial={false}>
                  {showDeepDive && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="px-3 py-2.5 border-t border-neutral-900 bg-black/20"
                    >
                      <p className="text-[11px] leading-relaxed text-neutral-400 font-medium">
                        {currentStep.deepDive}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* ACTION DIRECTIVES: Back / Next / Finish / Skip */}
            <div className="pt-2 border-t border-neutral-900/60 flex flex-col gap-2.5">
              
              <div className="flex items-center gap-2">
                {currentStepIndex > 0 ? (
                  <button
                    onClick={handleBackWithCollapseReset}
                    className="flex-1 py-2 px-3 rounded-xs bg-[#0b0b0b] border border-neutral-900 hover:border-neutral-700 hover:text-white text-zinc-400 font-bold text-[10px] uppercase font-mono tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    id="tour-btn-back"
                  >
                    <ArrowLeft size={11} />
                    <span>Back</span>
                  </button>
                ) : (
                  <div className="flex-1" />
                )}

                <button
                  onClick={handleNextWithCollapseReset}
                  className={cn(
                    "flex-1 py-1.5 px-3 rounded-xs text-black font-extrabold text-[10px] uppercase font-mono tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-transparent",
                    palette.bg,
                    palette.btnHover
                  )}
                  id="tour-btn-next"
                >
                  <span>{currentStepIndex === totalSteps - 1 ? 'Finish' : 'Next'}</span>
                  <ArrowRight size={11} />
                </button>
              </div>

              {/* Skip Link Wrapper */}
              <div className="flex justify-center pt-1 border-t border-neutral-950/40">
                <button
                  onClick={skipTour}
                  className="text-[9.5px] font-mono uppercase tracking-[0.1em] text-neutral-600 hover:text-neutral-400 underline transition-colors cursor-pointer"
                  id="tour-btn-skip"
                >
                  Skip Walkthrough Tour
                </button>
              </div>

            </div>

          </div>
        </motion.div>
      </AnimatePresence>

    </div>
  );
};
