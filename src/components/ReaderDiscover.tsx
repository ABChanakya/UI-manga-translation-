import React, { useState } from 'react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Compass, BookOpen, Clock, Heart, Sparkles, TrendingUp, Filter, User, HelpCircle, Flame, Calendar } from 'lucide-react';

interface ReaderDiscoverProps {
  onSelectSeries: (seriesId: string) => void;
  onNavigateToBookshelf: () => void;
}

export const ReaderDiscover: React.FC<ReaderDiscoverProps> = ({ onSelectSeries, onNavigateToBookshelf }) => {
  const { addToast, projects, activeTheme } = useStore();
  const [activeCategory, setActiveCategory] = useState<'ALL' | 'ACTION' | 'SEINEN' | 'MYSTERY' | 'FANTASY'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  const tags = [
    { label: 'ALL', id: 'ALL' },
    { label: 'SEINEN 青年', id: 'SEINEN' },
    { label: 'ACTION アクション', id: 'ACTION' },
    { label: 'MYSTERY ミステリー', id: 'MYSTERY' },
    { label: 'DARK FANTASY ダークファンタジー', id: 'FANTASY' }
  ];

  // Mock slideshow highlights from Berserk Slide 8
  const featured = [
    {
      id: '1', // Berserk
      title: 'Berserk',
      description: 'The Golden Age turns crimson. Complete translation for Chapter 364 released by Chanakya B. and team.',
      image: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=1200',
      badge: 'HOT RELEASE',
      tags: ['Seinen', 'Dark Fantasy', 'Masterpiece']
    },
    {
      id: '2', // Vagabond
      title: 'Vagabond',
      description: 'Endless Sky chapter mapped with Gemma-9B. Human typesetting at 100% coherence.',
      image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=1200',
      badge: 'CHAPTER DROP',
      tags: ['Historical', 'Martial Arts', 'Philosophy']
    }
  ];

  const [activeFeaturedIndex, setActiveFeaturedIndex] = useState(0);

  const filteredManga = projects.filter(p => {
    const matchesKeyword = p.title.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesKeyword) return false;

    if (activeCategory === 'ALL') return true;
    if (activeCategory === 'SEINEN') return p.title === 'Berserk' || p.title === 'Vagabond' || p.title === 'Vinland Saga';
    if (activeCategory === 'ACTION') return p.title === 'Vinland Saga' || p.title === 'Chainsaw Man' || p.title === 'Akira';
    if (activeCategory === 'FANTASY') return p.title === 'Berserk' || p.title === 'Chainsaw Man';
    if (activeCategory === 'MYSTERY') return p.title === 'Akira';
    return true;
  });

  return (
    <div className="flex-1 bg-black min-h-screen text-white select-none font-sans overflow-y-auto pt-20 pb-20 px-10 border-r border-neutral-900 overflow-x-hidden relative">
      <div className="absolute inset-0 halftone-grid opacity-[0.03] pointer-events-none" />

      {/* Hero Header Greeting */}
      <div className="flex justify-between items-end mb-8 border-b border-neutral-900 pb-5">
        <div>
          <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] font-mono font-black text-[#e8283c] mb-1.5">
            <span>YOMU READER</span>
            <span>&gt;</span>
            <span className="text-neutral-400">Discover</span>
          </div>
          <h1 className="text-4xl font-black tracking-tighter uppercase leading-none">Browse the Library</h1>
        </div>
        
        <div className="flex items-center gap-2.5 font-mono text-[9px]">
          <span className="bg-[#e8283c]/10 text-[#e8283c] border border-[#e8283c]/20 px-2.5 py-1 font-black rounded-xs tracking-widest flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e8283c] animate-ping" />
            <span>41.3K READS TODAY</span>
          </span>
        </div>
      </div>

      {/* Featured Slider Banner Card matching Slide 8 */}
      <div className="relative h-80 rounded-sm border border-neutral-900 overflow-hidden mb-12 bg-neutral-950 group">
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10" />
        <div className="absolute inset-0 halftone-grid opacity-10 pointer-events-none z-10" />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeFeaturedIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0"
          >
            <div className="absolute inset-0 bg-contain bg-center bg-no-repeat grayscale opacity-25" style={{ backgroundImage: `url('${featured[activeFeaturedIndex].image}')` }} />
            
            <div className="absolute inset-x-8 bottom-8 z-20 space-y-3">
              <span className="bg-[#e8283c] text-black text-[8px] font-mono font-black px-2 py-0.5 rounded-xs tracking-widest uppercase">
                {featured[activeFeaturedIndex].badge}
              </span>
              <h2 className="text-4xl font-extrabold tracking-tighter uppercase font-sans">
                {featured[activeFeaturedIndex].title}
              </h2>
              <p className="text-sm text-neutral-400 max-w-2xl leading-relaxed">
                {featured[activeFeaturedIndex].description}
              </p>
              
              <div className="flex gap-2 pt-2">
                <button 
                  onClick={() => onSelectSeries(featured[activeFeaturedIndex].id)}
                  className="bg-white hover:bg-neutral-200 text-black px-5 py-2 text-[10px] uppercase font-black tracking-widest rounded-xs transition-colors active:scale-97"
                >
                  START READING
                </button>
                <button 
                  onClick={() => addToast('info', 'Favourited', `${featured[activeFeaturedIndex].title} added to list`)}
                  className="bg-[#0f0f0f] border border-neutral-800 text-neutral-300 hover:text-white px-4 py-2 text-[10px] uppercase font-black tracking-widest rounded-xs transition-colors"
                >
                  + BOOKSHELF
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Feature toggler dots */}
        <div className="absolute top-6 right-8 flex gap-1.5 z-20">
          {featured.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveFeaturedIndex(idx)}
              className={cn(
                "w-1.5 h-1.5 rounded-full transition-all",
                activeFeaturedIndex === idx ? "bg-[#e8283c] w-4" : "bg-neutral-600 hover:bg-neutral-400"
              )}
            />
          ))}
        </div>
      </div>

      {/* Category selector row */}
      <div className="flex flex-col md:flex-row items-baseline justify-between gap-4 border-b border-neutral-900 pb-4 mb-8">
        <div className="flex flex-wrap gap-2 text-[10px] font-mono font-black tracking-wider uppercase">
          {tags.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveCategory(t.id as any)}
              className={cn(
                "px-3 py-1.5 border rounded-xs transition-colors",
                activeCategory === t.id 
                  ? "bg-white text-black border-white"
                  : "bg-[#0b0b0b] text-neutral-500 border-neutral-900 hover:border-neutral-800 hover:text-white"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Search bar specifically for reader */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-600" size={12} />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search translated series..."
            className="bg-[#020202] border border-neutral-900 text-xs text-white placeholder:text-neutral-700 font-mono tracking-wider pl-8 pr-4 py-2 w-48 rounded-xs outline-none focus:border-[#e8283c]"
          />
        </div>
      </div>

      {/* Manga shelf layout cards of all matched entries matching Slide 8 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {filteredManga.map((m) => {
          return (
            <div 
              key={m.id}
              onClick={() => onSelectSeries(m.id)}
              className="group cursor-pointer rounded-sm bg-[#080808] border border-neutral-950 hover:border-neutral-800 hover:bg-[#0c0c0c] transition-all overflow-hidden flex flex-col"
            >
              {/* Cover thumbnail with giant stamp layout */}
              <div className="h-64 relative bg-neutral-900 border-b border-neutral-950 overflow-hidden">
                <div className="absolute inset-0 bg-contain bg-center bg-no-repeat grayscale group-hover:grayscale-0 group-hover:scale-103 transition-all" style={{ backgroundImage: `url('${m.image}')` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                
                {/* Visual badge top indicator */}
                <span className="absolute top-3 left-3 bg-[#e8283c] text-black text-[7px] font-mono font-black px-1.5 py-0.5 rounded-xs uppercase tracking-widest">
                  {m.acceptanceRate}% ACCURATE
                </span>
                
                {/* Last activity */}
                <span className="absolute bottom-3 left-3 bg-black/60 border border-neutral-900 text-[8px] font-mono text-neutral-400 px-1.5 py-0.5 rounded-xs uppercase font-extrabold">
                  {m.lastActivity}
                </span>
              </div>

              {/* Title parameters */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-black tracking-tight text-white group-hover:text-[#e8283c] transition-colors uppercase">
                    {m.title}
                  </h3>
                  <p className="text-[10px] font-mono text-neutral-500 mt-1 uppercase font-bold">
                    {m.chapters} Free Chapters • {m.title === 'Berserk' ? '41.3K Words' : '15K Words'}
                  </p>
                </div>

                <div className="flex gap-1.5 mt-4 pt-4 border-t border-neutral-900">
                  <span className="text-[8px] font-mono text-[#555] font-black tracking-normal uppercase bg-black border border-neutral-950 px-1 py-0.5 rounded-xs">
                    Seinen
                  </span>
                  <span className="text-[8px] font-mono text-[#555] font-black tracking-normal uppercase bg-black border border-neutral-950 px-1 py-0.5 rounded-xs">
                    Fan TL
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
