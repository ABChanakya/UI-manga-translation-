/** Shared building blocks, so every Studio screen looks and behaves the same. */
import React from 'react';
import { Loader2, Moon, Sun } from 'lucide-react';
import { cn } from '../lib/utils';
import { useTheme } from '../lib/theme';

export const Page: React.FC<{ children: React.ReactNode; wide?: boolean }> = ({ children, wide }) => (
  <main className={cn('mx-auto w-full flex-1 px-8 py-8', wide ? 'max-w-7xl' : 'max-w-5xl')}>{children}</main>
);

const TONES = ['ink', 'crimson', 'paper'] as const;

/** The same title always gets the same card. */
const toneOf = (title: string) => TONES[[...title].reduce((sum, c) => sum + c.codePointAt(0)!, 0) % TONES.length];

export const Cover: React.FC<{ title: string; url?: string | null; className?: string }> = ({ title, url, className }) =>
  url ? (
    <img src={url} alt="" loading="lazy" className={cn('aspect-[2/3] w-full rounded-md object-cover', className)} />
  ) : (
    <div aria-hidden="true" data-title={title} data-tone={toneOf(title)} className={cn('title-card aspect-[2/3] w-full rounded-md', className)} />
  );

/** How much of a chapter a person has checked. Nothing to show until it has lines. */
export const Progress: React.FC<{ done: number; total: number; label: string; className?: string }> = ({ done, total, label, className }) =>
  total > 0 ? (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}
      className={cn('h-1 overflow-hidden rounded-full bg-zinc-800', className)}>
      <div className={cn('h-full rounded-full', done >= total ? 'bg-emerald-400' : 'bg-zinc-200')} style={{ width: `${Math.min(100, (done / total) * 100)}%` }} />
    </div>
  ) : null;

export const PageHeader: React.FC<{
  title: string;
  subtitle?: React.ReactNode;
  back?: React.ReactNode;
  action?: React.ReactNode;
  cover?: React.ReactNode;
}> = ({ title, subtitle, back, action, cover }) => (
  <header className="mb-8">
    {back && <div className="mb-3 text-sm text-zinc-400">{back}</div>}
    <div className={cn('flex flex-wrap justify-between gap-4', cover ? 'items-end' : 'items-start')}>
      <div className="flex min-w-0 items-end gap-4">
        {cover && <div className="w-20 shrink-0">{cover}</div>}
        <div className="min-w-0">
          <h1 className="truncate font-condensed text-3xl font-semibold leading-tight text-white">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  </header>
);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
};

const BUTTON = {
  primary: 'bg-primary text-on-primary hover:brightness-110',
  secondary: 'border border-zinc-700 bg-zinc-800/70 text-zinc-100 hover:bg-zinc-700',
  ghost: 'text-zinc-400 hover:bg-zinc-800 hover:text-white',
  danger: 'bg-red-600 text-on-primary hover:bg-red-500',
};

export const buttonClass = (variant: keyof typeof BUTTON = 'secondary') => cn(
  'inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50',
  BUTTON[variant],
);

export const Button: React.FC<ButtonProps> = ({ variant = 'secondary', className, ...props }) => (
  <button type="button" className={cn(buttonClass(variant as keyof typeof BUTTON), className)} {...props} />
);

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={cn('rounded-lg border border-zinc-800 bg-zinc-900/50', className)}>{children}</div>
);

export const EmptyState: React.FC<{ title: string; children?: React.ReactNode; action?: React.ReactNode }> = ({ title, children, action }) => (
  <div className="rounded-lg border border-dashed border-zinc-800 px-6 py-16 text-center">
    <h2 className="text-base font-medium text-white">{title}</h2>
    {children && <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">{children}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const Loading: React.FC<{ label?: string }> = ({ label = 'Loading…' }) => (
  <p role="status" className="flex items-center justify-center gap-2 py-16 text-sm text-zinc-500">
    <Loader2 size={15} className="animate-spin" aria-hidden="true" /> {label}
  </p>
);

const BADGE = {
  neutral: 'bg-zinc-800 text-zinc-300',
  active: 'bg-amber-500/15 text-amber-300',
  review: 'bg-sky-500/15 text-sky-300',
  good: 'bg-emerald-500/15 text-emerald-300',
};

export const Badge: React.FC<{ tone?: keyof typeof BADGE; children: React.ReactNode }> = ({ tone = 'neutral', children }) => (
  <span className={cn('inline-block whitespace-nowrap rounded px-2 py-0.5 text-xs font-medium', BADGE[tone])}>{children}</span>
);

/** A small window over the page. Esc and the backdrop close it. */
export const Dialog: React.FC<{ title: string; onClose: () => void; children: React.ReactNode; className?: string }> = ({ title, onClose, children, className }) => {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-label={title} className={cn('max-h-[85vh] w-full max-w-md overflow-y-auto rounded-lg border border-zinc-700 bg-zinc-900 p-6', className)}>
        <h2 className="mb-4 text-base font-semibold text-white">{title}</h2>
        {children}
      </section>
    </div>
  );
};

export const fieldClass = 'mt-1.5 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary';

/** The mark: the 写 seal and the name. Pass `seal` alone where space is tight. */
export const Logo: React.FC<{ size?: 'md' | 'lg'; seal?: boolean; className?: string }> = ({ size = 'md', seal, className }) => (
  <span className={cn('inline-flex items-center gap-2.5', className)}>
    <span aria-hidden="true" className={cn('grid shrink-0 place-items-center rounded-md bg-primary font-jp font-bold leading-none text-on-primary',
      size === 'lg' ? 'h-10 w-10 text-2xl' : 'h-8 w-8 text-lg')}>写</span>
    {seal ? <span className="sr-only">Utsushi Manga</span> : (
      <span className={cn('font-condensed font-semibold tracking-wide text-white', size === 'lg' ? 'text-2xl' : 'text-xl')}>Utsushi</span>
    )}
  </span>
);

/** Switches between light and dark mode; the choice is kept in this browser. */
export const ThemeToggle: React.FC<{ className?: string; withLabel?: boolean }> = ({ className, withLabel }) => {
  const [theme, setTheme] = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  const Icon = theme === 'dark' ? Sun : Moon;
  return (
    <button type="button" onClick={() => setTheme(next)} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}
      className={cn('inline-flex items-center gap-2 rounded-md p-2 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-white', className)}>
      <Icon size={16} aria-hidden="true" />{withLabel && <span>{next === 'light' ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  );
};
