import React, { useState, useEffect } from 'react';
import { Compass, Search, Plus, Trash2, Lock, Unlock, Eye, Sparkles, AlertCircle, Save } from 'lucide-react';
import { useStore } from '../lib/store';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { EmptyState, Page, PageHeader, buttonClass } from './ui';
import { api, type GlossaryTermRaw } from '../lib/api';

// Bidirectional mapping: backend category ↔ frontend type.
const BACKEND_TO_FE: Record<string, GlossaryTerm['type']> = {
  character: 'character',
  place: 'location',
  honorific: 'honorific',
  attack: 'attack',
  sfx: 'sfx',
  misc: 'object',
};
const FE_TO_BACKEND: Record<GlossaryTerm['type'], string> = {
  character: 'character',
  location: 'place',
  object: 'misc',
  honorific: 'honorific',
  attack: 'attack',
  sfx: 'sfx',
};

function rawToTerm(r: GlossaryTermRaw): GlossaryTerm {
  return {
    id: String(r.id),
    jp: r.source,
    en: r.target,
    type: BACKEND_TO_FE[r.category] || 'object',
    category: r.category,
    frequency: r.occurrences,
    notes: r.notes || '',
    locked: r.locked,
  };
}

interface GlossaryTerm {
  id: string;
  jp: string;
  en: string;
  type: 'character' | 'location' | 'object' | 'honorific' | 'attack' | 'sfx';
  category: string;
  frequency: number;
  notes: string;
  locked: boolean;
}

