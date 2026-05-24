import React, { useState } from 'react';
import { Compass, Search, Plus, Trash2, Lock, Unlock, Eye, Sparkles, AlertCircle, Save } from 'lucide-react';
import { useStore } from '../lib/store';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

interface GlossaryTerm {
  id: string;
  jp: string;
  en: string;
  type: 'character' | 'location' | 'object' | 'honorific';
  category: string;
  frequency: number;
  notes: string;
  locked: boolean;
}

export const GlossaryView: React.FC = () => {
  const { addToast, activeTheme } = useStore();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'ALL' | 'CHARACTERS' | 'LOCATIONS' | 'TERMS' | 'HONORIFICS'>('ALL');
  
  // High fidelity term-bank from Berserk Page 5 & 10 specs
  const [terms, setTerms] = useState<GlossaryTerm[]>([
    { id: '1', jp: 'ガッツ', en: 'Guts', type: 'character', category: 'Protagonist', frequency: 213, notes: 'Do not translate as "Gutz". Use contractions limit.', locked: true },
    { jp: 'グリフィス', en: 'Griffith', type: 'character', id: '2', category: 'Antagonist', frequency: 184, notes: 'Leader of Band of Hawk. Voice prompt: cold, elevated.', locked: true },
    { jp: 'キャスカ', en: 'Casca', type: 'character', id: '3', category: 'Ally', frequency: 88, notes: 'Keep tone protective/conflicted.', locked: true },
    { jp: '鷹の団', en: 'Band of the Hawk', type: 'object', id: '4', category: 'Guild', frequency: 45, notes: 'Translate strictly as capital title.', locked: true },
    { jp: 'ベヘリット', en: 'Behelit', type: 'object', id: '5', category: 'Relic', frequency: 32, notes: 'Often referred as egg of king.', locked: false },
    { jp: '使徒', en: 'Apostle', type: 'character', id: '6', category: 'Monsters', frequency: 41, notes: 'Capitalized first-tier demons.', locked: true },
    { jp: 'ゾッド', en: 'Zodd', type: 'character', id: '7', category: 'Apostle', frequency: 19, notes: 'Zodd the Immortal.', locked: false },
    { jp: 'パック', en: 'Puck', type: 'character', id: '8', category: 'Elf', frequency: 28, notes: 'Use playful colloquial contractions.', locked: false },
    { jp: '狂戦士の甲冑', en: 'Berserker Armor', type: 'object', id: '9', category: 'Relic', frequency: 14, notes: 'Trigger warning active-learning.', locked: true },
    { jp: 'お前', en: 'You', type: 'honorific', id: '10', category: 'Slang', frequency: 142, notes: 'Map to direct aggressive language for warriors.', locked: false },
    { jp: '様', en: 'Master / Lord', type: 'honorific', id: '11', category: 'Formal', frequency: 65, notes: 'Omit suffix JP; append stylized English rank.', locked: true },
  ]);

  const [newJp, setNewJp] = useState('');
  const [newEn, setNewEn] = useState('');
  const [newType, setNewType] = useState<'character' | 'location' | 'object' | 'honorific'>('character');
  const [newNotes, setNewNotes] = useState('');

  const handleCreateTerm = () => {
    if (!newJp.trim() || !newEn.trim()) {
      addToast('error', 'Incomplete Fields', 'Japanese source and English mapping are required.');
      return;
    }

    const t: GlossaryTerm = {
      id: Math.random().toString(36).substring(2, 9),
      jp: newJp,
      en: newEn,
      type: newType,
      category: newType.toUpperCase(),
      frequency: 1,
      notes: newNotes || 'Added mapping rule.',
      locked: false
    };

    setTerms([t, ...terms]);
    setNewJp('');
    setNewEn('');
    setNewNotes('');
    addToast('success', 'Term Registered', `"${t.en}" mapped and bound as active glossary filter.`);
  };

  const handleToggleLock = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTerms(terms.map(t => t.id === id ? { ...t, locked: !t.locked } : t));
    const item = terms.find(t => t.id === id);
    if (item) {
      addToast('info', item.locked ? 'Term Unlocked' : 'Term Locked', `Auto-inpaint override is ${item.locked ? 'released' : 'enforced'} for "${item.en}"`);
    }
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTerms(terms.filter(t => t.id !== id));
    addToast('success', 'Term Purged', 'Term removed from series dictionary.');
  };

  const filteredTerms = terms.filter(t => {
    const matchesSearch = t.jp.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.en.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.notes.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    if (activeTab === 'ALL') return true;
    if (activeTab === 'CHARACTERS') return t.type === 'character';
    if (activeTab === 'LOCATIONS') return t.type === 'location';
    if (activeTab === 'TERMS') return t.type === 'object';
    if (activeTab === 'HONORIFICS') return t.type === 'honorific';
    return true;
  });

  return (
    <main className="flex-1 pt-20 px-10 pb-16 bg-black min-h-screen text-white font-sans halftone-bg ml-64 overflow-y-auto select-none">
      
      {/* Sub Title Header */}
      <div className="flex justify-between items-end mb-8 border-b border-neutral-900 pb-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] font-mono font-black text-[#e8283c] mb-1.5">
            <span>YOMU</span>
            <span>&gt;</span>
            <span className="text-neutral-400">Glossary Term Bank</span>
          </div>
          <div className="flex items-baseline gap-3">
            <h1 className="text-4xl font-black tracking-tighter uppercase">Series Term Bank</h1>
            <span className="text-xs font-mono font-medium text-neutral-500">
              {terms.length} terms locked • Auto-replace rules enabled • 98% scan matching
            </span>
          </div>
        </motion.div>

        <button 
          onClick={() => navigate('/')}
          className="bg-[#0f0f0f] border border-neutral-900 text-neutral-400 hover:text-white px-4 py-2 text-[10px] font-mono font-black uppercase tracking-widest rounded-xs transition-colors active:scale-97"
        >
          ← Back to Library
        </button>
      </div>

      <div className="grid grid-cols-12 gap-8">
        
        {/* Left pane: Add and configure glossaries */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          <div className="bg-[#090909] border border-neutral-900 p-6 rounded-sm">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#e8283c] mb-5 font-mono">
              ★ REGISTER TERM RULE
            </h3>

            <div className="space-y-4 text-xs font-sans">
              <div>
                <label className="text-[8px] font-mono font-black text-neutral-500 uppercase block mb-1.5">
                  Source Japanese (Kanji / Kana)
                </label>
                <input 
                  type="text"
                  value={newJp}
                  onChange={(e) => setNewJp(e.target.value)}
                  placeholder="e.g. 覇王"
                  className="w-full bg-[#030303] border border-neutral-900 text-white placeholder:text-neutral-700 px-3 py-2 rounded-xs outline-none focus:border-[#e8283c] transition-colors font-mono"
                />
              </div>

              <div>
                <label className="text-[8px] font-mono font-black text-neutral-500 uppercase block mb-1.5">
                  Target English Translation
                </label>
                <input 
                  type="text"
                  value={newEn}
                  onChange={(e) => setNewEn(e.target.value)}
                  placeholder="e.g. Sovereign King"
                  className="w-full bg-[#030303] border border-neutral-900 text-white placeholder:text-neutral-700 px-3 py-2 rounded-xs outline-none focus:border-[#e8283c] transition-colors"
                />
              </div>

              <div>
                <label className="text-[8px] font-mono font-black text-neutral-500 uppercase block mb-1.5">
                  Glossary Category
                </label>
                <select 
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full bg-[#030303] border border-neutral-900 text-neutral-300 px-3 py-2 text-xs font-mono font-bold rounded-xs outline-none"
                >
                  <option value="character">Character Name (人名)</option>
                  <option value="location">Location / Domain (地名)</option>
                  <option value="object">Relic / Organization (固有名詞)</option>
                  <option value="honorific">Linguistic Honorific (敬語)</option>
                </select>
              </div>

              <div>
                <label className="text-[8px] font-mono font-black text-neutral-500 uppercase block mb-1.5">
                  Style Constraints &amp; Model Commands
                </label>
                <textarea 
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g. Prompt Gemma translator to maintain solemn tone. Do not translate as simple warrior."
                  className="w-full bg-[#030303] border border-neutral-900 text-white placeholder:text-neutral-700 px-3 py-2 rounded-xs h-20 outline-none focus:border-[#e8283c] transition-colors resize-none"
                />
              </div>

              <button
                onClick={handleCreateTerm}
                className="w-full bg-[#e8283c] hover:bg-[#91101e] text-white py-2.5 font-black uppercase tracking-widest rounded-xs transition-colors shadow-lg font-mono text-[9px]"
              >
                + BIND REGISTER RULE
              </button>
            </div>
          </div>

          {/* Quick Stats information */}
          <div className="bg-[#090909] p-4 border border-neutral-900 font-mono text-[10px] text-neutral-400 space-y-2.5 rounded-xs selection:bg-[#e8283c]/15">
            <div className="flex justify-between items-center text-neutral-500 border-b border-neutral-950 pb-1.5">
              <span className="font-extrabold uppercase">DICTIONARY METRICS</span>
              <Sparkles size={11} className="text-[#e8283c]" />
            </div>
            <div className="flex justify-between">
              <span>ACTIVE COGNITIVE ENTITIES:</span>
              <span className="text-white font-black">2.4K</span>
            </div>
            <div className="flex justify-between">
              <span>CONFLICTS DETECTED:</span>
              <span className="text-emerald-500 font-black">0 OK</span>
            </div>
            <div className="flex justify-between">
              <span>AUTOREPLACE SESSIONS HIT:</span>
              <span className="text-white font-black">1.1M words</span>
            </div>
          </div>
        </div>

        {/* Right pane: Interactive search table */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          
          <div className="flex justify-between items-center border-b border-neutral-900 pb-3 font-mono">
            {/* Filter tags tab row */}
            <div className="flex gap-1.5 text-[8px] font-black font-mono">
              {(['ALL', 'CHARACTERS', 'LOCATIONS', 'TERMS', 'HONORIFICS'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "px-2.5 py-1 border rounded-xs transition-colors hover:text-white",
                    activeTab === tab 
                      ? "bg-white text-black border-white"
                      : "bg-[#0b0b0b] text-neutral-500 border-neutral-900 hover:border-neutral-800"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Quick search input */}
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-600" size={11} />
              <input 
                type="text"
                value={searchQuery}
                placeholder="Search dictionaries..."
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#0f0f0f] border border-neutral-900 text-[10px] text-white placeholder:text-neutral-700 px-7 py-1.5 w-48 rounded-xs font-mono outline-none focus:border-[#e8283c]"
              />
            </div>
          </div>

          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filteredTerms.map((term) => {
                return (
                  <motion.div
                    key={term.id}
                    layoutId={term.id}
                    className="bg-[#090909] border border-neutral-950 p-4 rounded-xs hover:border-neutral-900 hover:bg-[#0d0d0d] transition-colors flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-6">
                      {/* Character profile code indicator design block */}
                      <div className="w-10 h-10 bg-[#040404] border border-neutral-900 flex flex-col items-center justify-center font-mono text-[9px] shrink-0 font-extrabold text-neutral-500">
                        <span className="text-[#e8283c] font-black">{term.jp.substring(0,2)}</span>
                        <span className="text-[7px] text-[#555] uppercase font-bold">{term.type.substring(0,3)}</span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-black text-white">{term.jp}</h4>
                          <span className="text-zinc-600 text-xs">➔</span>
                          <h4 className="text-sm font-black text-white group-hover:text-[#e8283c] transition-colors">{term.en}</h4>
                          <span className="text-[8px] font-mono font-bold text-neutral-600 bg-neutral-950 px-1.5 py-0.5 border border-neutral-900 uppercase">
                            {term.category}
                          </span>
                        </div>
                        <p className="text-[10px] text-neutral-500 font-sans leading-relaxed">
                          {term.notes}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-mono text-[9px] text-[#555] font-black">
                        Freq: {term.frequency}
                      </span>
                      
                      <button 
                        onClick={(e) => handleToggleLock(term.id, e)}
                        className={cn(
                          "p-1.5 border hover:bg-[#e8283c]/10 rounded-xs transition-colors",
                          term.locked ? "border-[#e8283c]/30 text-[#e8283c]" : "border-neutral-900 text-neutral-600 hover:text-white"
                        )}
                        title={term.locked ? "Enforced/Locked noun map" : "Click to enforce locked noun map"}
                      >
                        {term.locked ? <Lock size={12} /> : <Unlock size={12} />}
                      </button>

                      <button 
                        onClick={(e) => handleDelete(term.id, e)}
                        className="p-1.5 border border-neutral-900 text-neutral-600 hover:text-[#e8283c] hover:bg-[#e8283c]/10 hover:border-[#e8283c]/20 rounded-xs transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete term"
                      >
                        <Trash2 size={12} />
                      </button>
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
