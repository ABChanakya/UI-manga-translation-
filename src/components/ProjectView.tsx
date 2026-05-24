import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronRight, Plus, Sliders, Trash2, Terminal, Settings, Download, ArrowUp, List, Grid, Check, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';

export const ProjectView: React.FC = () => {
  const { id: projectId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    chapters, setChapters, 
    showModal, addToast, 
    activeProject, setActiveProject,
    projects,
    setActiveChapter 
  } = useStore();
  
  const [confidence, setConfidence] = useState(0.10);
  const [iou, setIou] = useState(0.55);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'READY' | 'PROCESSING' | 'DONE'>('ALL');
  
  // Custom mock chapters reflecting slide 4 precisely for Berserk!
  const [customChapters, setCustomChapters] = useState([
    { id: 'ch_364', number: 364, pages: 22, bubbles: 184, ocrConf: 0.96, reviewed: 100, accepted: 94, status: 'READY' as const },
    { id: 'ch_363', number: 363, pages: 24, bubbles: 201, ocrConf: 0.94, reviewed: 100, accepted: 94, status: 'READY' as const },
    { id: 'ch_362', number: 362, pages: 17, bubbles: 142, ocrConf: 0.92, reviewed: 93, accepted: 92, status: 'READY' as const },
    { id: 'ch_361', number: 361, pages: 19, bubbles: 0, ocrConf: 0, reviewed: 0, accepted: 0, status: 'PROC' as const },
    { id: 'ch_360', number: 360, pages: 21, bubbles: 167, ocrConf: 0.95, reviewed: 100, accepted: 95, status: 'READY' as const },
    { id: 'ch_359', number: 359, pages: 20, bubbles: 158, ocrConf: 0.97, reviewed: 100, accepted: 100, status: 'DONE' as const },
  ]);

  const [inputChapterNum, setInputChapterNum] = useState(365);
  const consoleRef = useRef<HTMLDivElement>(null);

  // Set active context on mount
  useEffect(() => {
    if (projectId) {
      const p = projects.find(proj => proj.id === projectId);
      if (p) setActiveProject(p);
    }
  }, [projectId, projects, setActiveProject]);

  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, []);

  const handleStartPipeline = () => {
    addToast('success', 'Pipeline Dispatched', `Ingesting Chapter ${inputChapterNum}. YOLO detector dispatched.`);
    
    // Simulate inject
    const newChId = `ch_${inputChapterNum}`;
    const newCap = {
      id: newChId,
      number: inputChapterNum,
      pages: 18,
      bubbles: 0,
      ocrConf: 0,
      reviewed: 0,
      accepted: 0,
      status: 'PROC' as const
    };

    setCustomChapters([newCap, ...customChapters]);
    setInputChapterNum(prev => prev + 1);

    // After 4 seconds, mark it as ready
    setTimeout(() => {
      setCustomChapters(prev => prev.map(ch => ch.id === newChId ? { ...ch, bubbles: 112, ocrConf: 0.95, reviewed: 100, accepted: 88, status: 'READY' } : ch));
      addToast('success', 'Pipeline Finished', `Chapter ${newCap.number} finished processing successfully.`);
    }, 4000);
  };

  const handleDeleteChapter = (id: string, number: number, e: React.MouseEvent) => {
    e.stopPropagation();
    showModal({
      title: 'Delete Chapter Workspace',
      message: `Are you sure you want to delete Chapter ${number}? This deletes all text region crops and speech bubble masks permanently.`,
      confirmLabel: 'Delete Chapter',
      variant: 'danger',
      onConfirm: () => {
        setCustomChapters(customChapters.filter(ch => ch.id !== id));
        addToast('success', 'Chapter Deleted', `Chapter ${number} was removed.`);
      }
    });
  };

  const handleChapterClick = (chapter: typeof customChapters[0]) => {
    if (chapter.status === 'PROC') {
      addToast('info', 'Chapter Ingestion Active', `Chapter ${chapter.number} is currently being mapped by YOLO. Please wait.`);
      return;
    }
    // Set in global store
    const fullChapterModel = {
      id: chapter.id,
      number: chapter.number,
      pages: chapter.pages,
      bubbles: chapter.bubbles,
      status: chapter.status === 'DONE' ? 'Complete' as const : 'In Progress' as const,
      reviewedCount: Math.round(chapter.bubbles * (chapter.reviewed / 100)),
      image: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=600'
    };
    setActiveChapter(fullChapterModel);
    navigate(`/review/${chapter.id}`);
  };

  const filteredChapters = customChapters.filter(ch => {
    if (activeFilter === 'ALL') return true;
    if (activeFilter === 'READY') return ch.status === 'READY';
    if (activeFilter === 'PROCESSING') return ch.status === 'PROC';
    if (activeFilter === 'DONE') return ch.status === 'DONE';
    return true;
  });

  return (
    <main className="flex-1 pt-20 px-10 pb-16 bg-black min-h-screen text-white font-sans halftone-bg ml-64 overflow-y-auto select-none">
      
      {/* Sub Title Segment with Navigation */}
      <div className="flex justify-between items-end mb-8 border-b border-neutral-900 pb-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] font-mono font-black text-[#e8283c] mb-1.5">
            <span>YOMU</span>
            <ChevronRight size={10} className="text-neutral-700" />
            <span className="text-neutral-400">Library</span>
            <ChevronRight size={10} className="text-neutral-700" />
            <span className="text-neutral-300 uppercase">{activeProject?.title || 'Berserk'}</span>
          </div>
          <div className="flex items-baseline gap-3">
            <h1 className="text-4xl font-black tracking-tighter uppercase">{activeProject?.title || 'Berserk'}</h1>
            <span className="text-xs font-mono font-medium text-neutral-500">
              {activeProject?.chapters || 364} chapters • 41.3K words translated • {activeProject?.acceptanceRate || 94}% acceptance
            </span>
          </div>
        </motion.div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/')}
            className="bg-[#0f0f0f] border border-neutral-900 text-neutral-400 hover:text-white px-4 py-2 text-[10px] font-mono font-black uppercase tracking-widest rounded-xs transition-colors active:scale-97"
          >
            ← LIBRARY
          </button>
          <button 
            onClick={() => addToast('info', 'Profile Settings', 'Managing translation roster and permission nodes for ' + (activeProject?.title || 'Berserk'))}
            className="bg-white text-black px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-xs hover:bg-neutral-200 transition-colors active:scale-97"
          >
            ● PROFILE
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        
        {/* Left Column: Ingest Node & Terminal logs stream */}
        <div className="col-span-12 lg:col-span-5 space-y-6">
          
          {/* Ingest chapter block */}
          <div className="bg-[#090909] border border-neutral-900 p-6 rounded-sm relative">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#e8283c] mb-4 font-mono">
              ★ INGEST CHAPTER
            </h3>

            {/* CBZ Drag Drop block */}
            <div 
              onClick={() => addToast('info', 'Browse Files', 'Launch desktop file explorer node for scanner image folders')}
              className="border border-dashed border-neutral-800 hover:border-[#e8283c]/30 hover:bg-[#e8283c]/5 rounded-xs p-8 flex flex-col items-center justify-center cursor-pointer group transition-colors select-none mb-5"
            >
              <ArrowUp size={28} className="text-neutral-600 group-hover:text-[#e8283c] mb-2 transition-transform group-hover:-translate-y-1" />
              <p className="text-[10px] uppercase tracking-widest font-black text-neutral-400 text-center">
                DROP .ZIP / .CBZ / PAGES
              </p>
              <p className="text-[8px] font-mono text-neutral-600 mt-1 uppercase tracking-wider">
                or click to browse local storage
              </p>
            </div>

            {/* Inputs & Parameters */}
            <div className="space-y-4 font-mono text-[10px]">
              
              <div className="grid grid-cols-12 gap-4 items-center">
                <div className="col-span-6 flex items-center gap-2 bg-[#050505] border border-neutral-900 px-3 py-2 rounded-xs">
                  <span className="text-neutral-600 uppercase font-bold">CHAPTER #</span>
                  <input 
                    type="number" 
                    value={inputChapterNum}
                    onChange={(e) => setInputChapterNum(parseInt(e.target.value) || 365)}
                    className="bg-transparent w-full text-white outline-none font-sans font-extrabold text-sm"
                  />
                </div>
                <div className="col-span-6">
                  <button 
                    onClick={handleStartPipeline}
                    className="w-full bg-[#e8283c] hover:bg-[#91101e] text-white py-2.5 font-black uppercase tracking-widest rounded-xs transition-colors shadow-[0_2px_8px_rgba(232,40,60,0.25)] text-center text-[9px]"
                  >
                    ▶ START PIPELINE
                  </button>
                </div>
              </div>

              {/* Threshold sliders exact Page 4 design */}
              <div className="pt-4 border-t border-neutral-900 space-y-4">
                
                {/* Confidence threshold */}
                <div className="space-y-1.5">
                  <div className="flex justify-between font-extrabold uppercase text-neutral-400">
                    <span>DETECT CONFIDENCE</span>
                    <span className="text-[#e8283c] font-black font-mono text-xs">{confidence.toFixed(2)}</span>
                  </div>
                  <input 
                    type="range"
                    min="0.05"
                    max="0.95"
                    step="0.05"
                    value={confidence}
                    onChange={(e) => setConfidence(parseFloat(e.target.value))}
                    className="w-full h-1 bg-[#121212] rounded-lg appearance-none cursor-pointer accent-[#e8283c]"
                  />
                  <div className="flex justify-between text-[8px] text-neutral-600 font-extrabold uppercase">
                    <span>Lower - catch more (more FPs)</span>
                  </div>
                </div>

                {/* NMS Threshold */}
                <div className="space-y-1.5">
                  <div className="flex justify-between font-extrabold uppercase text-neutral-400">
                    <span>NMS IOU</span>
                    <span className="text-[#e8283c] font-black font-mono text-xs">{iou.toFixed(2)}</span>
                  </div>
                  <input 
                    type="range"
                    min="0.10"
                    max="0.90"
                    step="0.05"
                    value={iou}
                    onChange={(e) => setIou(parseFloat(e.target.value))}
                    className="w-full h-1 bg-[#121212] rounded-lg appearance-none cursor-pointer accent-[#e8283c]"
                  />
                  <div className="flex justify-between text-[8px] text-neutral-600 font-extrabold uppercase">
                    <span>Lower - merge overlaps more</span>
                  </div>
                </div>

              </div>

            </div>

          </div>

          {/* Console Output block */}
          <div className="bg-[#090909] border border-neutral-900 rounded-sm relative flex flex-col overflow-hidden">
            <div className="bg-neutral-950 px-4 py-2 flex justify-between items-center border-b border-neutral-900 font-mono text-[9px] text-neutral-400">
              <div className="flex items-center gap-2 font-black uppercase">
                <Terminal size={11} className="text-[#e8283c]" />
                <span>PIPELINE_STREAM</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="font-extrabold text-[8px]">WS LIVE</span>
              </div>
            </div>

            <div 
              ref={consoleRef} 
              className="p-4 bg-black font-mono text-[10px] leading-relaxed text-zinc-400 h-64 overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-neutral-900"
            >
              <div className="text-zinc-600">[BOOT] Pipeline v3.2.0 - engines: deepl, gemma-9b, marian-ja-en</div>
              <div className="text-emerald-500">[OK] YOLO-v8 5-class detector loaded - custom_manga.yaml</div>
              <div className="text-zinc-500">[INGEST] 22 pages received - ch. 364 - 4096×6144</div>
              <div className="text-zinc-500">[DETECT] page 01 - 8 regions (4 speech, 1 thought, 1 sfx, 2 narr)</div>
              <div className="text-zinc-500">[OCR] page 01 - avg conf 0.94 - ja_PP-OCRv4</div>
              <div className="text-zinc-500">[XLATE] page 01 - 8/8 - gemma-9b - 1.42s</div>
              <div className="text-zinc-500">[INPAINT] page 01 - LaMa - masked 8 regions - 0.81s</div>
              <div className="text-emerald-500">[DONE] page 01 - ready for review</div>
              <div className="text-zinc-500">[DETECT] page 02 - 12 regions</div>
              <div className="text-amber-500">[WARN] page 02 - region #7 ocr conf 0.61 (auto-flagged)</div>
              <div className="text-zinc-500">[XLATE] page 02 - gemma-9b - cross-page memory hit (3 terms)</div>
              <div className="text-emerald-500">[DONE] page 02 - ready for review</div>
              <div className="text-zinc-500">[DETECT] page 03 - 6 regions</div>
              <div className="text-zinc-500">[OCR] page 03 - avg conf 0.96</div>
              <div className="text-zinc-500">[XLATE] page 03 - gemma-9b - 0.94s</div>
              <div className="text-emerald-500">[DONE] page 03 - ready</div>
              <span className="inline-block w-1.5 h-3 bg-[#e8283c] animate-pulse"></span>
            </div>
          </div>

        </div>

        {/* Right Column: Chapters Stats & List */}
        <div className="col-span-12 lg:col-span-7 space-y-6">
          
          {/* Top miniature stats row */}
          <div className="grid grid-cols-4 gap-2 text-center select-none font-mono">
            {[
              { label: 'Chapters', value: '6' },
              { label: 'Pages', value: '129' },
              { label: 'Bubbles', value: '852' },
              { label: 'Glossary', value: '9', highlight: true },
            ].map(s => (
              <div key={s.label} className="bg-[#0a0a0a] border border-neutral-900 p-3 rounded-sm">
                <p className="text-[8px] uppercase tracking-wider text-neutral-500 font-extrabold">{s.label}</p>
                <p className={cn("text-xl font-black mt-1", s.highlight ? 'text-[#e8283c]' : 'text-white')}>{s.value}</p>
              </div>
            ))}
          </div>

          {/* Chapter row header & Filter */}
          <div className="flex justify-between items-center border-b border-neutral-900 pb-3">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] font-mono text-neutral-400">
              Chapters
            </h3>
            
            <div className="flex items-center gap-1.5 text-[8px] font-black font-mono">
              {(['ALL', 'READY', 'PROCESSING', 'DONE'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveFilter(tab);
                    addToast('info', 'Filter Chapters', `Showing chapters matching "${tab}"`);
                  }}
                  className={cn(
                    "px-2.5 py-1 border rounded-xs transition-colors hover:text-white",
                    activeFilter === tab 
                      ? "bg-white text-black border-white"
                      : "bg-[#0b0b0b] text-neutral-500 border-neutral-900 hover:border-neutral-800"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Core Chapters List */}
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filteredChapters.map((chapter) => {
                const isProc = chapter.status === 'PROC';
                const isDone = chapter.status === 'DONE';

                return (
                  <motion.div
                    key={chapter.id}
                    layoutId={chapter.id}
                    onClick={() => handleChapterClick(chapter)}
                    className={cn(
                      "bg-[#090909] border border-neutral-950 p-4 flex items-center justify-between hover:bg-[#0f0f0f] hover:border-neutral-900 transition-all cursor-pointer rounded-xs group/row border-l-2",
                      isProc ? "border-[#e8283c]/40 opacity-80 cursor-wait" : "border-transparent"
                    )}
                  >
                    <div className="flex items-center gap-5">
                      {/* Stylized Thumbnail with large Chapter Initial Number */}
                      <div className={cn(
                        "w-12 h-14 shrink-0 flex items-center justify-center font-manga text-[#e8283c]/10 border font-black select-none text-xl relative rounded-xs bg-[#030303]/60",
                        isProc ? "border-amber-500/20" : "border-neutral-900 group-hover/row:border-neutral-800"
                      )}>
                        <span className="absolute inset-0 halftone-grid opacity-10" />
                        <span className="relative text-neutral-500 group-hover/row:text-white transition-colors">{chapter.number}</span>
                      </div>

                      {/* Title & Metadata row */}
                      <div>
                        <h4 className="text-sm font-black text-white group-hover/row:text-[#e8283c] transition-colors">
                          Chapter {chapter.number}
                        </h4>
                        <p className="text-[9px] font-mono text-neutral-500 group-hover/row:text-neutral-400 mt-1 transition-colors">
                          {chapter.pages} pages • {isProc ? 'Analyzing and Segmenting...' : `${chapter.bubbles} bubbles • OCR conf ${chapter.ocrConf}`}
                        </p>
                      </div>
                    </div>

                    {/* Progress metrics and buttons */}
                    <div className="flex items-center gap-6">
                      
                      {!isProc && (
                        <div className="hidden sm:flex items-center gap-6 font-mono text-[9px] text-zinc-500 font-extrabold uppercase">
                          <div className="flex flex-col items-end w-24">
                            <span className="mb-1 text-neutral-500">Reviewed</span>
                            <div className="w-full bg-neutral-950 h-1 rounded-full overflow-hidden">
                              <div className="bg-emerald-500 h-full" style={{ width: `${chapter.reviewed}%` }} />
                            </div>
                            <span className="text-white mt-1 text-[8px]">{chapter.reviewed}%</span>
                          </div>
                          
                          <div className="flex flex-col items-end w-24">
                            <span className="mb-1 text-neutral-500">Accepted</span>
                            <div className="w-full bg-neutral-950 h-1 rounded-full overflow-hidden">
                              <div className="bg-[#e8283c] h-full" style={{ width: `${chapter.accepted}%` }} />
                            </div>
                            <span className="text-[#e8283c] mt-1 text-[8px]">{chapter.accepted}%</span>
                          </div>
                        </div>
                      )}

                      {/* Status Pills matching slide 4 precisely */}
                      <div className="flex items-center gap-3">
                        {isProc ? (
                          <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2.5 py-1 text-[9px] font-black font-mono uppercase tracking-widest flex items-center gap-1.5 rounded-xs">
                            <Loader2 size={10} className="animate-spin" />
                            <span>◀ PROC</span>
                          </span>
                        ) : isDone ? (
                          <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/15 px-2.5 py-1 text-[9px] font-black font-mono uppercase tracking-widest rounded-xs">
                            ✓ DONE
                          </span>
                        ) : (
                          <span className="bg-neutral-900 hover:bg-[#111111] text-neutral-300 border border-neutral-800 px-2.5 py-1 text-[9px] font-black font-mono uppercase tracking-widest rounded-xs group-hover/row:border-[#e8283c]/30 group-hover/row:text-[#e8283c] transition-colors">
                            ▶ READY
                          </span>
                        )}

                        {/* Delete Chapter handler */}
                        <button 
                          onClick={(e) => handleDeleteChapter(chapter.id, chapter.number, e)}
                          title="Purge chapter"
                          className="p-1.5 text-neutral-600 hover:text-[#e8283c] hover:bg-[#e8283c]/10 rounded-xs transition-colors opacity-0 group-hover/row:opacity-100"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>

                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

        </div>

      </div>

    </main>
  );
};
