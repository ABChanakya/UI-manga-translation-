import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, Search, ZoomIn, ZoomOut, Maximize, AlertCircle, Sparkles, Check, ChevronDown, CheckCircle2, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useStore } from '../lib/store';

export const ReviewView: React.FC = () => {
  const { id: chapterId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    bubbles, updateBubble, 
    activeBubbleId, setActiveBubbleId,
    viewMode, setViewMode,
    addToast,
    activeChapter,
    activeProject,
    setActiveChapter
  } = useStore();

  const [activePage, setActivePage] = useState(3);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [showOverlays, setShowOverlays] = useState(true);
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [isRTL, setIsRTL] = useState(true);
  const [isBulkMode, setIsBulkMode] = useState(false);

  // MOCK GLOSSARY TERMS IN ACCORDANCE WITH BERSERK PAGE 5
  const initialGlossaryTerms = [
    { jp: 'グリフィス', en: 'Griffith', freq: '+47', locked: true },
    { jp: 'ガッツ', en: 'Guts', freq: '+213', locked: true },
    { jp: 'キャスカ', en: 'Casca', freq: '+88', locked: true },
    { jp: '鷹の団', en: 'Band of the Hawk', freq: '+24', locked: true },
    { jp: 'ベヘリット', en: 'Behelit', freq: '+19', locked: true },
    { jp: '使徒', en: 'Apostle', freq: '+41', locked: true },
  ];

  // OCR engines list matching Slide 5
  const [engineVotes, setEngineVotes] = useState({
    google: 12,
    deepl: 45,
    gemma: 89,
  });

  // Fetch active bubble or fallback to first
  const currentBubble = bubbles.find(b => b.id === activeBubbleId) || bubbles[0];

  const handleStatusUpdate = (status: 'ok' | 'fix') => {
    if (!currentBubble) return;
    updateBubble(currentBubble.id, { status });
    addToast('success', status === 'ok' ? 'Approved' : 'Flagged', `Speech region #${currentBubble.id} marked as ${status.toUpperCase()}`);
    
    // Auto-advance loop
    const currentIndex = bubbles.findIndex(b => b.id === currentBubble.id);
    if (currentIndex < bubbles.length - 1) {
      setTimeout(() => {
        setActiveBubbleId(bubbles[currentIndex + 1].id);
      }, 300);
    }
  };

  const handleVote = (engine: 'google' | 'deepl' | 'gemma') => {
    setEngineVotes(prev => ({
      ...prev,
      [engine]: prev[engine] + 1
    }));
    addToast('success', 'Vote Counted', `Preference dataset seeded for ${engine.toUpperCase()}`);
  };

  const filteredGlossary = initialGlossaryTerms.filter(term => 
    term.jp.toLowerCase().includes(glossaryQuery.toLowerCase()) || 
    term.en.toLowerCase().includes(glossaryQuery.toLowerCase())
  );

  return (
    <main className="flex-1 pt-14 flex h-screen bg-[#070707] text-white font-sans overflow-hidden select-none ml-64 selection:bg-[#e8283c]/20">
      
      {/* Central Viewport Arena */}
      <section className="flex-1 flex flex-col min-w-0 border-r border-[#1a1a1a] relative h-full">
        
        {/* Sub Header / Breadcrumb & Controls Ribbon */}
        <div className="h-12 bg-black/80 backdrop-blur-md flex items-center justify-between px-6 border-b border-[#121212] z-10 text-[10px] font-mono tracking-widest font-black uppercase text-neutral-400">
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate(`/project/${activeProject?.id || '1'}`)}
              className="flex items-center gap-1 hover:text-white transition-colors group/back"
            >
              <ArrowLeft size={10} className="group-hover/back:-translate-x-0.5 transition-transform" />
              <span className="text-[#a3a3a3]">BACK</span>
            </button>
            <span className="text-zinc-700">|</span>
            <span className="text-[#a3a3a3]">{activeProject?.title || 'Berserk'}</span>
            <span className="text-zinc-700">&gt;</span>
            <span className="text-white">Ch. 364</span>
            <span className="text-zinc-700">&gt;</span>
            <span className="text-[#e8283c]">Page {activePage}/22</span>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                setIsRTL(!isRTL);
                addToast('info', 'Reading Direction', `Orienting panel traversal in ${!isRTL ? 'RTL (Right-to-Left)' : 'LTR'} standard.`);
              }}
              className={cn(
                "px-2 py-0.5 border rounded-xs text-[9px] transition-colors leading-[1.4]",
                isRTL ? "bg-white text-black border-white" : "bg-neutral-900 border-neutral-800 text-neutral-500"
              )}
            >
              {isRTL ? '← RTL' : 'LTR →'}
            </button>

            {/* Page selection with chevron triggers */}
            <div className="flex items-center gap-2 border-l border-r border-neutral-900 px-3">
              <button 
                onClick={() => {
                  if (activePage > 1) setActivePage(activePage - 1);
                }}
                className="hover:text-white transition-colors p-1"
              >
                <ChevronLeft size={13} />
              </button>
              <span className="text-white font-mono">{activePage}/22</span>
              <button 
                onClick={() => {
                  if (activePage < 22) setActivePage(activePage + 1);
                }}
                className="hover:text-white transition-colors p-1"
              >
                <ChevronRight size={13} />
              </button>
            </div>

            {/* Zoom slider simulator */}
            <div className="flex items-center gap-1.5 font-mono text-[9px] text-zinc-500">
              <button onClick={() => setZoomLevel(prev => Math.max(70, prev - 10))} className="hover:text-white p-0.5">
                <ZoomOut size={11} />
              </button>
              <span className="w-8 text-center text-zinc-400">{zoomLevel}%</span>
              <button onClick={() => setZoomLevel(prev => Math.min(130, prev + 10))} className="hover:text-white p-0.5">
                <ZoomIn size={11} />
              </button>
            </div>

            <span className="text-zinc-700">|</span>

            {/* Overlay toggler */}
            <button 
              onClick={() => {
                setShowOverlays(!showOverlays);
                addToast('info', 'Overlays Updated', `Manga layout bounds ${!showOverlays ? 'rendered' : 'hidden'}`);
              }}
              className={cn(
                "px-2 py-0.5 rounded-xs border text-[9px]",
                showOverlays ? "bg-[#e8283c]/10 border-[#e8283c]/30 text-[#e8283c]" : "bg-transparent border-neutral-900 text-neutral-500 hover:text-white"
              )}
            >
              OVERLAY
            </button>

            {/* Bulk mode */}
            <button 
              onClick={() => {
                setIsBulkMode(!isBulkMode);
                if (!isBulkMode) {
                  addToast('info', 'Bulk Mode Active', 'Review batch enabled. Review panels simultaneously.');
                }
              }}
              className={cn(
                "px-2 py-0.5 rounded-xs border text-[9px]",
                isBulkMode ? "bg-[#e8283c] border-[#e8283c] text-white font-black" : "bg-[#0f0f0f] border-neutral-900 text-neutral-400 hover:text-white"
              )}
            >
              ⚡ BULK
            </button>
          </div>
        </div>

        {/* Core Canvas Workspace Area */}
        <div className="flex-1 flex items-center justify-center p-8 bg-black overflow-auto scrollbar-thin scrollbar-thumb-neutral-900 relative">
          
          {/* Subtle manga background texture pattern */}
          <div className="absolute inset-0 halftone-grid opacity-[0.03] pointer-events-none" />

          {/* Fully stylized manga panel mockup matching Slide 5 center drawing */}
          <div 
            className="relative bg-[#1e1a17] shadow-[0_0_80px_rgba(0,0,0,0.85)] border border-neutral-900 flex"
            style={{ 
              width: '450px', 
              height: '580px',
              transform: `scale(${zoomLevel / 100})`,
              transition: 'transform 0.15s ease-out'
            }}
          >
            {/* The underlying raw scan background panel blocks */}
            <div className="absolute inset-[15px] bg-[#fbfaef] border-4 border-black grid grid-rows-3 gap-[10px] p-[10px]">
              
              {/* Row 1 splits onto two grids */}
              <div className="grid grid-cols-2 gap-[10px]">
                <div className="bg-[#111] overflow-hidden relative">
                  <div className="absolute inset-0 bg-neutral-900 opacity-60 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=300')` }} />
                  <div className="absolute bottom-2 left-2 text-[8px] bg-black/60 px-1 border border-neutral-800 text-white select-none">P.3 — PANEL 1</div>
                </div>
                <div className="bg-[#e8283c]/10 border border-[#e8283c]/40 flex flex-col justify-end p-2 pb-6 relative overflow-hidden">
                  <span className="font-manga text-[#e8283c]/10 text-7xl font-sans absolute top-2 right-2">#2</span>
                  <div className="w-1.5 h-1.5 bg-[#e8283c] rounded-full animate-ping absolute top-3 left-3" />
                  <span className="text-[10px] text-zinc-900 font-extrabold tracking-tight uppercase leading-tight bg-white p-1 shadow-sm leading-tight text-center relative z-10 block font-manga border-2 border-black rotate-[-2deg]">
                    GRIFFITH...! YOU...!
                  </span>
                </div>
              </div>

              {/* Row 2: dynamic diagonal cross cuts */}
              <div className="grid grid-cols-5 gap-[10px]">
                <div className="col-span-3 bg-[#a22] opacity-20 relative overflow-hidden">
                  <span className="text-[8px] absolute inset-1 text-black font-semibold">PANEL DETECT BLOCK</span>
                </div>
                <div className="col-span-2 bg-neutral-200 border-2 border-dashed border-neutral-400 flex items-center justify-center p-3 relative font-sans text-stone-900 select-none">
                  {/* Speech bubble vector design representation */}
                  <div className="bg-white px-3 py-1 rounded-[50%] border-2 border-black text-center font-extrabold text-[8px] uppercase tracking-normal">
                    WHY AM I STILL ALIVE?
                  </div>
                </div>
              </div>

              {/* Row 3: Big action panel splash */}
              <div className="bg-zinc-900 border-2 border-black relative flex items-center justify-center overflow-hidden">
                <span className="absolute inset-0 halftone-grid-red opacity-15" />
                <span className="font-manga font-black text-red-500 text-4xl uppercase select-none tracking-normal scale-y-125 rotate-[-10deg] drop-shadow-[5px_5px_0_#000]">
                  WAAAAAAAH!!!
                </span>
                <span className="absolute bottom-2 right-3 font-mono text-[7px] text-zinc-500 font-extrabold">PANEL 3 DETECTOR 98%</span>
              </div>

            </div>

            {/* SPEECH REGION CROPS OVERLAY FOR ACTIVE INTERACTIVE MAPPING */}
            {showOverlays && (
              <AnimatePresence>
                {bubbles.map((bubble) => {
                  const isActive = bubble.id === activeBubbleId;
                  const isFix = bubble.status === 'fix';
                  const isOk = bubble.status === 'ok';

                  return (
                    <motion.div
                      key={bubble.id}
                      onClick={() => setActiveBubbleId(bubble.id)}
                      className={cn(
                        "absolute border-2 flex items-center justify-center transition-all cursor-pointer z-35",
                        isActive 
                          ? "border-[#e8283c] bg-[#e8283c]/10 shadow-[0_0_15px_rgba(232,40,60,0.5)] scale-102"
                          : isOk 
                          ? "border-emerald-500/60 bg-emerald-500/5 hover:border-emerald-500" 
                          : isFix 
                          ? "border-amber-500/60 bg-amber-500/5 hover:border-amber-500"
                          : "border-blue-500/40 bg-zinc-950/20 hover:border-blue-500"
                      )}
                      style={{
                        top: bubble.top,
                        left: bubble.left,
                        width: bubble.width,
                        height: bubble.height,
                        borderRadius: bubble.shape === 'ellipse' ? '50%' : '2px'
                      }}
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                    >
                      {/* Active numeric identifier badge overlay */}
                      <span className={cn(
                        "absolute -top-3 left-1 text-[8px] font-mono px-1 py-px rounded-xs select-none font-bold",
                        isActive ? "bg-[#e8283c] text-white" : "bg-neutral-900 border border-neutral-800 text-neutral-400"
                      )}>
                        #{bubble.id}
                      </span>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}

          </div>

        </div>

        {/* Carousel Page Strip matching precise specs at Slide 5 bottom */}
        <div className="h-16 bg-black border-t border-[#121212] flex items-center px-6 gap-3 z-10">
          <span className="text-[8px] font-mono font-black text-neutral-500 uppercase tracking-widest mr-2">PAGES</span>
          <div className="flex gap-2 flex-1 overflow-x-auto py-2 select-none scrollbar-none">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(pNum => (
              <button
                key={pNum}
                onClick={() => {
                  setActivePage(pNum);
                  addToast('info', 'Page Switched', `Traversing page workspace ${pNum}/22.`);
                }}
                className={cn(
                  "w-10 h-10 shrink-0 font-mono text-xs font-black rounded-xs border text-center transition-all flex items-center justify-center relative",
                  activePage === pNum 
                    ? "bg-[#ff3b30]/15 text-[#ff3b30] border-[#ff3b30]"
                    : "bg-[#0b0b0b] border-neutral-900 hover:border-neutral-800 text-neutral-500 hover:text-neutral-300"
                )}
              >
                {/* Active indicator node */}
                {activePage === pNum && <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#e8283c] rounded-full" />}
                <span>{pNum}</span>
              </button>
            ))}
          </div>
        </div>

      </section>

      {/* Specialty Bubble Inspector & Chapter Glossary Sidebar Panel */}
      <section className="w-[380px] bg-[#090909] flex flex-col h-full overflow-hidden shrink-0">
        
        {/* Core Bubble Metrics Row */}
        <div className="p-4 border-b border-[#121212] flex justify-between items-baseline select-none font-mono">
          <div className="flex flex-col">
            <span className="text-[8px] uppercase tracking-wider text-neutral-500 font-extrabold">BUBBLE INSPECTOR</span>
            <span className="text-sm font-condensed font-black text-[#e8283c] mt-1">2/8 ACTIVE MAPS</span>
          </div>
          <div className="text-right flex flex-col items-end">
            <span className="text-[8px] font-black text-emerald-400 bg-emerald-500/10 px-1 py-0.5 rounded-xs">
              25% REVIEWED
            </span>
            <span className="text-[8px] font-extrabold text-amber-500 mt-1 uppercase">
              ▲ 2 LOW CONF IDNETIFIED
            </span>
          </div>
        </div>

        {/* Selected Bubble focused info board */}
        <div className="p-4 border-b border-[#121212] bg-[#0c0c0c] space-y-4">
          <div className="flex justify-between items-center select-none font-mono">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-white font-mono">#{currentBubble?.id || '019'}</span>
              <span className="bg-[#e8283c]/10 text-[#e8283c] border border-[#e8283c]/15 uppercase font-black text-[8px] px-1 py-0.5 font-mono rounded-xs">
                {currentBubble?.type || 'SPEECH'}
              </span>
            </div>
            <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase font-bold text-[8px] px-1.5 py-0.5 font-mono rounded-xs">
              PENDING
            </span>
          </div>

          {/* Quality scores indicators */}
          <div className="flex justify-between font-mono text-[9px] select-none text-zinc-500 leading-none">
            <div className="flex items-center gap-1.5">
              <span>OCR CONF:</span>
              <span className="text-emerald-500 font-bold">0.99</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span>ALIGN QUALITY:</span>
              <span className="text-emerald-500 font-bold">0.94</span>
            </div>
          </div>

          {/* Raw source display */}
          <div className="space-y-1.5">
            <span className="text-[8px] uppercase font-black tracking-widest text-neutral-500 block font-mono select-none">
              SOURCE • 日本語
            </span>
            <p className="bg-black border border-neutral-900 px-3 py-2 text-xs font-mono font-black text-white leading-relaxed rounded-xs select-text">
              {currentBubble?.sourceText || 'グリフィス…！お前は…！'}
            </p>
          </div>

          {/* Translation dynamic input */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-baseline select-none font-mono">
              <span className="text-[8px] uppercase font-black tracking-widest text-neutral-500 block">
                TRANSLATION
              </span>
              <button 
                onClick={() => addToast('info', 'Edit Override', 'Interactive terminal typing enabled.')}
                className="text-[8px] hover:text-[#e8283c] text-neutral-400 uppercase font-extrabold flex items-center gap-1 font-mono"
              >
                ✎ EDIT (E)
              </button>
            </div>
            <textarea 
              value={currentBubble?.translation || ''}
              onChange={(e) => {
                if (currentBubble) updateBubble(currentBubble.id, { translation: e.target.value });
              }}
              className="w-full bg-black border border-neutral-900 rounded-xs p-3 font-sans text-xs focus:border-[#e8283c] resize-none h-16 leading-relaxed selection:bg-[#e8283c]/30 outline-none text-white select-text"
            />
          </div>
        </div>

        {/* Translation Engine Candidates comparison tool matching Slide 5 */}
        <div className="p-4 border-b border-[#121212] space-y-2.5 bg-[#050505] select-none">
          <h4 className="text-[8px] uppercase tracking-widest text-neutral-500 font-black font-mono leading-none mb-1">
            ENGINE COMPARE
          </h4>
          <div className="space-y-1.5 font-mono text-[9px]">
            {[
              { id: 'google', engine: 'GOOGLE', suggestion: 'Griffith! You are!', votes: engineVotes.google },
              { id: 'deepl', engine: 'DEEPL', suggestion: 'Griffith...! You...!', votes: engineVotes.deepl },
              { id: 'gemma', engine: 'GEMMA', suggestion: 'Griffith...! You bastard...!', votes: engineVotes.gemma },
            ].map(candidate => (
              <div key={candidate.id} className="flex justify-between items-center bg-[#090909] border border-neutral-900 p-2 rounded-xs group/candidate hover:border-neutral-800 transition-colors">
                <div className="flex flex-col">
                  <span className="text-[7px] text-neutral-500 uppercase font-black">{candidate.engine}</span>
                  <span className="text-white mt-1 text-xs select-text">{candidate.suggestion}</span>
                </div>
                <button
                  onClick={() => handleVote(candidate.id as any)}
                  className="px-2 py-1 bg-[#121212] text-neutral-400 group-hover/candidate:text-[#e8283c] hover:bg-[#e8283c]/10 border border-neutral-900 rounded-xs text-[8px] flex items-center gap-1 transition-all active:scale-95"
                >
                  ↑ <span className="font-mono font-bold text-[9px]">{candidate.votes}</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Scrollable Chapter Glossary with Search filter */}
        <div className="flex-1 flex flex-col min-h-0 bg-[#090909] select-none">
          
          <div className="p-4 pb-2 flex justify-between items-center">
            <h4 className="text-[8px] uppercase tracking-widest text-neutral-500 font-black font-mono leading-none">
              CHAPTER GLOSSARY
            </h4>
            <span className="text-[8px] font-mono text-neutral-600 font-extrabold uppercase">9 TERMS</span>
          </div>

          {/* Search glossary */}
          <div className="px-4 pb-3 border-b border-[#121212]">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-600" size={10} />
              <input 
                type="text"
                value={glossaryQuery}
                aria-label="Search Glossary"
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder="Search − G to focus term bank..."
                className="w-full bg-black border border-neutral-900 text-[10px] text-white placeholder:text-neutral-700 rounded-xs pl-7 pr-3 py-1.5 focus:border-neutral-800 outline-none font-mono"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-1.5 font-mono text-[10px] scrollbar-thin scrollbar-thumb-neutral-900">
            {filteredGlossary.map((term, i) => (
              <div key={i} className="flex justify-between items-center bg-[#050505] p-2 border border-neutral-950 rounded-xs hover:border-neutral-900 transition-colors">
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-white select-text">{term.jp}</span>
                  <span className="text-neutral-600">→</span>
                  <span className="text-zinc-300 font-sans font-bold select-text">{term.en}</span>
                </div>
                <div className="flex items-center gap-2 text-neutral-500 shrink-0">
                  <span className="text-[8px] text-zinc-500 font-semibold">{term.freq}</span>
                  {term.locked && <Lock size={9} className="text-amber-500" />}
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Action Panel Footer Row matching Page 5 specs */}
        <div className="p-4 bg-black border-t border-[#121212] flex items-center justify-between select-none">
          <div className="flex gap-2">
            <button 
              onClick={() => handleStatusUpdate('ok')}
              className="bg-[#e8283c] hover:bg-[#91101e] text-white font-mono font-black text-[10px] px-5 py-2.5 uppercase tracking-widest flex items-center gap-1.5 shadow-[0_2px_12px_rgba(232,40,60,0.3)] transition-colors active:scale-95 rounded-xs"
            >
              <Check size={12} strokeWidth={3} />
              <span>ACCEPT</span>
            </button>
            <button 
              onClick={() => handleStatusUpdate('fix')}
              className="p-2 bg-[#0d0d0d] border border-neutral-900 text-neutral-400 hover:text-white rounded-xs transition-colors"
            >
              <ChevronDown size={14} />
            </button>
          </div>

          {/* Quick Keys Indicators */}
          <div className="flex items-center gap-1 font-mono text-[9px] text-neutral-500 font-black">
            <kbd className="bg-[#0f0f0f] border border-neutral-800 px-1 py-0.5 rounded-sm">E</kbd>
            <span className="text-neutral-700">|</span>
            <kbd className="bg-[#0f0f0f] border border-neutral-800 px-1 py-0.5 rounded-sm">N</kbd>
          </div>
        </div>

      </section>

    </main>
  );
};
