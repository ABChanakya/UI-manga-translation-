import React, { useState } from 'react';
import { 
  Bell, Check, Eye, Trash2, Shield, Heart, HelpCircle, 
  MessageSquare, Star, Database, DollarSign, Download, AlertCircle, 
  Moon, CheckSquare, Sparkles, Filter, Clock, Info, CheckCheck, 
  Volume2, VolumeX, MailOpen, Compass
} from 'lucide-react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

type NotificationCategory = 'ALL' | 'UNREAD' | 'MENTIONS' | 'RELEASES' | 'TIPS' | 'SYSTEM';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  category: Exclude<NotificationCategory, 'ALL' | 'UNREAD'>;
  read: boolean;
  meta?: string;
  avatarText?: string;
}

export const NotificationsView: React.FC = () => {
  const { addToast, activeTheme } = useStore();
  const [activeTab, setActiveTab] = useState<NotificationCategory>('ALL');
  
  // Quiet Hours state
  const [quietHoursActive, setQuietHoursActive] = useState<boolean>(false);
  const [quietHoursRange, setQuietHoursRange] = useState({ start: '22:00', end: '08:00' });

  // Dynamic Theme Colors configuration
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

  // Initial mockup notifications database with diverse categories and read statuses
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'nt-1',
      title: 'New Mention in Review',
      message: '@guts mentioned you on Chapter 364 ("Tear of Dew") Bubble #042 comment thread: "Let\'s make sure we preserve the archaic, heavy tone of his sword slashes here."',
      timestamp: '5 mins ago',
      category: 'MENTIONS',
      read: false,
      avatarText: '⚔️'
    },
    {
      id: 'nt-2',
      title: 'New Chapter Release Uploaded',
      message: 'Berserk Volume 42 - Chapter 367 ("Fading Hope") raw image arrays successfully bound to Pipeline compilation queues.',
      timestamp: '25 mins ago',
      category: 'RELEASES',
      read: false,
      meta: 'RAW INGESTED',
      avatarText: '📖'
    },
    {
      id: 'nt-3',
      title: 'Support Tip Jar Appreciated',
      message: '@shierke generously patronized your translation group with Coffee (¥200) on your latest translation patch release of Vagabond Vol. 37.',
      timestamp: '2 hours ago',
      category: 'TIPS',
      read: false,
      meta: '+¥200',
      avatarText: '☕'
    },
    {
      id: 'nt-4',
      title: 'System Pipeline Completed',
      message: 'PaddleOCR engine processed 14 pending text boxes successfully for Chainsaw Man Chapter 189 in 12.4s (BLEU rate: ~89%).',
      timestamp: '4 hours ago',
      category: 'SYSTEM',
      read: true,
      meta: 'GPU-0',
      avatarText: '🤖'
    },
    {
      id: 'nt-5',
      title: 'Major Fan Support Received',
      message: '@casca tipped A Volume (¥1000) and signed up for a Monthly patronage cycle supporting deep translation research.',
      timestamp: '1 day ago',
      category: 'TIPS',
      read: true,
      meta: '+¥1000/mo',
      avatarText: '💖'
    },
    {
      id: 'nt-6',
      title: 'Vagabond Chapter Release',
      message: 'Translator Aria marked Vagabond Chapter 327 ("The Water Flows") pipeline state as TL_PASS ready for Typers matching.',
      timestamp: '2 days ago',
      category: 'RELEASES',
      read: true,
      avatarText: '🌊'
    },
    {
      id: 'nt-7',
      title: 'System Weight Sync Complete',
      message: 'Gemma-9B-YOMU adapter models successfully synced with 120 new corrections from verified glossary database bindings.',
      timestamp: '3 days ago',
      category: 'SYSTEM',
      read: true,
      meta: 'LORA-SYNC',
      avatarText: '⚙️'
    }
  ]);

  // Bulk operation actions: Mark All Read
  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    addToast('success', 'Inbox Cleared', 'Marked all current inbox notifications as read.');
  };

  // Mark interactive card read status on-click
  const toggleNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
    addToast('info', 'Status Synced', 'Notification marked as read.');
  };

  // Delete individual notification trigger
  const deleteNotification = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setNotifications(prev => prev.filter(n => n.id !== id));
    addToast('success', 'Notification Removed', 'Cleared item from inbox queue.');
  };

  // Fit categories filter list mapping
  const getFilteredNotifications = () => {
    return notifications.filter(n => {
      if (activeTab === 'ALL') return true;
      if (activeTab === 'UNREAD') return !n.read;
      return n.category === activeTab;
    });
  };

  const currentFilteredList = getFilteredNotifications();
  const unreadCount = notifications.filter(n => !n.read).length;

  // Render icons per categories
  const getCategoryThemeIcon = (cat: Exclude<NotificationCategory, 'ALL' | 'UNREAD'>) => {
    switch (cat) {
      case 'MENTIONS':
        return {
          icon: <MessageSquare size={13} />,
          badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
        };
      case 'RELEASES':
        return {
          icon: <Compass size={13} />,
          badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
        };
      case 'TIPS':
        return {
          icon: <DollarSign size={13} />,
          badge: 'font-extrabold bg-amber-500/10 text-amber-400 border-amber-500/20'
        };
      default: // SYSTEM
        return {
          icon: <Database size={13} />,
          badge: 'bg-purple-500/10 text-purple-400 border-purple-500/20'
        };
    }
  };

  return (
    <div className="flex-1 bg-[#020202] text-white p-6 md:p-10 font-sans min-h-screen relative overflow-hidden select-none">
      {/* Absolute halftone grid background pattern */}
      <div className="absolute inset-0 halftone-grid opacity-[0.04] pointer-events-none" />

      {/* Page Header */}
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end border-b border-neutral-900 pb-6 mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] font-mono font-black text-neutral-500 mb-2">
            <span>USER WORKSPACE</span>
            <span>&gt;</span>
            <span className={currentColors.text}>YOMU Notifications Center</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tighter uppercase font-sans flex items-center gap-2.5">
            <Bell className={currentColors.text} size={24} />
            <span>Notifications Inbox</span>
          </h1>
          <p className="text-xs text-neutral-500 mt-2 max-w-lg">
            Track user mentions in review grids, system compiler completion logs, and support tips from our community readers.
          </p>
        </div>

        {/* Global Toolbar Control buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="px-4 py-2 bg-[#090909] border border-neutral-900 hover:border-neutral-700 rounded-xs text-[10px] text-zinc-300 font-bold uppercase tracking-widest active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
              id="btn-mark-all-read"
            >
              <CheckCheck size={11} className="text-neutral-500" />
              <span>MARK ALL READ</span>
            </button>
          )}

          <div className="flex items-center gap-2 bg-[#050505] border border-neutral-900 px-3 py-2 rounded-xs select-none">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 anim-pulse" />
            <span className="font-mono text-[9px] font-black tracking-wider text-neutral-500 uppercase">
              Inbox Status: {unreadCount} Pending
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Filtering options + Quiet hours settings card */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#070707] border border-neutral-900 rounded-xs p-5 space-y-5">
            <div className="flex items-center gap-2 font-mono text-[9px] text-[#555] uppercase font-black tracking-widest border-b border-neutral-900/60 pb-2.5">
              <Filter size={11} />
              <span>Filter Categories</span>
            </div>

            <div className="flex flex-col gap-1.5">
              {(['ALL', 'UNREAD', 'MENTIONS', 'RELEASES', 'TIPS', 'SYSTEM'] as NotificationCategory[]).map((tab) => {
                const isActive = activeTab === tab;
                const tabCount = tab === 'ALL' 
                  ? notifications.length 
                  : tab === 'UNREAD' 
                    ? unreadCount 
                    : notifications.filter(n => n.category === tab).length;

                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      "w-full px-4 py-3 rounded-xs text-[10px] uppercase font-black tracking-widest flex items-center justify-between transition-all cursor-pointer border-l-2 text-left",
                      isActive 
                        ? `bg-neutral-900 border-[#e8283c] text-white` 
                        : "bg-transparent border-transparent text-neutral-500 hover:text-white hover:bg-neutral-950/40"
                    )}
                    style={isActive ? { borderLeftColor: currentColors.colorHex } : {}}
                    id={`filter-tab-${tab}`}
                  >
                    <span>{tab} notifications</span>
                    <span className={cn(
                      "text-[8px] font-mono px-2 py-0.5 border rounded-xs tracking-wider",
                      tabCount > 0 
                        ? (isActive ? "bg-black border-neutral-800 text-zinc-300" : "bg-neutral-950/20 border-neutral-900/40 text-neutral-600")
                        : "border-transparent text-neutral-700/40"
                    )}>
                      {tabCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* DEDICATED QUIET HOURS DISPLAY CONTROL BLOCK */}
          <div className="bg-[#070707] border border-neutral-900 rounded-xs p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-neutral-900/60 pb-2.5">
              <div className="flex items-center gap-2 font-mono text-[9px] text-neutral-400 uppercase font-black tracking-widest">
                <Moon size={11} className={quietHoursActive ? currentColors.text : "text-neutral-500"} />
                <span>Quiet Hours Mode</span>
              </div>
              <button
                onClick={() => {
                  setQuietHoursActive(!quietHoursActive);
                  addToast(
                    'info',
                    'Quiet Hours Status',
                    `Quiet hours ${!quietHoursActive ? 'ENGAGED' : 'DISENGAGED'}. Alerts silenced during sleep.`
                  );
                }}
                className={cn(
                  "p-1 rounded-2xs border transition-colors cursor-pointer",
                  quietHoursActive ? currentColors.badge : "bg-neutral-950 border-neutral-900 text-neutral-600 hover:text-white"
                )}
                id="toggle-quiet-hours"
                title={quietHoursActive ? "Silence Active" : "Silence Inactive"}
              >
                {quietHoursActive ? <VolumeX size={12} /> : <Volume2 size={12} />}
              </button>
            </div>

            <p className="text-[11px] text-neutral-500 leading-relaxed font-sans font-medium">
              Automatically silence sound effects, desktop push alerts, and high frequency pipeline badges during your custom designated intervals.
            </p>

            {/* Time interval configuration selectors */}
            <div className="grid grid-cols-2 gap-3.5 pt-1">
              <div className="space-y-1.5 flex flex-col">
                <span className="text-[7.5px] font-mono font-bold text-neutral-600 uppercase">Silencing Begins</span>
                <input 
                  type="time" 
                  value={quietHoursRange.start}
                  onChange={(e) => setQuietHoursRange(prev => ({ ...prev, start: e.target.value }))}
                  disabled={!quietHoursActive}
                  className={cn(
                    "bg-black border text-xs font-mono font-medium p-2 text-zinc-400 focus:text-white rounded-xs border-neutral-900 focus:border-neutral-700 outline-none w-full uppercase",
                    !quietHoursActive ? "opacity-30 cursor-not-allowed" : "cursor-pointer"
                  )}
                  id="quiet-hours-start"
                />
              </div>

              <div className="space-y-1.5 flex flex-col">
                <span className="text-[7.5px] font-mono font-bold text-neutral-600 uppercase">Silencing Ends</span>
                <input 
                  type="time" 
                  value={quietHoursRange.end}
                  onChange={(e) => setQuietHoursRange(prev => ({ ...prev, end: e.target.value }))}
                  disabled={!quietHoursActive}
                  className={cn(
                    "bg-black border text-xs font-mono font-medium p-2 text-zinc-400 focus:text-white rounded-xs border-neutral-900 focus:border-[#e8283c] outline-none w-full uppercase",
                    !quietHoursActive ? "opacity-30 cursor-not-allowed" : "cursor-pointer"
                  )}
                  style={quietHoursActive ? { focusBorderColor: currentColors.colorHex } : {}}
                  id="quiet-hours-end"
                />
              </div>
            </div>

            {quietHoursActive && (
              <div className="bg-neutral-950 border border-neutral-900/60 p-3 rounded-2xs flex items-center gap-2.5 text-[10px] text-zinc-400 select-text">
                <Moon size={11} className={currentColors.text} />
                <span>
                  Quiet mode active between <b className="text-white">{quietHoursRange.start}</b> & <b className="text-white">{quietHoursRange.end}</b>.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Notifications Inbox List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-900 pb-2 bg-black/40 px-3.5 py-1.5 font-mono text-[9px] text-[#555] uppercase font-black">
            <span>Filter results: {currentFilteredList.length} Items Listed</span>
            <span>Click card to mark read</span>
          </div>

          <div className="flex flex-col gap-3.5 max-h-[660px] overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {currentFilteredList.length === 0 ? (
                <div className="p-16 border border-dashed border-neutral-900 flex flex-col items-center justify-center text-center rounded-sm">
                  <MailOpen size={32} className="text-neutral-700 mb-3 animate-pulse" />
                  <span className="text-[9px] font-mono font-black tracking-widest text-[#555] uppercase">
                    Your inbox notifications feed is entirely clear!
                  </span>
                  <p className="text-[10px] text-neutral-600 max-w-xs mt-1">
                    Try cycling the active filter tabs (like ALL or SYSTEM) to check historical item statuses.
                  </p>
                </div>
              ) : (
                currentFilteredList.map((n) => {
                  const catThemeObj = getCategoryThemeIcon(n.category);
                  
                  return (
                    <motion.div
                      key={n.id}
                      layoutId={n.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      onClick={() => toggleNotificationRead(n.id)}
                      className={cn(
                        "p-4 bg-black border rounded-xs cursor-pointer transition-all hover:border-neutral-700 flex items-start gap-4 relative group/note overflow-hidden",
                        n.read ? "border-neutral-900 opacity-60 hover:opacity-100" : "border-neutral-800"
                      )}
                      id={`notification-card-${n.id}`}
                    >
                      {/* Read tag glowing accent bar */}
                      {!n.read && (
                        <div 
                          className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xs" 
                          style={{ backgroundColor: currentColors.colorHex }}
                        />
                      )}

                      {/* Soft halftone grid layer */}
                      <div className="absolute inset-0 halftone-grid opacity-[0.015] pointer-events-none" />

                      {/* Left circular avatar or dynamic graphic container */}
                      <div className="w-10 h-10 rounded-full bg-neutral-950 border border-neutral-900/40 flex items-center justify-center text-base shrink-0 select-none">
                        {n.avatarText || '🔔'}
                      </div>

                      {/* Central textual message layout */}
                      <div className="flex-grow min-w-0 space-y-1 select-text">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className={cn(
                            "text-xs font-bold uppercase tracking-tight leading-none text-white",
                            !n.read ? "text-[#fff]" : "text-zinc-400"
                          )}>
                            {n.title}
                          </h4>
                          
                          {/* Categorized type label badges */}
                          <span className={cn(
                            "text-[7px] font-mono font-black border uppercase tracking-wider px-1.5 py-0.5 rounded-2xs flex items-center gap-1",
                            catThemeObj.badge
                          )}>
                            {catThemeObj.icon}
                            {n.category}
                          </span>

                          {/* Extra contextual labels (metadata counters) */}
                          {n.meta && (
                            <span className="text-[7.5px] font-mono font-bold text-neutral-600 bg-neutral-950 border border-neutral-900/60 rounded-2xs px-1.5 py-0.5">
                              {n.meta}
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-zinc-400 font-medium font-sans leading-relaxed pt-1 pr-4">
                          {n.message}
                        </p>

                        <div className="flex items-center gap-3 pt-1 text-[8.5px] font-mono font-bold text-neutral-600 select-none">
                          <div className="flex items-center gap-1">
                            <Clock size={10} className="text-neutral-700" />
                            <span>{n.timestamp}</span>
                          </div>
                          <span>•</span>
                          <span>ID: {n.id.toUpperCase()}</span>
                        </div>
                      </div>

                      {/* Right hand individual deletion controls */}
                      <div className="flex flex-col gap-2 opacity-0 group-hover/note:opacity-100 transition-opacity justify-center shrink-0">
                        <button
                          onClick={(e) => deleteNotification(e, n.id)}
                          className="p-1.5 text-neutral-600 hover:text-[#e8283c] bg-neutral-950 border border-neutral-900 hover:border-neutral-800 rounded-2xs tracking-widest transition-colors cursor-pointer"
                          title="Trash Notification"
                          id={`btn-delete-${n.id}`}
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </div>

      </div>

      {/* Auxiliary informative support summary notes */}
      <div className="relative z-10 mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-neutral-900 pt-8 text-neutral-500 text-xs">
        <div className="space-y-2">
          <h4 className="text-[10px] font-mono font-black text-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
            <MessageSquare className={currentColors.text} size={11} />
            <span>Interactive Mentions Review</span>
          </h4>
          <p className="leading-relaxed">
            Clicking a mention opens historical text bubble targets within the collaborative Review screen, where translation groups compare model upvotes in real-time.
          </p>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] font-mono font-black text-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
            <DollarSign size={11} className="text-zinc-400" />
            <span>Patronage Tip Jars</span>
          </h4>
          <p className="leading-relaxed">
            Support tips arrive instantly into the translator group’s platform balances, without fees (0%), enabling direct investment in upgraded processing servers.
          </p>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] font-mono font-black text-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
            <Compass size={11} className="text-emerald-500" />
            <span>Release Milestones</span>
          </h4>
          <p className="leading-relaxed">
            Get instant prompts for volume intake raws, machine translation passes, editor validations, and finished chapter uploads published directly onto customer feeds.
          </p>
        </div>
      </div>
    </div>
  );
};
