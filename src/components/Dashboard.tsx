import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Plus, Grid, List, ArrowRight, Trash2, Filter, SortAsc, Search, X, Activity, BookOpen, ThumbsUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';

export const Dashboard: React.FC = () => {
  const { projects, setProjects, showModal, addToast, setActiveProject } = useStore();
  const [isLoading, setIsLoading] = useState(true);
  const [showNewModal, setShowNewNewModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'ALL' | 'IN_REVIEW' | 'DRAFT' | 'FINAL'>('ALL');
  const [sortOrder, setSortOrder] = useState<'recent' | 'acceptance' | 'title'>('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [newProjectName, setNewProjectName] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  // Custom metadata to perfectly align with Page 3 and Page 4 workbook specs
  const getProjectSpecs = (title: string) => {
    switch (title) {
      case 'Berserk':
        return {
          chapters: 364,
          words: '41,284 WORDS',
          chapterTitle: 'Ch. 364 — The Idea of Evil',
          initial: 'B',
          bgGradient: 'from-amber-950/20 to-neutral-950',
          borderColor: 'border-emerald-500',
        };
      case 'Vagabond':
        return {
          chapters: 327,
          words: '38,901 WORDS',
          chapterTitle: 'Ch. 327 — Endless Sky',
          initial: 'V',
          bgGradient: 'from-blue-950/20 to-neutral-950',
          borderColor: 'border-rose-500',
        };
      case 'Vinland Saga':
        return {
          chapters: 218,
          words: '24,502 WORDS',
          chapterTitle: 'Ch. 218 — A Place to Belong',
          initial: 'V',
          bgGradient: 'from-emerald-950/20 to-neutral-950',
          borderColor: 'border-rose-500',
        };
      case 'Chainsaw Man':
        return {
          chapters: 188,
          words: '19,410 WORDS',
          chapterTitle: 'Ch. 188 — Death Wave',
          initial: 'C',
          bgGradient: 'from-rose-950/20 to-neutral-950',
          borderColor: 'border-amber-500',
        };
      case 'Akira':
        return {
          chapters: 120,
          words: '12,042 WORDS',
          chapterTitle: 'Ch. 120 — Net Sphere',
          initial: 'A',
          bgGradient: 'from-cyan-950/20 to-neutral-950',
          borderColor: 'border-amber-600',
        };
      default:
        return {
          chapters: 167,
          words: '0 WORDS',
          chapterTitle: 'Ch. 167 — Chaos',
          initial: title.charAt(0) || 'D',
          bgGradient: 'from-neutral-900/40 to-neutral-950',
          borderColor: 'border-neutral-800',
        };
    }
  };

  const handleDeleteProject = (id: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    showModal({
      title: 'Delete Series Repository',
      message: `Are you sure you want to delete and purge the series repository "${title}"? This permanently deletes all associated manga chapters and bounding boxes.`,
      confirmLabel: 'Delete Repo',
      variant: 'danger',
      onConfirm: () => {
        setProjects(projects.filter(p => p.id !== id));
        addToast('success', 'Series Purged', `"${title}" was removed completely.`);
      }
    });
  };

  const handleProjectClick = (project: any) => {
    setActiveProject(project);
    navigate(`/project/${project.id}`);
  };

  const handleCreateProject = () => {
    if (!newProjectName.trim()) {
      addToast('error', 'Required Field', 'Please specify a unique title for the manga series.');
      return;
    }
    
    const newProject = {
      id: Math.random().toString(36).substring(2, 9),
      title: newProjectName,
      lastActivity: 'Just now',
      acceptanceRate: 0,
      status: 'In Progress' as const,
      chapters: 1,
      image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600'
    };
    
    setProjects([newProject, ...projects]);
    setShowNewNewModal(false);
    setNewProjectName('');
    addToast('success', 'Series Initialized', `"${newProject.title}" workspace generated.`);
    navigate(`/project/${newProject.id}`);
  };

  // Filtration logic in sync with WORKBOOK page counts
  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (activeTab === 'ALL') return true;
    if (activeTab === 'IN_REVIEW') return p.acceptanceRate > 0 && p.acceptanceRate < 90;
    if (activeTab === 'DRAFT') return p.acceptanceRate === 0;
    if (activeTab === 'FINAL') return p.acceptanceRate >= 90;
    return true;
  });

  // Sorting
  const sortedProjects = [...filteredProjects].sort((a, b) => {
    if (sortOrder === 'acceptance') return b.acceptanceRate - a.acceptanceRate;
    if (sortOrder === 'title') return a.title.localeCompare(b.title);
    return 0; // standard recent loaded index order
  });

  return (
    <main className="flex-1 pt-20 px-10 pb-16 bg-black min-h-screen font-sans halftone-bg text-white ml-64 select-none">
      
      {/* Dynamic Header */}
      <div className="flex justify-between items-end mb-10 border-b border-neutral-900 pb-6">
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-[#e8283c] font-black mb-1.5 font-mono">
            <span>YOMU</span>
            <ChevronRight size={10} className="text-neutral-700" />
            <span className="text-neutral-400">Library</span>
          </div>
          <div className="flex items-baseline gap-3">
            <h1 className="text-4xl font-black tracking-tighter text-white uppercase">Manga Library</h1>
            <span className="text-xs font-mono font-medium text-neutral-500">
              {projects.length} series • 1,164 chapters
            </span>
          </div>
        </motion.div>

        <button 
          onClick={() => setShowNewNewModal(true)}
          className="flex items-center gap-2 bg-[#e8283c] hover:bg-[#91101e] text-white px-5 py-2.5 font-extrabold text-xs uppercase tracking-widest rounded-xs transition-all hover:scale-102 active:scale-98 shadow-[0_4px_16px_rgba(232,40,60,0.3)]"
        >
          <Plus size={14} strokeWidth={3} />
          <span>New Project</span>
        </button>
      </div>

      {/* Analytical Notebook Stats Bar (Manga Library Slide Overview) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Series', value: String(projects.length || '6'), suffix: '' },
          { label: 'Chapters', value: '1,164', suffix: '' },
          { label: 'Words Translated', value: '132.8K', suffix: '' },
          { label: 'Avg Acceptance', value: '61%', suffix: '', highlight: true },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => addToast('info', 'Stats Insight', `${stat.label} aggregation is globally synced`)}
            className="bg-[#0f0f0f] border border-neutral-900 px-6 py-5 rounded-sm hover:border-neutral-800 transition-colors group cursor-pointer relative overflow-hidden"
          >
            {/* Subtle halftone background card accent */}
            <div className="absolute inset-0 halftone-grid opacity-5 pointer-events-none" />
            
            <p className="text-[9px] uppercase font-black tracking-[0.2em] text-neutral-500 mb-1 group-hover:text-[#e8283c] transition-colors font-mono">
              {stat.label}
            </p>
            <p className={cn(
              "text-3xl font-black tracking-tighter font-mono leading-none mt-2",
              stat.highlight ? "text-[#e8283c] font-black" : "text-white"
            )}>
              {stat.value}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Filtration & Tab Row (Slide 3 tab setup) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-neutral-900 pb-4">
        <div className="flex flex-wrap gap-2 text-[10px] font-black tracking-wider uppercase font-mono">
          {[
            { id: 'ALL', label: `ALL ${projects.length}` },
            { id: 'IN_REVIEW', label: 'IN REVIEW 2' },
            { id: 'DRAFT', label: 'DRAFT 2' },
            { id: 'FINAL', label: 'FINAL 1' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "px-4 py-2 border rounded-xs transition-all duration-150",
                activeTab === tab.id 
                  ? "bg-white text-black border-white font-black" 
                  : "bg-[#0b0b0b] text-neutral-400 border-neutral-900 hover:text-white hover:border-neutral-800"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Query within the Library context */}
        <div className="flex items-center gap-4">
          <div className="relative flex items-center">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-600 pointer-events-none" size={12} />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="SEARCH SERIES..."
              className="bg-[#0f0f0f] border border-neutral-900 text-xs text-white placeholder:text-neutral-700 pl-8 pr-9 py-2 w-48 focus:w-60 rounded-xs tracking-wider font-mono outline-none focus:border-[#e8283c] transition-all duration-300"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  addToast('info', 'Search Cleared', 'Reset active filter.');
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white p-0.5 rounded-full hover:bg-neutral-800/40 transition-colors cursor-pointer"
                title="Clear Search"
              >
                <X size={11} />
              </button>
            )}
          </div>

          <button
            onClick={() => {
              const nextOrder = sortOrder === 'recent' ? 'acceptance' : sortOrder === 'acceptance' ? 'title' : 'recent';
              setSortOrder(nextOrder);
              addToast('info', 'Sorting Updated', `Series list ordered by ${nextOrder.toUpperCase()}`);
            }}
            className="flex items-center gap-1.5 bg-[#0f0f0f] border border-neutral-900 px-3 py-2 rounded-xs text-neutral-400 hover:text-white text-[10px] font-mono uppercase tracking-wider transition-colors active:scale-98"
          >
            <SortAsc size={12} />
            <span>SORT: {sortOrder}</span>
          </button>
        </div>
      </div>

      {/* Main Manga Covers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading ? (
          <>
            <div className="h-96 rounded-xs bg-[#0f0f0f] animate-pulse border border-neutral-900" />
            <div className="h-96 rounded-xs bg-[#0f0f0f] animate-pulse border border-neutral-900" />
            <div className="h-96 rounded-xs bg-[#0f0f0f] animate-pulse border border-neutral-900" />
          </>
        ) : (
          <AnimatePresence mode="popLayout">
            {sortedProjects.map((project, index) => {
              const specs = getProjectSpecs(project.title);
              const isFinal = project.acceptanceRate >= 90;
              const isReview = project.acceptanceRate > 0 && project.acceptanceRate < 90;
              const isDraft = project.acceptanceRate === 0;

              return (
                <motion.div
                  key={project.id}
                  layoutId={project.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => handleProjectClick(project)}
                  className="group bg-[#090909] border border-neutral-950 hover:bg-[#0f0f0f] transition-all duration-300 relative rounded-sm cursor-pointer hover:border-neutral-800"
                >
                  {/* Aspect-Ratio Manga Cover Container with Screen tone backdrop dot overlay */}
                  <div className={cn(
                    "h-80 w-full overflow-hidden relative border-b border-neutral-950 flex bg-gradient-to-br halftone-paper-overlay",
                    specs.bgGradient
                  )}>
                    {/* Halftone grid textured layer */}
                    <div className="absolute inset-0 halftone-grid opacity-[0.06] pointer-events-none" />

                    {/* Giant Ghost Letter Graphic */}
                    <span className="font-manga text-[180px] font-black text-white/5 select-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[62%] transition-transform duration-700 group-hover:scale-110 tracking-tighter">
                      {specs.initial}
                    </span>

                    {/* cover scan cover image as a blurred subtle overlay background, keeping layout stark and graphic */}
                    <img 
                      className="absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-luminosity grayscale group-hover:opacity-40 transition-opacity duration-500"
                      src={project.image}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                    />

                    {/* Dynamic Status Badges (Pills) matching Page 3 */}
                    <div className="absolute top-4 left-4 z-10">
                      {isFinal && (
                        <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[9px] font-black px-2 py-0.5 rounded-xs tracking-wider uppercase font-mono shadow-[0_2px_8px_rgba(16,185,129,0.2)]">
                          ✓ FINAL
                        </span>
                      )}
                      {isReview && (
                        <span className="bg-[#e8283c]/15 text-[#e8283c] border border-[#e8283c]/20 text-[9px] font-black px-2 py-0.5 rounded-xs tracking-wider uppercase font-mono shadow-[0_2px_8px_rgba(232,40,60,0.2)]">
                          ▶ REVIEW
                        </span>
                      )}
                      {isDraft && (
                        <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[9px] font-black px-2 py-0.5 rounded-xs tracking-wider uppercase font-mono">
                          ● DRAFT
                        </span>
                      )}
                    </div>

                    {/* Chapter counts overlay (Slide 3) */}
                    <div className="absolute bottom-4 left-4 z-10 font-mono text-[10px] text-neutral-400 font-extrabold tracking-wider bg-black/40 backdrop-blur-xs px-2 py-0.5 border border-neutral-900">
                      {specs.chapters} CHAPTERS
                    </div>

                    {/* Delete entry */}
                    <button 
                      onClick={(e) => handleDeleteProject(project.id, project.title, e)}
                      title="Delete Repository"
                      className="absolute top-4 right-4 z-20 p-2 bg-black/40 border border-neutral-900 text-neutral-500 hover:text-[#e8283c] hover:border-[#e8283c]/20 hover:bg-[#e8283c]/5 rounded-xs transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  {/* Series details segment below cover */}
                  <div className="p-5">
                    <div className="flex justify-between items-baseline mb-2">
                      <h3 className="text-xl font-condensed font-extrabold tracking-tight text-white group-hover:text-[#e8283c] transition-colors uppercase leading-none">
                        {project.title}
                      </h3>
                      <span className={cn(
                        "text-xs font-mono font-black",
                        project.acceptanceRate >= 90 ? "text-emerald-500" :
                        project.acceptanceRate >= 70 ? "text-[#e8283c]" :
                        "text-neutral-500"
                      )}>
                        {project.acceptanceRate}%
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-neutral-400 font-bold mb-4 font-mono leading-none">
                      <span className="text-neutral-500 tracking-wide">{specs.chapterTitle}</span>
                      <span className="text-neutral-600 tracking-normal text-right">{specs.words}</span>
                    </div>

                    {/* Color-Coded Acceptance Progress Bar */}
                    <div className="relative pt-1">
                      <div className="w-full bg-[#121212] h-1.5 rounded-full overflow-hidden border border-neutral-950">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${project.acceptanceRate}%` }}
                          transition={{ duration: 0.6, ease: "easeOut" }}
                          className={cn(
                            "h-full rounded-full transition-all duration-300",
                            project.acceptanceRate >= 90 ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]" :
                            project.acceptanceRate >= 70 ? "bg-[#e8283c] shadow-[0_0_8px_rgba(232,40,60,0.3)]" :
                            "bg-neutral-800"
                          )}
                        />
                      </div>
                      <div className="flex justify-between items-center mt-3 text-[9px] uppercase font-mono text-neutral-500 font-extrabold">
                        <span>ACCEPTANCE RATE</span>
                        <div className="flex items-center gap-1 group-hover:text-white transition-colors">
                          <span>OPEN</span>
                          <ArrowRight size={10} className="group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
            
            {sortedProjects.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="col-span-1 md:col-span-2 lg:col-span-3 border border-dashed border-neutral-900 bg-[#050505]/60 rounded-xs py-14 px-6 flex flex-col items-center justify-center text-center space-y-4"
              >
                <div className="w-10 h-10 rounded-full bg-neutral-950 flex items-center justify-center text-neutral-500 border border-neutral-900">
                  <Search size={14} />
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase font-black text-white tracking-widest">No Series repositories found</p>
                  <p className="text-[10px] font-mono text-neutral-500 uppercase tracking-wide max-w-md mx-auto leading-relaxed">
                    Matched 0 out of {projects.length} series for search query "{searchQuery}"
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveTab('ALL');
                    addToast('info', 'Filters Cleared', 'Reset search query and category filters.');
                  }}
                  className="px-4 py-1.5 border border-neutral-800 hover:border-neutral-700 bg-[#0b0b0b] text-[9px] font-mono uppercase tracking-widest text-neutral-400 hover:text-white rounded-xs transition-all active:scale-95 cursor-pointer"
                >
                  Reset Query Filter
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {/* Start new project trigger */}
        {!isLoading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            onClick={() => setShowNewNewModal(true)}
            className="group border-2 border-dashed border-neutral-900 rounded-xs flex flex-col items-center justify-center p-12 bg-[#050505] hover:border-[#e8283c]/30 hover:bg-[#0a0a0a] transition-all cursor-pointer h-full min-h-[420px]"
          >
            <div className="w-12 h-12 rounded-sm bg-[#121212] border border-neutral-800 flex items-center justify-center mb-4 group-hover:border-[#e8283c]/30 group-hover:scale-105 transition-all">
              <Plus size={20} className="text-neutral-400 group-hover:text-[#e8283c] transition-colors" />
            </div>
            <p className="text-xs uppercase tracking-widest font-black text-neutral-400 group-hover:text-white">Start New Series</p>
            <p className="text-[8px] font-mono text-neutral-600 mt-1 uppercase tracking-wider font-extrabold">Upload Zip files or PDFs</p>
          </motion.div>
        )}
      </div>

      {/* New Project Dialog */}
      {showNewModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowNewNewModal(false)}
            className="absolute inset-0 bg-black/95 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-md bg-[#0d0d0d] border border-neutral-900 p-8 shadow-2xl rounded-xs font-sans"
          >
            <div className="flex items-center justify-between border-b border-neutral-900 pb-4 mb-6">
              <h3 className="text-xl font-black tracking-tighter text-white uppercase font-sans">Initialize Series Repository</h3>
              <div className="w-6 h-6 bg-[#e8283c]/10 border border-[#e8283c]/25 flex items-center justify-center font-bold text-[10px] text-[#e8283c]">YO</div>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="text-[9px] font-black uppercase tracking-widest text-neutral-400 mb-2 block font-mono">Manga Title</label>
                <input 
                  autoFocus
                  type="text" 
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full bg-[#050505] border border-neutral-900 px-4 py-3 text-sm text-white focus:border-[#e8283c] outline-none rounded-xs transition-all uppercase tracking-wide font-mono"
                  placeholder="e.g. Dorohedoro"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-neutral-400 mb-2 block font-mono">Language</label>
                  <select className="w-full bg-[#050505] border border-neutral-900 px-3 py-3 text-xs text-white focus:border-[#e8283c] outline-none rounded-xs tracking-wide uppercase font-mono">
                    <option>Japanese (JP)</option>
                    <option>Korean (KR)</option>
                    <option>Chinese (ZH)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-neutral-400 mb-2 block font-mono">Default Engine</label>
                  <select className="w-full bg-[#050505] border border-neutral-900 px-3 py-3 text-xs text-white focus:border-[#e8283c] outline-none rounded-xs tracking-wide uppercase font-mono">
                    <option>Gemma-9B (Pro)</option>
                    <option>DeepL-marian</option>
                  </select>
                </div>
              </div>
            </div>
            
            <div className="flex gap-4 mt-8 justify-end">
              <button 
                onClick={() => {
                  setShowNewNewModal(false);
                  setNewProjectName('');
                }}
                className="px-5 py-2 text-[10px] font-black uppercase tracking-widest text-neutral-400 hover:text-white hover:bg-neutral-950 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateProject}
                className="bg-[#e8283c] hover:bg-[#91101e] text-white px-6 py-2 text-[10px] font-black uppercase tracking-widest shadow-xl transition-all rounded-xs active:scale-95"
              >
                Create Project
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </main>
  );
};
