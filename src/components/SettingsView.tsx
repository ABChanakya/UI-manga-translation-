import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { AccountPanel } from './AccountPanel';
import { Card, Page, PageHeader } from './ui';
import { cn } from '../lib/utils';
import { useTheme, type Theme } from '../lib/theme';

const MODES: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'light', label: 'Light', icon: Sun },
];

const Appearance: React.FC = () => {
  const [theme, setTheme] = useTheme();
  return (
    <Card className="mb-6 p-5">
      <h2 id="appearance" className="text-base font-semibold text-white">Appearance</h2>
      <p className="mt-1 text-sm text-zinc-400">Applies to the Studio and the Reader in this browser. The page editor stays dark so the art reads true.</p>
      <div role="radiogroup" aria-labelledby="appearance" className="mt-4 flex gap-2">
        {MODES.map(({ value, label, icon: Icon }) => (
          <button key={value} type="button" role="radio" aria-checked={theme === value} onClick={() => setTheme(value)}
            className={cn('inline-flex min-h-11 items-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors',
              theme === value ? 'border-primary bg-primary/10 text-white' : 'border-zinc-700 text-zinc-300 hover:bg-zinc-800')}>
            <Icon size={16} aria-hidden="true" /> {label}
          </button>
        ))}
      </div>
    </Card>
  );
};

export const SettingsView: React.FC = () => (
  <Page>
    <PageHeader title="Settings" />
    <Appearance />
    <AccountPanel />
  </Page>
);
