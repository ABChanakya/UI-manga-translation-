import React, { useState } from 'react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ChevronLeft, ChevronRight, MessageSquare, Smile, Compass, AlertCircle, Heart, Star, BookOpen, Clock, Settings, Volume2 } from 'lucide-react';

interface ReaderPageProps {
  seriesId: string;
  chapterId: string;
  chapterNum: number;
  onBack: () => void;
}

interface PanelComment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  time: string;
}

export const ReaderPage: React.FC<ReaderPageProps> = ({ seriesId, chapterId, chapterNum, onBack }) => {
  const { addToast, projects, activeTheme } = useStore();
  const [readMode, setReadMode] = useState<'paged' | 'webtoon'>('paged');
  const [activePageNum, setActivePageNum] = useState(1);
  const [reactions, setReactions] = useState({
    fire: 142,
    shock: 84,
    heart: 212,
    cry: 49,
  });

  const [comments, setComments] = useState<PanelComment[]>([
    { id: '1', author: 'ScanFan99', avatar: 'SF', text: 'This translation is so crisp! Gemma model nailed Guts dialogue contrast.', time: '2h ago' },
    { id: '2', author: 'mangasensei', avatar: 'MS', text: 'Look at the background cleaning on Panel 3! Emily S. deserves massive credit.', time: '4h ago' },
    { id: '3', author: 'BehelitKing', avatar: 'BK', text: 'Those custom speech fonts fit perfectly.', time: '1d ago' },
  ]);

  const [newCommentText, setNewCommentText] = useState('');

  const series = projects.find(p => p.id === seriesId) || projects[0];

  const handleTriggerReaction = (type: 'fire' | 'shock' | 'heart' | 'cry') => {
    setReactions(prev => ({ ...prev, [type]: prev[type] + 1 }));
    addToast('success', 'Reaction Added', `You reacted with ${type.toUpperCase()} to this page`);
  };

  const handlePostComment = () => {
    if (!newCommentText.trim()) return;
    const c: PanelComment = {
      id: Math.random().toString(36).substring(2, 9),
      author: 'You (Anonymous)',
      avatar: 'YO',
      text: newCommentText,
      time: 'Just now'
    };
    setComments([c, ...comments]);
    setNewCommentText('');
    addToast('success', 'Comment Published', 'Your readers remark synced to the panel ledger.');
  };

  const handlePageCycle = (dir: 'next' | 'prev') => {
    if (dir === 'next' && activePageNum < 8) {
      setActivePageNum(activePageNum + 1);
    } else if (dir === 'prev' && activePageNum > 1) {
      setActivePageNum(activePageNum - 1);
    }
  };

  return (
    <div className="flex-1 bg-black min-h-screen text-white select-none font-sans overflow-y-auto pt-20 pb-20 px-10 border-r border-neutral-900 overflow-x-hidden relative flex flex-col items-center">
      <div className="absolute inset-0 halftone-grid opacity-[0.03] pointer-events-none" />

      {/* Top Read Navigation ribbon */}
      <div className="w-full max-w-4xl flex justify-between items-center border-b border-neutral-900 pb-4 mb-4 font-mono text-[9px] uppercase tracking-widest font-black text-neutral-400">
        <button 
          onClick={onBack}
          className="flex items-center gap-1.5 hover:text-white transition-colors group/back"
        >
          <ArrowLeft size={10} className="group-hover/back:-translate-x-0.5 transition-transform" />
          <span>BACK TO SERIES</span>
        </button>
        
        <div className="flex items-center gap-4">
          <span className="text-white font-bold">{series.title} Ch.{chapterNum}</span>
          <span className="text-zinc-700">|</span>
          <button 
            onClick={() => {
              const m = readMode === 'paged' ? 'webtoon' : 'paged';
              setReadMode(m);
              addToast('info', 'Read Mode Updated', `Reading oriented as vertical ${m === 'webtoon' ? 'scroll strip' : 'RTL page'}.`);
            }}
            className={cn(
              "border rounded-xs px-2.5 py-1 text-[8px] tracking-normal cursor-pointer transition-colors",
              readMode === 'paged' ? "bg-white text-black border-white font-bold" : "bg-neutral-900 border-neutral-800 text-neutral-400"
            )}
          >
            {readMode === 'paged' ? '📖 Book RTL' : '📜 Webtoon Strip'}
          </button>
        </div>
      </div>

      {/* Main Manga Reader Comic Box */}
      <div className="w-full max-w-lg bg-[#0a0807] border border-neutral-900 shadow-2xl relative p-6 flex flex-col items-center overflow-x-hidden">
        
        {/* Horizontal scan in Book Mode */}
        {readMode === 'paged' ? (
          <div className="flex flex-col items-center w-full">
            
            {/* Manga page mockup */}
            <div className="w-full aspect-[3/4] bg-[#fbfaef] border border-black p-4 relative flex flex-col gap-3 justify-between">
              
              <div className="grid grid-cols-2 gap-2 h-1/2">
                <div className="bg-[#111] overflow-hidden relative">
                  <div className="absolute inset-0 bg-cover bg-center grayscale opacity-15" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=300')` }} />
                </div>
                <div className="bg-white border-2 border-black flex items-center justify-center p-4 relative cursor-pointer hover:border-[#e8283c] hover:shadow-[0_0_12px_rgba(232,40,60,0.2)] transition-all group/bubble">
                  {/* Floating click warning */}
                  <span className="absolute top-1 left-2 text-[6px] font-mono text-neutral-500 opacity-60 group-hover/bubble:opacity-100 uppercase font-black">Bubble #2</span>
                  <p className="font-manga text-black font-extrabold text-xs text-center uppercase tracking-normal select-text leading-tight">
                    Griffith...! You bastard...!
                  </p>
                </div>
              </div>

              <div className="bg-[#181818] rounded-xs border-2 border-black h-1/2 flex items-center justify-center overflow-hidden relative group/panel cursor-pointer">
                <span className="absolute inset-0 halftone-grid opacity-15" />
                <span className="font-manga font-black text-[#e8283c] text-3xl select-none scale-y-125 rotate-[-5deg] drop-shadow-[4px_4px_0_#000]">
                  WAAAAAH!!!
                </span>

                {/* Panel hover tag */}
                <span className="absolute bottom-1.5 right-2 font-mono text-[6px] text-[#555] opacity-0 group-hover/panel:opacity-100 uppercase font-black">
                  Click Panel to anchor comments
                </span>
              </div>

              {/* Page marker */}
              <div className="text-[8px] font-mono text-stone-600 text-center font-bold uppercase pb-0.5">
                Page {activePageNum} of 8 • Fan Translation Version
              </div>
            </div>

            {/* Book RTL walk triggers */}
            <div className="flex gap-4 mt-6 items-center">
              <button 
                onClick={() => handlePageCycle('prev')}
                disabled={activePageNum === 1}
                className="p-2 border border-neutral-800 hover:border-white disabled:opacity-40 rounded-xs"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="font-mono text-[10px] text-zinc-400 font-extrabold">Active Page {activePageNum}/8</span>
              <button 
                onClick={() => handlePageCycle('next')}
                disabled={activePageNum === 8}
                className="p-2 border border-neutral-800 hover:border-white disabled:opacity-40 rounded-xs"
              >
                <ChevronRight size={16} />
              </button>
            </div>

          </div>
        ) : (
          /* Webtoon scrolling continuous strip mock */
          <div className="w-full space-y-4">
            {[1, 2, 3].map((stripIdx) => (
              <div key={stripIdx} className="w-full aspect-[3/4] bg-[#fbfaef] border-4 border-black p-4 flex flex-col gap-3 justify-between relative">
                <div className="bg-[#111] h-3/5 overflow-hidden relative">
                  <div className="absolute inset-0 bg-cover bg-center grayscale opacity-15" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=300')` }} />
                </div>
                <div className="bg-white border-2 border-black p-4 flex items-center justify-center font-manga text-black font-extrabold text-sm text-center uppercase tracking-normal rounded-sm">
                  Is it happening again, Guts?
                </div>
                <div className="text-[7px] font-mono text-zinc-500 text-center pb-1">IMAGE STRIP BOUNDARY #{stripIdx}</div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Floating emoji reactions toolbar matching Slide 10 */}
      <div className="w-full max-w-lg mt-8 border-t border-neutral-900 pt-6">
        <h3 className="text-[9px] font-mono uppercase tracking-widest text-[#555] font-extrabold mb-3">
          React to Page Workspace
        </h3>
        
        <div className="grid grid-cols-4 gap-2 text-center select-none font-mono">
          {[
            { type: 'fire' as const, icon: '🔥', count: reactions.fire },
            { type: 'shock' as const, icon: '😱', count: reactions.shock },
            { type: 'heart' as const, icon: '❤️', count: reactions.heart },
            { type: 'cry' as const, icon: '😭', count: reactions.cry },
          ].map(emoji => (
            <button
              key={emoji.type}
              onClick={() => handleTriggerReaction(emoji.type)}
              className="bg-[#090909] border border-neutral-900 hover:border-[#e8283c]/30 hover:bg-[#e8283c]/5 p-3 rounded-xs flex flex-col items-center transition-all group active:scale-95"
            >
              <span className="text-xl group-hover:scale-110 transition-transform mb-1">{emoji.icon}</span>
              <span className="text-[9px] text-zinc-500 group-hover:text-white font-extrabold">{emoji.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Multi-lens Comments discussion bank */}
      <div className="w-full max-w-lg mt-10 border-t border-neutral-900 pt-6 font-sans">
        <div className="flex justify-between items-center mb-6 font-mono text-[9px] uppercase tracking-wider font-extrabold text-neutral-500 select-none">
          <span>SPEECH PANEL COMMENTS</span>
          <span>{comments.length} MARKS</span>
        </div>

        {/* Post comment input box */}
        <div className="space-y-2 mb-8">
          <textarea
            value={newCommentText}
            placeholder="Type comment remarks on this panel..."
            onChange={(e) => setNewCommentText(e.target.value)}
            className="w-full bg-[#030303] border border-neutral-900 focus:border-[#e8283c] px-4 py-3 text-xs text-white placeholder:text-neutral-700 rounded-xs outline-none font-sans h-16 resize-none leading-relaxed"
          />
          <div className="flex justify-end">
            <button
              onClick={handlePostComment}
              className="bg-white hover:bg-neutral-200 text-black px-4 py-1.5 text-[9px] uppercase tracking-widest font-mono font-black rounded-xs transition-colors"
            >
              Post Comment (CMD+Enter)
            </button>
          </div>
        </div>

        {/* Render comments ledger */}
        <div className="space-y-4">
          {comments.map(c => (
            <div key={c.id} className="bg-[#050505] border border-neutral-950 p-4 rounded-xs text-xs font-sans leading-relaxed text-zinc-300">
              <div className="flex justify-between items-baseline mb-2 font-mono text-[9px] text-[#555] font-black select-none">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-[#e8283c]/15 border border-[#e8283c]/20 text-[#e8283c] flex items-center justify-center font-bold font-mono text-[8px] rounded-xs select-none">
                    {c.avatar}
                  </div>
                  <span className="text-white font-black">{c.author}</span>
                </div>
                <span>{c.time}</span>
              </div>
              <p className="pl-7 select-text text-zinc-300">
                {c.text}
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
