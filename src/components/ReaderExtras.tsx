import React, { useState } from 'react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Award, BookOpen, Scroll, Database, Sparkles, Check, RefreshCw, Trophy, AlertTriangle, Play, HelpCircle, HardDrive } from 'lucide-react';

/* ==========================================
   (1) WEEKLY DROPS PLANNER (Page 4 PDF2)
   ========================================== */
export const WeeklyDrops: React.FC = () => {
  const { addToast } = useStore();
  const calendar = [
    { day: 'MON 月', active: true, title: 'Akira', chap: 'Ch. 120', status: 'RELEASED', badge: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
    { day: 'TUE 火', active: false, title: 'No major releases scheduled', chap: '', status: 'PAUSED', badge: 'bg-[#555]/10 border-neutral-800 text-neutral-500' },
    { day: 'WED 水', active: true, title: 'Vinland Saga', chap: 'Ch. 218', status: 'READY', badge: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    { day: 'THU 木', active: false, title: 'No major releases scheduled', chap: '', status: 'PAUSED', badge: 'bg-[#555]/10 border-neutral-800 text-neutral-500' },
    { day: 'FRI 金', active: true, title: 'Chainsaw Man', chap: 'Ch. 188', status: 'PROCESSING', badge: 'bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse' },
    { day: 'SAT 土', active: true, title: 'Berserk', chap: 'Ch. 364', status: 'RELEASED', badge: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
    { day: 'SUN 日', active: true, title: 'Vagabond', chap: 'Ch. 327', status: 'READY', badge: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  ];

  return (
    <div className="w-full space-y-6">
      <div className="border-b border-neutral-900 pb-4">
        <h2 className="text-xl font-black uppercase text-white tracking-widest leading-none">Weekly Drops Calendar</h2>
        <span className="text-[9.5px] font-mono text-neutral-500 uppercase font-black">Release timelines for active translation loops</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {calendar.map((item) => (
          <div 
            key={item.day}
            className={cn(
              "bg-[#090909] border border-neutral-950 p-4 rounded-xs min-h-[160px] flex flex-col justify-between hover:border-neutral-900",
              !item.active && "opacity-40"
            )}
          >
            <div>
              <p className="text-[9px] font-mono font-black text-neutral-500 mb-4">{item.day}</p>
              <h4 className="text-xs font-black text-zinc-100 uppercase">{item.title}</h4>
              <p className="text-[10px] font-mono text-[#e8283c] mt-1 font-bold">{item.chap}</p>
            </div>

            <span className={cn(
              "text-[7.5px] font-mono tracking-widest font-black px-1.5 py-0.5 border rounded-xs text-center block mt-4",
              item.badge
            )}>
              {item.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ==========================================
   (2) BOOKSHELF MY LIBRARY (Page 9 PDF2)
   ========================================== */
export const MyBookshelf: React.FC<{ onRead: (seriesId: string) => void }> = ({ onRead }) => {
  const { addToast } = useStore();
  const bookshelf = [
    { id: '1', title: 'Berserk', progress: 'Ch. 363 (Left off panel 4)', lastRead: '22 minutes ago', banner: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=300' },
    { id: '2', title: 'Vagabond', progress: 'Ch. 327 (Completed)', lastRead: '3 days ago', banner: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=300' },
  ];

  return (
    <div className="w-full space-y-6">
      
      {/* Wrapped-Style Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        {[
          { label: 'Weekly Reading Streaks', value: '47 WEEKS 🔥', highlight: true },
          { label: 'Total Pages Scanned', value: '12,982 PAGES', highlight: false },
          { label: 'Community Tip Badges', value: '7 CONTRIBUTIONS 💖', highlight: false },
        ].map((stat) => (
          <div key={stat.label} className="bg-[#090909] border border-neutral-900 p-5 rounded-xs">
            <p className="text-[8px] font-mono font-black text-neutral-500 uppercase mb-2">{stat.label}</p>
            <p className={cn("text-2xl font-black tracking-tighter uppercase font-mono mt-1", stat.highlight ? "text-[#e8283c]" : "text-white")}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="border-b border-neutral-900 pb-4">
        <h2 className="text-xl font-black uppercase text-white tracking-widest leading-none">My Bookshelf</h2>
        <span className="text-[9.5px] font-mono text-neutral-500 uppercase font-black">Your current personal reading indexes</span>
      </div>

      <div className="space-y-4">
        {bookshelf.map((b) => (
          <div 
            key={b.id}
            onClick={() => onRead(b.id)}
            className="bg-[#090909] border border-neutral-950 hover:border-neutral-900 hover:bg-[#0c0c0c] p-4 rounded-xs flex items-center justify-between transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-4">
              <div 
                className="w-12 h-16 bg-cover bg-center border border-neutral-900 grayscale group-hover:grayscale-0 transition-all shrink-0" 
                style={{ backgroundImage: `url('${b.banner}')` }} 
              />
              <div className="font-sans">
                <h4 className="text-sm font-black text-white uppercase group-hover:text-[#e8283c] transition-colors">
                  {b.title}
                </h4>
                <p className="text-[10px] text-neutral-400 font-bold mt-1">
                  Active bookmark: <span className="text-white font-black">{b.progress}</span>
                </p>
                <p className="text-[8px] font-mono font-bold text-neutral-600 mt-1 uppercase">
                  Read {b.lastRead}
                </p>
              </div>
            </div>

            <button className="bg-neutral-950 border border-neutral-800 text-neutral-400 group-hover:text-white group-hover:border-white px-3 py-1.5 font-mono text-[9px] uppercase font-bold tracking-wider rounded-xs transition-colors flex items-center gap-1.5">
              <Play size={9} fill="currentColor" />
              <span>Resume Reading</span>
            </button>
          </div>
        ))}
      </div>

    </div>
  );
};

/* ==========================================
   (3) CREDITS LEADERBOARD (Page 2 PDF2)
   ========================================== */
export const Leaderboard: React.FC = () => {
  const users = [
    { rank: 1, handle: '@aman_typesets', bio: 'Obsessively align spaces on Berserk bubbles since 2021', score: '382K words', reads: '12.4M reads' },
    { rank: 2, handle: '@emily_draws', bio: 'Redrawing complex sfx sweeps behind Japanese SFX labels', score: '298K words', reads: '9.1M reads' },
    { rank: 3, handle: '@chanakya.b', bio: 'Lead translator. Calibrating Gemma-9B translator parameters.', score: '241K words', reads: '4.2M reads', highlight: true },
    { rank: 4, handle: '@shibuya_guy', bio: 'Quality assurance checker', score: '184K words', reads: '2.5M reads' },
  ];

  return (
    <div className="w-full space-y-6">
      <div className="border-b border-neutral-900 pb-4">
        <h2 className="text-xl font-black uppercase text-white tracking-widest leading-none">Translator Leaderboard</h2>
        <span className="text-[9.5px] font-mono text-neutral-500 uppercase font-black">Community roles, contribution logs, and payout multipliers</span>
      </div>

      <div className="space-y-3">
        {users.map((u) => (
          <div 
            key={u.handle}
            className={cn(
              "bg-[#090909] border p-5 rounded-xs flex items-center justify-between group",
              u.highlight ? "border-[#e8283c]/40 bg-[#e8283c]/5" : "border-neutral-950 hover:border-neutral-900"
            )}
          >
            <div className="flex items-center gap-6">
              {/* Leaderboard emblem rank indicator */}
              <div className={cn(
                "w-9 h-9 rounded-sm flex items-center justify-center font-mono font-black text-xs shrink-0 select-none",
                u.rank === 1 ? "bg-amber-500/10 text-amber-500 border border-amber-500/35" :
                u.rank === 2 ? "bg-zinc-400/10 text-zinc-400 border border-zinc-500/35" :
                u.rank === 3 ? "bg-[#e8283c]/10 text-[#e8283c] border border-[#e8283c]/35 animate-pulse" :
                "bg-neutral-900 text-zinc-500 border border-neutral-800"
              )}>
                #{u.rank}
              </div>

              <div className="font-sans space-y-1">
                <div className="flex items-baseline gap-2">
                  <h4 className="text-sm font-black text-white uppercase group-hover:text-[#e8283c] transition-colors">{u.handle}</h4>
                  {u.highlight && <span className="text-[7.5px] tracking-widest bg-[#e8283c] text-black font-mono font-black px-1.5 py-0.5 rounded-xs uppercase">YOU</span>}
                </div>
                <p className="text-xs text-neutral-400 max-w-xl">{u.bio}</p>
              </div>
            </div>

            <div className="text-right font-mono text-[10px] space-y-0.5">
              <p className="text-white font-black">{u.score}</p>
              <p className="text-[#e8283c] font-bold">{u.reads}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ==========================================
   (4) MANIFESTO VALUES STATEMENT (Page 7 PDF2)
   ========================================== */
export const Manifesto: React.FC = () => {
  return (
    <div className="w-full max-w-2xl bg-[#090909] border border-neutral-900 p-8 rounded-sm select-none font-sans space-y-6 relative overflow-hidden">
      <div className="absolute inset-0 halftone-grid opacity-10 pointer-events-none" />
      
      <div className="flex items-center justify-between border-b border-neutral-900 pb-4">
        <h2 className="text-lg font-black uppercase text-[#e8283c] tracking-widest leading-none font-sans">YOMU. Manifesto</h2>
        <div className="w-6 h-6 bg-[#e8283c]/10 border border-[#e8283c]/25 flex items-center justify-center font-bold text-[10px] text-[#e8283c]">YO</div>
      </div>

      <div className="space-y-4 leading-relaxed text-zinc-300 font-sans text-sm select-text">
        <p className="text-base text-white font-extrabold font-sans">
          Manga is literature. It should be free, open-source, and typeset by humans on peerless digital interfaces.
        </p>
        <p>
          We construct machine workflows to detect segments, remove foreign lettering, and inpaint blank sweeps. But the typeset, the rhythm, and the voice are human. No algorithm should mask author intent.
        </p>
        <p>
          Yomu binds translators to readers directly, providing transparent compensation via direct ledger support. No paywalls, no pop-up redirect ads. Keep manga real.
        </p>
      </div>

      <div className="pt-6 border-t border-neutral-950 flex justify-between font-mono text-[9px] text-[#e8283c] font-extrabold uppercase select-none">
        <span>EST. 2026</span>
        <span>讀む — TO READ</span>
      </div>
    </div>
  );
};

/* ==========================================
   (5) API WORKBOOK INSTRUCTIONS (Page 1 PDF3)
   ========================================= */
export const APIDocs: React.FC = () => {
  return (
    <div className="w-full max-w-3xl space-y-6">
      <div className="border-b border-neutral-900 pb-4">
        <h2 className="text-xl font-black uppercase text-white tracking-widest leading-none">Public OpenAPI Gateway</h2>
        <span className="text-[9.5px] font-mono text-neutral-500 uppercase font-black">Connect Tachiyomi or custom client libraries directly</span>
      </div>

      <div className="bg-[#090909] border border-neutral-900 p-6 rounded-sm space-y-6 select-text">
        <div className="space-y-2">
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono text-[8px] font-black px-2 py-0.5 rounded-xs uppercase tracking-widest">GET HTTP</span>
          <h4 className="text-sm font-black text-white font-mono">/v1/series/:id/chapters</h4>
          <p className="text-xs text-neutral-400 font-sans leading-relaxed">
            Returns all mapped chapters with verified boundary blocks and typeset translation JSONs.
          </p>
        </div>

        <div className="space-y-2 border-t border-neutral-950 pt-4">
          <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono text-[8px] font-black px-2 py-0.5 rounded-xs uppercase tracking-widest">POST HTTP</span>
          <h4 className="text-sm font-black text-white font-mono">/v1/chapters/ingest</h4>
          <p className="text-xs text-neutral-400 font-sans leading-relaxed">
            Pushes new CBZ scans to the YOLO pipeline, generating detection files asynchronously.
          </p>
        </div>

        <div className="bg-[#040404] border border-neutral-950 p-4 rounded-xs font-mono text-[9.5px]">
          <pre className="text-zinc-500 font-medium">
{`{
  "status": "synchronized",
  "pipeline_ocr": "PP-OCRv4",
  "chapters_count": 364,
  "acceptance_average": "94.2%"
}`}
          </pre>
        </div>
      </div>
    </div>
  );
};
