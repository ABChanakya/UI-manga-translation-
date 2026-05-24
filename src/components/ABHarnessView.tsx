import React, { useState } from 'react';
import { 
  GitCompare, ArrowRight, Check, Sparkles, RefreshCw, AlertCircle, 
  ThumbsUp, HelpCircle, Star, BadgeCheck, Zap, Activity, BookOpen, 
  Send, ShieldCheck, TrendingUp, Info
} from 'lucide-react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface HeldOutBubble {
  id: string;
  series: string;
  chapter: string;
  bubbleId: string;
  sourceText: string;
  notes: string;
  confidence: number;
  engineA: {
    text: string;
    metrics: string;
  };
  engineB: {
    text: string;
    metrics: string;
  };
  userVote: 'A' | 'B' | null;
  votesA: number;
  votesB: number;
}

export const ABHarnessView: React.FC = () => {
  const { addToast, activeTheme } = useStore();
  const [isPromoted, setIsPromoted] = useState(false);
  const [promoting, setPromoting] = useState(false);
  const [selectedBubbleId, setSelectedBubbleId] = useState<string | null>('hb-1');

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

  // Raw held-out database bubbles representing complex manga grammar
  const [bubbles, setBubbles] = useState<HeldOutBubble[]>([
    {
      id: 'hb-1',
      series: 'Berserk',
      chapter: 'Ch. 364',
      bubbleId: 'Bubble #092',
      sourceText: 'グ…グリフィスッ！！ な、なぜここに…！？',
      notes: 'Expressive stuttered emotion. Low frequency contractions.',
      confidence: 81,
      engineA: { text: "Gu... Griffith!! W-Why are you here...!?", metrics: "BLEU: 58.4 | COMET: 71.0" },
      engineB: { text: "Gri... Griffith!! Wh... why are you in this place...?!", metrics: "BLEU: 88.2 | COMET: 90.7" },
      userVote: null,
      votesA: 14,
      votesB: 72
    },
    {
      id: 'hb-2',
      series: 'Vagabond',
      chapter: 'Ch. 327',
      bubbleId: 'Bubble #014',
      sourceText: 'この世のすべてを憎むことで、自分を保っていた。',
      notes: 'Philosophical monologue. Highly literary structure.',
      confidence: 94,
      engineA: { text: "By hating everything in this world, I was keeping myself.", metrics: "BLEU: 49.3 | COMET: 66.5" },
      engineB: { text: "It was by loathing everything in this world that I preserved who I was.", metrics: "BLEU: 82.5 | COMET: 88.1" },
      userVote: null,
      votesA: 8,
      votesB: 64
    },
    {
      id: 'hb-3',
      series: 'Chainsaw Man',
      chapter: 'Ch. 189',
      bubbleId: 'Bubble #115',
      sourceText: 'もう後戻りはできんぞ。地獄の釜が開いたんじゃ。',
      notes: 'Anachronistic, archaic demon warning. Non-standard slang.',
      confidence: 76,
      engineA: { text: "You cannot go back anymore. The iron pot of hell has opened.", metrics: "BLEU: 42.1 | COMET: 58.4" },
      engineB: { text: "There's no turning back now—the very gates of hell have collapsed open.", metrics: "BLEU: 79.4 | COMET: 85.3" },
      userVote: null,
      votesA: 19,
      votesB: 53
    },
    {
      id: 'hb-4',
      series: 'Akira',
      chapter: 'Ch. 120',
      bubbleId: 'Bubble #043',
      sourceText: '俺たちの旅は、まだ始まったばかりだ！ 諦めるな！',
      notes: 'Classic heroic display, high intensity exclamation particles.',
      confidence: 89,
      engineA: { text: "Our trip has only just begun! Do not give up!", metrics: "BLEU: 68.0 | COMET: 74.2" },
      engineB: { text: "Our voyage has only just set sail! Don't you dare surrender!", metrics: "BLEU: 90.1 | COMET: 93.4" },
      userVote: null,
      votesA: 25,
      votesB: 48
    },
    {
      id: 'hb-5',
      series: 'Vinland Saga',
      chapter: 'Ch. 218',
      bubbleId: 'Bubble #002',
      sourceText: '争いのない国を作る。それが私のすべてだ。',
      notes: 'Subdued resolute dream declaration. Highly context-sensitive.',
      confidence: 96,
      engineA: { text: "Make a country without struggle. That is my everything.", metrics: "BLEU: 60.5 | COMET: 77.9" },
      engineB: { text: "Compiling a land completely free of conflict—that is the sole purpose of my life.", metrics: "BLEU: 84.8 | COMET: 91.2" },
      userVote: null,
      votesA: 11,
      votesB: 59
    }
  ]);

  // Vote implementation updates score board live
  const handleVote = (bubbleId: string, choice: 'A' | 'B') => {
    setBubbles(prev => prev.map(b => {
      if (b.id === bubbleId) {
        if (b.userVote === choice) return b; // Already voted for this
        const scoreAShift = choice === 'A' ? 1 : (b.userVote === 'B' ? -1 : 0);
        const scoreBShift = choice === 'B' ? 1 : (b.userVote === 'A' ? -1 : 0);
        return {
          ...b,
          userVote: choice,
          votesA: b.votesA + scoreAShift,
          votesB: b.votesB + scoreBShift
        };
      }
      return b;
    }));

    addToast(
      'success',
      'Weight Calibrated',
      `Registered blind preference vote for Engine ${choice} on ${bubbles.find(b => b.id === bubbleId)?.bubbleId}.`
    );
  };

  // Scoreboard calculation properties
  const totalVotesCast = bubbles.reduce((acc, b) => acc + (b.userVote ? 1 : 0), 0);
  const totalScoreA = bubbles.reduce((acc, b) => acc + b.votesA, 0);
  const totalScoreB = bubbles.reduce((acc, b) => acc + b.votesB, 0);
  const acceptRateA = Math.round((totalScoreA / (totalScoreA + totalScoreB || 1)) * 100);
  const acceptRateB = Math.round((totalScoreB / (totalScoreA + totalScoreB || 1)) * 100);

  // Promote action trigger
  const handlePromoteEngineB = () => {
    if (isPromoted) {
      addToast('info', 'Platform Default Locked', 'Gemma-9B-YOMU has already been promoted to default translation compiler.');
      return;
    }
    setPromoting(true);
    setTimeout(() => {
      setIsPromoted(true);
      setPromoting(false);
      addToast(
        'success',
        'Model Promoted Successfully',
        'Gemma-9B-YOMU weights compiled to production. DeepL API relegated to fallback node.'
      );
    }, 1500);
  };

  const activeFocusedBubble = bubbles.find(b => b.id === selectedBubbleId) || bubbles[0];

  return (
    <div className="flex-1 bg-[#020202] text-white p-6 md:p-10 font-sans min-h-screen relative overflow-hidden select-none">
      {/* Decorative SVG grid backplate */}
      <div className="absolute inset-0 halftone-grid opacity-[0.04] pointer-events-none" />

      {/* Page upper row title & status */}
      <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-end border-b border-neutral-900 pb-6 mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] font-mono font-black text-neutral-500 mb-2">
            <span>ENGINE LABS</span>
            <span>&gt;</span>
            <span className={currentColors.text}>A/B Live Translator Comparison Harness</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tighter uppercase font-sans flex items-center gap-3">
            <GitCompare className={currentColors.text} size={24} />
            <span>A/B Engine Evaluation Harness</span>
          </h1>
          <p className="text-xs text-neutral-500 mt-2 max-w-xl">
            Compare model performance metrics side-by-side using real human-annotated ground truths on held-out translation test corpuses.
          </p>
        </div>

        {/* Current default model badge */}
        <div className="flex items-center gap-3">
          <div className="bg-[#050505] border border-neutral-900 p-2.5 rounded-xs flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-[#e8283c] anim-pulse" />
            <div className="font-mono text-[9px] uppercase font-bold leading-none">
              <span className="text-zinc-600">Active Pipeline Standard:</span>
              <span className="text-zinc-200 ml-1.5">{isPromoted ? 'GEMMA-9B-YOMU (Engine B)' : 'DEEPL API (Engine A)'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* CORE EVALUATION SCOREBOARD ROW */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {/* Metric 1: BLEU Score */}
        <div className="bg-[#070707] border border-neutral-900 rounded-xs p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[8px] font-mono font-black text-neutral-500 uppercase tracking-widest">BLEU Metric Score</span>
            <span className="text-[7px] font-mono font-black bg-neutral-950 px-1.5 py-0.5 border border-neutral-900 rounded-2xs text-[#00f0ff]">Ngram exactness</span>
          </div>
          <div className="mt-4 flex items-baseline gap-4 select-text">
            <div>
              <span className="text-[7.5px] font-mono text-zinc-500 block uppercase font-bold">Engine A</span>
              <span className="text-xl font-bold font-mono text-neutral-500">54.8</span>
            </div>
            <div className="text-right flex-1 border-l border-neutral-900/40 pl-4">
              <span className="text-[7.5px] font-mono text-emerald-500 block uppercase font-black">Engine B (Gemma)</span>
              <span className="text-xl font-black font-mono text-emerald-400">86.4 <span className="text-[10px] text-emerald-600 font-extrabold">+57%</span></span>
            </div>
          </div>
          <div className="w-full h-1 bg-neutral-950 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: '86.4%' }} />
          </div>
        </div>

        {/* Metric 2: COMET Index (Segment Level Semantic Weight) */}
        <div className="bg-[#070707] border border-neutral-900 rounded-xs p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[8px] font-mono font-black text-neutral-500 uppercase tracking-widest">COMET Semantics</span>
            <span className="text-[7px] font-mono font-black bg-neutral-950 px-1.5 py-0.5 border border-neutral-900 rounded-2xs text-amber-500">Contextual alignment</span>
          </div>
          <div className="mt-4 flex items-baseline gap-4 select-text">
            <div>
              <span className="text-[7.5px] font-mono text-zinc-500 block uppercase font-bold">Engine A</span>
              <span className="text-xl font-bold font-mono text-neutral-500">71.2</span>
            </div>
            <div className="text-right flex-1 border-l border-neutral-900/40 pl-4">
              <span className="text-[7.5px] font-mono text-emerald-500 block uppercase font-black">Engine B (Gemma)</span>
              <span className="text-xl font-black font-mono text-emerald-400">91.5 <span className="text-[10px] text-emerald-600 font-extrabold">+28%</span></span>
            </div>
          </div>
          <div className="w-full h-1 bg-neutral-950 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: '91.5%' }} />
          </div>
        </div>

        {/* Metric 3: Glossary Terms Hit Rate */}
        <div className="bg-[#070707] border border-neutral-900 rounded-xs p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[8px] font-mono font-black text-neutral-500 uppercase tracking-widest">Glossary Match rate</span>
            <span className="text-[7px] font-mono font-black bg-neutral-950 px-1.5 py-0.5 border border-neutral-900 rounded-2xs text-[#d6ff00]">Honorific binding</span>
          </div>
          <div className="mt-4 flex items-baseline gap-4 select-text">
            <div>
              <span className="text-[7.5px] font-mono text-zinc-500 block uppercase font-bold">Engine A</span>
              <span className="text-xl font-bold font-mono text-neutral-500">60%</span>
            </div>
            <div className="text-right flex-1 border-l border-neutral-900/40 pl-4">
              <span className="text-[7.5px] font-mono text-emerald-500 block uppercase font-black">Engine B (Gemma)</span>
              <span className="text-xl font-black font-mono text-emerald-400">98.2% <span className="text-[10px] text-emerald-600 font-extrabold">FULL</span></span>
            </div>
          </div>
          <div className="w-full h-1 bg-neutral-950 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: '98.2%' }} />
          </div>
        </div>

        {/* Metric 4: Live Human Accept Rate (Interactive based on votes) */}
        <div className="bg-[#070707] border border-neutral-900 rounded-xs p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[8px] font-mono font-black text-neutral-500 uppercase tracking-widest">Human Accept Rate</span>
            <span className="text-[7px] font-mono font-black bg-neutral-950 px-1.5 py-0.5 border border-neutral-900 rounded-2xs text-emerald-400">Blind preference</span>
          </div>
          <div className="mt-4 flex items-baseline justify-between select-text">
            <div>
              <span className="text-[7.5px] font-mono text-[#555] block uppercase font-bold">A: DeepL</span>
              <span className="text-md font-bold font-mono text-neutral-500">
                {totalVotesCast > 0 ? `${acceptRateA}%` : '48%'}
              </span>
            </div>
            <div className="text-right max-w-[120px]">
              <span className="text-[7.5px] font-mono text-emerald-500 block uppercase font-black">B: Gemma (Clipped)</span>
              <span className="text-xl font-black font-mono text-emerald-400">
                {totalVotesCast > 0 ? `${acceptRateB}%` : '84%'}
              </span>
            </div>
          </div>
          <div className="w-full h-1 bg-neutral-950 rounded-full mt-3 overflow-hidden relative">
            <div 
              className="h-full bg-emerald-500 transition-all duration-300" 
              style={{ width: `${totalVotesCast > 0 ? acceptRateB : 84}%` }} 
            />
          </div>
        </div>
      </div>

      {/* DISSENT CONTROL: PROMOTION ALERT BLOCK BANNER */}
      <div className="relative z-10 bg-[#060606] border border-neutral-900 p-6 rounded-xs mb-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-31 pointer-events-none opacity-5">
          <TrendingUp color={currentColors.colorHex} size={110} />
        </div>
        <div className="flex items-start gap-4 max-w-2xl">
          <div className={cn("p-2 rounded-xs border shrink-0 mt-0.5", currentColors.badge)}>
            <Zap size={16} />
          </div>
          <div className="space-y-1 select-text">
            <h3 className="text-xs font-mono font-black tracking-widest uppercase text-white leading-none">
              Evaluate Translation consensus weights & promote candidates
            </h3>
            <p className="text-xs text-neutral-500 leading-relaxed font-medium font-sans">
              Model B (Gemma-9B-YOMU) exhibits statistically significant gains in segment semantic COMET matches and BLEU accuracy metrics. Promote it to the system default to replace baseline DeepL translation runs on raw uploads.
            </p>
          </div>
        </div>

        <button
          onClick={handlePromoteEngineB}
          disabled={promoting}
          className={cn(
            "px-6 py-3 text-[10px] font-black uppercase tracking-widest rounded-xs transition-all flex items-center gap-2.5 shrink-0 select-none cursor-pointer active:scale-95 shadow-md",
            isPromoted 
              ? "bg-[#0b0b0b] border border-zinc-900 text-neutral-500 cursor-default" 
              : `${currentColors.bg} text-black hover:opacity-90`
          )}
          id="btn-promote-gemma"
        >
          {promoting ? (
            <RefreshCw size={12} className="animate-spin text-black" />
          ) : isPromoted ? (
            <BadgeCheck size={12} className="text-emerald-500" />
          ) : (
            <Star size={12} className="text-black" />
          )}
          <span>{isPromoted ? 'ACTIVE ACCELERATOR DEFAULT' : promoting ? 'COMPILING WEIGHTS...' : 'PROMOTE ENGINE B TO DEFAULT'}</span>
        </button>
      </div>

      {/* ROW WORKSPACE: CORRECTIONS LISTING VS EXPANDED ACTIVE CARD VIEW */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column: List of held-out evaluation bubbles */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-900 pb-2 bg-black/40 px-3 py-1.5 font-mono text-[9px] text-[#555] uppercase font-black select-none">
            <span>HELD-OUT CORPUS BUBBLES ({bubbles.length})</span>
            <span>Blind evaluation</span>
          </div>

          <div className="flex flex-col gap-3 max-h-[580px] overflow-y-auto pr-2 scrollbar-thin">
            {bubbles.map((b) => {
              const isActive = b.id === selectedBubbleId;
              const hasVoted = b.userVote !== null;

              return (
                <div
                  key={b.id}
                  onClick={() => setSelectedBubbleId(b.id)}
                  className={cn(
                    "p-4 bg-black border rounded-xs cursor-pointer transition-all hover:border-neutral-800 relative group/row",
                    isActive ? "border-neutral-700 bg-neutral-950/20" : "border-neutral-900/60"
                  )}
                  style={isActive ? { borderColor: `${currentColors.colorHex}50` } : {}}
                  id={`bubble-row-${b.id}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[8px] font-mono font-black text-neutral-400 uppercase tracking-wider">{b.series}</span>
                      <span className="text-neutral-700 font-mono text-[9px]">•</span>
                      <span className="text-[8px] font-mono text-neutral-500 uppercase font-black">{b.chapter}</span>
                    </div>

                    {hasVoted ? (
                      <span className="text-[7.5px] font-mono text-emerald-500 font-black tracking-widest flex items-center gap-1 bg-emerald-500/5 px-2 py-0.5 border border-emerald-500/10 rounded-xs">
                        <Check size={9} /> VOTED {b.userVote}
                      </span>
                    ) : (
                      <span className="text-[7.5px] font-mono text-amber-500/80 font-black tracking-widest flex items-center gap-1 bg-amber-500/5 px-2 py-0.5 border border-amber-500/10 rounded-xs animate-pulse">
                        PENDING
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-bold text-neutral-200 uppercase tracking-wide truncate max-w-sm font-manga mb-3">
                    {b.sourceText}
                  </p>

                  <div className="flex justify-between items-center text-[8.5px] font-mono font-bold text-neutral-600">
                    <div className="flex gap-4">
                      <span>CONFIDENCE: {b.confidence}%</span>
                      <span>{b.bubbleId}</span>
                    </div>

                    <div className="flex items-center gap-1 px-1.5 py-0.5 bg-[#080808] border border-neutral-900 rounded-2xs text-[#8c8c8c]">
                      <span>🗳️ {b.votesA + b.votesB} total pref</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column: Deep-dive sandbox side-by-side preference card inspector */}
        <div className="lg:col-span-7">
          <div className="bg-[#070707] border border-neutral-900 rounded-sm p-6 relative overflow-hidden">
            <div className="absolute inset-0 halftone-grid opacity-[0.02] pointer-events-none" />

            {/* Bubble context details */}
            <div className="border-b border-neutral-905 pb-4 mb-6 relative">
              <div className="flex justify-between items-start">
                <div>
                  <span className={cn("text-[9px] font-mono font-black tracking-widest uppercase block mb-1", currentColors.text)}>
                    Active Evaluation Bubble Inspect
                  </span>
                  <h2 className="text-lg font-black uppercase text-white font-sans flex items-baseline gap-2 leading-none">
                    <span>{activeFocusedBubble.series}</span>
                    <span className="text-neutral-500 text-xs">{activeFocusedBubble.chapter}</span>
                    <span className="text-neutral-700 font-mono text-[9px]">•</span>
                    <span className="text-neutral-400 text-xs font-mono font-medium lowercase tracking-normal">{activeFocusedBubble.bubbleId}</span>
                  </h2>
                </div>

                <div className="text-right">
                  <span className="text-xs bg-neutral-950 px-2.5 py-1 rounded-2xs font-mono text-zinc-400 font-bold border border-neutral-900">
                    Confidence Tracker {activeFocusedBubble.confidence}%
                  </span>
                </div>
              </div>
            </div>

            {/* Source JPN block with manga layout container */}
            <div className="bg-[#020202] border border-neutral-900 rounded-xs p-5 mb-6 relative select-text">
              <span className="absolute top-2.5 left-3 text-[7px] font-mono text-neutral-500 font-black tracking-wider uppercase">Source Japanese Kanji</span>
              <div className="pt-4 flex items-center justify-between">
                <p className="text-sm md:text-base font-bold text-white uppercase tracking-tight font-manga max-w-lg leading-relaxed pt-1 select-all">
                  「 {activeFocusedBubble.sourceText} 」
                </p>
                <div 
                  className="w-10 h-10 rounded-full bg-neutral-900/40 border border-neutral-950 flex items-center justify-center text-[11px] font-mono font-black border-dashed shrink-0 hover:border-neutral-800 transition-colors pointer-events-none"
                  title="Raw OCR Area bounds"
                >
                  JP
                </div>
              </div>
              <div className="mt-4 pt-3.5 border-t border-neutral-950 flex justify-between items-center text-[8.5px] font-mono text-neutral-600 font-bold">
                <span>COMIC GRADIENT PIPELINE ACCELERATOR</span>
                <span>NOTES: {activeFocusedBubble.notes}</span>
              </div>
            </div>

            {/* Side-by-Side engines translated text boxes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {/* Engine A card */}
              <div 
                onClick={() => handleVote(activeFocusedBubble.id, 'A')}
                className={cn(
                  "bg-black border p-5 rounded-xs cursor-pointer transition-all hover:border-neutral-750 flex flex-col justify-between relative",
                  activeFocusedBubble.userVote === 'A' ? "border-[#00f0ff]/50 bg-[#00f0ff]/[0.01]" : "border-neutral-900"
                )}
                id="engine-a-box"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-neutral-950 mb-3 select-none">
                    <span className="text-[8px] font-mono font-black text-neutral-500 uppercase tracking-widest">ENGINE A (DeepL API)</span>
                    {activeFocusedBubble.userVote === 'A' && (
                      <span className="text-[7.5px] font-mono font-black bg-[#00f0ff]/10 text-[#00f0ff] border border-[#00f0ff]/20 px-1.5 py-0.5 rounded-2xs">PREFERENCE CHOICE</span>
                    )}
                  </div>
                  <p className="text-neutral-300 text-xs italic font-semibold leading-relaxed font-sans py-2 select-text">
                    "{activeFocusedBubble.engineA.text}"
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-950 flex justify-between items-center">
                  <span className="text-[8px] font-mono text-zinc-600 font-bold uppercase">{activeFocusedBubble.engineA.metrics}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-neutral-400 font-black">{activeFocusedBubble.votesA} upvotes</span>
                    <button 
                      className="p-1 px-2.5 bg-neutral-950 hover:bg-[#111] text-neutral-500 hover:text-white rounded-2xs border border-neutral-900 flex items-center gap-1 cursor-pointer"
                      id={`vote-a-${activeFocusedBubble.id}`}
                    >
                      <ThumbsUp size={9} />
                      <span className="text-[8px] font-bold font-mono">VOTE A</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Engine B card (Gemma custom) */}
              <div 
                onClick={() => handleVote(activeFocusedBubble.id, 'B')}
                className={cn(
                  "bg-black border p-5 rounded-xs cursor-pointer transition-all hover:border-neutral-750 flex flex-col justify-between relative",
                  activeFocusedBubble.userVote === 'B' ? "border-emerald-500/50 bg-emerald-500/[0.01]" : "border-neutral-900"
                )}
                id="engine-b-box"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-neutral-950 mb-3 select-none">
                    <span className="text-[8px] font-mono font-black text-emerald-500 uppercase tracking-widest">ENGINE B (Gemma-YOMU)</span>
                    {activeFocusedBubble.userVote === 'B' && (
                      <span className="text-[7.5px] font-mono font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded-2xs">PREFERENCE CHOICE</span>
                    )}
                  </div>
                  <p className="text-neutral-200 text-xs font-bold leading-relaxed font-sans py-2 select-text">
                    "{activeFocusedBubble.engineB.text}"
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-950 flex justify-between items-center">
                  <span className="text-[8px] font-mono text-emerald-600 font-bold uppercase">{activeFocusedBubble.engineB.metrics}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-emerald-400 font-black">{activeFocusedBubble.votesB} upvotes</span>
                    <button 
                      className="p-1 px-2.5 bg-neutral-950 hover:bg-[#111] text-[#00f0ff] hover:text-[#00f0ff]/80 rounded-2xs border border-[#00f0ff]/10 flex items-center gap-1 cursor-pointer"
                      id={`vote-b-${activeFocusedBubble.id}`}
                    >
                      <ThumbsUp size={9} className="text-[#00f0ff]" />
                      <span className="text-[8px] font-black font-mono">VOTE B</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Custom human override textarea panel */}
            <div className="bg-[#050505] border border-neutral-900 rounded-xs p-4 flex flex-col gap-3 relative">
              <span className="text-[7px]/none font-mono text-neutral-500 font-black tracking-wider uppercase block">Proposing Manual Override text correction</span>
              <textarea 
                className="w-full h-15 bg-black border border-neutral-950 rounded-2xs p-2.5 text-xs text-zinc-300 placeholder-neutral-700 outline-none uppercase font-mono tracking-wider focus:border-neutral-900 focus:text-white"
                placeholder="PROPOSE NEW EXPERT BOUND CORRECTIONS..."
              />
              <div className="flex justify-between items-center select-none pt-1">
                <span className="text-[7.5px] font-mono text-zinc-600 max-w-xs block font-bold leading-normal">
                  Providing manual translations syncs corrections straight to active Gemma LoRA adaptive adapters.
                </span>
                <button
                  onClick={() => addToast('success', 'Override Synced', 'Submitted custom correction mapping for pipeline retraining.')}
                  className="px-4 py-1.5 text-[8.5px] font-mono font-black uppercase text-black bg-white rounded-2xs flex items-center gap-1 hover:bg-neutral-200 active:scale-95 transition-all select-none cursor-pointer"
                >
                  <Send size={9} />
                  <span>DISPATCH OVERRIDE</span>
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
