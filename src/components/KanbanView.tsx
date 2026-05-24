import React, { useState } from 'react';
import { 
  Layers, CheckSquare, Square, CheckCircle2, ChevronRight, ChevronLeft, 
  ArrowUpRight, Share2, Compass, Cpu, AlertCircle, Sparkles, Filter, 
  Search, Users, RefreshCw, Layers3, Activity, Send
} from 'lucide-react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

type ColumnId = 'RAW' | 'MACHINE_PASS' | 'TL_PASS' | 'EDITOR_QC' | 'PUBLISHED';

interface KanbanCard {
  id: string;
  series: string;
  chapterNumber: number;
  chapterTitle: string;
  pages: number;
  bubbles: number;
  assignee: {
    name: string;
    avatar: string;
    role: string;
  };
  image: string;
  checked?: boolean;
}

interface Column {
  id: ColumnId;
  title: string;
  description: string;
  color: string;
}

export const KanbanView: React.FC = () => {
  const { addToast, activeTheme } = useStore();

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

  // Initial cards data populated across series
  const [cards, setCards] = useState<Record<ColumnId, KanbanCard[]>>({
    RAW: [
      {
        id: 'k-1',
        series: 'Berserk',
        chapterNumber: 367,
        chapterTitle: 'Fading Hope',
        pages: 22,
        bubbles: 0,
        assignee: { name: 'Machine Pipe', avatar: '🤖', role: 'AI Agent' },
        image: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=300',
        checked: false
      },
      {
        id: 'k-2',
        series: 'Vagabond',
        chapterNumber: 328,
        chapterTitle: 'The Soil and The Sword',
        pages: 30,
        bubbles: 0,
        assignee: { name: 'Aria', avatar: '🌸', role: 'Translator' },
        image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&q=80&w=300',
        checked: false
      },
      {
        id: 'k-3',
        series: 'Akira',
        chapterNumber: 121,
        chapterTitle: 'Neo-Tokyo Ignition',
        pages: 35,
        bubbles: 0,
        assignee: { name: 'Machine Pipe', avatar: '🤖', role: 'AI Agent' },
        image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=300',
        checked: false
      }
    ],
    MACHINE_PASS: [
      {
        id: 'k-4',
        series: 'Berserk',
        chapterNumber: 366,
        chapterTitle: 'The Sound of Rain',
        pages: 24,
        bubbles: 110,
        assignee: { name: 'Aria', avatar: '🌸', role: 'Translator' },
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCkrUdnNvh6mOprGi1Y60pXhUF-8f4o07PcNxFxdN2tDh9wVqVsJT-RZESlVPzFPfVDPvIQiM8HNSJpT-DxnURwi87EI_W4_qDXcmbni8gG9jstS6gWGF-8mht9ODi_dS4tqhy2Sz_sjb_Pm0OALFZKB3XLjbwKWKQuDJxeALcrigY_4Grp8aaUWjTFlso8NPFTkEF46Y3SS8wECKb9KM1L5ksEqVROBDEifpA9j8CZBbvpG4IdlsgPm0xrRVBL7NNAXXM8qcYrv8fp',
        checked: false
      },
      {
        id: 'k-5',
        series: 'Vinland Saga',
        chapterNumber: 219,
        chapterTitle: 'The New Land Voyage',
        pages: 18,
        bubbles: 85,
        assignee: { name: 'Kenji', avatar: '🦊', role: 'Proofreader' },
        image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=300',
        checked: false
      }
    ],
    TL_PASS: [
      {
        id: 'k-6',
        series: 'Chainsaw Man',
        chapterNumber: 189,
        chapterTitle: 'Spaghetti Paradox',
        pages: 19,
        bubbles: 95,
        assignee: { name: 'Aria', avatar: '🌸', role: 'Translator' },
        image: 'https://images.unsplash.com/photo-1560169897-fc0cdbdfa4d5?auto=format&fit=crop&q=80&w=300',
        checked: false
      },
      {
        id: 'k-7',
        series: 'Berserk',
        chapterNumber: 365,
        chapterTitle: 'Gilia of the Valley',
        pages: 54,
        bubbles: 160,
        assignee: { name: 'Chanakya B.', avatar: '🦁', role: 'Lead Editor' },
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBbxllyr3jgWAxmyNSuP1zvPS5ypoZLIQSmU4ZuYjZm2Jg4zPfBAIh7dEYpb6WtuJWdMDaFwUoB0t3GiAk813rVb6Dy9gmkNWQsRHocMu49bsvubHDz94sxCGOowyTwNJC8xyw-U3XYQTCDgw23mTdwRp1tBybOvx-YjhsFbtEW1u2zSYSF8ynKvKrZz8vIFjfko8iTwGDQNOEm4hpLeP-ZBosymJnVpXU0NNivdnBQYIpiLleLgST8GObRDXlabPiGByyjAEM9yPZ-',
        checked: false
      }
    ],
    EDITOR_QC: [
      {
        id: 'k-8',
        series: 'Berserk',
        chapterNumber: 364,
        chapterTitle: 'Tear of Dew',
        pages: 42,
        bubbles: 188,
        assignee: { name: 'Yuki', avatar: '🐉', role: 'Typesetter' },
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCkrUdnNvh6mOprGi1Y60pXhUF-8f4o07PcNxFxdN2tDh9wVqVsJT-RZESlVPzFPfVDPvIQiM8HNSJpT-DxnURwi87EI_W4_qDXcmbni8gG9jstS6gWGF-8mht9ODi_dS4tqhy2Sz_sjb_Pm0OALFZKB3XLjbwKWKQuDJxeALcrigY_4Grp8aaUWjTFlso8NPFTkEF46Y3SS8wECKb9KM1L5ksEqVROBDEifpA9j8CZBbvpG4IdlsgPm0xrRVBL7NNAXXM8qcYrv8fp',
        checked: false
      },
      {
        id: 'k-9',
        series: 'Vagabond',
        chapterNumber: 327,
        chapterTitle: 'The Water Flows',
        pages: 28,
        bubbles: 142,
        assignee: { name: 'Yuki', avatar: '🐉', role: 'Typesetter' },
        image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&q=80&w=300',
        checked: false
      }
    ],
    PUBLISHED: [
      {
        id: 'k-10',
        series: 'Vinland Saga',
        chapterNumber: 218,
        chapterTitle: 'The Westward Road',
        pages: 20,
        bubbles: 105,
        assignee: { name: 'Chanakya B.', avatar: '🦁', role: 'Lead Editor' },
        image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=300',
        checked: false
      },
      {
        id: 'k-11',
        series: 'Berserk',
        chapterNumber: 363,
        chapterTitle: 'Valiant Shield',
        pages: 38,
        bubbles: 212,
        assignee: { name: 'Chanakya B.', avatar: '🦁', role: 'Lead Editor' },
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDeeTBBdSrOVtUFVaqiOb0iQqUGHom69dJDlgiSowBiJxRwfsiWpDnSoKc0prAquJGqeWCXF2m0MoLPfaqFXSfQZ9xZhltiBSCRQnQPD7_VJc_jlt29op6_vWfr3b4BTspvm4Gth9zZ5fbQqO0PdS6uTo4qmWJSa0xjc5mHGXB3YXUoS2LeN3Dh2eJRk0wtSlofRMDle0Kw8c_uzxDKZuQ47jkgTkF4egxaz5mjlX-HQFcEhSiM_WNCJVQiTVTt1T9za6q8TqWWQi9y',
        checked: false
      }
    ]
  });

  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<ColumnId | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeries, setSelectedSeries] = useState<string>('All');
  const [selectedAssignee, setSelectedAssignee] = useState<string>('All');

  const columns: Column[] = [
    { id: 'RAW', title: 'Raw Intake', description: 'Fresh scans, un-processed', color: 'border-neutral-800' },
    { id: 'MACHINE_PASS', title: 'Machine Pass', description: 'OCR & AI raw translations', color: 'border-zinc-800' },
    { id: 'TL_PASS', title: 'TL Pass', description: 'Lead Translator refined', color: 'border-zinc-805' },
    { id: 'EDITOR_QC', title: 'Editor QC', description: 'Bubble styling & proofread', color: 'border-zinc-810' },
    { id: 'PUBLISHED', title: 'Published', description: 'Live on YOMU Reader feed', color: 'border-emerald-950' }
  ];

  // Drag & Drop operations
  const handleDragStart = (e: React.DragEvent, cardId: string) => {
    e.dataTransfer.setData('text/plain', cardId);
    setActiveDragId(cardId);
  };

  const handleDragEnd = () => {
    setActiveDragId(null);
    setDragOverCol(null);
  };

  const moveCard = (cardId: string, toCol: ColumnId) => {
    let cardToMove: KanbanCard | null = null;
    let fromColId: ColumnId | null = null;

    // Find card and its source column
    const entries = Object.entries(cards) as [ColumnId, KanbanCard[]][];
    entries.forEach(([colId, items]) => {
      const found = items.find(c => c.id === cardId);
      if (found) {
        cardToMove = found;
        fromColId = colId;
      }
    });

    if (!cardToMove || !fromColId || fromColId === toCol) return;

    // Remove from source, append to destination
    setCards(prev => {
      const next = { ...prev };
      next[fromColId as ColumnId] = next[fromColId as ColumnId].filter(c => c.id !== cardId);
      next[toCol] = [...next[toCol], cardToMove!];
      return next;
    });

    addToast(
      'success',
      'Pipeline Shift',
      `Shifted Chapter ${cardToMove.chapterNumber} containing ${cardToMove.pages} pages to ${toCol.replace('_', ' ')}.`
    );
  };

  const handleDrop = (e: React.DragEvent, toColId: ColumnId) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData('text/plain');
    if (cardId) {
      moveCard(cardId, toColId);
    }
    setDragOverCol(null);
  };

  // Toggle checklist selection
  const toggleCardChecked = (cardId: string, colId: ColumnId) => {
    setCards(prev => {
      const next = { ...prev };
      next[colId] = next[colId].map(c => 
        c.id === cardId ? { ...c, checked: !c.checked } : c
      );
      return next;
    });
  };

  // Helper to count selected cards
  const getSelectedCount = () => {
    let count = 0;
    const values = Object.values(cards) as KanbanCard[][];
    values.forEach(items => {
      items.forEach(c => {
        if (c.checked) count++;
      });
    });
    return count;
  };

  // Bulk actions: Publish Selected
  const handlePublishSelected = () => {
    let totalMoved = 0;
    const itemsToMove: KanbanCard[] = [];

    setCards(prev => {
      const next = { ...prev };
      
      // Collect checked items from all columns EXCEPT 'PUBLISHED'
      Object.keys(next).forEach(colKey => {
        const colId = colKey as ColumnId;
        if (colId !== 'PUBLISHED') {
          const checkedInCol = next[colId].filter(c => c.checked);
          if (checkedInCol.length > 0) {
            totalMoved += checkedInCol.length;
            itemsToMove.push(...checkedInCol);
            // Remove from this column
            next[colId] = next[colId].filter(c => !c.checked);
          }
        }
      });

      if (totalMoved > 0) {
        // Uncheck them and push to published
        const cleanMoved = itemsToMove.map(c => ({ ...c, checked: false }));
        next.PUBLISHED = [...next.PUBLISHED, ...cleanMoved];
        
        // Uncheck existing ones in PUBLISHED
        next.PUBLISHED = next.PUBLISHED.map(c => ({ ...c, checked: false }));
        
        addToast(
          'success',
          'Batch Published',
          `Successfully dispatched ${totalMoved} chapter workflows straight to the live production feed!`
        );
      } else {
        addToast(
          'info',
          'Selective Sync',
          'Please tick check-boxes on chapters in RAW, Machine,/TL, or QC columns to batch-publish.'
        );
      }

      return next;
    });
  };

  // Switch column index helper
  const shiftCol = (cardId: string, colId: ColumnId, direction: 'left' | 'right') => {
    const colOrder: ColumnId[] = ['RAW', 'MACHINE_PASS', 'TL_PASS', 'EDITOR_QC', 'PUBLISHED'];
    const currentIdx = colOrder.indexOf(colId);
    let targetIdx = currentIdx + (direction === 'left' ? -1 : 1);
    
    if (targetIdx >= 0 && targetIdx < colOrder.length) {
      moveCard(cardId, colOrder[targetIdx]);
    }
  };

  // Filter conditions
  const getFilteredItems = (colId: ColumnId) => {
    return cards[colId].filter(c => {
      const matchesSearch = c.series.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            c.chapterTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            String(c.chapterNumber).includes(searchQuery);
      const matchesSeries = selectedSeries === 'All' || c.series === selectedSeries;
      const matchesAssignee = selectedAssignee === 'All' || c.assignee.name === selectedAssignee;
      return matchesSearch && matchesSeries && matchesAssignee;
    });
  };

  // Extract assignees and series for secondary filters
  const uniqueSeries: string[] = ['All'];
  const uniqueAssignees: string[] = ['All'];
  
  const valuesList = Object.values(cards) as KanbanCard[][];
  valuesList.forEach(items => {
    items.forEach(c => {
      if (!uniqueSeries.includes(c.series)) uniqueSeries.push(c.series);
      if (!uniqueAssignees.includes(c.assignee.name)) uniqueAssignees.push(c.assignee.name);
    });
  });

  const totalPages = valuesList.reduce((acc, col) => acc + col.reduce((sum, c) => sum + c.pages, 0), 0);
  const publishedPages = cards.PUBLISHED.reduce((sum, c) => sum + c.pages, 0);
  const totalCompletedPercent = totalPages > 0 ? Math.round((publishedPages / totalPages) * 100) : 0;

  return (
    <div className="flex-1 bg-[#020202] text-white p-6 md:p-10 font-sans min-h-screen relative overflow-hidden select-none">
      {/* Absolute halftone grid background pattern */}
      <div className="absolute inset-0 halftone-grid opacity-[0.04] pointer-events-none" />

      {/* Primary header controls */}
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end border-b border-neutral-900 pb-6 mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] font-mono font-black text-neutral-500 mb-2">
            <span>TRANSLATION WORKS</span>
            <span>&gt;</span>
            <span className={currentColors.text}>Pipeline Approval Flow</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tighter uppercase font-sans flex items-center gap-2.5">
            <Layers3 className={currentColors.text} size={24} />
            <span>Kanban Board</span>
          </h1>
          <p className="text-xs text-neutral-500 mt-2 max-w-lg">
            Drag cards, assign tasks, or run bulk operations to review, style, and deliver chapters to production feeds.
          </p>
        </div>

        {/* Global Progress telemetry stats */}
        <div className="flex flex-wrap items-center gap-4 md:gap-6 shrink-0 w-full md:w-auto">
          <div className="bg-[#080808] border border-neutral-900 px-4 py-2.5 rounded-xs flex flex-col justify-center min-w-[120px] font-mono">
            <span className="text-[8px] text-neutral-500 font-bold uppercase">Pipeline Progress</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className={cn("text-xl font-black", currentColors.text)}>{totalCompletedPercent}%</span>
              <span className="text-[9px] text-zinc-500">({publishedPages}/{totalPages} Pg)</span>
            </div>
            {/* Tiny color coded mini-bar */}
            <div className="h-1 bg-neutral-950 rounded-full mt-2 overflow-hidden w-full relative">
              <div 
                className={cn("h-full rounded-full transition-all duration-500", currentColors.bg)} 
                style={{ width: `${totalCompletedPercent}%` }}
              />
            </div>
          </div>

          {/* Bulk button action */}
          <button
            onClick={handlePublishSelected}
            className={cn(
              "px-5 py-3 text-[10px] uppercase font-black tracking-widest rounded-xs transition-all flex items-center gap-2 active:scale-95 shadow-lg",
              getSelectedCount() > 0 
                ? `${currentColors.bg} text-black font-black ${currentColors.shadow}` 
                : "bg-[#0b0b0b] border border-neutral-900 hover:border-neutral-700 text-zinc-400 cursor-pointer"
            )}
            id="btn-publish-selected"
          >
            <Send size={12} className={getSelectedCount() > 0 ? "text-black" : "text-zinc-500"} />
            <span>PUBLISH SELECTED ({getSelectedCount()})</span>
          </button>
        </div>
      </div>

      {/* Secondary filter & search criteria bar */}
      <div className="relative z-10 bg-[#070707] border border-neutral-900 rounded-sm p-4 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          {/* Search bar */}
          <div className="relative w-full md:w-64 group/search">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-600 group-hover/search:text-neutral-400 transition-colors" size={12} />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter chapters, titles..."
              className={cn(
                "w-full bg-[#030303] border border-neutral-900 text-xs text-white placeholder:text-neutral-700 rounded-xs pl-8 pr-4 py-2 uppercase tracking-wider font-mono outline-none transition-all",
                currentColors.borderFocus
              )}
            />
          </div>

          {/* Series selectivity */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter size={12} className="text-neutral-600 shrink-0" />
            <select 
              value={selectedSeries}
              onChange={(e) => setSelectedSeries(e.target.value)}
              className="bg-[#030303] border border-neutral-900 text-[10px] font-mono text-zinc-400 font-bold px-3 py-2 rounded-xs outline-none uppercase tracking-wide cursor-pointer focus:border-neutral-800"
            >
              {uniqueSeries.map(s => <option key={s} value={s}>{s === 'All' ? 'ALL SERIES' : s.toUpperCase()}</option>)}
            </select>
          </div>

          {/* Assignee selectivity */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Users size={12} className="text-neutral-600 shrink-0" />
            <select 
              value={selectedAssignee}
              onChange={(e) => setSelectedAssignee(e.target.value)}
              className="bg-[#030303] border border-neutral-900 text-[10px] font-mono text-zinc-400 font-bold px-3 py-2 rounded-xs outline-none uppercase tracking-wide cursor-pointer focus:border-neutral-800"
            >
              {uniqueAssignees.map(a => <option key={a} value={a}>{a === 'All' ? 'ALL ASSIGNEES' : a.toUpperCase()}</option>)}
            </select>
          </div>
        </div>

        {/* Diagnostic info or action reset helpers */}
        <div className="flex items-center gap-4 text-[9px] uppercase tracking-wide font-mono text-neutral-600 font-bold shrink-0 self-start md:self-auto">
          <Activity size={10} className="text-emerald-500" />
          <span>Interactive Drag or Arrow Click enabled</span>
        </div>
      </div>

      {/* Main Board Columns Grid */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto pb-4">
        {columns.map((col) => {
          const colItems = getFilteredItems(col.id);
          const isOver = dragOverCol === col.id;

          return (
            <div 
              key={col.id}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverCol !== col.id) setDragOverCol(col.id);
              }}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={(e) => handleDrop(e, col.id)}
              className={cn(
                "bg-[#070707] border border-neutral-950 p-4 flex flex-col rounded-sm min-h-[580px] transition-all relative",
                isOver ? "border-dashed border-2 bg-neutral-950/40" : ""
              )}
              style={isOver ? { borderColor: currentColors.colorHex } : {}}
              id={`kanban-column-${col.id}`}
            >
              {/* Column header title info */}
              <div className="flex items-center justify-between pb-2 mb-4 border-b border-neutral-900">
                <div>
                  <h3 className="text-xs font-black tracking-tight text-white uppercase font-sans">
                    {col.title}
                  </h3>
                  <span className="text-[7.5px] font-mono text-neutral-500 font-bold block uppercase mt-0.5 max-w-[120px] truncate leading-none">
                    {col.description}
                  </span>
                </div>
                <span className={cn(
                  "text-[9px] font-mono font-black border px-2 py-0.5 rounded-xs tracking-wider",
                  colItems.length > 0 ? "bg-black border-neutral-900 text-zinc-400" : "bg-neutral-950/20 border-transparent text-neutral-700"
                )}>
                  {colItems.length}
                </span>
              </div>

              {/* Infinite-looking stack list */}
              <div className="flex-grow flex flex-col gap-3.5 overflow-y-auto max-h-[500px] pr-1.5 scrollbar-thin scrollbar-thumb-zinc-900">
                <AnimatePresence initial={false}>
                  {colItems.length === 0 ? (
                    <div className="flex-grow flex flex-col items-center justify-center p-8 border border-dashed border-neutral-900/40 rounded-sm text-center select-none min-h-[140px]">
                      <span className="text-[7.5px] font-mono font-bold tracking-widest text-neutral-600 uppercase">NO CHAPTERS HERE</span>
                    </div>
                  ) : (
                    colItems.map((card) => {
                      const isDragged = activeDragId === card.id;

                      return (
                        <motion.div
                          key={card.id}
                          layoutId={card.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, card.id)}
                          onDragEnd={handleDragEnd}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: isDragged ? 0.35 : 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          className={cn(
                            "bg-black border border-neutral-900/60 p-3.5 rounded-xs cursor-grab active:cursor-grabbing hover:border-neutral-700 transition-all flex flex-col gap-3 group/card relative",
                            card.checked ? "border-[#e8283c]/30" : ""
                          )}
                          style={card.checked ? { borderColor: `${currentColors.colorHex}25` } : {}}
                          id={`kanban-card-${card.id}`}
                        >
                          <div className="absolute inset-0 halftone-grid opacity-[0.02] pointer-events-none" />

                          {/* Card upper badge + action triggers */}
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              {/* Custom functional checkbox element */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleCardChecked(card.id, col.id);
                                }}
                                className="text-neutral-500 hover:text-white transition-colors cursor-pointer"
                                title={card.checked ? "Deselect" : "Select chapter"}
                                id={`check-${card.id}`}
                              >
                                {card.checked ? (
                                  <CheckSquare size={13} className={currentColors.text} />
                                ) : (
                                  <Square size={13} className="text-neutral-700 hover:text-neutral-500" />
                                )}
                              </button>
                              
                              <span className="text-[8px] font-mono font-black text-[#8a8a8a] bg-neutral-900 px-1.5 py-0.5 border border-neutral-950 rounded-2xs uppercase tracking-wide">
                                CH. {card.chapterNumber}
                              </span>
                            </div>

                            {/* Sequential Click Shifters to navigate card manually left OR right */}
                            <div className="flex items-center gap-0.5 opacity-0 group-hover/card:opacity-100 transition-opacity">
                              {col.id !== 'RAW' && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); shiftCol(card.id, col.id, 'left'); }}
                                  className="w-4 h-4 rounded-xs border border-neutral-900 hover:bg-[#121212] flex items-center justify-center text-neutral-500 hover:text-white transition-colors"
                                  title="Shift Left"
                                >
                                  <ChevronLeft size={10} />
                                </button>
                              )}
                              {col.id !== 'PUBLISHED' && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); shiftCol(card.id, col.id, 'right'); }}
                                  className="w-4 h-4 rounded-xs border border-neutral-900 hover:bg-[#121212] flex items-center justify-center text-neutral-500 hover:text-white transition-colors"
                                  title="Shift Right"
                                >
                                  <ChevronRight size={10} />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Title + Chapter Info */}
                          <div className="space-y-0.5">
                            <h4 className="text-[11px] font-black text-neutral-400 uppercase tracking-wide leading-none select-text">
                              {card.series}
                            </h4>
                            <p className="text-xs font-bold text-white uppercase tracking-tight truncate leading-tight group-hover/card:text-neutral-200 select-text">
                              {card.chapterTitle}
                            </p>
                          </div>

                          {/* Graphic banner cover snippet block */}
                          <div 
                            className="w-full h-11 bg-cover bg-center rounded-2xs border border-neutral-950 select-none grayscale group-hover/card:grayscale-0 transition-all pointer-events-none"
                            style={{ backgroundImage: `url('${card.image}')` }}
                          />

                          {/* Stats footer (Pages Count & Balloons count) */}
                          <div className="flex items-center justify-between border-t border-neutral-900/60 pt-3 text-[8.5px] font-mono font-bold text-neutral-500">
                            <div className="flex gap-2">
                              <span>{card.pages} PAGES</span>
                              <span>•</span>
                              <span>{card.bubbles} BUBBLES</span>
                            </div>

                            {/* Human assignee indicator avatar with tooltip wrapper */}
                            <div 
                              className="flex items-center gap-1.5 cursor-help"
                              title={`${card.assignee.name} (${card.assignee.role})`}
                            >
                              <span className="text-[10px] select-none">{card.assignee.avatar}</span>
                              <span className="text-[8px] uppercase tracking-wide text-zinc-400 font-extrabold font-sans">
                                {card.assignee.name.split(' ')[0]}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </AnimatePresence>
              </div>

              {/* Mini Diagnostic metric output at the foot of column */}
              <div className="pt-3 border-t border-neutral-900 text-center font-mono text-[8px] text-neutral-600 font-bold uppercase">
                <span>Total: {colItems.reduce((acc, c) => acc + c.pages, 0)} pages</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Auxiliary Pipeline Glossary Notes footer block */}
      <div className="relative z-10 mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-neutral-900 pt-8 text-neutral-500 text-xs">
        <div className="space-y-2">
          <h4 className="text-[10px] font-mono font-black text-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
            <Send className={currentColors.text} size={11} />
            <span>Interactive Auto-Ingestion</span>
          </h4>
          <p className="leading-relaxed">
            Drag chapters across states manually, or use the selection checkboxes and bulk "PUBLISH SELECTED" action to push ready files directly to readers worldwide.
          </p>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] font-mono font-black text-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
            <RefreshCw size={11} className="text-zinc-400" />
            <span>Machine Pass Grounding</span>
          </h4>
          <p className="leading-relaxed">
            Machine flow steps automatically process uploaded mangas via YOLO, paddleOCR, and Gemma translators to draft raw layouts within minutes.
          </p>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] font-mono font-black text-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
            <CheckCircle2 size={11} className="text-emerald-500" />
            <span>Typesetter Formatting</span>
          </h4>
          <p className="leading-relaxed">
            All text bubbles keep vector bounds preserved during translation for optimal inpainting and pristine typography alignments.
          </p>
        </div>
      </div>
    </div>
  );
};
