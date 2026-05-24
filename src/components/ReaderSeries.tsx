import React, { useState } from 'react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ArrowLeft, Heart, Sparkles, TrendingUp, Compass, Calendar, BookOpen, AlertCircle, HeartCrack, Flame } from 'lucide-react';

interface ReaderSeriesProps {
  seriesId: string;
  onBack: () => void;
  onReadChapter: (chapterId: string, chapterNum: number) => void;
}

export const ReaderSeries: React.FC<ReaderSeriesProps> = ({ seriesId, onBack, onReadChapter }) => {
  const { addToast, projects, activeTheme } = useStore();
  const [activeTab, setActiveTab] = useState<'CHAPTERS' | 'ABOUT' | 'CREDITS'>('CHAPTERS');
  const [showTipJar, setShowTipJar] = useState(false);
  const [tipAmount, setTipAmount] = useState<number>(5);

  const series = projects.find(p => p.id === seriesId) || projects[0];

  const chaptersMock = [
    { id: 'ch_364', number: 364, title: 'The Idea of Evil', wordsCount: 4128, releaseDate: 'May 12, 2026', readCount: '412.8K reads' },
    { id: 'ch_363', number: 363, title: 'Shadows of Idea', wordsCount: 3912, releaseDate: 'May 10, 2026', readCount: '381.1K reads' },
    { id: 'ch_362', number: 362, title: 'Demon Child Returns', wordsCount: 2210, releaseDate: 'May 04, 2026', readCount: '291.5K reads' },
    { id: 'ch_361', number: 361, title: 'Unmapped Domain', wordsCount: 0, releaseDate: 'Processing', readCount: 'Scanning...' },
    { id: 'ch_360', number: 360, title: 'Falconia Rising', wordsCount: 3108, releaseDate: 'April 20, 2026', readCount: '512.9K reads' },
  ];

  const handleTipSubmit = () => {
    addToast('success', 'Tip Synchronized', `Sent $${tipAmount} to @chanakya.b for ${series.title} typesetting work. Stripe Connect pipeline active.`);
    setShowTipJar(false);
  };

  return (
    <div className="flex-1 bg-black min-h-screen text-white select-none font-sans overflow-y-auto pt-20 pb-20 px-10 border-r border-neutral-900 overflow-x-hidden relative">
      <div className="absolute inset-0 halftone-grid opacity-[0.03] pointer-events-none" />

      {/* Back navigation */}
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] font-mono font-black text-[#e8283c] mb-5 hover:text-white transition-colors group/back"
      >
        <ArrowLeft size={10} className="group-hover/back:-translate-x-0.5 transition-transform" />
        <span>BACK TO LIBRARY</span>
      </button>

      {/* Series Hero Section Splash Banner */}
      <div className="grid grid-cols-12 gap-8 mb-10 pb-10 border-b border-neutral-900">
        
        {/* Poster image banner left */}
        <div className="col-span-12 md:col-span-3 shrink-0">
          <div className="aspect-[3/4] rounded-sm relative bg-neutral-900 border border-neutral-800 overflow-hidden shadow-2xl">
            <div className="absolute inset-x-0 bottom-0 top-0 grayscale group-hover:grayscale-0 opacity-80 bg-cover bg-center" style={{ backgroundImage: `url('${series.image}')` }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
          </div>
        </div>

        {/* Poster contents right */}
        <div className="col-span-12 md:col-span-9 flex flex-col justify-end space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-1 text-[8px] font-mono font-black text-[#e8283c] uppercase">
              <span>ACTIVE TRANSLATION CORPUS</span>
              <span>•</span>
              <span className="text-zinc-500">{series.acceptanceRate}% MATCH</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none font-sans text-white">
              {series.title}
            </h1>
          </div>

          <p className="text-sm text-neutral-400 max-w-2xl leading-relaxed text-wrap font-sans">
            A brutal epic saga of dark fantasy, blood, and vengeance. Follow the dark swordsman Guts as he fights fate itself. Mapped using YOLO detectors and typeset strictly inside YOMU.
          </p>

          <div className="flex flex-wrap gap-6 pt-2 font-mono text-[10px] text-zinc-400 uppercase font-black">
            <div>
              <span className="text-neutral-500">FORMAT:</span> <span className="text-white">PAGED &amp; VERTICAL STRIP</span>
            </div>
            <div>
              <span className="text-neutral-500">TRANSLATIONS:</span> <span className="text-white">CHANAKYA B. (LEAD)</span>
            </div>
            <div>
              <span className="text-neutral-500">ACCEPTANCE:</span> <span className="text-[#e8283c]">{series.acceptanceRate}% SECURE</span>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button 
              onClick={() => onReadChapter('ch_364', 364)}
              className="bg-[#e8283c] hover:bg-[#91101e] text-white px-6 py-3 text-[10px] uppercase font-black tracking-widest rounded-xs transition-colors shadow-lg shadow-[#e8283c]/15"
            >
              READ CH. 364
            </button>
            <button 
              onClick={() => setShowTipJar(true)}
              className="bg-zinc-950 border border-neutral-800 hover:border-white text-white px-5 py-3 text-[10px] uppercase font-black tracking-widest rounded-xs transition-colors flex items-center gap-1.5"
            >
              <Heart size={11} className="text-[#e8283c] fill-[#e8283c] animate-pulse" />
              <span>SUPPORT TEAM</span>
            </button>
          </div>
        </div>

      </div>

      {/* Tabs navigation */}
      <div className="flex border-b border-neutral-900 pb-3 mb-8 gap-4 text-[9px] font-black font-mono tracking-widest uppercase">
        {(['CHAPTERS', 'ABOUT', 'CREDITS'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-3 py-1.5 border rounded-xs",
              activeTab === tab 
                ? "bg-white text-black border-white"
                : "bg-transparent text-neutral-500 border-transparent hover:text-white"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Chapters selection grid */}
      {activeTab === 'CHAPTERS' && (
        <div className="space-y-3">
          {chaptersMock.map(ch => {
            const isProc = ch.wordsCount === 0;
            return (
              <div
                key={ch.id}
                onClick={() => {
                  if (isProc) {
                    addToast('info', 'Chapter Processing', 'This chapter is being translated by AI. Try again soon.');
                  } else {
                    onReadChapter(ch.id, ch.number);
                  }
                }}
                className={cn(
                  "bg-[#090909] border border-neutral-950 p-4 rounded-xs flex items-center justify-between hover:border-neutral-900 hover:bg-[#0c0c0c] transition-colors cursor-pointer group",
                  isProc && "opacity-60 cursor-not-allowed"
                )}
              >
                <div className="flex items-center gap-4 font-sans">
                  <div className="w-10 h-10 bg-neutral-950 border border-neutral-900 flex items-center justify-center font-manga text-[#e8283c]/15 group-hover:text-[#e8283c]/40 transition-colors text-lg font-black shrink-0 relative">
                    {ch.number}
                  </div>
                  <div>
                    <h4 className="text-zinc-200 text-sm font-black group-hover:text-[#e8283c] transition-colors">
                      Chapter {ch.number} — {ch.title}
                    </h4>
                    <p className="text-[9px] font-mono text-neutral-500 mt-1 uppercase font-bold">
                      {isProc ? 'Pipeline OCR is active' : `${ch.wordsCount} translated words • ${ch.readCount}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className={cn(
                    "text-[8px] font-mono px-2 py-0.5 border uppercase font-black tracking-widest rounded-xs",
                    isProc 
                      ? "bg-amber-500/10 border-amber-500/10 text-amber-500 font-black animate-pulse" 
                      : "bg-[#0c0c0c] border-[#e8283c]/10 text-neutral-400 group-hover:text-white"
                  )}>
                    {isProc ? 'PROCESSING' : 'READ FREE'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* About Section */}
      {activeTab === 'ABOUT' && (
        <div className="bg-[#090909] border border-neutral-900 p-6 rounded-sm text-sm text-zinc-300 leading-relaxed font-sans max-w-3xl space-y-4">
          <p>
            This translation is prepared using automatic segment detectors mapping shapes to speech boxes. We then leverage DeepL and custom Gemma LLM agents specialized in Berserk terminology. This limits context loss.
          </p>
          <div className="pt-4 border-t border-neutral-950 flex justify-between font-mono text-[9px] text-zinc-500 font-extrabold uppercase select-none">
            <span>Scan Spec: 250 Dpi B&amp;W level</span>
            <span>Typeset Rule: Seinen classic lettering family</span>
          </div>
        </div>
      )}

      {/* Credits Section */}
      {activeTab === 'CREDITS' && (
        <div className="bg-[#090909] border border-neutral-900 p-6 rounded-sm max-w-3xl space-y-4 font-mono text-[10px]">
          <div className="flex justify-between items-center text-zinc-500 border-b border-neutral-950 pb-2 uppercase">
            <span>Roster role</span>
            <span>Credited team member</span>
          </div>
          <div className="flex justify-between text-white font-black">
            <span className="text-zinc-400">LEAD TRANSLATOR:</span>
            <span>chanakya.b</span>
          </div>
          <div className="flex justify-between text-white font-black">
            <span className="text-zinc-400">LETTERER &amp; TYPESETTER:</span>
            <span>Aman V.</span>
          </div>
          <div className="flex justify-between text-white font-black">
            <span className="text-zinc-400">REDRAWER:</span>
            <span>Emily S.</span>
          </div>
        </div>
      )}

      {/* Tip Jar Overlay Modal Modal Popup (Page 4 PDF3) */}
      {showTipJar && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => setShowTipJar(false)}
            className="absolute inset-0 bg-black/95 backdrop-blur-sm shadow-2xl"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-md bg-[#0c0c0c] border border-neutral-900 p-8 shadow-2xl rounded-xs select-none"
          >
            <div className="flex items-center justify-between border-b border-neutral-900 pb-4 mb-6">
              <h3 className="text-lg font-black tracking-tighter text-white uppercase font-sans">Support Translated Team</h3>
              <div className="w-6 h-6 bg-[#e8283c]/10 border border-[#e8283c]/25 flex items-center justify-center font-bold text-[10px] text-[#e8283c]">YO</div>
            </div>

            <p className="text-xs text-neutral-400 leading-relaxed font-sans mb-6">
              Tips are distributed directly among the credited translation editors for <b className="text-[#e8283c]">{series.title}</b>. This fuels early access chapters!
            </p>

            <div className="grid grid-cols-4 gap-2 mb-6 font-mono font-bold text-[11px]">
              {[2, 5, 10, 20].map((amt) => (
                <button
                  key={amt}
                  onClick={() => setTipAmount(amt)}
                  className={cn(
                    "py-2.5 border rounded-xs transition-colors",
                    tipAmount === amt 
                      ? "bg-[#e8283c] border-[#e8283c] text-white"
                      : "bg-[#030303] border-neutral-900 text-neutral-400 hover:text-white"
                  )}
                >
                  ${amt}
                </button>
              ))}
            </div>

            <div className="flex gap-4 p-3 bg-neutral-950 border border-neutral-900 rounded-xs mb-8 items-center text-zinc-500 font-mono text-[9px]">
              <Calendar size={13} className="text-[#e8283c]" />
              <span>Includes credit flare in global Reader comment section!</span>
            </div>

            <div className="flex gap-4 justify-end">
              <button 
                onClick={() => setShowTipJar(false)}
                className="px-5 py-2 text-[10px] font-black uppercase tracking-widest text-[#555] hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleTipSubmit}
                className="bg-[#e8283c] hover:bg-[#91101e] text-white px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xs transition-colors"
              >
                DISPATCH $10 TIP
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
};
