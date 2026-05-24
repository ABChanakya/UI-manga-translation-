import React, { useState } from 'react';
import { ArrowLeft, FileText, Archive, Play, Check, CheckSquare, Square, Download, Folder, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';

interface PageRecord {
  id: string;
  name: string;
  format: string;
  status: string;
  size: string;
  selected: boolean;
}

export const ExportView: React.FC = () => {
  const { addToast, activeProject } = useStore();
  const navigate = useNavigate();

  // State options
  const [exportFormat, setExportFormat] = useState('PSD (Layers)');
  const [typesetProfile, setTypesetProfile] = useState('Classic Seinen');
  const [mergeText, setMergeText] = useState(false);
  const [clipText, setClipText] = useState(true);
  const [includeSource, setIncludeSource] = useState(true);

  // PSD compilation simulator
  const [isCompiling, setIsCompiling] = useState(false);
  const [compileProgress, setCompileProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([
    '[INIT] Compiling engines initialized... psd-js v1.4.1',
    '[IDLE] Awaiting prompt to compile PSD volume assets'
  ]);

  // Page selection records matching slide 6 checklist
  const [pages, setPages] = useState<PageRecord[]>([
    { id: 'p1', name: 'Page 01', format: 'Flat PNG', status: 'Typeset Ready', size: '2.1 MB', selected: true },
    { id: 'p2', name: 'Page 02', format: 'Flat PNG', status: 'Typeset Ready', size: '2.4 MB', selected: true },
    { id: 'p3', name: 'Page 03', format: 'Flat PNG', status: 'Typeset Ready', size: '2.3 MB', selected: true },
    { id: 'p4', name: 'Page 04', format: 'Flat PNG', status: 'Typeset Ready', size: '1.9 MB', selected: false },
    { id: 'p5', name: 'Page 05', format: 'Flat PNG', status: 'Typeset Ready', size: '2.2 MB', selected: true },
    { id: 'p6', name: 'Page 06', format: 'Flat PNG', status: 'Typeset Ready', size: '2.5 MB', selected: false },
  ]);

  const handleToggleSelectAll = () => {
    const allSelected = pages.every(p => p.selected);
    setPages(pages.map(p => ({ ...p, selected: !allSelected })));
    addToast('info', 'Checkbox Updated', allSelected ? 'Cleared all pages selection.' : 'Selected all export page frames.');
  };

  const handleTogglePage = (id: string) => {
    setPages(pages.map(p => p.id === id ? { ...p, selected: !p.selected } : p));
  };

  const handleCompilePSD = () => {
    if (isCompiling) return;
    setIsCompiling(true);
    setCompileProgress(10);
    addToast('info', 'PSD Compile Dispatched', 'Rasterizing flat inpaints and binding vector text schemas to Photoshop PSD layers.');

    setLogs([
      '[IDLE] Awaiting prompt to compile PSD volume assets',
      '[1/22] Raw comic scan segment loaded... (Page 01)',
      '[1/22] Neural inpaint layer loaded from cache... (LaMa)',
      '[1/22] Vector fonts typeset bound... (Inter, CC Wild Words)'
    ]);

    // Timer sequence simulator
    setTimeout(() => {
      setCompileProgress(40);
      setLogs(prev => [
        ...prev,
        '[2/22] Raw comic scan segment loaded... (Page 02)',
        '[2/22] Neural inpaint layer generated - 0.74s',
        '[2/22] Text bounds aligned successfully - 4 bubbles typeset'
      ]);
    }, 1200);

    setTimeout(() => {
      setCompileProgress(75);
      setLogs(prev => [
        ...prev,
        '[3/22] Raw comic scan segment loaded... (Page 03)',
        '[3/22] Warning: low-confidence alignment detected in Bubble #4 - locked translation override applied',
        '[3/22] Layered folder bundle created success - 2.3 MB'
      ]);
    }, 2400);

    setTimeout(() => {
      setCompileProgress(100);
      setIsCompiling(false);
      setLogs(prev => [
        ...prev,
        '[SUCCESS] Photoshop PSD compilation complete for selected frames. Multi-layer archive generated successfully.'
      ]);
      addToast('success', 'PSD Compiled', 'Chapters PSD volume is ready for download.');
    }, 3600);
  };

  const handleDownloadZip = () => {
    addToast('success', 'ZIP Extraction Initialized', 'Packaging selected page assets to yomu_vol_364.zip');
  };

  return (
    <main className="flex-1 pt-20 px-10 pb-16 bg-black text-white font-sans min-h-screen halftone-bg ml-64 overflow-y-auto select-none">
      
      {/* Top Breadcrumb row */}
      <div className="flex justify-between items-end mb-8 border-b border-neutral-900 pb-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button 
            onClick={() => navigate(`/project/${activeProject?.id || '1'}`)}
            className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.2em] font-mono font-black text-[#e8283c] mb-2 group/back"
          >
            <ArrowLeft size={10} className="group-hover/back:-translate-x-0.5 transition-transform" />
            <span>BACK TO PROJECT: {activeProject?.title || 'BERSERK'}</span>
          </button>
          <h1 className="text-4xl font-black uppercase tracking-tighter">Export & Compile</h1>
        </motion.div>

        <span className="text-xs font-mono text-neutral-500 font-bold uppercase">
          Ch. 364 Workflow Output
        </span>
      </div>

      <div className="grid grid-cols-12 gap-8">
        
        {/* Left column: Presets and Compiling logs */}
        <div className="col-span-12 lg:col-span-5 space-y-6">
          
          {/* Publish options frame */}
          <div className="bg-[#090909] border border-neutral-900 p-6 rounded-sm">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#e8283c] mb-5 font-mono">
              ★ PUBLISH PRESETS
            </h3>

            {/* Selector fields */}
            <div className="space-y-4">
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[8px] font-mono font-black text-neutral-500 uppercase">
                  FORMAT
                </label>
                <select 
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value)}
                  className="w-full bg-[#030303] border border-neutral-900 text-neutral-300 px-3 py-2 text-xs font-mono font-bold rounded-xs accent-[#e8283c] outline-none"
                >
                  <option>PSD (Layers)</option>
                  <option>PNG (Flat)</option>
                  <option>PDF (Document)</option>
                  <option>CBZ (Archive)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[8px] font-mono font-black text-neutral-500 uppercase">
                  TYPESET PROFILE
                </label>
                <select 
                  value={typesetProfile}
                  onChange={(e) => setTypesetProfile(e.target.value)}
                  className="w-full bg-[#030303] border border-neutral-900 text-neutral-300 px-3 py-2 text-xs font-mono font-bold rounded-xs accent-[#e8283c] outline-none"
                >
                  <option>Classic Seinen</option>
                  <option>Modern Shonen</option>
                  <option>Kodomomono</option>
                </select>
              </div>

              {/* Advanced Checkboxes */}
              <div className="pt-4 border-t border-neutral-900 space-y-3 font-mono text-[9px] text-zinc-400 font-extrabold uppercase select-none">
                
                <div 
                  onClick={() => setMergeText(!mergeText)}
                  className="flex items-center gap-2.5 cursor-pointer hover:text-white transition-colors"
                >
                  {mergeText ? <CheckSquare size={13} className="text-[#e8283c]" /> : <Square size={13} />}
                  <span>MERGE TEXT LAYERS</span>
                </div>

                <div 
                  onClick={() => setClipText(!clipText)}
                  className="flex items-center gap-2.5 cursor-pointer hover:text-white transition-colors"
                >
                  {clipText ? <CheckSquare size={13} className="text-[#e8283c]" /> : <Square size={13} />}
                  <span>CLIP TEXT TO BUBBLE MASK</span>
                </div>

                <div 
                  onClick={() => setIncludeSource(!includeSource)}
                  className="flex items-center gap-2.5 cursor-pointer hover:text-white transition-colors"
                >
                  {includeSource ? <CheckSquare size={13} className="text-[#e8283c]" /> : <Square size={13} />}
                  <span>INCLUDE SOURCE LAYER (HIDDEN)</span>
                </div>

              </div>

            </div>

            {/* Trigger action button */}
            <div className="mt-8">
              <button
                onClick={handleCompilePSD}
                disabled={isCompiling}
                className="w-full bg-[#e8283c] hover:bg-[#91101e] disabled:bg-neutral-900 disabled:text-neutral-500 disabled:cursor-wait text-white py-3 font-black uppercase tracking-widest rounded-xs transition-colors text-[10px] flex items-center justify-center gap-2 shadow-[0_2px_8px_rgba(232,40,60,0.2)]"
              >
                {isCompiling ? (
                  <>
                    <Loader2 size={12} className="animate-spin" />
                    <span>COMPILING VOLUME {compileProgress}%</span>
                  </>
                ) : (
                  <>
                    <Play size={10} fill="currentColor" />
                    <span>COMPILE PSD VOLUME</span>
                  </>
                )}
              </button>
            </div>

          </div>

          {/* PSD compile progress console block */}
          <div className="bg-[#090909] border border-neutral-900 rounded-sm overflow-hidden flex flex-col font-mono text-[10px]">
            <div className="bg-neutral-950 px-4 py-2 border-b border-neutral-900 flex justify-between items-center">
              <span className="font-extrabold text-neutral-400 uppercase tracking-widest text-[8px]">
                PSD COMPILE STATUS
              </span>
              {isCompiling && (
                <span className="text-[#e8283c] font-black animate-pulse uppercase text-[8px]">
                  ● ACTIVE
                </span>
              )}
            </div>

            <div className="p-4 bg-black text-zinc-400 h-56 overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-neutral-900">
              {logs.map((log, i) => (
                <div 
                  key={i} 
                  className={cn(
                    log.startsWith('[SUCCESS]') ? 'text-emerald-500' : 
                    log.startsWith('[INIT]') ? 'text-neutral-500' :
                    log.includes('Warning') ? 'text-amber-500' : 'text-zinc-400'
                  )}
                >
                  {log}
                </div>
              ))}
              {isCompiling && <span className="inline-block w-1.5 h-3 bg-[#e8283c] animate-pulse"></span>}
            </div>
          </div>

        </div>

        {/* Right column: Target individual pages checklist matching Slide 6 */}
        <div className="col-span-12 lg:col-span-7 space-y-6">
          
          {/* Header row with selectors */}
          <div className="flex justify-between items-center border-b border-neutral-900 pb-3 font-mono">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">
              Individual Checked Pages
            </h3>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={handleToggleSelectAll}
                className="bg-neutral-950 border border-neutral-900 hover:text-white text-neutral-500 px-3 py-1 text-[8px] font-black uppercase tracking-wider rounded-xs transition-colors"
              >
                {pages.every(p => p.selected) ? 'DESELECT ALL' : 'SELECT ALL'}
              </button>
              
              <button 
                onClick={handleDownloadZip}
                className="bg-white text-black hover:bg-zinc-200 px-3 py-1 text-[8px] font-black uppercase tracking-wider rounded-xs transition-colors flex items-center gap-1"
              >
                <Archive size={10} />
                <span>ZIP EXTRACTION</span>
              </button>
            </div>
          </div>

          {/* Individual Page record table */}
          <div className="space-y-2.5 select-none font-mono">
            {pages.map((p) => {
              return (
                <div 
                  key={p.id}
                  onClick={() => handleTogglePage(p.id)}
                  className="bg-[#090909] border border-neutral-950 p-3.5 flex items-center justify-between rounded-xs hover:border-neutral-900 hover:bg-[#0c0c0c] transition-colors cursor-pointer group/row"
                >
                  <div className="flex items-center gap-4">
                    {/* Tick box checkbox */}
                    <div className="text-neutral-500 border border-neutral-800 p-0.5 rounded-xs bg-[#030303]">
                      {p.selected ? (
                        <Check size={11} className="text-[#e8283c]" strokeWidth={3} />
                      ) : (
                        <div className="w-2.5 h-2.5" />
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-10 bg-[#040404] border border-neutral-900 group-hover/row:border-neutral-800 flex items-center justify-center text-neutral-700 text-[10px] font-black">
                        P{p.name.split(' ')[1]}
                      </div>
                      <div>
                        <h4 className="text-zinc-200 text-xs font-black uppercase tracking-tight group-hover/row:text-white transition-colors">
                          {p.name}
                        </h4>
                        <p className="text-[8px] text-zinc-600 font-extrabold uppercase mt-1">
                          {p.format} • {p.size}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/15 rounded-xs px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-[7px]">
                      {p.status}
                    </span>
                    
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        addToast('success', 'Download Complete', `Exported flat artifact generated for ${p.name}`);
                      }}
                      className="p-1.5 text-neutral-600 hover:text-[#e8283c] hover:bg-[#e8283c]/10 rounded-xs transition-colors"
                      title="Download flat page file"
                    >
                      <Download size={11} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>

    </main>
  );
};
