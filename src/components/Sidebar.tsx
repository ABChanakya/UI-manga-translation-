import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, Download, Layers, Library, ListChecks, LogIn, LogOut, Settings } from 'lucide-react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';

const WORK = [
  { label: 'Library', icon: Library, path: '/', end: true },
  { label: 'Review queue', icon: ListChecks, path: '/review-queue' },
  { label: 'Board', icon: Layers, path: '/kanban' },
];

const linkClass = ({ isActive }: { isActive: boolean }) => cn(
  'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors',
  isActive ? 'bg-zinc-800 font-medium text-white shadow-[inset_3px_0_0_var(--color-primary)]' : 'text-zinc-400 hover:bg-zinc-900 hover:text-white',
);

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const account = useStore((s) => s.account);
  const signOut = useStore((s) => s.signOut);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const ping = () => fetch('/api/auth/session').then((r) => setOnline(r.ok)).catch(() => setOnline(false));
    ping();
    const id = window.setInterval(ping, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <aside className="sticky top-0 flex h-screen w-56 shrink-0 flex-col border-r border-zinc-900 bg-[#0c0c0e] px-3 py-5">
      <NavLink to="/" className="mb-6 px-3 text-xl font-black tracking-tight text-white">
        UTSUSHI<span className="text-primary">.</span>
      </NavLink>

      <nav aria-label="Studio" className="flex-1 space-y-0.5 overflow-y-auto">
        {WORK.map(({ label, icon: Icon, path, end }) => (
          <NavLink key={path} to={path} end={end} className={linkClass}>
            <Icon size={16} aria-hidden="true" /> {label}
          </NavLink>
        ))}
      </nav>

      {!online && <p role="status" className="mb-2 rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-300">Can't reach the server</p>}

      <div className="space-y-0.5 border-t border-zinc-900 pt-3">
        <NavLink to="/reader" className={linkClass}><BookOpen size={16} aria-hidden="true" /> Reader site</NavLink>
        <NavLink to="/settings" className={linkClass}><Settings size={16} aria-hidden="true" /> Settings</NavLink>
        {account?.role === 'admin' && <NavLink to="/setup" className={linkClass}><Download size={16} aria-hidden="true" /> Models and translator</NavLink>}
        {account ? (
          <div className="flex items-center gap-2 px-3 pt-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-white">{account.display_name || account.email}</p>
              <p className="text-xs capitalize text-zinc-500">{account.role}</p>
            </div>
            <button type="button" aria-label="Sign out" title="Sign out" className="rounded p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-white"
              onClick={async () => { await signOut(); navigate('/login'); }}>
              <LogOut size={15} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <NavLink to="/login" className={linkClass}><LogIn size={16} aria-hidden="true" /> Sign in</NavLink>
        )}
      </div>
    </aside>
  );
};