export const GlossaryView: React.FC = () => {
  const { addToast, activeProject } = useStore();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'ALL' | 'CHARACTERS' | 'LOCATIONS' | 'TERMS' | 'HONORIFICS'>('ALL');

  const [terms, setTerms] = useState<GlossaryTerm[]>([]);

  // Load terms for the active project from FastAPI.
  useEffect(() => {
    if (!activeProject) return;
    api.listGlossary(activeProject.title)
      .then((raw) => setTerms(raw.map(rawToTerm)))
      .catch((e) => addToast('error', 'Glossary load failed', String(e)));
  }, [activeProject, addToast]);

  const [newJp, setNewJp] = useState('');
  const [newEn, setNewEn] = useState('');
  const [newType, setNewType] = useState<GlossaryTerm['type']>('character');
  const [newNotes, setNewNotes] = useState('');

  const handleCreateTerm = async () => {
    if (!newJp.trim() || !newEn.trim()) {
      addToast('error', 'Incomplete Fields', 'Japanese source and English mapping are required.');
      return;
    }
    if (!activeProject) {
      addToast('error', 'No active project', 'Open a project before adding glossary terms.');
      return;
    }
    try {
      const raw = await api.createGlossaryTerm(activeProject.title, {
        source: newJp,
        target: newEn,
        category: FE_TO_BACKEND[newType],
        locked: false,
        notes: newNotes || undefined,
      });
      setTerms([rawToTerm(raw), ...terms]);
      setNewJp('');
      setNewEn('');
      setNewNotes('');
      addToast('success', 'Term added', `"${raw.target}" added.`);
    } catch (e) {
      addToast('error', 'Create failed', String(e));
    }
  };

  const handleToggleLock = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const item = terms.find(t => t.id === id);
    if (!item) return;
    try {
      const raw = await api.updateGlossaryTerm(id, { locked: !item.locked });
      setTerms(terms.map(t => t.id === id ? rawToTerm(raw) : t));
      addToast('info', item.locked ? 'Term Unlocked' : 'Term Locked', `"${item.en}"`);
    } catch (err) {
      addToast('error', 'Lock toggle failed', String(err));
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.deleteGlossaryTerm(id);
      setTerms(terms.filter(t => t.id !== id));
      addToast('success', 'Term Purged', 'Term removed.');
    } catch (err) {
      addToast('error', 'Delete failed', String(err));
    }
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

  if (!activeProject) {
    return (
      <Page>
        <EmptyState title="Open a series first" action={<Link to="/" className={buttonClass()}>Go to library</Link>}>Each series has its own glossary.</EmptyState>
      </Page>
    );
  }

  return (
    <main className="flex-1 px-8 py-8 bg-black min-h-screen text-white font-sans ml-64 overflow-y-auto select-none">
      
      <PageHeader
        title="Glossary"
        subtitle={`${activeProject?.title ?? ''} · ${terms.length} ${terms.length === 1 ? 'term' : 'terms'}. These names are used in every translation.`}
        back={activeProject && <Link to={`/project/${activeProject.id}`} className="hover:text-white">← {activeProject.title}</Link>}
      />

      <div className="grid grid-cols-12 gap-8">
        
        {/* Left pane: Add and configure glossaries */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          <div className="bg-[#090909] border border-neutral-900 p-6 rounded-sm">
            <h3 className="text-xs font-semibold text-[#e8283c] mb-5 ">
              Add a term
            </h3>

            <div className="space-y-4 text-xs font-sans">
              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1.5">
                  Source Japanese (Kanji / Kana)
                </label>
                <input 
                  type="text"
                  value={newJp}
                  onChange={(e) => setNewJp(e.target.value)}
                  placeholder="e.g. 覇王"
                  className="w-full bg-[#030303] border border-neutral-900 text-white placeholder:text-neutral-700 px-3 py-2 rounded-xs outline-none focus:border-[#e8283c] transition-colors "
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1.5">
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
                <label className="text-xs font-semibold text-neutral-500 block mb-1.5">
                  Glossary Category
                </label>
                <select 
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full bg-[#030303] border border-neutral-900 text-neutral-300 px-3 py-2 text-xs font-bold rounded-xs outline-none"
                >
                  <option value="character">Character Name (人名)</option>
                  <option value="location">Location / Domain (地名)</option>
                  <option value="object">Relic / Organization (固有名詞)</option>
                  <option value="honorific">Linguistic Honorific (敬語)</option>
                  <option value="attack">Attack / Technique (技名)</option>
                  <option value="sfx">Sound Effect / SFX (擬音)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1.5">
                  Notes for the translator
                </label>
                <textarea 
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g. Prompt TranslateGemma to maintain solemn tone. Do not translate as simple warrior."
                  className="w-full bg-[#030303] border border-neutral-900 text-white placeholder:text-neutral-700 px-3 py-2 rounded-xs h-20 outline-none focus:border-[#e8283c] transition-colors resize-none"
                />
              </div>

              <button
                onClick={handleCreateTerm}
                className="w-full bg-[#e8283c] hover:bg-[#91101e] text-white py-2.5 font-semibold rounded-xs transition-colors shadow-lg text-xs"
              >
                Add term
              </button>
            </div>
          </div>
        </div>

        {/* Right pane: Interactive search table */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          
          <div className="flex justify-between items-center border-b border-neutral-900 pb-3 ">
            {/* Filter tags tab row */}
            <div className="flex gap-1.5 text-xs font-semibold ">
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
                className="bg-[#0f0f0f] border border-neutral-900 text-xs text-white placeholder:text-neutral-700 px-7 py-1.5 w-48 rounded-xs outline-none focus:border-[#e8283c]"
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
                      <div className="w-10 h-10 bg-[#040404] border border-neutral-900 flex flex-col items-center justify-center text-xs shrink-0 font-semibold text-neutral-500">
                        <span className="text-[#e8283c] font-semibold">{term.jp.substring(0,2)}</span>
                        <span className="text-xs text-[#555] font-bold">{term.type.substring(0,3)}</span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-semibold text-white">{term.jp}</h4>
                          <span className="text-zinc-600 text-xs">➔</span>
                          <h4 className="text-sm font-semibold text-white group-hover:text-[#e8283c] transition-colors">{term.en}</h4>
                          <span className="text-xs font-bold text-neutral-600 bg-neutral-950 px-1.5 py-0.5 border border-neutral-900 ">
                            {term.category}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500 font-sans leading-relaxed">
                          {term.notes}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-xs text-[#555] font-semibold">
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
